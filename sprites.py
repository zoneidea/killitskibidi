from PIL import Image,ImageDraw
import math,random
dark='#160f2c';white='#fff6dc';cyan='#63fffa';red='#ff445d';gold='#ffb13d'
def rect(x,y,w,h,c):d.rectangle((x,y,x+w-1,y+h-1),c)
def disk(x,y,r,c):d.ellipse((x-r,y-r,x+r,y+r),c)
def armor(x,y,w,h,c,l):
 rect(x+2,y,w-4,h,dark);rect(x,y+2,w,h-4,dark);rect(x+2,y+2,w-4,h-4,c);rect(x+3,y+2,w-6,2,l);rect(x+2,y+3,2,h-7,l)
def limb(x,y,u,v,c,w=9):
 for color,size in [(dark,w+4),(c,w)]:d.line((x,y,u,v),color,size);disk(u,v,size//2,color)
def unit(k,f,a):
 global d
 t=f*math.pi/6;s=math.sin(t);p=math.sin(f*math.pi/11) if a==2 else 0
 y=45+round(2*math.cos(t) if a==0 else -4*abs(s) if a==1 else p*3)
 if a==3:y+=4
 x=46+int(5*p)
 if k>=4:
  # Floating solar camera and winged CRT ship
  x=48;y=45+round(3*s+4*(a==3))
  edge,body,light=(('#ffe091','#bd5931',gold) if k==4 else ('#eda5ff','#803dc0','#e584ff'))
  for side in [-1,1]:
   for i in range(3):
    u=x+side*(26+7*i);v=y+round((4+i*3)*math.cos(t))+i*6-15
    armor(u-5,v,11,31-i*4,body,edge)
    rect(u-2,v+7,5,13-i*2,light)
   u=x+side*17
   armor(u-7,y+14,15,16,'#403756',edge)
   rect(u-4,y+30,9,5+round(s*2),light);rect(u-2,y+30,5,4,white)
  if k==4:
   armor(29,y-33,27,17,body,edge);rect(36,y-29,12,6,white)
   armor(18,y-23,60,46,body,edge)
   for r,col in [(23,dark),(20,gold),(17,'#723535'),(14,dark),(10,'#0878ac'),(7,cyan),(4,white)]:
    disk(41,y,r,col)
   for i in range(6):
    ang=t+i*math.pi/3
    disk(41+round(19*math.cos(ang)),y+round(19*math.sin(ang)),2,white)
   for i in range(4):rect(66,y-12+i*7,7,4,dark)
  else:
   for side in [-1,1]:
    limb(x,y-15,x+side*15,y-34,light,3);disk(x+side*15,y-34,3,white)
   armor(16,y-23,64,47,body,edge);armor(21,y-18,54,34,dark,light)
   for j in range(-12,14,4):rect(25,y+j,46,2,'#721029')
   for j in range(21):
    h=round(2+abs(math.sin(j*.46+t))*8)
    rect(27+2*j,y-h,2,h*2,'#ff2342' if j%3 else '#ff8588')
   rect(27,y+18,30,2,dark);disk(66,y+19,2,cyan)
  if k==6:
   armor(15,y-23,67,47,'#657c8f','#d2eaff')
   armor(19,y-18,45,35,dark,gold)
   for j in range(-13,13,5):
    for q in range(24,59,5):rect(q,y+j,2,2,'#a98447')
   disk(70,y-9,4,gold);disk(70,y+6,4,gold)
   rect(59,y-12,3,21,white)
   if a==2:
    disk(40,y,8+round(p*5),'#ff9922');disk(40,y,4,white)
  if a==2:disk(41 if k==4 else 48,y,round(3+p*5),white)
  return
 if k==0:
  for j in [-1,1]:
   r=int(j*(15*s if a==1 else 9));v=84-int(max(0,j*math.cos(t))*10 if a==1 else 0)
   limb(x,y+16,x+r,v,'#40537c');armor(x+r-6,v-4,18,10,'#455477','#a0b5ce')
  for i in range(21):
   rect(x-13-i,y-6+int(math.sin(i*.24+t)*3),3,8-i//4,'#fa4938' if i<18 else '#ff9850')
  armor(x-14,y-6,27,28,'#336e9c','#84dce0');rect(x-10,y+10,21,5,dark);rect(x,y+10,6,4,gold)
  limb(x-6,y,x-16+round(5*s),y+12,'#7d9db4',6)
  limb(x+8,y+1,x+19+round(p*12),y+6-round(p*5),'#749eb4',7)
  u=x+20+int(p*12);v=y+4-int(p*5)
  d.polygon([(u-2,v),(u+int(p*12)+3,v-22),(u+6,v)],cyan);rect(u-4,v,11,3,gold)
  armor(x-20,y-32,37,29,'#688aa2',white);rect(x-15,y-25,11,4,dark);rect(x-15,y-18,6,3,gold)
  armor(x+6,y-29,20,24,'#364466','#8092bb')
  for r,c in [(10,dark),(7,'#0c9cce'),(5,cyan),(3,'#194671')]:disk(x+20,y-17,r,c)
  disk(x+22,y-20,2,white);rect(x-12,y-6,28,5,'#ff633d')
 elif k==1:
  y+=12
  for j in [-13,13]:disk(x+j,y+14,8,dark);disk(x+j,y+14,4,'#746b93')
  armor(x-24,y-9,48,22,'#926582','#e7a085');rect(x-20,y+4,40,4,dark)
  armor(x-17,y-31,34,26,'#af4739',gold)
  disk(x+6,y-17,12,dark);disk(x+6,y-17,8,'#f45c2f');disk(x+8,y-18,5,'#fff899')
  rect(x-25,y-6,50,4,white);rect(x-9,y+6,16,3,red)
 elif k==2:
  for j in [-1,1]:
   armor(x+j*13-8,y+10,18,34,'#51436d','#807699');armor(x+j*15-11,y+33,23,12,'#313852','#a699bb')
   armor(x+j*28-10,y-25,20,45,'#773551','#e55564')
   for i in [-14,4]:disk(x+j*28,y+i,8,dark);disk(x+j*28,y+i,5,'#7074a1');disk(x+j*28,y+i,3,dark)
  armor(x-21,y-12,42,34,'#b43b50','#ff8873');armor(x-16,y-40,32,30,'#43405c','#dbb1af')
  for r,c in [(12,dark),(9,'#885876'),(6,red),(3,white)]:disk(x,y-25,r,c)
  disk(x,y+5,10,dark);disk(x,y+5,7,cyan);disk(x,y+5,4,white)
  armor(x-43,y+3,29,15,'#404367','#f49477');rect(x-43,y+6,5,9,cyan)
 else:
  for j in [-1,1]:
   d.polygon([(x+j*13,y+24),(x+j*40,y-21),(x+j*31,y+19)],dark)
   d.polygon([(x+j*18,y+18),(x+j*36,y-14),(x+j*29,y+14)],'#98579b')
   armor(x+j*29-9,y+3,18,25,'#693672','#cf82c3')
   rect(x+j*29-4,y+28,9,round(6+3*s),red)
  armor(x-25,y-25,50,52,'#59366f','#cb86ce')
  d.polygon([(x-20,y-19),(x,y-36),(x+20,y-19),(x,y-7)],'#eea7bb')
  armor(x-21,y-12,42,19,'#231931','#754979')
  for j in [-1,1]:
   u=x+j*10;rect(u-6,y-6,12,6,red);rect(u-4,y-5,8,3,white);rect(u-6,y+12,12,3,'#e1a3b5')
  disk(x,y+26,8,dark);disk(x,y+26,5,gold)
  for i in [-1,0,1]:d.polygon([(x+13*i-6,y-30),(x+16*i,y-44),(x+13*i+6,y-30)],gold)
for k,name in enumerate(['scout','swarm','titan','prism','solar','signal','microwave']):
 out=Image.new('RGBA',(1152,384))
 for a in range(4):
  for f in range(12):
   im=Image.new('RGBA',(96,96));d=ImageDraw.Draw(im);unit(k,f,a)
   if a==3 and f<5:im.paste('#fff3e9',(0,0,96,96),im.getchannel('A').point(lambda n:n//2))
   out.paste(im,(f*96,a*96))
 out.save('dist/'+name+'.png')
 if k==0:
  for size in [192,512]:
   icon=Image.new('RGB',(size,size),'#241636');i=out.crop((0,0,96,96)).resize((size,size),Image.Resampling.NEAREST);icon.paste(i,mask=i.getchannel('A'));icon.save('dist/icon%d.png'%size)
