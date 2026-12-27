from PIL import Image,ImageDraw,ImageFilter
W,H=1400,1160;bg=Image.open('art/astra-pictures/pitch-wide.png').convert('RGB').resize((1740,1160)).crop((0,60,W,1160)).resize((W,1100));o=Image.new('RGB',(W,H));o.paste(bg.crop((0,1040,W,1100)).transpose(1),(0,1100));o.paste(bg,(0,0));bg=o
def put(i,x,y,h,flip=0):
    a=Image.open(f'app/public/art/s/{i}.webp').convert('RGBA').resize((round(h*.95),h),Image.LANCZOS)
    if flip:a=a.transpose(0)
    w=a.width;sh=Image.new('RGBA',(w+80,h+80));ImageDraw.Draw(sh).ellipse((40+w*.15,40+h*.92,40+w*.85,40+h*1.0),fill=(18,64,47,95));sh=sh.filter(ImageFilter.GaussianBlur(11));bg.paste(sh,(x-w//2-40,y-h-40),sh);bg.paste(a,(x-w//2,y-h),a)
for q in [(48,300,730,430),(2,590,740,500),(26,870,730,490),(7,1180,740,490,1),(4,170,950,450),(0,470,960,510),(50,765,950,470),(3,1080,970,520,1),(49,330,1120,420),(5,660,1130,490),(55,960,1120,460),(64,1260,1120,440)]:put(*q)
bg.save('app/public/art/start.webp',quality=80,method=6)
