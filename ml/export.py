"""python export.py train.csv model.json check.json : trains on every listing and writes the small model the app uses."""
import sys,os,json,math,numpy as np,pandas as pd
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));import common as C
d=pd.read_csv(sys.argv[1]);X=C.features(d);risk,home=C.stages(d.AdoptionSpeed);m=C.fit(X,risk,home);b=m.booster_.dump_model();trees=[]
def walk(t):
    n=[]
    def go(x):  # every listing field is a whole number, so x<=2.5 is the same as x<=2
        i=len(n);n.append(None)
        if 'leaf_value' in x: n[i]=[round(x['leaf_value'],6)]
        else:
            assert x['decision_type']=='<='
            l=go(x['left_child']);r=go(x['right_child']);n[i]=[x['split_feature'],math.floor(x['threshold']),l,r]
        return i
    go(t);return n
trees=[walk(t['tree_structure']) for t in b['tree_info']]
json.dump({'features':b['feature_names'],'spans':C.SPANS,'min':C.MIN_P,'max':C.MAX_P,'trees':trees},open(sys.argv[2],'w'),separators=(',',':'))
# made-up listings only, so the check file holds no contest rows
rng=np.random.default_rng(4);Z=pd.DataFrame({c:rng.choice({'Age':[1,2,3,6,12,24,60,120],'Size':[1,2,3,4],'Fur':[1,2,3],'Vaccinated':[1,0,-1],'Dewormed':[1,0,-1],'Sterilized':[1,0,-1],'Health':[1,2,3],'Quantity':[1,2,5],'Fee':[0,50,300],'Videos':[0,1],'Photos':[0,1,3,5,10],'Words':[0,5,30,60,150,400]}.get(c,[0,1]),300) for c in C.FEATS}).astype(float)
json.dump({'rows':Z.values.tolist(),'points':C.points(C.predict(m,Z)).round(6).tolist()},open(sys.argv[3],'w'))
print(len(trees),'trees',os.path.getsize(sys.argv[2])//1024,'KB',dict(zip(b['feature_names'],m.feature_importances_)))
