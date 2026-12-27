"""python leakcheck.py REPO train.csv : looks through every file in every commit for a contest animal id, rescuer id or description. Prints counts only."""
import csv,subprocess,re,sys,io,zipfile,base64
R=sys.argv[1];ids=set();resc=set();desc=set()
for r in csv.DictReader(open(sys.argv[2],encoding='utf8')):
    ids.add(r['PetID'].encode());resc.add(r['RescuerID'].encode());d=r['Description'].strip()
    if len(d)>60: desc.add(d[:60].encode())
print(len(ids),len(resc),len(desc))
blobs=subprocess.run(['git','-C',R,'rev-list','--all','--objects'],capture_output=True,text=True).stdout.split('\n')
n=bad=0;hx=re.compile(rb'[0-9a-f]{9}');rx=re.compile(rb'[0-9a-f]{32}')
for l in blobs:
    if not l: continue
    h,_,name=l.partition(' ');
    if not name: continue
    if subprocess.run(['git','-C',R,'cat-file','-t',h],capture_output=True,text=True).stdout.strip()!='blob':continue
    b=subprocess.run(['git','-C',R,'cat-file','blob',h],capture_output=True).stdout;n+=1
    text=b'\0' not in b[:4000]
    if text:
        f=[m for m in rx.findall(b) if m in resc]+[m for m in re.findall(rb'(?<![0-9a-f])[0-9a-f]{9}(?![0-9a-f])',b) if m in ids]+[d for d in desc if d in b]
        if f:bad+=1;print('HIT',name,h[:8],len(f),'matches')
    if name.endswith(('.csv','.npz','.npy','.parquet','.pkl')):print('data file',name,len(b))
print('blobs',n,'bad',bad)
