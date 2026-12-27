"""python fairness.py train.csv out.json  : is every kind of animal an equally good pick?
Fair means: each week an animal sits in a squad earns the same expected points, whoever it is. Every animal
is scored by a model that never saw it or its rescuer. Error ranges redraw whole rescuers 400 times."""
import sys,os,json,numpy as np,pandas as pd,importlib.util as U
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import common as C
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
from sklearn.metrics import roc_auc_score
d=pd.read_csv(sys.argv[1]);X=C.features(d);risk,home=C.stages(d.AdoptionSpeed);n=len(d);y=(d.AdoptionSpeed<=2).astype(int).values
s=U.spec_from_file_location('ai',sys.argv[3]);ai=U.module_from_spec(s);s.loader.exec_module(ai)
raw=d.drop(columns=['Name','RescuerID','PetID','Description','AdoptionSpeed']);raw['len']=d.Description.fillna('').str.len()
aip=np.asarray(ai.chance(raw)).clip(.03,.97)
P={k:np.zeros((n,3)) for k in ['same points','general AI','age and type','simple rule','straight-line model','ours']}
def table(keys,a,b):
    """smoothed home rate for each kind of animal, counted on the training animals only"""
    out=np.zeros((len(b),3));K=pd.Series(list(zip(*[np.asarray(k) for k in keys])))
    for j in range(3):
        r=a[risk[a,j]];base=home[r,j].mean();g=pd.DataFrame({'k':K.iloc[r].values,'h':home[r,j]}).groupby('k').h.agg(['sum','count'])
        m=((g['sum']+40*base)/(g['count']+40)).to_dict();out[:,j]=[m.get(k,base) for k in K.iloc[b]]
    return out
age=np.digitize(X.Age,[2,4,7,13,37]);ph=np.digitize(X.Photos,[1,3,6]);sz=X.Size.values
for a,b in C.folds(d,y):
    base=np.array([home[a][risk[a,j],j].mean() for j in range(3)]);P['same points'][b]=base
    # general AI gives one 30-day chance; turn it into the same three stages with the average shape
    r30=-np.log(1-aip[b]);b30=-np.log((1-base[0])*(1-base[1]));P['general AI'][b]=1-(1-base)**(r30/b30)[:,None]
    P['age and type'][b]=table([X.Dog,age],a,b)
    P['simple rule'][b]=table([X.Dog,age,ph,X.Mixed,X.Sterilized],a,b)
    for j in range(3):
        r=a[risk[a,j]];Z=X.assign(LA=np.log1p(X.Age),LP=np.log1p(X.Photos),LW=np.log1p(X.Words),LF=np.log1p(X.Fee),Free=(X.Fee==0)*1.)
        P['straight-line model'][b,j]=make_pipeline(StandardScaler(),LogisticRegression(C=.1,max_iter=500)).fit(Z.iloc[r],home[r,j]).predict_proba(Z.iloc[b])[:,1]
    P['ours'][b]=C.predict(C.fit(X.iloc[a],risk[a],home[a]),X.iloc[b])
q=n//5;top=lambda v:np.argsort(-np.asarray(v,float),kind='stable')[:q]
G={'Youngest fifth':top(-d.Age),'Oldest fifth':top(d.Age),'Most photos':top(d.PhotoAmt),'Fewest photos':top(-d.PhotoAmt),'Longest write-ups':top(X.Words),'Dogs':np.where(d.Type==1)[0],'Cats':np.where(d.Type==2)[0],'Mixed breed':np.where(d.Breed1==307)[0],'Named breed':np.where(d.Breed1!=307)[0],'Neutered':np.where(d.Sterilized==1)[0],'General AI says easy':top(aip),'General AI says hard':top(-aip)}
# expected days spent in a stage: if home came in the stage, the middle of an even spread adjusted for a steady pace; else the full stage
res=dict(U=np.unique(d.RescuerID,return_inverse=True)[1]);nr=res['U'].max()+1;rng=np.random.default_rng(5)
W=np.stack([np.bincount(rng.integers(0,nr,nr),minlength=nr) for _ in range(400)]).astype(np.float32)
out={'animals':n,'rescuers':int(nr),'methods':{}}
for k,p in P.items():
    v=C.points(p);span=np.array(C.SPANS);earn=(v*home).sum(1)
    t=(np.where(home,.47*span,np.where(risk,span,0.)))/7;t=t.sum(1)
    Er=lambda i:np.bincount(res['U'][i],earn[i],nr);Tr=lambda i:np.bincount(res['U'][i],t[i],nr);allr=(W@Er(np.arange(n)))/(W@Tr(np.arange(n)));tot=earn.sum()/t.sum()
    g={};boots=[]
    for name,i in G.items():
        bs=(W@Er(i))/np.maximum(W@Tr(i),1e-9)/allr;boots.append(np.abs(bs-1));g[name]=[round(float(earn[i].sum()/t[i].sum()/tot),3),*[round(float(x),3) for x in np.percentile(bs,[2.5,97.5])]]
    boots=np.stack(boots);dev=[abs(a[0]-1) for a in g.values()]
    s30=1-(1-p[:,0])*(1-p[:,1])
    out['methods'][k]={'groups':g,'worst':round(max(dev),3),'average':round(float(np.mean(dev)),3),'average_range':[round(float(x),3) for x in np.percentile(boots.mean(0),[2.5,97.5])],'worst_range':[round(float(x),3) for x in np.percentile(boots.max(0),[2.5,97.5])],'auc30':round(float(roc_auc_score(y,s30)),3),'overall':round(float(tot),3),'_b':boots.mean(0)}
o=out['methods']['ours']['_b']
for k,m in out['methods'].items():
    if k!='ours': m['ours_better_share']=round(float((o<m['_b']).mean()),3)
for m in out['methods'].values(): m.pop('_b')
json.dump(out,open(sys.argv[2],'w'),indent=1)
np.savez_compressed(os.environ.get('OOF','/tmp/pfl_oof.npz'),**{k.replace(' ','_'):v for k,v in P.items()})
for k,m in out['methods'].items(): print(k.ljust(20),'worst',m['worst'],m['worst_range'],'avg',m['average'],m['average_range'],'auc',m['auc30'],'overall',m['overall'],'ours better',m.get('ours_better_share'))
for g in G: print(g.ljust(22),*[str(out['methods'][k]['groups'][g][0]).rjust(6) for k in P])
print(out['methods']['ours']['groups']);v=C.points(P['ours']);print('points pctiles by stage',np.percentile(v,[1,10,50,90,99],axis=0).round(1).T)
