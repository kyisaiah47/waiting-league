"""python nested.py train.csv improve.npz general_ai.py out.json : scores the set-up picked by improve.py against today's, once,
on the outer parts it never saw. Same groups and same redraws of whole rescuers as fairness.py."""
import sys,os,json,numpy as np,pandas as pd,importlib.util as U
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import common as C
from sklearn.metrics import roc_auc_score
d=pd.read_csv(sys.argv[1]);X=C.features(d);risk,home=C.stages(d.AdoptionSpeed);n=len(d);y=(d.AdoptionSpeed<=2).astype(int).values
s=U.spec_from_file_location('ai',sys.argv[3]);ai=U.module_from_spec(s);s.loader.exec_module(ai)
raw=d.drop(columns=['Name','RescuerID','PetID','Description','AdoptionSpeed']);raw['len']=d.Description.fillna('').str.len();aip=np.asarray(ai.chance(raw)).clip(.03,.97)
q=n//5;top=lambda v:np.argsort(-np.asarray(v,float),kind='stable')[:q]
G={'Youngest fifth':top(-d.Age),'Oldest fifth':top(d.Age),'Most photos':top(d.PhotoAmt),'Fewest photos':top(-d.PhotoAmt),'Longest write-ups':top(X.Words),'Dogs':np.where(d.Type==1)[0],'Cats':np.where(d.Type==2)[0],'Mixed breed':np.where(d.Breed1==307)[0],'Named breed':np.where(d.Breed1!=307)[0],'Neutered':np.where(d.Sterilized==1)[0],'General AI says easy':top(aip),'General AI says hard':top(-aip)}
R=np.unique(d.RescuerID,return_inverse=True)[1];nr=R.max()+1;rng=np.random.default_rng(5);W=np.stack([np.bincount(rng.integers(0,nr,nr),minlength=nr) for _ in range(400)]).astype(np.float32)
span=np.array(C.SPANS);t=(np.where(home,.47*span,np.where(risk,span,0.))/7).sum(1);O=np.load(sys.argv[2]);out={};B={}
for k in ['now','chosen','line']:
    v=C.points(O[k]);e=(v*home).sum(1);Er=lambda i:np.bincount(R[i],e[i],nr);Tr=lambda i:np.bincount(R[i],t[i],nr);al=np.arange(n);allr=(W@Er(al))/(W@Tr(al));tot=e.sum()/t.sum()
    g={m:round(float(e[i].sum()/t[i].sum()/tot),3) for m,i in G.items()};b=np.stack([np.abs((W@Er(i))/(W@Tr(i))/allr-1) for i in G.values()]);B[k]=b.mean(0);dv=[abs(x-1) for x in g.values()]
    out[k]={'groups':g,'worst':max(dv),'average':float(np.mean(dv)),'worst_range':np.percentile(b.max(0),[2.5,97.5]).tolist(),'average_range':np.percentile(b.mean(0),[2.5,97.5]).tolist(),'overall':float(tot),'auc30':float(roc_auc_score(y,1-(1-O[k][:,0])*(1-O[k][:,1])))}
    print(k,{a:(np.round(b,3).tolist() if isinstance(b,list) else b) for a,b in out[k].items()})
out['chosen better than now, share of redraws']=float((B['chosen']<B['now']).mean());out['chosen better than line']=float((B['chosen']<B['line']).mean());print(out['chosen better than now, share of redraws'],out['chosen better than line']);json.dump(out,open(sys.argv[4],'w'),indent=1)
