# Fan titan spritesheet: 12 frames x 4 rows of 96x96 (idle, walk, attack, hit). Faces left.
from PIL import Image,ImageDraw
import math
dark='#160f2c';body='#2e2a3a';edge='#4c4660';bone='#efe3c8';boneS='#b8a88a';cyan='#8ff3ff';white='#fff6dc';steel='#8a8fa8'
img=Image.new('RGBA',(96*12,96*4))
def frame(f,a):
 c=Image.new('RGBA',(96,96));d=ImageDraw.Draw(c)
 rect=lambda x,y,w,h,col:d.rectangle((x,y,x+w-1,y+h-1),col)
 poly=lambda pts,col:d.polygon(pts,col)
 t=f*math.pi/6;bob=round(2*math.sin(t)) if a<2 else (round(3*abs(math.sin(t))) if a==1 else 0)
 if a==1:bob=-round(3*abs(math.sin(t)))
 # legs
 for i,x in enumerate((44,62)):
  lift=round(3*max(0,math.sin(t+i*math.pi))) if a==1 else 0
  rect(x-1,70-lift,14,22,dark);rect(x+1,72-lift,10,16,body);rect(x+1,72-lift,3,16,edge)
  rect(x-3,88-lift,18,6,dark);rect(x-1,89-lift,14,3,steel)
 y=bob
 # back spikes
 for sx,h in ((66,26),(76,20)):
  poly([(sx-5,36+y),(sx+5,36+y),(sx+3,36+y-h)],dark);poly([(sx-3,35+y),(sx+3,35+y),(sx+2,37+y-h)],bone);d.line((sx+1,35+y,sx+2,38+y-h),boneS)
 # torso
 poly([(28,38+y),(80,34+y),(76,74+y),(36,74+y)],dark)
 poly([(31,41+y),(77,37+y),(73,71+y),(39,71+y)],body)
 d.line((31,41+y,77,37+y),edge,2)
 rect(40,64+y,30,4,edge)
 # shoulder spike
 poly([(70,37+y),(76,51+y),(95,27+y)],dark);poly([(72,40+y),(76,48+y),(91,30+y)],bone)
 poly([(33,58+y),(38,71+y),(15,79+y)],dark);poly([(34,61+y),(37,68+y),(19,77+y)],bone)
 # neck arm to cage
 d.line((50,40+y,38,28+y),dark,8);d.line((50,40+y,38,28+y),steel,4)
 # electric core
 pulse=1+(1 if f%4<2 else 0)+(2 if a==2 else 0)
 r=7+pulse
 d.ellipse((46-r-2,54+y-r-2,46+r+2,54+y+r+2),dark)
 d.ellipse((46-r,54+y-r,46+r,54+y+r),cyan)
 d.ellipse((46-r+3,54+y-r+3,46+r-3,54+y+r-3),white)
 for k in range(8):
  ang=k*math.pi/4;rect(46+round(math.cos(ang)*(r+3))-1,54+y+round(math.sin(ang)*(r+3))-1,2,2,steel)
 if a==2 or f%6==0:
  for k in range(3 if a==2 else 1):
   ang=t*1.7+k*2.1;px,py=46,54+y;pts=[(px,py)]
   for s in range(4):
    px+=round(math.cos(ang)*6+((s+k+f)%3-1)*3);py+=round(math.sin(ang)*6+((s*2+k)%3-1)*3);pts.append((px,py))
   d.line(pts,cyan,2);d.line(pts,white,1)
 # caged fan head
 cx,cy,R=30,22+y,17
 d.ellipse((cx-R-2,cy-R-2,cx+R+2,cy+R+2),dark)
 d.ellipse((cx-R,cy-R,cx+R,cy+R),'#241d33')
 spin=t*(2.5 if a==2 else 1)
 for k in range(3):
  ang=spin+k*2*math.pi/3
  tip=(cx+math.cos(ang)*14,cy+math.sin(ang)*14);s1=(cx+math.cos(ang+.55)*13,cy+math.sin(ang+.55)*13)
  d.polygon([(cx,cy),tip,s1],steel if a!=2 else '#c8ecff')
 d.ellipse((cx-4,cy-4,cx+4,cy+4),dark);d.ellipse((cx-2,cy-2,cx+2,cy+2),cyan)
 for k in range(-2,3):d.line((cx+k*6,cy-R+abs(k)*2,cx+k*6,cy+R-abs(k)*2),'#5a5470')
 d.ellipse((cx-R,cy-R,cx+R,cy+R),outline=steel,width=2)
 d.line((cx-R,cy,cx+R,cy),'#5a5470')
 if a==3 and f<5:
  px=c.load()
  for i in range(96):
   for j in range(96):
    p=px[i,j]
    if p[3]:px[i,j]=tuple(min(255,v+120) for v in p[:3])+(p[3],)
 return c
for a in range(4):
 for f in range(12):img.paste(frame(f,a),(96*f,96*a))
img.save('dist/fan.png')
