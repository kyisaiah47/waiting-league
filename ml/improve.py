"""python improve.py train.csv out.json [seed] : can the points be fairer, without looking at the test groups?
Nested check. For each of five outer parts, every candidate is built and compared ONLY on the other four parts
(four inner parts, split by rescuer). The yardstick inside is automatic: every listing field cut into up to five
bands, average gap from fair pay. The winner is refitted and then scored once on the outer part."""
import sys,os,json,numpy as np,pandas as pd,lightgbm as lgb,warnings;warnings.filterwarnings('ignore')
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import common as C
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
from sklearn.model_selection import StratifiedGroupKFold
d=pd.read_csv(sys.argv[1]);seed=int(sys.argv[3]) if len(sys.argv)>3 else 1;X=C.features(d);risk,home=C.stages(d.AdoptionSpeed);y=(d.AdoptionSpeed<=2).astype(int).values;n=len(d);span=np.array(C.SPANS)
Z=X.assign(LA=np.log1p(X.Age),LP=np.log1p(X.Photos),LW=np.log1p(X.Words),LF=np.log1p(X.Fee),Free=(X.Fee==0)*1.)
T=np.where(home,.47*span,np.where(risk,span,0.))/7
lg=lambda p:np.log(np.clip(p,1e-5,1-1e-5)/(1-np.clip(p,1e-5,1-1e-5)));sg=lambda z:1/(1+np.exp(-z))
def tree(a,b,**k):
    L=C.long(X.iloc[a],risk[a]);t=np.concatenate([home[a][risk[a,j],j] for j in range(3)]).astype(int);o=0;S=k.pop('seeds',1)
    for s in range(S): o=o+lg(C.predict(lgb.LGBMClassifier(**{**C.params(),**k,'random_state':1+s}).fit(L,t),X.iloc[b]))/S
    return o
def line(a,b): return np.stack([lg(make_pipeline(StandardScaler(),LogisticRegression(C=.1,max_iter=500)).fit(Z.iloc[a[risk[a,j]]],home[a[risk[a,j]],j]).predict_proba(Z.iloc[b])[:,1]) for j in range(3)],1)
BASE={'now':lambda a,b:tree(a,b),'line':line,'small':lambda a,b:tree(a,b,num_leaves=8,n_estimators=300),'big':lambda a,b:tree(a,b,num_leaves=31,n_estimators=300,reg_lambda=2),'three':lambda a,b:tree(a,b,seeds=3)}
MIX={'now':['now'],'small':['small'],'big':['big'],'three':['three'],'now+line':['now','line'],'three+line':['three','line'],'big+line':['big','line'],'line':['line']}
def bands(I):
    G=[]
    for c in X:
        v=X[c].values[I];q=np.unique(np.quantile(v,[.2,.4,.6,.8]));k=np.digitize(v,q) if len(np.unique(v))>6 else np.unique(v,return_inverse=True)[1]
        G+=[np.where(k==u)[0] for u in np.unique(k) if (k==u).sum()>=.03*len(I)]
    return G
def gap(p,I,G):
    v=C.points(p);e=(v*home[I]).sum(1);t=T[I].sum(1);a=e.sum()/t.sum();return float(np.mean([abs(e[g].sum()/t[g].sum()/a-1) for g in G]))
def stretch(z,I):   # per stage: a slope and a level, so sure guesses are neither too shy nor too bold
    return [LogisticRegression(C=1e6).fit(z[risk[I,j],j:j+1],home[I][risk[I,j],j]) for j in range(3)]
use=lambda m,z:np.stack([m[j].predict_proba(z[:,j:j+1])[:,1] for j in range(3)],1)
R={k:np.zeros((n,3)) for k in ['chosen','now']+[m+s for m in MIX for s in ('',' stretched')]};picked=[];inside=[]
for a,b in C.folds(d,y,seed):
    zi={k:np.zeros((len(a),3)) for k in BASE}
    for u,w in StratifiedGroupKFold(4,shuffle=True,random_state=9).split(a,y[a],d.RescuerID.values[a]):
        for k,f in BASE.items(): zi[k][w]=f(a[u],a[w])
    zo={k:f(a,b) for k,f in BASE.items()};G=bands(a);sc={}
    gi=d.RescuerID.values[a]
    for m,ks in MIX.items():
        z=sum(zi[k] for k in ks)/len(ks);o=sum(zo[k] for k in ks)/len(ks);sc[m]=gap(sg(z),a,G);R[m][b]=sg(o)
        cv=np.zeros_like(z)
        for u,w in StratifiedGroupKFold(4,shuffle=True,random_state=3).split(a,y[a],gi): cv[w]=use(stretch(z[u],a[u]),z[w])
        sc[m+' stretched']=gap(cv,a,G);R[m+' stretched'][b]=use(stretch(z,a),o)
    w=min(sc,key=sc.get);picked.append(w);inside.append({k:round(v,4) for k,v in sc.items()});R['chosen'][b]=R[w][b];print(w,inside[-1],flush=True)
np.savez_compressed(os.environ.get('OOF','improve.npz'),**{k.replace(' ','_'):v for k,v in R.items()});json.dump({'picked':picked,'inside':inside},open(sys.argv[2],'w'),indent=1)
