"""python rig.py pose.jsonl OUT.json : [sprite] -> joints in 380x400 picture pixels, short names. 'neck' is Apple's 'heck'."""
import sys,json
o={}
for l in open(sys.argv[1]):
    d=json.loads(l);i=d.pop('i');o[i]={k.replace('animal_joint_','').replace('heck','neck'):v for k,v in d.items()}
json.dump(o,open(sys.argv[2],'w'),separators=(',',':'));print(len(o),min(len(v) for v in o.values()),[i for i,v in o.items() if not {'neck','nose','left_eye','right_eye'}<=v.keys()])
