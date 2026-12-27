import sys;from PIL import Image,ImageDraw
for n,(w,h) in {'pitch-tall':(900,1290),'pitch-wide':(1500,1000),'start':(1200,1000)}.items():
    im=Image.new('RGB',(w,h),'#BFE6F5');d=ImageDraw.Draw(im);y=int(h*.36);d.rectangle((0,y,w,h),fill='#7DBB4E')
    s=w//12;d.rectangle((s,y-int(s*2.2),s*3,y+s//2),fill='#FFF6E3');d.rectangle((s*1.7,y-s,s*2.3,y+s//2),fill='#FFC72E');im.save(f'{sys.argv[1]}/{n}.webp')
