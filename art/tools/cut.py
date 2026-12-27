"""python cut.py SHEETS_DIR animals.txt OUT : cuts the 12 animals from each sheet onto one shared 380x400 canvas, feet at the
bottom. Bigger and older animals are drawn bigger; puppies and kittens smaller. Prints anything that looks wrong."""
import sys,os,numpy as np;from PIL import Image,ImageFilter;from scipy import ndimage as N
src,txt,out=sys.argv[1:];W,H=380,400;rows={};k=None
for l in open(txt):
    l=l.strip()
    if l.startswith('['):k=l[1:-1];rows[k]=[]
    elif l and l[0]!='#':q=l.split('|');rows[k].append((q[0],int(q[2]),int(q[3])))
for si,sheet in enumerate(['dog1','dog2','dog3','dog4','cat1','cat2','cat3','cat4']):
    f=f'{src}/{sheet}.png'
    if not os.path.exists(f):print('missing',sheet);continue
    im=np.array(Image.open(f).convert('RGBA'));al=im[...,3]
    if al.min()>200:print('no transparency',sheet);continue
    l,n=N.label(al>60);s=N.sum(al>60,l,range(1,n+1));top=np.argsort(-s)[:12];box=N.find_objects(l)
    if s[top[-1]]<9000 or (n>12 and np.sort(s)[-13]>1500):print('check',sheet,sorted(map(int,s))[-14:])
    top=sorted(top,key=lambda i:(box[i][0].start+box[i][0].stop)/2);top=[i for r in range(3) for i in sorted(top[r*4:r*4+4],key=lambda i:box[i][1].start)]
    for j,i in enumerate(top):
        b=box[i];y0,y1,x0,x1=max(0,b[0].start-2),b[0].stop+2,max(0,b[1].start-2),b[1].stop+2
        near=N.binary_dilation(l[y0:y1,x0:x1]==i+1,iterations=3);c=im[y0:y1,x0:x1].copy();c[...,3]=np.where(near,c[...,3],0)
        rgb=c[...,:3].astype(float);solid=c[...,3]>235                       # hidden colour under soft edges can leave a dark fringe:
        idx=N.distance_transform_edt(~solid,return_distances=False,return_indices=True);c[...,:3]=np.where(solid[...,None],rgb,rgb[idx[0],idx[1]])
        name,age,size=rows[sheet][j];z=(.80 if age<=5 else .88 if age<10 else [0,.90,.95,1,1][size]) if si<4 else (.78 if age<=5 else .92)
        a=Image.fromarray(c);r=min(H*z/a.height,(W-4)/a.width);a=a.convert('RGBa').resize((round(a.width*r),round(a.height*r)),Image.LANCZOS).convert('RGBA')
        o=Image.new('RGBA',(W,H));o.paste(a,((W-a.width)//2,H-a.height));o.save(f'{out}/{si*12+j}.webp',quality=84,method=6,alpha_quality=90)
