"""Typical dog and typical cat from the listing records: middle values only, no single animal."""
import sys,os,json,pandas as pd
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import common as C
X=C.features(pd.read_csv(sys.argv[1]));o={}
for t,n in [(1,'dog'),(0,'cat')]:
    x=X[(X.Dog==t)&(X.Quantity==1)];o[n]=[float(x[c].median()) if c in('Age','Fee','Videos','Photos','Words','Size','Fur') else float(x[c].mode()[0]) for c in C.FEATS]
json.dump(o,open(sys.argv[2],'w'));print(C.FEATS);print(o)
