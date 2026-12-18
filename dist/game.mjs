import {stageInfo,exportSave,importSave,FUEL,MAX_LIFE,DAMAGE,Battle,levels,progress,award,weapons,purchase,unlocked,titans,pickTitan,enterStage,stageFrame,sceneLayout,hammerPose} from './model.mjs?v=23'
const $=id=>document.getElementById(id),cv=$('screen'),{context:g}=kontra.init(cv),bg=document.createElement('canvas')
const layers=[.06,.14,.32,1.35].map(rate=>({rate,canvas:document.createElement('canvas')}))
let transition=null,heroLift=0,liftClock=0
// One look per stage: sky stops, sun top/bottom, haze, ridge fill x3, ridge light x3, ground x6, ridge shape.
const themes=[
 ['#140e30 #402051 #a13a65 #ff7654 #ffbe61','#ffe39a #ffb864','#ff957a','#ac4960 #76365b #452447','#e06059 #ac4054 #663052','#1a102d #ff9b54 #963849 #562342 #f36a48 #48203f','hill'],
 ['#120b26 #3b1d4a #7a3358 #d85a4a #f29a5c','#ffd38a #f08a4c','#e7826a','#8e4258 #6a2f50 #3e1f40','#c4535a #93404f #5c2a4a','#1b0f28 #e0824c #803044 #4d1f3c #d45c42 #3f1c38','mesa'],
 ['#0b0610 #2a0b14 #6b1316 #c22a12 #ff6a1f','#ffb347 #ff4a1a','#ff5a2e','#4a1a1c #321216 #1e0b10','#ff5a24 #b83218 #6e1e14','#120709 #ff6a1f #7a1a10 #3a0e0c #ffae3a #2a0a0a','spike'],
 ['#2a1a40 #7a3a6a #e0705a #ffc060 #fff0a0','#fffbe0 #ffe07a','#ffd27a','#c87a50 #9a5a48 #6a3a40','#f2a860 #c87850 #8a4a44','#2a1828 #ffd36a #b86a3a #6a3a34 #ffe08a #4a2830','hill'],
 ['#121318 #2b2a36 #55484e #8c5d4a #c47a4e','#f0c08a #c47a4e','#b07060','#5a4a50 #403840 #2a2430','#8a7078 #6a5860 #463c48','#16141c #c47a4e #5a3a34 #33282c #e09a5a #241e26','mesa'],
 ['#06141c #0c2c3a #18535a #2f8a7a #7fd8a8','#d8fff0 #7ff0c8','#60d8b0','#1e5a5a #164448 #0e2c34','#3fb8a0 #2a8a80 #1c5a5c','#08161c #5ff0c0 #1a5a5a #0e3438 #9ffff0 #0a242a','spike'],
 ['#0a1430 #1c3a6a #3a78b0 #8ac8ea #e0f6ff','#ffffff #c8ecff','#bfe8ff','#5a88b8 #3e6492 #284468','#c8eeff #8ac0e8 #5a8ab8','#0e1a30 #e8f8ff #6a9ac8 #2c4a70 #ffffff #20385a','crystal'],
 ['#0a0420 #2a0a48 #6a1478 #c82a9a #ff5ac8','#7ffcff #ff5ac8','#ff6ad8','#3a1a6a #2a1450 #1a0c36','#52f0ff #c048e0 #7a2aa8','#0a0618 #52f0ff #6a1a8a #2a0e48 #ff5ac8 #1a0a30','city'],
 ['#0c0e10 #1e2426 #3a4440 #5a6a58 #8a9a70','#e8f0c0 #a0b07a','#8a9a80','#3a423e #2a302e #1a1e1e','#7a8a6a #5a6a56 #3e4842','#0e1010 #c8d84a #4a5244 #282e2a #f0ff6a #1a1e1c','city'],
 ['#120624 #2c0e52 #5a1a8a #9a3ac8 #e09aff','#ffe8ff #e09aff','#d08aff','#5a2a8a #42206a #2a144a','#d080ff #a058e0 #6a38a8','#140a24 #e8a8ff #5a2a8a #2e1650 #ffffff #1e0e38','crystal'],
 ['#04100a #0a2a14 #1a5a22 #4aa02a #c8f04a','#f8ffc8 #c8f04a','#a8e05a','#2a5a24 #1e441c #122a12','#8ae04a #5aa83a #367028','#061006 #c8f04a #2a6a1e #143a12 #f0ff8a #0c240c','mesa'],
 ['#000000 #120208 #320818 #6a0a1e #c8142a','#140a10 #ff2a3a','#ff3a4a','#2a0a14 #1a060e #0e0308','#a01428 #6a0e1e #3e0814','#060204 #ff2a3a #4a0a16 #22040c #ff8a6a #140208','spike']
].map(([sky,sun,haze,f,lit,gr,shape])=>({sky:sky.split(' '),sun:sun.split(' '),haze,f:f.split(' '),lit:lit.split(' '),gr:gr.split(' '),shape}))
let W,H,ground,S,t=0,b=new Battle(0),home=true,idx=0,audio,mute=false,promptInstall
const art=await Promise.all(['scout','swarm','titan','prism','solar','signal','microwave','fan'].map(async n=>{let i=new Image;i.src=n+'.png?v=23';await i.decode();return i}))
function resize(){
 const scale=Math.max(.7,Math.min(cv.clientWidth/510,cv.clientHeight/315))
 W=cv.width=bg.width=Math.round(cv.clientWidth/scale);H=cv.height=bg.height=Math.round(cv.clientHeight/scale)
 const origin=cv.getBoundingClientRect()
 const top=$(home?'title':'hud').getBoundingClientRect().bottom-origin.top
 const panel=$(home?'menu':'controls')
 const bottom=panel.hidden?0:origin.bottom-panel.getBoundingClientRect().top
 const layout=sceneLayout(origin.width,origin.height,top,bottom,home)
 ground=layout.floor/scale
 S=layout.size/scale
 let r=519+idx*7919;function rand(){r=(r*16807)%2147483647;return r/2147483647}
 let c=bg.getContext('2d')
 const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(~~x,~~y,Math.ceil(w),Math.ceil(h))}
 const shapes=['hill','mesa','spike','crystal','city'],base=themes[idx%12]
 // Stages 13-50 reuse the 12 palettes with a different ridge shape per cycle.
 const th=idx<12?base:{...base,shape:shapes[(shapes.indexOf(base.shape)+Math.floor(idx/12))%5]}
 let grad=c.createLinearGradient(0,0,0,ground);th.sky.forEach((v,i)=>grad.addColorStop(i/4,v))
 c.fillStyle=grad;c.fillRect(0,0,W,H)
 for(let i=0;i<W*.4;i++)box(rand()*W,rand()*ground*.74,rand()>.94?2:1,1,'#ffe7bf99')
 let R=Math.min(W*.22,ground*.36)
 for(let y=-~~R;y<=R;y++){let dx=Math.sqrt(R*R-y*y);if(y>0&&y%9<1+y/R*3)continue;box(W*.5-dx,ground*.85+y,2*dx,1,y<0?th.sun[0]:th.sun[1])}
 for(let i=0;i<35;i++){let x=rand()*W,y=ground*(.36+rand()*.55);box(x,y,rand()*60+4,1,th.haze+'65');box(x+7,y-2,rand()*27,2,th.haze+'44')}
 function layer(index){
  const tile=layers[index].canvas
  tile.width=W;tile.height=H
  c=tile.getContext('2d')
 }
 for(let l=0;l<3;l++){
 layer(l)
 let f=th.f[l],lit=th.lit[l]
 for(let x=0;x<W;x+=3){let h=ridge(th.shape,x,l)*ground*(1-l*.22);let y=ground-h;box(x,y,3,h+4,f);box(x,y,3,2,lit)}
 for(let j=0;j<7;j++){let x=(rand()>.5?1:-1)*(.29+rand()*.23)*W+W/2,y=ground*(.53+.3*rand()+.052*l),w=9+rand()*38
 for(let h=0;y+h<ground;h+=4){let e=h<24?0:~~((h-24)*.38);box(x-e,y+h,w+2*e,5,f);box(x-e,y+h,3+rand()*3,4,lit);if(rand()>.6)box(x+6,y+h,w*.4,2,lit)}
 box(x-3,y,w+6,4,lit)}
 }
 layer(3)
 box(0,ground,W,H,th.gr[0]);box(0,ground,W,4,th.gr[1]);box(0,ground+4,W,7,th.gr[2])
 for(let i=0;i<W;i+=3){let v=rand();box(i,ground+7,3,v*18,th.gr[3]);if(v>.65)box(i,ground+3,4,4,th.gr[4])}
 for(let i=0;i<W/3;i++)box(rand()*W,ground+15+rand()*(H-ground),rand()*11,2,th.gr[5])
 render()
}
function ridge(shape,x,l){
 const base=.06+.18*Math.abs(2*x/W-1)+.045*Math.sin(x*.034+l*3)+.02*Math.sin(x*.14+l)
 if(shape==='spike')return base+.07*Math.abs((x+l*40)/22%2-1)
 if(shape==='mesa')return Math.round(base*14)/14
 if(shape==='crystal')return base+.13*Math.max(0,1-Math.abs((x+l*31)%37-18)/6)
 if(shape==='city'){const n=Math.floor((x+l*50)/(14+l*4)),v=Math.sin(n*12.9898+l)*43758;return base*.55+.14*(v-Math.floor(v))}
 return base
}
function sprite(k,x,y,s,row=0,flip=false,frame=-1){
 g.save();g.translate(Math.round(x),Math.round(y));if(flip)g.scale(-1,1)
 let f=frame<0?Math.floor(t*(row===1&&!home?18*(k===1?b.enemy:b.player):10)+x*.002)%12:frame
 g.drawImage(art[k],96*f,96*row,96,96,-48*s,-90*s,96*s,96*s);g.restore()
}
function beam(x,y,u,v,color,w){g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
function bar(x,y,w,friendly,value,max,color){
 const left=Math.round(x-w/2),top=Math.round(y),h=Math.max(3,Math.round(S*4))
 w=Math.round(w)
 g.fillStyle='#160e25';g.fillRect(left-1,top-1,w+2,h+2)
 g.fillStyle='#54263e';g.fillRect(left,top,w,h)
 g.fillStyle=color||(friendly?'#4dffc6':'#ff5567');g.fillRect(left,top,Math.round(w*value/max),h)
 if(max>1&&max<=8)for(let i=1;i<max;i++){g.fillStyle='#160e25';g.fillRect(left+Math.round(w*i/max),top,1,h)}
}
function destroyBoss(x,y,elapsed){
 const u=Math.min(1,elapsed/1.35)
 g.save();g.translate(x,y);g.scale(S,S)
 // Split the damaged boss frame into rotating pieces with ballistic trajectories.
 for(let i=0;i<36;i++){
  const dx=(i%6)*16-40,dy=Math.floor(i/6)*16-40
  const spread=1+u*(1.5+Math.sin(i*37)*.8)
  g.save();g.globalAlpha=Math.min(1,(1-u)*2.6)
  g.translate(dx*spread,dy*spread-70*u+165*u*u)
  g.rotate(Math.sin(i*31)*u*6)
  g.drawImage(art[3],dx+40,288+dy+40,16,16,-8,-8,16,16)
  g.restore()
 }
 for(let i=0;i<3;i++){
  const v=(u-i*.13)*2
  if(v<0||v>1)continue
  g.globalAlpha=1-v;g.strokeStyle=['#fff7d5','#ffab36','#ff4d45'][i];g.lineWidth=8*(1-v)+1
  g.beginPath();g.arc(0,0,6+v*81,0,Math.PI*2);g.stroke()
 }
 g.globalAlpha=Math.max(0,1-u*3);g.fillStyle='#fff5af';g.fillRect(-27,-27,54,54)
 for(let i=0;i<50;i++){
  const angle=i*2.4,r=(40+i%9*10)*u
  g.globalAlpha=1-u;g.fillStyle=['#ffdda1','#ff6849','#ffae3e'][i%3]
  g.fillRect(Math.cos(angle)*r,Math.sin(angle)*r+40*u*u,2+i%4,2+i%3)
 }
 g.restore()
}
function hammer(ctx,x,y,size,angle){
 ctx.save();ctx.translate(x,y);ctx.scale(size,size);ctx.rotate(angle)
 const box=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
 box(-5,6,10,39,'#190f2b');box(-3,8,6,35,'#92502f')
 box(-2,9,2,32,'#ffbd43')
 for(let i=0;i<3;i++)box(-4,25+i*5,8,2,'#341934')
 box(-7,41,14,6,'#201532');box(-5,42,10,3,'#ffa947')
 box(-21,-11,42,22,'#170e28');box(-18,-8,36,16,'#794130')
 for(const dx of [-20,11]){
  box(dx,-14,10,28,'#190f2b');box(dx+2,-12,6,24,'#ffa525')
  box(dx+2,-12,6,5,'#fff29c')
 }
 box(-10,-8,21,4,'#ffda67');box(-7,-6,14,14,'#211d3e')
 box(-4,-4,8,8,'#51ecff');box(-2,-2,4,4,'#fff')
 ctx.restore()
}
function hammerStrike(x,y,target,ty,time){
 const {travel,lift,angle}=hammerPose(time)
 const hx=x+(target-x)*travel,hy=y+(ty-y)*travel-lift*25*S
 if(time>.45&&time<1){
  const u=(time-.45)/.55
  g.save();g.globalAlpha=1-u
  g.strokeStyle='#ffbe34';g.lineWidth=5*S
  g.beginPath();g.arc(target,ty,(14+55*u)*S,0,Math.PI*2);g.stroke()
  for(let i=0;i<14;i++){
   const a=i*Math.PI/7,r=(21+47*u)*S,dx=Math.cos(a),dy=Math.sin(a)
   beam(target+dx*r,ty+dy*r,target+dx*(r+12*S),ty+dy*(r+12*S),'#ffef96',3*S)
  }
  g.restore()
 }
 hammer(g,hx,hy,S,angle)
}
function screenRay(x,y,target,ty,time){
 const width=S*(.55+.45*Math.min(1,time*6))*(1+.08*Math.sin(t*40))
 g.save();g.globalAlpha=Math.min(1,(1.55-time)*4)
 g.fillStyle='#ff143d88';g.fillRect(x-22*S,y-12*S,44*S,24*S)
 for(const [w,c] of [[24,'#ff003344'],[14,'#dc002d'],[9,'#ff2448'],[3,'#fff2da']]){
  beam(x,y,target,ty,c,width*w)
 }
 g.fillStyle='#fff';g.fillRect(x-4*S,y-4*S,8*S,8*S)
 g.restore()
}
// Fan titan: spiralling gust plus a crackling arc from its core.
function windGust(x,y,target,ty,time){
 g.save()
 const fade=Math.min(1,time*6,(1.8-time)*4)
 for(let i=0;i<40;i++){
  const u=(time*1.2+i/40)%1,a=i*2.4+time*14,r=(4+u*26)*S
  g.globalAlpha=fade*(1-u*.7);g.fillStyle=i%3?'#8ff3ff':'#fff6dc'
  g.fillRect(x+(target-x)*u+Math.cos(a)*r,y+(ty-y)*u+Math.sin(a)*r,(2+u*4)*S,2*S)
 }
 g.globalAlpha=fade
 for(const [c,w] of [['#8ff3ff',4*S],['#fff',1.5*S]]){
  g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y)
  for(let k=1;k<=8;k++){const u=k/8;g.lineTo(x+(target-x)*u,y+(ty-y)*u+(k<8?Math.sin(k*7+Math.floor(time*20))*12*S:0))}
  g.stroke()
 }
 g.restore()
}
function fireBreath(x,y,target,ty,time){
 g.save()
 const fade=Math.min(1,time*7,(1.7-time)*4)
 for(let i=0;i<55;i++){
  const u=(time*1.4+i/55)%1
  const spread=(5+u*27)*S
  const px=x+(target-x)*u,py=y+(ty-y)*u+Math.sin(i*31+time*12)*spread
  g.globalAlpha=fade*(1-u*.6)
  g.fillStyle=['#ff3420','#ff941d','#ffe67e'][i%3]
  g.beginPath();g.ellipse(px,py,(5+u*9)*S,(3+u*5)*S,0,0,Math.PI*2);g.fill()
 }
 g.globalAlpha=fade;g.fillStyle='#fff3bc';g.fillRect(x-8*S,y-8*S,16*S,16*S)
 g.restore()
}
// Esto: winged pixel speeder that flies from the boss side toward the hero.
function esto(x,y){
 g.save();g.globalAlpha=.35;g.fillStyle='#000';g.fillRect(Math.round(x-18*S),Math.round(y-3*S),Math.round(36*S),Math.round(4*S));g.restore()
 g.save();g.translate(Math.round(x),Math.round(y-55*S+Math.sin(t*6)*6*S));g.scale(1.5*S,1.5*S)
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},flap=Math.round(Math.sin(t*28)*4)
 for(let i=0;i<6;i++)rect(-40-((t*400+i*23)%60),-22+i*4,14+i%3*6,2,i%2?'#ff5a7a88':'#ffd1a088')
 rect(-14,-40+flap,22,10,'#1a0d22');rect(-12,-38+flap,18,6,'#ff7a8a');rect(-10,-38+flap,14,2,'#ffd1d8')
 rect(-22,-30,40,16,'#1a0d22');rect(-20,-28,34,12,'#d8284a');rect(-20,-28,34,3,'#ff7a8a')
 rect(-14,-16-flap,22,8,'#1a0d22');rect(-12,-15-flap,18,5,'#a01838')
 rect(10,-26,12,10,'#1a0d22');rect(12,-24,8,6,'#62fff4');rect(16,-23,3,3,'#fff')
 const plume=8+((t*40|0)%3)*3
 rect(-30,-25,8,8,'#1a0d22');rect(-28,-23,4,4,'#fff3a0')
 rect(-30-plume,-24,plume,6,'#ff9b54');rect(-30-plume*.6,-23,plume*.6,4,'#fff3a0')
 g.restore()
}
function render(){
 g.imageSmoothingEnabled=false;g.save();g.drawImage(bg,0,0)
 for(const {rate,canvas} of layers){
  const shift=home?0:Math.floor(b.distance*rate*S)%W
  g.drawImage(canvas,-shift,0)
  if(shift)g.drawImage(canvas,W-shift,0)
 }
 g.restore()
 let Y=ground,X=W*.72
 for(let i=0;i<24;i++){let x=(W*(i*.173%1)+t*8)%W,y=Y-(t*12+i*25)%(Y*.42);g.fillStyle='#ffca79';g.fillRect(x,y,1,1)}
 if(home){
 sprite(3,W*.156,Y-7*Math.sin(t*2)-8,1.13*S);sprite(titans[save.ally].art,W*.848,Y,1.18*S)
 if(save.ally===1)hammer(g,W*.848-53*S,Y-64*S,S,-.55)
 sprite(1,W*.296,Y+6,.77*S,1);sprite(1,W*.385,Y+5,.59*S,1);sprite(0,W*.64,Y+6,.87*S,0,true);return}
 let titanX=W*.86,bossX=W*.115
 const elapsed=3-b.fx
 const hammering=b.titan.effect==='hammer'&&b.aimedAtBoss
 const delaying=b.hammerKill&&elapsed<.45
 if(b.hp||(delaying&&b.burst))sprite(3,bossX,Y-64*S+Math.sin(t*3)*3,S,b.laser||b.eyeBeam?2:(hammering?elapsed>=.45&&elapsed<.7:b.fx>2.6)||b.shot>1.25?3:0)
 if(b.burst&&!delaying)destroyBoss(bossX,Y-106*S,b.hammerKill?(elapsed-.45)*1.5:1.35-b.burst)
 if(b.fx>0){
 sprite(b.titan.art,titanX,Y-64*S,S,b.flash?3:2)
 const target=b.aimedAtBoss?bossX:W*.35
 const ty=Y-(b.aimedAtBoss?108:36)*S
 if(b.titan.effect==='hammer'){
  hammerStrike(titanX-48*S,Y-125*S,target,ty,elapsed)
 }else if(b.titan.effect==='fire'){
  if(elapsed<1.7)fireBreath(titanX-8*S,Y-110*S,target,ty,elapsed)
 }else if(b.titan.effect==='wind'){
  if(elapsed<1.8)windGust(titanX-28*S,Y-110*S,target,ty,elapsed)
 }else if(b.titan.effect==='redBeam'){
  if(elapsed<1.55){
   const sweep=Math.max(0,(elapsed-.75)/.8)
   screenRay(titanX,Y-110*S,target+sweep*W*.32,ty+(Y-33*S-ty)*sweep,elapsed)
  }
 }else if(b.fx>2.35&&b.aimedAtBoss){
  beam(titanX-40*S,Y-107*S,bossX,ty,b.titan.color,6)
  beam(titanX-40*S,Y-107*S,bossX,ty,'#fff',2)
 }
 if(b.laser)for(let i of [-10,10]){beam(bossX+i*S,Y-113*S,titanX,Y-104*S,'#ff174e',5);beam(bossX+i*S,Y-113*S,titanX,Y-104*S,'#fff4c0',1)}
 for(let i=0;i<3;i++){g.strokeStyle=b.titan.color+'bb';g.lineWidth=2;g.beginPath();g.arc(titanX,Y-87*S,(i*35+t*150)%130,2.1,3.8);g.stroke()}
 }
 let lead=X-W*(.073+b.gap*.0025)
 if(b.hp)bar(bossX,Y-160*S,62*S,false,b.hp,3+b.i)
 if(b.fx)bar(titanX,Y-160*S,62*S,true,b.shield,3)
 const count=Math.min(12,b.n),step=Math.min(27*S,lead/(count+0.6))
 for(let i=count-1;i>=0;i--){
  let x=lead-i*step,y=Y-(i%2)*24*S+Math.sin(t*6+i)*3
  sprite(1,x,y,.65*S,b.slash>.2&&i===0?3:1)
 }
 for(let i=0;i<count;i++){
  const x=lead-i*step,y=Y-(i%2)*24*S-58*S,w=Math.min(19*S,step*1.5)
  bar(x,y,w,false,1,1)
  if(b.armor)bar(x,y-7*S,w,false,b.armor[i],150,'#5dbdff')
 }
 if(b.esto)esto(X-W*(.073+b.esto.gap*.0025),Y)
 heroLift=Math.max(0,Math.min(1,heroLift+(b.air?1:-1)*Math.max(0,t-liftClock)*3.3));liftClock=t
 const lift=heroLift
 const heroY=Y-S*Math.max(b.evading?40:0,lift*(62+Math.sin(t*9)*2))
 const faceLeft=b.slash||b.targeting||b.shot>1.18
 if(b.jetpack){
  g.save();g.translate(X,heroY);g.scale(faceLeft?-S:S,S)
  const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
  rect(-26,-44,15,26,'#130f26');rect(-24,-42,11,20,'#507491')
  rect(-23,-40,4,15,'#91eafa');rect(-25,-24,12,4,'#ff9d44')
  if(b.air){
   const plume=21+Math.floor(7*Math.sin(t*40))
   rect(-24,-19,10,plume,'#009eff');rect(-22,-19,6,plume+5,'#51faff')
   rect(-21,-19,4,plume*.7,'#fff')
   for(let j=0;j<6;j++){
    const a=(t*2+j/6)%1
    rect(-20+Math.sin(j*11)*5,plume-15+a*28,2,3,'#8dfaff')
   }
  }
  g.restore()
 }
 sprite(0,X,heroY,.84*S,b.hurt?3:b.slash?2:b.air?0:b.n?1:0,!!faceLeft,b.slash?Math.floor((.4-b.slash)*29):-1)
 bar(X,heroY-78*S,44*S,true,b.life,MAX_LIFE)
 if(b.jetpack)bar(X,heroY-86*S,44*S,true,b.fuel,FUEL,'#51faff')
 if(b.slash){
  const radius=Math.max(49*S,X-lead)
  g.strokeStyle=b.weapon.color;g.lineWidth=4;g.beginPath();g.arc(X,heroY-35*S,radius,2,4.4);g.stroke()
  beam(X-12*S,heroY-29*S,lead,heroY-40*S,b.weapon.color,3)
  if(b.weapon.effect){
   for(let j=0;j<16;j++){
    const a=j/15,px=X+(lead-X)*a,py=heroY-40*S+Math.sin(j*9+t*25)*13*S
    g.fillStyle=j%2?b.weapon.color:'#fff0b8'
    if(b.weapon.effect==='ice'){
     g.beginPath();g.moveTo(px,py-8*S);g.lineTo(px+4*S,py);g.lineTo(px,py+8*S);g.lineTo(px-4*S,py);g.closePath();g.fill()
    }else{g.beginPath();g.arc(px,py,(2+j%4)*S,0,Math.PI*2);g.fill()}
   }
  }
 }
 if(b.shot>1.18){
  const x=X-22*S,y=heroY-39*S,impact=Y-106*S
  g.save()
  g.globalAlpha=(b.shot-1.18)/.32
  beam(x,y,bossX,impact,'#3481ff',9*S)
  beam(x,y,bossX,impact,'#58faff',5*S)
  beam(x,y,bossX,impact,'#fff',2*S)
  for(let i=0;i<10;i++){
   const a=i*Math.PI/5,r=(1.5-b.shot)*120*S
   beam(bossX+r*Math.cos(a),impact+r*Math.sin(a),bossX+(r+9*S)*Math.cos(a),impact+(r+9*S)*Math.sin(a),'#fff9b4',2*S)
  }
  g.restore()
 }
 if(b.warning||b.eyeBeam){
  g.save()
  if(!b.eyeBeam)g.setLineDash([4,5])
  for(const dx of [-10,10]){
   beam(bossX+dx*S,Y-113*S,X,Y-25*S,b.eyeBeam?'#ff174e':'#ff9579',b.eyeBeam?5:1)
   if(b.eyeBeam)beam(bossX+dx*S,Y-113*S,X,Y-25*S,'#fff4c0',1)
  }
  g.restore()
 }
 if(b.n&&!b.air)for(let j=0;j<7;j++){let z=(t*2+j*.18)%1;g.fillStyle='#efa269';g.fillRect(X-12*S-z*39*S,Y-15*Math.sin(z*3),3,2)}
}
function tone(f){if(mute)return;try{audio??=new AudioContext;audio.resume();let o=audio.createOscillator(),v=audio.createGain();o.type='triangle';o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(f/2,audio.currentTime+.18);v.gain.value=.14;v.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.19);o.connect(v).connect(audio.destination);o.start();o.stop(audio.currentTime+.2)}catch{}}
let save=progress(),saved=true
try{save=progress(JSON.parse(localStorage.getItem('echo-mars')))}catch{saved=false}
function persist(){
 try{localStorage.setItem('echo-mars',JSON.stringify(save));saved=true}catch{saved=false}
}
function shop(team=false){
 const list=team?titans:weapons
 const wallet='<p id="wallet">'+save.coins+' เหรียญ · ชนะรับ 100 เหรียญ</p>'
 dialog('ร้านค้า',wallet+(saved?'':'<p>บันทึกได้เฉพาะรอบนี้</p>'),[close])
 const tabs=document.createElement('div')
 tabs.className='tabs'
 for(const [i,label] of ['อาวุธ','ไททัน'].entries()){
  const tab=document.createElement('button')
  tab.textContent=label
  tab.setAttribute('aria-pressed',String(!!i===team))
  tab.onclick=()=>{$('modal').close();shop(!!i)}
  tabs.append(tab)
 }
 $('info').append(tabs)
 list.forEach((item,id)=>{
  const button=document.createElement('button')
  const owned=(team?save.allies:save.owned).includes(id),active=id===(team?save.ally:save.equipped)
  button.className='item'
  button.disabled=active||(team&&id===3&&!owned)||(!owned&&save.coins<item.cost)
  if(team){
   const icon=document.createElement('canvas')
   icon.width=icon.height=96
   icon.getContext('2d').drawImage(art[item.art],0,0,96,96,0,0,96,96)
   if(item.effect==='hammer')hammer(icon.getContext('2d'),16,36,.8,-.4)
   button.append(icon)
  }
  const desc=team?(item.effect==='hammer'?'ค้อนทุบ · ':item.effect==='redBeam'?'แสงแดง · ':item.effect==='fire'?'พ่นไฟ · ':item.effect==='wind'?'ลมไฟฟ้า · ':'')+'บอส −'+item.boss+' HP · ฝูง '+item.swarm+' ตัว<br>พลังเจาะเกราะ '+item.power:'พลัง '+item.power+' · ระยะ '+item.range+' ม.'
  button.insertAdjacentHTML('beforeend','<span style="color:'+item.color+'">'+item.name+'<small>'+desc+'</small></span><strong>'+(active?'ใช้อยู่':team&&id===3&&!owned?'ฟรีด่าน 6':owned?'เลือก':'ซื้อ '+item.cost+' เหรียญ')+'</strong>')
  button.onclick=()=>{
   if(!(team?pickTitan:purchase)(save,id))return
   persist();tone(720);$('modal').close();shop(team)
  }
  $('info').append(button)
 })
}
$('shop').onclick=()=>shop(true)
function reward(){
 const before=save.rank
 save=award(save,idx,b.score)
 persist()
 return '<p>+100 เหรียญ · มี '+save.coins+' เหรียญ</p>'+(save.rank>before?'<p>เลเวล '+(save.rank+1)+' · วิ่งเร็วขึ้น 2%<br>ลดเวลาชาร์จไททัน 0.5 วินาที</p>':'')+(saved?'':'<p>อุปกรณ์นี้ไม่อนุญาตให้บันทึก</p>')
}
function select(i){if(!unlocked(save,i))return;idx=i;$('rank').textContent='LV '+(1+save.rank)+'  /  '+save.rank+' OF '+levels.length+(save.best[i]?'  /  BEST '+save.best[i]:'');$('level').textContent=levels[i].toUpperCase()+' · '+stageInfo(i).n+(i>=5?' · ARMOR 150':i===0&&!save.jetpack?' · FREE JETPACK':'');Array.from($('stages').children).forEach((x,j)=>{x.disabled=!unlocked(save,j);x.classList.toggle('on',j===i);x.classList.toggle('done',!!save.best[j]);x.setAttribute('aria-pressed',String(j===i))});$('stages').children[i].scrollIntoView({block:'nearest'});tone(450);resize()}
levels.forEach((l,i)=>{let x=document.createElement('button');x.textContent=String(i+1).padStart(2,'0');x.title=l;x.onclick=()=>select(i);$('stages').append(x)})
function screen(menu){home=menu;document.querySelector("main").classList.toggle("playing",!menu);for(let id of ['title','menu','install','shop','save'])$(id).hidden=!menu;for(let id of ['hud','controls','pause'])$(id).hidden=menu;$('brandtext').textContent=home?'KLII IT SKIDIBI':'STAGE '+String(idx+1).padStart(2,'0');resize()}
function start(){
 if(!unlocked(save,idx))return
 const gift=enterStage(save,idx)
 if(gift)persist()
 b=new Battle(idx,save.rank,save.equipped,save.jetpack,save.ally)
 b.gift=gift
 b.microGift=gift&&idx===5
 $('jet').hidden=!b.jetpack
 $('actions').classList.toggle('pilot',b.jetpack)
 hud();screen(false);tone(620)
}
$('jet').onclick=()=>{if(b.fly())tone(760)}
const sides=['enemy','player']
for(const side of sides)$(side).onclick=()=>{b.boost(side);hud()}
function hud(){
 for(const side of sides){
  const button=$(side),label=b[side]+'×'
  button.disabled=!b.n
  if(button.firstElementChild.textContent!==label){
   button.firstElementChild.textContent=label
   button.classList.toggle('fast',b[side]>1)
  }
 }
 let html=[['HP',b.life],['SWARM',b.n],...(b.armor&&b.n?[['ARMOR',b.armor[0]]]:[]),['BOSS',b.hp],['TITAN',b.fx?b.shield:'–'],['SCORE',b.score]].map(([l,n])=>'<div><small>'+l+'</small>'+n+'</div>').join('')
 if($('hud').innerHTML!==html)$('hud').innerHTML=html
 if(b.jetpack){
  const button=$('jet')
  const text=b.flying?'ลงจอด '+Math.ceil(b.fuel)+' วิ':b.fuel<1?'ชาร์จ…':'บิน '+Math.floor(b.fuel)+' วิ'
  if(button.textContent!==text)button.textContent=text
  button.disabled=!b.flying&&b.fuel<1
  button.classList.toggle('flying',b.air>0)
 }
 if(b.aim<=6||b.flying)b.gift=false
 const gift=b.gift
 $('status').classList.toggle('gift',gift)
 const attack=$('strike'),warn=b.warning&&!b.air
 const estoNear=b.esto&&b.esto.gap<=b.weapon.range
 attack.disabled=b.targeting?b.shot>0:warn?b.evading:!!b.slash||!estoNear&&(!b.n||b.gap>b.weapon.range)
 attack.classList.toggle('alert',warn)
 attack.textContent=b.targeting?(b.shot?'ชาร์จ…':'ยิงบอส'):warn?'หลบ!':save.equipped?b.weapon.name:'โจมตี'
 $('ult').disabled=b.cd>0
 $('ult').textContent=b.cd?'ชาร์จ '+Math.ceil(b.cd)+' วิ':save.ally?'เรียก'+b.titan.name:'เรียกไททัน'
 $('status').classList.toggle('danger',warn||!!b.eyeBeam||!!b.esto)
 $('status').textContent=gift?(b.microGift?'ได้รับไททันไมโครเวฟฟรี! กดเรียกได้เลย':'เจ็ตแพ็กฟรี! กดบินแล้วกดยิงบอส'):b.burst?'บอสถูกทำลาย!':b.shot>1?'ยิงโดนบอส −1 HP':b.targeting?'กดยิงบอสขณะบิน · Space':b.eyeBeam?(b.evading?'หลบสำเร็จ!':'โดนเลเซอร์ −'+DAMAGE.laser+' HP'):warn?(b.evading?'กำลังหลบเลเซอร์':'บอสเล็งคุณ! กดหลบใน '+Math.ceil(b.aim)+' วิ'):b.esto&&!b.air?(estoNear?'เอสโตเข้าระยะ! โจมตีเลย':'เอสโตบินพุ่งมา! โจมตีหรือบินหลบ'):b.air?'กำลังบิน · หลบศัตรูและเลเซอร์':b.laser?'บอสยิงเลเซอร์ใส่ไททัน!':!b.n?(b.jetpack?'บินแล้วยิงบอส หรือเรียกไททัน':'เหลือบอส เรียกไททันเข้าต่อสู้'):b.gap<=b.weapon.range?'ศัตรูเข้าระยะแล้ว โจมตีเลย!':'ระยะห่าง '+Math.ceil(b.gap)+' ม. · โจมตีได้ที่ '+b.weapon.range+' ม.'
}
function dialog(title,copy,items){
 b.paused=true;$('heading').textContent=title;$('info').innerHTML=copy;$('options').replaceChildren()
 for(let [name,fn] of items){let x=document.createElement('button');x.textContent=name;x.onclick=()=>{$('modal').close();b.paused=false;fn()};$('options').append(x)}
 $('modal').showModal()
}
const close=['ปิด',()=>{}],again=['เล่นใหม่',start],back=['หน้าหลัก',()=>{select(idx);screen(true)}]
function pause(){if(transition||home||!b.active||$('modal').open)return;dialog('พักเกม','<label>ความเร็วผู้วิ่ง <input id="speed" type="range" min="0" max="100" value="'+b.runner+'"></label><p>ความเร็วฝูงศัตรู '+b.speed+'%</p>',[['เล่นต่อ',()=>{}],again,back]);$('speed').oninput=()=>b.runner=+$('speed').value}
$('modal').oncancel=ev=>{ev.preventDefault();if(!b.win&&!b.lost||home){$('modal').close();b.paused=false}}
// First unlocked stage not yet cleared, else the last unlocked one.
const defaultStage=()=>{const i=levels.findIndex((_,j)=>unlocked(save,j)&&!save.best[j]);return i>=0?i:Math.max(0,levels.findLastIndex((_,j)=>unlocked(save,j)))}
function saveMenu(){
 dialog('บันทึกเกม','<p>'+(saved?'เกมบันทึกอัตโนมัติในเครื่องนี้ทุกครั้งที่ผ่านด่านหรือซื้อของ':'เบราว์เซอร์นี้ไม่อนุญาตให้บันทึก ใช้รหัสเซฟเก็บความคืบหน้าแทน')+'</p><p>ผ่านแล้ว '+save.rank+' / '+levels.length+' ด่าน · '+save.coins+' เหรียญ</p><label>รหัสเซฟ<textarea id="code" rows="3" spellcheck="false"></textarea></label><p id="savemsg" role="status"></p>',[
  ['คัดลอกรหัส',()=>{const c=exportSave(save);navigator.clipboard?.writeText(c).then(()=>dialog('บันทึกเกม','<p>คัดลอกรหัสเซฟแล้ว เก็บไว้วางตอนโหลด</p>',[close]),()=>{saveMenu();$('code').value=c;$('savemsg').textContent='คัดลอกไม่ได้ กดค้างที่รหัสแล้วคัดลอกเอง'})}],
  ['โหลดรหัส',()=>{const next=importSave($('code').value);if(!next){saveMenu();$('savemsg').textContent='รหัสเซฟไม่ถูกต้อง';return}save=next;persist();select(defaultStage());dialog('บันทึกเกม','<p>โหลดเซฟแล้ว · ผ่าน '+save.rank+' ด่าน · '+save.coins+' เหรียญ</p>',[close])}],
  close])
 $('code').value=exportSave(save)
}
$('save').onclick=saveMenu
$('help').onclick=()=>dialog('วิธีเล่น','<p>กดโจมตีเมื่อเข้าระยะอาวุธ กดเร่งแยกฝั่งได้ 3 ระดับ โดนไล่ทันหรือถูกเลเซอร์จะเสียเลือด ผู้เล่นมีเลือด 200 (โดนฝูงไล่ทัน −60, เลเซอร์ −80, เอสโต −50)</p><p>เมื่อเห็นเส้นประแดง กดหลบภายใน 2 วินาที หรือเรียกไททันมารับเลเซอร์แทน</p><p>เลือกไททันได้ทีละตัวที่ร้านค้า ไททันกล้องโจมตีบอส 2 หน่วย ไททันทีวีโจมตีบอส 3 หน่วย ไททันไมโครเวฟพ่นไฟโจมตีบอส 5 หน่วย ไททันพัดลมเป่าลมไฟฟ้าโจมตีบอส 4 หน่วยและกวาดศัตรู 75 ตัว ทั้งคู่กวาดศัตรู 50 ตัว ด่าน 6 ไททันทุกตัวโจมตีเกราะ 50 ตัวแรก ไททันทีวีทำลายเกราะได้ในครั้งเดียว</p><p>เข้าด่าน 1 รับเจ็ตแพ็กฟรี กดบินหรือ J แล้วกด “ยิงบอส” หรือ Space ยิงได้ทุก 1.5 วินาที บอสเสียพลังครั้งละ 1 หน่วย กดบินอีกครั้งเพื่อลงจอด พลังงานบินสูงสุด 6 วินาที (แถบสีฟ้าเหนือหัว) ชาร์จคืนเองตอนอยู่บนพื้น ระหว่างบินจะหลบฝูงศัตรู เลเซอร์ และเอสโตได้</p><p>ตั้งแต่ด่าน 3 จะมีเอสโต ศัตรูบินเร็วมากที่โผล่มาเป็นระยะ ฟันเมื่อเข้าระยะ (+300) บินหลบ หรือเรียกไททันกำจัด ถ้าปล่อยให้ชนจะเสีย 50 HP</p><p>ชนะรับ 100 เหรียญ ซื้ออาวุธได้ที่หน้าหลัก</p><p>Space โจมตีหรือหลบ · T ไททัน · P พัก</p>',[close])
$('pause').onclick=pause;$('play').onclick=start
$('sound').onclick=()=>{mute=!mute;$('waves').setAttribute('d',mute?'M16 9l6 6m0-6-6 6':'M16 8q4 4 0 8m3-11q7 7 0 14');tone(650)}
$('strike').onclick=()=>{if(b.warning&&!b.air?b.dodge():b.hit())tone(b.shot?950:290)};$('ult').onclick=()=>{if(b.summon())tone(155)}
addEventListener('keydown',e=>{if(transition||e.repeat||$('modal').open||home)return;if(['Space','KeyT','KeyP','KeyJ'].includes(e.code)){e.preventDefault();$({Space:'strike',KeyT:'ult',KeyP:'pause',KeyJ:'jet'}[e.code]).click()}})
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptInstall=e})
$('install').onclick=()=>{if(promptInstall){promptInstall.prompt();promptInstall=null}else dialog('ติดตั้งเกม','<p>iPhone และ iPad เปิดเกมใน Safari กดแชร์ แล้วเลือก “เพิ่มไปยังหน้าจอโฮม”</p><p>Android และคอมพิวเตอร์ เปิดเมนูเบราว์เซอร์แล้วเลือกติดตั้งแอป หากอุปกรณ์รองรับ</p>',[close])}
let pendingResize
function scheduleResize(){
 cancelAnimationFrame(pendingResize)
 pendingResize=requestAnimationFrame(resize)
}
addEventListener('resize',scheduleResize)
if('ResizeObserver' in window){
 const observer=new ResizeObserver(scheduleResize)
 for(const id of ['screen','menu','title','hud','controls'])observer.observe($(id))
}
document.fonts.ready.then(scheduleResize)
select(defaultStage());screen(true)
function clearStage(){
 transition={stage:idx,elapsed:0,score:b.score,bonus:reward(),revealed:false}
 $('controls').style.visibility='hidden'
 document.querySelector('header').inert=true
 b.eyeBeam=0;b.evading=false
 tone(85)
}
function advance(dt){
 const tr=transition
 tr.elapsed+=dt
 const {phase,opacity,next}=stageFrame(tr.stage,tr.elapsed)
 if(!tr.revealed)for(const key of ['fx','burst','shot'])b[key]=Math.max(0,b[key]-dt)
 if(phase==='burst')return
 const fade=$('fade')
 fade.hidden=false;fade.style.opacity=opacity
 if(phase==='title'&&!tr.revealed){
  tr.revealed=true
  const title=next===null?'MISSION CLEAR':levels[next].toUpperCase()
  const label=next===null?'ผ่านด่านที่ '+levels.length:'ด่านที่ '+(next+1)+' / '+levels.length
  fade.innerHTML='<div><small>'+label+'</small><strong>'+title+'</strong><hr><p>ผ่านด่าน '+(tr.stage+1)+' · '+tr.score+' คะแนน</p>'+tr.bonus+'</div>'
  if(next!==null){select(next);start()}
  else{b.fx=0;tone(900)}
 }
 if(phase!=='done')return
 fade.hidden=true;fade.replaceChildren();$('controls').style.visibility=''
 document.querySelector('header').inert=false
 transition=null
 if(next===null)dialog(save.rank===levels.length?'พิชิตครบ '+levels.length+' ด่าน!':'ผ่านด่านสุดท้ายแล้ว','<p>'+tr.score+' คะแนน</p>'+tr.bonus,[again,back])
}
kontra.GameLoop({update(dt){
 if(b.paused||document.hidden)return
 t+=dt
 if(home)return
 if(transition){advance(dt);return}
 b.tick(dt);hud()
 if(b.win)clearStage()
 else if(b.lost){tone(100);dialog('พลังหมดแล้ว','<p>'+b.score+' คะแนน</p>',[again,back])}
},render}).start()
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
