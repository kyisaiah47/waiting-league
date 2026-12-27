"""The start picture for wide screens, where it stands upright. Whole animals only."""
from PIL import Image,ImageDraw,ImageFilter
W,H=1080,1194;src=Image.open('art/astra-pictures/pitch-wide.png').convert('RGB').resize((1791,1194));bg=src.crop((0,0,W,H))
def put(i,x,y,h,flip=0):
    a=Image.open(f'app/public/art/s/{i}.webp').convert('RGBA').resize((round(h*.95),h),Image.LANCZOS)
    if flip:a=a.transpose(0)
    w=a.width;sh=Image.new('RGBA',(w+80,h+80));ImageDraw.Draw(sh).ellipse((40+w*.15,40+h*.92,40+w*.85,40+h*1.0),fill=(18,64,47,95));sh=sh.filter(ImageFilter.GaussianBlur(11));bg.paste(sh,(x-w//2-40,y-h-40),sh);bg.paste(a,(x-w//2,y-h),a)
for q in [(48,225,700,370),(2,500,705,430),(26,800,700,400),(4,150,900,370),(0,400,925,430),(50,655,915,390),(3,890,925,410,1),(49,235,1130,350),(5,520,1140,400),(55,840,1130,390)]:put(*q)
bg.save('app/public/art/start-tall.webp',quality=80,method=6)
