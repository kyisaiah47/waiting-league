"""python replay.py train.csv oof.npz out.json : how often does a player have something to see?
Replays 14 weeks with real outcomes. The data gives a stage, not a date, so the exact day inside a stage and the
listing day are drawn at random. Animals leave the replay at day 100, where the record ends."""
import sys,os,json,numpy as np,pandas as pd
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import common as C
d=pd.read_csv(sys.argv[1]);v=C.points(np.load(sys.argv[2])['ours']);s=d.AdoptionSpeed.values;n=len(d);rng=np.random.default_rng(11)
lo=np.array([0,1,8,31,100]);hi=np.array([1,8,31,91,101]);out=[]
PL=int(os.environ.get('LEAGUE',8));WARM=100;DAYS=98
def run(S,pick,seasons):
    M=[];
    for _ in range(seasons):
        A=rng.choice(n,int(120/7*(WARM+DAYS)),replace=True);arr=np.sort(rng.integers(0,WARM+DAYS,len(A)));end=arr+np.floor(rng.uniform(lo[s[A]],hi[s[A]])).astype(int);home=s[A]<4
        own=np.full(len(A),-1);cnt=np.zeros(PL,int);H=np.zeros((PL,DAYS));Pt=np.zeros((PL,DAYS));R=np.zeros((PL,DAYS))
        for t in range(DAYS):
            T=t+WARM;live=(arr<=T)&(end>T)
            for p in range(PL):
                k=S-cnt[p]
                if k>0:
                    f=np.where(live&(own==-1))[0]
                    c=rng.choice(f,k,replace=False) if pick=='anyone' else (f[np.argsort(-arr[f]+rng.uniform(0,.5,len(f)))][:k])
                    own[c]=p;cnt[p]+=k
            # what happens the next day
            T1=T+1;mine=np.where((own>=0)&(end==T1))[0]
            for i in mine:
                p=own[i];cnt[p]-=1;own[i]=-2
                if home[i]:
                    a=T1-arr[i];H[p,t]+=1;Pt[p,t]+=v[A[i],0 if a<=7 else 1 if a<=30 else 2]
            wait=T1-arr
            for p in range(PL): R[p,t]=((own==p)&((wait==8)|(wait==31))).sum()
        wk=H.reshape(PL,-1,7).sum(2);pw=Pt.reshape(PL,-1,7).sum(2);gaps=[np.diff(np.r_[-1,np.where(h>0)[0],DAYS]).max() for h in H];L=H.sum(0)
        ev=(H+R).reshape(PL,-1,7).sum(2)
        tot=Pt.sum(1);lead=np.argmax(np.cumsum(pw,1),0);M.append([wk.mean(),(wk>0).mean(),(wk>1).mean(),np.median(gaps),(H>0).any(0).mean(),L.sum()/14,(ev>0).mean(),pw.mean(),(np.diff(lead)!=0).sum(),[((H>0).sum(0)>0)[i:i+7].sum() for i in range(0,DAYS,7)]])
    f=lambda i:float(np.mean([m[i] for m in M]));days=np.concatenate([m[9] for m in M])
    return dict(squad=S,picks=pick,own_homes_week=round(f(0),2),weeks_with_own_home=round(f(1),3),weeks_with_two=round(f(2),3),longest_wait_days=round(f(3),1),days_with_league_home=round(f(4),3),league_homes_week=round(f(5),1),weeks_with_home_or_worth_change=round(f(6),3),points_week=round(f(7),1),lead_changes_14w=round(f(8),1),league_days_per_week_p10=float(np.percentile(days,10)))
for pick in ['anyone','newest']:
    for S in [int(x) for x in os.environ.get('SQUADS','5,7,9,11,15').split(',')]:
        r=run(S,pick,16);out.append(r);print(r)
json.dump(out,open(sys.argv[3],'w'),indent=1)
