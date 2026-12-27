"""python resplit.py train.csv oof.npz out.json [splits] : is the gap to the straight line luck of the split?
Both models are trained again on other splits of the animals (never sharing a rescuer), with a new cheat each time.
The first row is the split used everywhere else."""
import sys,os,json,numpy as np,pandas as pd,lightgbm as lgb
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import common as C
from sklearn.linear_model import LogisticRegression;from sklearn.preprocessing import StandardScaler;from sklearn.pipeline import make_pipeline
d=pd.read_csv(sys.argv[1]);X=C.features(d);risk,home=C.stages(d.AdoptionSpeed);y=(d.AdoptionSpeed<=2).astype(int).values;n=len(d);span=np.array(C.SPANS)
L=X.assign(LA=np.log1p(X.Age),LP=np.log1p(X.Photos),LW=np.log1p(X.Words),LF=np.log1p(X.Fee),Free=(X.Fee==0)*1.)
Z=d.drop(columns=['Name','RescuerID','PetID','Description','AdoptionSpeed']).astype(float);Z['len']=d.Description.fillna('').str.len()
for c in ['Breed1','Breed2','Color1','Color2','Color3','State']: Z[c]=Z[c].astype('category')
def models(seed):
    a1,a2=np.zeros((n,3)),np.zeros((n,3))
    for a,b in C.folds(d,y,seed):
        a1[b]=C.predict(C.fit(X.iloc[a],risk[a],home[a]),X.iloc[b])
        for j in range(3):
            r=a[risk[a,j]];a2[b,j]=make_pipeline(StandardScaler(),LogisticRegression(C=.1,max_iter=500)).fit(L.iloc[r],home[r,j]).predict_proba(L.iloc[b])[:,1]
    return a1,a2
def cheat(seed):
    q=np.zeros((n,3))
    for a,b in C.folds(d,y,seed):
        t=np.concatenate([home[a][risk[a,j],j] for j in range(3)]).astype(int)
        q[b]=C.predict(lgb.LGBMClassifier(n_estimators=260,learning_rate=.04,num_leaves=31,min_child_samples=40,colsample_bytree=.5,subsample=.8,subsample_freq=1,reg_lambda=5,n_jobs=4,verbose=-1,random_state=9).fit(C.long(Z.iloc[a],risk[a]),t),Z.iloc[b])
    return q
def gain(p,q):
    v=C.points(p);edge=v*C.rate(q);s=np.zeros(4)
    for j in range(3):
        r=np.where(risk[:,j])[0];top=r[np.argsort(-edge[r,j])[:len(r)//5]];e=v[:,j]*home[:,j];t=np.where(home[:,j],.47*span[j],span[j])/7
        s+=[e[top].sum(),t[top].sum(),e[r].sum(),t[r].sum()]
    return float(s[0]/s[1]/(s[2]/s[3])-1)
k=n//5;top=lambda v:np.argsort(-np.asarray(v,float),kind='stable')[:k]
G=[top(-d.Age),top(d.Age),top(d.PhotoAmt),top(-d.PhotoAmt),top(X.Words),*[np.where(m)[0] for m in (d.Type==1,d.Type==2,d.Breed1==307,d.Breed1!=307,d.Sterilized==1)]]
def off(p):                                            # the ten groups that need no outside AI
    v=C.points(p);e=(v*home).sum(1);t=(np.where(home,.47*span,np.where(risk,span,0.))/7).sum(1);x=[abs(e[i].sum()/t[i].sum()/(e.sum()/t.sum())-1) for i in G];return float(max(x)),float(np.mean(x))
O=np.load(sys.argv[2]);rows=[]
for s in range(int(sys.argv[4]) if len(sys.argv)>4 else 10):
    a,b=(O['ours'],O['straight-line_model']) if s==0 else models(100+s);q=cheat(77+s)
    rows.append({'ours_cheat':gain(a,q),'line_cheat':gain(b,q),'ours_worst':off(a)[0],'line_worst':off(b)[0],'ours_average':off(a)[1],'line_average':off(b)[1]});print(s,{k:round(v,3) for k,v in rows[-1].items()},flush=True)
R=pd.DataFrame(rows);out={'splits':len(R),'rows':[{k:round(v,4) for k,v in r.items()} for r in rows],'mean':R.mean().round(4).to_dict(),'min':R.min().round(4).to_dict(),'max':R.max().round(4).to_dict(),'ours_harder_to_cheat_in':int((R.ours_cheat<R.line_cheat).sum()),'ours_fairer_on_average_in':int((R.ours_average<R.line_average).sum())}
json.dump(out,open(sys.argv[3],'w'),indent=1);print({k:v for k,v in out.items() if k!='rows'})
