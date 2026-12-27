import sys;from PIL import Image
o,h,*f=sys.argv[1:];ims=[Image.open(x).convert('RGB') for x in f];ims=[i.resize((round(i.width*int(h)/i.height),int(h))) for i in ims]
W=sum(i.width+8 for i in ims);s=Image.new('RGB',(W,int(h)),'#444');x=0
for i in ims:s.paste(i,(x,0));x+=i.width+8
s.save(o)
