"""Shared pieces for the Waiting League model.
Points = weeks it takes, at the pace similar animals find homes. The pace is learned separately for the
first week, days 8 to 30 and days 31 to 90, because the contest data records adoption speed in those groups."""
import numpy as np, pandas as pd, lightgbm as lgb
from sklearn.model_selection import StratifiedGroupKFold
SPANS=[7,23,60]                       # days in each stage
MIN_P,MAX_P=1.0,40.0                  # points limits
FEATS=['Dog','Age','Mixed','TwoBreeds','Female','MixedGroup','Black','Size','Fur','Vaccinated','Dewormed','Sterilized','Health','Quantity','Fee','Videos','Photos','Words']
def features(d):
    X=pd.DataFrame(index=d.index)
    X['Dog']=(d.Type==1).astype(int);X['Age']=d.Age
    X['Mixed']=((d.Breed1==307)|(d.Breed2==307)).astype(int);X['TwoBreeds']=((d.Breed2>0)&(d.Breed2!=d.Breed1)).astype(int)
    X['Female']=(d.Gender==2).astype(int);X['MixedGroup']=(d.Gender==3).astype(int);X['Black']=((d.Color1==1)&(d.Color2==0)).astype(int)
    X['Size']=d.MaturitySize;X['Fur']=d.FurLength
    for c in ['Vaccinated','Dewormed','Sterilized']: X[c]=d[c].map({1:1,2:0,3:-1})   # yes, no, not sure
    X['Health']=d.Health;X['Quantity']=d.Quantity;X['Fee']=d.Fee;X['Videos']=d.VideoAmt;X['Photos']=d.PhotoAmt
    X['Words']=d.Description.fillna('').str.split().str.len()
    return X[FEATS].astype(float)
def stages(speed):
    """returns at-risk and got-home tables, one column per stage"""
    s=np.asarray(speed);k=np.where(s<=1,0,np.where(s==2,1,np.where(s==3,2,3)))
    return np.stack([k>=j for j in range(3)],1),np.stack([k==j for j in range(3)],1)
def long(X,risk):
    out=[]
    for j in range(3):
        a=X[risk[:,j]].copy();a['Stage']=j;out.append(a)
    return pd.concat(out)
def params(): return dict(n_estimators=220,learning_rate=.04,num_leaves=16,min_child_samples=60,subsample=.8,subsample_freq=1,colsample_bytree=.6,reg_lambda=5,n_jobs=4,verbose=-1,random_state=1)
def fit(X,risk,home):
    L=long(X,risk);t=np.concatenate([home[risk[:,j],j] for j in range(3)]).astype(int)
    return lgb.LGBMClassifier(**params()).fit(L,t)
def predict(m,X):
    out=[]
    for j in range(3):
        a=X.copy();a['Stage']=j;out.append(m.predict_proba(a)[:,1])
    return np.stack(out,1)
def rate(p): return -np.log1p(-np.clip(p,1e-4,.9999))/np.array(SPANS)       # homes per day
def points(p): return np.clip(1/(7*rate(p)),MIN_P,MAX_P)                      # weeks
def folds(d,y,seed=1): return StratifiedGroupKFold(5,shuffle=True,random_state=seed).split(d,y,d.RescuerID)
