"""python spots.py joints.json SPRITES OUT.json DEBUG.png : where the tag hangs and where the face is, in percent of the picture."""
import sys,json,math;from PIL import Image,ImageDraw
J=json.load(open(sys.argv[1]));o=[];s=Image.new('RGB',(12*160,8*170),'#7DBB4E');d=ImageDraw.Draw(s)
for i in range(96):
    j=J[str(i)];e,f,n,k=j['left_eye'],j['right_eye'],j['nose'],j['neck'];ey=(e[1]+f[1])/2;ex=(e[0]+f[0])/2
    a=Image.open(f'{sys.argv[2]}/{i}.webp').convert('RGBA');al=a.getchannel('A');ears=[j[x][1] for x in j if 'ear' in x and 'heart' not in x]
    top=min(min(ears),ey-1.1*(n[1]-ey));span=[j[x][0] for x in j if '_ear_' in x];r=max((max(span)-min(span))/2+8,(k[1]-top)/2)
    cx=(ex+n[0]+(max(span)+min(span))/2)/3;cy=(top+k[1])/2;tx=(k[0]+n[0])/2;ty=k[1]+16
    r=min(r,92);o.append([round(tx/3.8,1),round(ty/4,1),round(cx),round(cy),round(r),*(round(v/3.8,1) for v in al.point(lambda v:255*(v>60)).getbbox()[::2])])
    x0,y0=i%12*160,i//12*170;t=a.resize((152,160));s.paste(t,(x0,y0),t);q=.4;d.ellipse((x0+(cx-r)*q,y0+(cy-r)*q,x0+(cx+r)*q,y0+(cy+r)*q),outline='red');d.ellipse((x0+tx*q-7,y0+ty*q-7,x0+tx*q+7,y0+ty*q+7),fill='#FFC72E',outline='black')
json.dump(o,open(sys.argv[3],'w'),separators=(',',':'));s.save(sys.argv[4])
