import sys,colorsys;from PIL import Image,ImageDraw
o=sys.argv[1]
for i in range(96):
    im=Image.new('RGBA',(240,280));d=ImageDraw.Draw(im);c=tuple(int(x*255) for x in colorsys.hsv_to_rgb((i*37%100)/900+.05,.5,.45+(i*13%50)/100))+(255,)
    d.ellipse((40,120,200,278),fill=c);d.ellipse((50,20,190,150),fill=c)
    for x in(60,150):d.polygon([(x,60),(x+15,0),(x+34,50)],fill=c)
    d.ellipse((90,75,104,90),fill='#222');d.ellipse((138,75,152,90),fill='#222');im.save(f'{o}/s/{i}.webp')
