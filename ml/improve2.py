"""python improve2.py train.csv out.json seed : second round. Fairer points that are NOT easier to cheat.
Round one (improve.py) found bigger trees fairer, but an armed player gained more against them. So the rule here,
written before the run: inside the training parts, take the set-up with the smallest gap from fair pay among those whose
cheating gain is no higher than today's. Nested: the outer part is scored once, by nested.py and exploit.py.
"paid back" adds up to 12 tiny one-field steps that nudge a band of animals whose pay is off. The bands are cut from every
listing field by machine; nobody names a group. Each step is a one-split tree, so the app and its reasons work unchanged."""
import sys,os,json,numpy as np,pandas as pd,lightgbm as lgb,warnings;warnings.filterwarnings('ignore')
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import common as C
from sklearn.model_selection import StratifiedGroupKFold
lg=lambda p:np.log(np.clip(p,1e-5,1-1e-5)/(1-np.clip(p,1e-5,1-1e-5)));sg=lambda z:1/(1+np.exp(-z));span=np.array(C.SPANS)
SET={'now':(1,{}),'now x5':(5,{}),'big':(1,dict(num_leaves=31,n_estimators=300,reg_lambda=2)),'big x5':(5,dict(num_leaves=31,n_estimators=300,reg_lambda=2)),'big slow x5':(5,dict(num_leaves=31,n_estimators=300,reg_lambda=2,colsample_bytree=.35,min_child_samples=30))}
def cuts(X):                                   # bands: (field, low, high), whole numbers
    B=[]
    for c in X:
        v=X[c].values;u=np.unique(v);e=u if len(u)<=6 else np.unique(np.quantile(v,[0,.2,.4,.6,.8],method='lower'))
        for i,l in enumerate(e): B.append((c,l,(e[i+1]-1) if i+1<len(e) else 1e9))
    return [b for b in B if ((X[b[0]]>=b[1])&(X[b[0]]<=b[2])).mean()>=.03]
inn=lambda X,b:((X[b[0]].values>=b[1])&(X[b[0]].values<=b[2]))
def pay(z,home,t,M):                           # pay per week of each band next to everyone
    e=(C.points(sg(z))*home).sum(1);return (M@e)/(M@t)/(e.sum()/t.sum())
def payback(z,X,home,t,B,steps=12,K=2000.):
    z=z.copy();M=np.stack([inn(X,b) for b in B]).astype(float);w=M@t;keep=w/(w+K);out=[]
    for _ in range(steps):
        r=np.log(pay(z,home,t,M))*keep;i=int(np.argmax(np.abs(r)*np.sqrt(w)));
        if abs(r[i])<.004: break
        dl=.6*float(r[i]);z+=dl*M[i][:,None];out.append((B[i],dl))
    return out
def add(z,X,st): 
    z=z.copy()
    for b,dl in st: z+=dl*inn(X,b)[:,None]
    return z
def gap(z,X,home,t,B): M=np.stack([inn(X,b) for b in B]).astype(float);return float(np.abs(pay(z,home,t,M)-1).mean())
def cheat(z,q,risk,home):
    v=C.points(sg(z));ed=v*C.rate(q);E=T=gE=gT=0
    for j in range(3):
        r=np.where(risk[:,j])[0];k=r[np.argsort(-ed[r,j])[:len(r)//5]];e=v[:,j]*home[:,j];w=np.where(home[:,j],.47,1)*span[j]/7
        E+=e[k].sum();T+=w[k].sum();gE+=e[r].sum();gT+=w[r].sum()
    return float(E/T/(gE/gT))
if __name__=='__main__':
    d=pd.read_csv(sys.argv[1]);seed=int(sys.argv[3]);X=C.features(d);risk,home=C.stages(d.AdoptionSpeed);y=(d.AdoptionSpeed<=2).astype(int).values;n=len(d);g=d.RescuerID.values
    t=(np.where(home,.47*span,np.where(risk,span,0.))/7).sum(1)
    A=d.drop(columns=['Name','RescuerID','PetID','Description','AdoptionSpeed']).astype(float);A['len']=d.Description.fillna('').str.len()
    for c in ['Breed1','Breed2','Color1','Color2','Color3','State']: A[c]=A[c].astype('category')
    def fits(Q,a,b,**k):
        L=C.long(Q.iloc[a],risk[a]);u=np.concatenate([home[a][risk[a,j],j] for j in range(3)]).astype(int);S,kw=k['s'];o=0
        for s in range(S): o=o+lg(C.predict(lgb.LGBMClassifier(**{**C.params(),**kw,'random_state':1+s}).fit(L,u),Q.iloc[b]))/S
        return o
    ATT=(1,dict(n_estimators=260,num_leaves=31,min_child_samples=40,colsample_bytree=.5,random_state=9))
    R={k:np.zeros((n,3)) for k in ['chosen']+[m+s for m in SET for s in ('',' paid back')]};log=[]
    for a,b in C.folds(d,y,seed):
        zi={k:np.zeros((len(a),3)) for k in SET};q=np.zeros((len(a),3));B=cuts(X.iloc[a]);Xa,Xb=X.iloc[a],X.iloc[b]
        for u,w in StratifiedGroupKFold(4,shuffle=True,random_state=9).split(a,y[a],g[a]):
            for k,s in SET.items(): zi[k][w]=fits(X,a[u],a[w],s=s)
        for u,w in StratifiedGroupKFold(4,shuffle=True,random_state=77).split(a,y[a],g[a]): q[w]=sg(fits(A,a[u],a[w],s=ATT))
        sc={}
        for k,s in SET.items():
            zo=fits(X,a,b,s=s);R[k][b]=sg(zo);sc[k]=(gap(zi[k],Xa,home[a],t[a],B),cheat(zi[k],q,risk[a],home[a]));cv=np.zeros_like(zi[k])
            for u,w in StratifiedGroupKFold(4,shuffle=True,random_state=3).split(a,y[a],g[a]): cv[w]=add(zi[k][w],Xa.iloc[w],payback(zi[k][u],Xa.iloc[u],home[a][u],t[a][u],B))
            sc[k+' paid back']=(gap(cv,Xa,home[a],t[a],B),cheat(cv,q,risk[a],home[a]));R[k+' paid back'][b]=sg(add(zo,Xb,payback(zi[k],Xa,home[a],t[a],B)))
        ok=[k for k in sc if sc[k][1]<=sc['now'][1]];w=min(ok,key=lambda k:sc[k][0]);R['chosen'][b]=R[w][b];log.append({'picked':w,'inside':{k:[round(x,4) for x in v] for k,v in sc.items()}});print(w,log[-1]['inside'],flush=True)
    np.savez_compressed(os.environ['OOF'],**{k.replace(' ','_'):v for k,v in R.items()});json.dump(log,open(sys.argv[2],'w'),indent=1)
