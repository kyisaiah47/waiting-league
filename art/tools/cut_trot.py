"""python cut_trot.py SHEETS_DIR PUBLIC_ART_DIR OUT : cuts the trotting pictures of the seated animals (4x2 cells per sheet) to
380x400, feet at the bottom, as wide as the canvas. Writes OUT/size.json: how much bigger the trot must be drawn than the seated
picture so that the same animal keeps its size (body length about 1.22 x its seated height)."""
import sys,os,json,numpy as np;from PIL import Image;from scipy import ndimage as N
src,art,out=sys.argv[1:];W,H=380,400;size={}
for s,ids in enumerate(json.load(open(f'{src}/sheets.json'))):
    im=np.array(Image.open(f'{src}/trot{s+1}.png').convert('RGBA'));ch,cw=im.shape[0]//2,im.shape[1]//4
    for j,i in enumerate(ids):
        c=im[j//4*ch:(j//4+1)*ch,j%4*cw:(j%4+1)*cw].copy();l,n=N.label(c[...,3]>60);k=1+np.argmax(N.sum(l>0,l,range(1,n+1)))
        near=N.binary_dilation(l==k,iterations=3);c[...,3]=np.where(near,c[...,3],0);b=N.find_objects((l==k).astype(int))[0]
        c=c[max(0,b[0].start-2):b[0].stop+2,max(0,b[1].start-2):b[1].stop+2];rgb=c[...,:3];solid=c[...,3]>235
        idx=N.distance_transform_edt(~solid,return_distances=False,return_indices=True);c[...,:3]=np.where(solid[...,None],rgb,rgb[idx[0],idx[1]])
        edge=N.distance_transform_edt(c[...,3]>60)<7;q=c.astype(int);c[...,1]=np.where(edge,np.minimum(q[...,1],np.maximum((q[...,0]+q[...,2])//2+3,np.minimum(q[...,0],q[...,2]))),q[...,1])   # green spill
        a=Image.fromarray(c);r=min((W-4)/a.width,(H-4)/a.height);a=a.convert('RGBa').resize((round(a.width*r),round(a.height*r)),Image.LANCZOS).convert('RGBA')
        o=Image.new('RGBA',(W,H));o.paste(a,((W-a.width)//2,H-a.height));o.save(f'{out}/webp/{i}.webp',quality=84,method=6,alpha_quality=90)
        g=Image.new('RGB',(W,H),(214,226,205));g.paste(o,(0,0),o);g.save(f'{out}/png/{i}.png')
        q=np.array(Image.open(f'{art}/s/{i}.webp').convert('RGBA'))[...,3]>60;y=np.where(q.any(1))[0];size[i]=round(1.22*(y[-1]-y[0]+1)/a.width,3)
json.dump(size,open(f'{out}/size.json','w'));print(len(size),min(size.values()),max(size.values()),sum(os.path.getsize(f'{out}/webp/{i}.webp') for i in size)//1024,'KB')
