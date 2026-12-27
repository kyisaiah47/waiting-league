"""python choices.py train.csv oof.npz out.json [seasons] : do the player's choices matter, and does doing nothing cost anything?
One team plays each way against five teams that never touch anything, in the same replayed seasons (real outcomes, same
rules as replay.py). Choices: the opening squad, the captain (double points for the league, never for the money) and one
of two animals for a free place. EXPERT=edge.npz adds a player armed with a stronger model of every listing field."""
import sys,os,json,numpy as np,pandas as pd
from multiprocessing import Pool
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import common as C
d=pd.read_csv(sys.argv[1]);O=np.load(sys.argv[2]);v=np.round(C.points(O[os.environ.get('KEY','ours')]));s=d.AdoptionSpeed.values;n=len(d)
lo=np.array([0,1,8,31,100]);hi=np.array([1,8,31,91,101]);PL,S,WARM,DAYS=6,11,100,98
Q=C.rate(np.load(os.environ['EXPERT'])['q']) if 'EXPERT' in os.environ else None
WAYS=['nothing','coin flips','quick','brave','reads the table']+(['expert'] if Q is not None else [])
def season(arg):
    way,seed=arg;rng=np.random.default_rng(seed)
    A=rng.choice(n,int(120/7*(WARM+DAYS)));arr=np.sort(rng.integers(0,WARM+DAYS,len(A)));end=arr+np.floor(rng.uniform(lo[s[A]],hi[s[A]])).astype(int);home=s[A]<4
    rng=np.random.default_rng([seed,1]);own=np.full(len(A),-1);cap=np.full(PL,-1);pts=np.zeros(PL);H=np.zeros((PL,DAYS));picks=[]
    stage=lambda i,t:np.digitize(t-arr[i],[8,31]);tag=lambda i,t:v[A[i],stage(i,t)]
    def edge(i,t): return tag(i,t)*Q[A[i],stage(i,t)]
    def best(i,t,back):               # which of these would this player take? None = no opinion
        if way=='coin flips': return rng.choice(i)
        if way=='quick' or way=='reads the table' and not back: return i[np.argmin(tag(i,t))]
        if way=='brave' or way=='reads the table': return i[np.argmax(tag(i,t))]
        if way=='expert': return i[np.argmax(edge(i,t))]
    for t in range(DAYS):
        T=t+WARM;live=(arr<=T)&(end>T);back=pts[0]<=pts[1:].max()
        for p in range(PL):
            k=S-(own==p).sum()
            if k:
                f=np.where(live&(own==-1))[0];act=p==0 and way!='nothing'
                if act and t==0:              # keep the dealt squad, or take the quick or the long-wait one
                    f=rng.permutation(f);o=f[S:3*S];o=o[np.argsort(tag(o,T),kind='stable')];sq=[f[:S],o[:S],o[S:]]
                    c=sq[{'coin flips':rng.integers(3),'quick':1,'brave':2,'reads the table':0,'expert':int(np.argmax([edge(q,T).sum() for q in sq])) if way=='expert' else 0}[way]]
                elif act:
                    c=[]
                    for _ in range(k):        # two animals step forward: one from the lower half of the tags, one from the upper
                        f=np.setdiff1d(f,c);r=f[np.argsort(tag(f,T)+rng.uniform(0,.5,len(f)))];two=np.array([rng.choice(r[:len(r)//2]),rng.choice(r[len(r)//2:])]);c.append(best(two,T,back))
                    picks+=list(tag(np.array(c),T))
                else: c=rng.choice(f,k,replace=False)
                own[np.array(c,int)]=p
            if cap[p]<0: m=np.where(own==p)[0];cap[p]=best(m,T,back) if p==0 and way!='nothing' else rng.choice(m)
        for i in np.where((own>=0)&(end==T+1))[0]:
            p=own[i];own[i]=-2
            if home[i]: H[p,t]+=1;pts[p]+=tag(np.array([i]),T+1)[0]*(2 if cap[p]==i else 1)
            if cap[p]==i: cap[p]=-1
    h=H[0];gap=np.diff(np.r_[-1,np.where(h>0)[0],DAYS]).max();wk=h.reshape(-1,7).sum(1)
    return pts[0],float(pts[0]==pts.max())/max(1,(pts==pts.max()).sum()),h.sum()/14,(wk>0).mean(),gap,(H.sum(0)>0).mean(),1+(pts>pts[0]).sum(),pts[1:].mean()
if __name__=='__main__':
    N=int(sys.argv[4]) if len(sys.argv)>4 else 400;out={}
    with Pool(int(os.environ.get('JOBS',4))) as P:
        R={w:np.array(P.map(season,[(w,1000+i) for i in range(N)],chunksize=8)) for w in WAYS}
    b=R['nothing']
    for w,r in R.items():
        se=lambda x:1.96*x.std()/N**.5
        out[w]=dict(points=round(r[:,0].mean(),1),points_range=round(se(r[:,0]),1),against_nothing=round(r[:,0].mean()/b[:,0].mean()-1,3),against_range=round(se(r[:,0]-b[:,0])/b[:,0].mean(),3),wins=round(r[:,1].mean(),3),wins_range=round(se(r[:,1]),3),last=round((r[:,6]==PL).mean(),3),spread=round(r[:,0].std(),1),homes_week=round(r[:,2].mean(),2),weeks_with_own_home=round(r[:,3].mean(),3),longest_wait_days=float(np.median(r[:,4])),days_with_league_home=round(r[:,5].mean(),3));print(w.ljust(16),out[w])
    json.dump(dict(seasons=N,ways=out),open(sys.argv[3],'w'),indent=1)
