export const levels=['Dust Outpost','Crater Gate','Ember Ridge','Solar Rift','Iron Caldera','Echo Siege','Frozen Signal','Neon Harbor','Storm Factory','Crystal Vault','Reactor Core','Final Eclipse',
 'Ash Canyon','Void Gate','Nova Spire','Rust Harbor','Ghost Relay','Cobalt Deep','Thunder Mesa','Obsidian Ring','Plasma Falls','Scarlet Dunes','Silent Array','Hollow Moon','Iron Tempest','Solar Forge','Lunar Vault','Cinder Peak','Static Field','Quartz Maze','Echo Abyss','Magma Throne','Glacier Core','Neon Spire','Rift Canyon','Shadow Dock','Pulse Tower','Crimson Gate','Storm Crown','Titan Graveyard','Comet Trail','Sonic Ruins','Prism Citadel','Dark Signal','Meteor Bay','Zenith Wall','Phantom Works','Inferno Rift','Last Signal','Omega Throne']
// Stages 13-50 grow slower than 1-12 so they stay winnable.
export function stageInfo(i){
 const late=Math.max(0,i-11)
 return {n:late?300+10*late:25*(i+1),hp:late?14+Math.floor(late/2):3+i,speed:late?135+late*.5:80+i*5}
}
export const weapons=[
 {name:'มีดแสง',cost:0,power:50,range:35,color:'#ffefad'},
 {name:'ดาบพลาสมา',cost:100,power:100,range:50,color:'#41ffff'},
 {name:'ดาบสุริยะ',cost:300,power:150,range:65,color:'#ff8045'},
 {name:'ดาบแห่งลาวา',cost:400,power:200,range:65,color:'#ff6524',effect:'lava'},
 {name:'ดาบแห่งน้ำแข็ง',cost:400,power:150,range:85,color:'#95edff',effect:'ice'}
]
export const FUEL=6
// Player HP and damage per source.
export const MAX_LIFE=200,DAMAGE={laser:80,swarm:60,esto:50}
export const titans=[
 {name:'ไททันเสียง',cost:0,art:2,color:'#60f7ff',boss:1,swarm:25,power:100},
 {name:'ไททันกล้อง',cost:200,art:4,effect:'hammer',color:'#ffca54',boss:2,swarm:25,power:100},
 {name:'ไททันทีวี',cost:300,art:5,effect:'redBeam',color:'#ff2448',boss:3,swarm:50,power:150},
 {name:'ไททันไมโครเวฟ',cost:0,art:6,effect:'fire',color:'#ffaa24',boss:5,swarm:50,power:150},
 {name:'ไททันพัดลม',cost:600,art:7,effect:'wind',color:'#8ff3ff',boss:4,swarm:75,power:200}
]
function unlock(save,id,list,owned,slot){
 const item=list[id]
 if(!Number.isInteger(id)||!item)return false
 if(!owned.includes(id)){
  if(save.coins<item.cost)return false
  save.coins-=item.cost
  owned.push(id)
 }
 save[slot]=id
 return true
}
export const purchase=(save,id)=>unlock(save,id,weapons,save.owned,'equipped')
export const pickTitan=(save,id)=>id===3&&!save.allies.includes(3)?false:unlock(save,id,titans,save.allies,'ally')
export class Battle{
 constructor(i,rank=0,equipped=0,jetpack=false,ally=0){
 this.titan=titans[ally]||titans[0]
 this.jetpack=jetpack;this.air=0;this.fuel=FUEL;this.flying=false;this.shot=0;this.burst=0
 this.weapon=weapons[equipped]||weapons[0]
 const info=stageInfo(i)
 this.armor=i>=5?Array(info.n).fill(150):null
 this.esto=null;this.estoT=i>=2?12:Infinity
 this.distance=0;this.aim=9;this.eyeBeam=0;this.evading=false
 this.rank=rank;Object.assign(this,{i,n:info.n,hp:info.hp,shield:3,life:MAX_LIFE,player:1,enemy:1,hurt:0,gap:100,speed:info.speed,runner:65+2*rank,score:0,cd:0,fx:0,slash:0,flash:0,paused:false,lost:false})}
 // Flight: toggle on/off; fuel drains while airborne and refills on the ground.
 fly(){
  if(!this.active||!this.jetpack)return false
  if(this.flying){this.flying=false;this.air=0;return true}
  if(this.fuel<1)return false
  this.flying=true;this.air=this.fuel
  return true
 }
 boost(side){
  if(!this.active||!this.n||!['player','enemy'].includes(side))return
  this[side]=this[side]===1.5?1:this[side]+.25
 }
 get win(){return !this.n&&!this.hp}
 get active(){return !this.paused&&!this.lost&&!this.win}
 get laser(){return this.hp>0&&this.fx<=2.3&&this.fx>.8}
 get warning(){return this.hp>0&&this.aim<=2&&!this.fx}
 dodge(){
  if(!this.active||!this.warning||this.evading)return false
  this.evading=true
  return true
 }
 damage(count,power){
  for(let j=Math.min(count,this.n)-1;j>=0;j--){
   if(this.armor){
    this.armor[j]-=power
    if(this.armor[j]>0)continue
    this.armor.splice(j,1)
   }
   this.n--;this.score+=100
  }
 }
 // Esto: a lone fast runner from the enemy side. Hit it in range, fly over it, or summon a titan.
 get estoSpeed(){return 90+Math.min(this.i,20)*5}
 harm(amount){this.life=Math.max(0,this.life-amount);this.hurt=.35;if(!this.life)this.lost=true}
 get targeting(){return this.air>0&&this.hp>0}
 damageBoss(){
  if(!this.hp)return
  this.score+=1000
  if(--this.hp===0){this.burst=1.35;this.eyeBeam=0}
 }
 hit(){
 if(!this.active)return false
 if(this.targeting){
  if(this.shot>0)return false
  this.shot=1.5;this.damageBoss()
  return true
 }
 if(this.esto&&this.esto.gap<=this.weapon.range&&!this.slash){this.esto=null;this.score+=300;this.slash=.4;return true}
 if(!this.n||this.gap>this.weapon.range||this.slash>0)return false
 this.damage(1,this.weapon.power);this.slash=.4;this.gap+=12;return true}
 summon(){if(!this.active||this.cd>0)return false
 this.aimedAtBoss=this.hp>0
 if(this.esto){this.esto=null;this.score+=300}
 this.damage(this.armor?50:this.titan.swarm,this.titan.power)
 for(let i=0;i<this.titan.boss;i++)this.damageBoss()
 this.hammerKill=this.titan.effect==='hammer'&&this.aimedAtBoss&&!this.hp
 this.fx=3;this.cd=Math.max(3,8-this.rank*.5);this.shield=3;if(this.n)this.gap=Math.min(200,this.gap+35);return true}
 tick(dt){if(!this.active)return
 const flying=Math.min(dt,this.air)
 this.distance+=this.runner*this.player*dt+75*flying
 let prev=this.fx
 for(let k of ['shot','burst','air','cd','fx','slash','flash','hurt','eyeBeam'])this[k]=Math.max(0,this[k]-dt)
 if(this.flying){this.fuel=this.air;if(!this.air)this.flying=false}
 else this.fuel=Math.min(FUEL,this.fuel+.5*dt)
 if(this.hp&&prev>2.3&&this.fx<=2.3){this.shield--;this.flash=.26}
 if(this.hp){
  this.aim-=dt
  if(this.aim<=0){
   if(!prev||prev<this.aim+dt){
    this.eyeBeam=.48
    if(flying>0&&flying>=this.aim+dt)this.evading=true
    if(!this.evading)this.harm(DAMAGE.laser)
   }
   this.aim+=16
  }
 }
 if(!this.eyeBeam&&!this.warning)this.evading=false
 if(!this.lost){
  if(this.esto){
   if(flying>0&&this.esto.gap<40)this.esto=null
   else if((this.esto.gap-=this.estoSpeed*this.enemy*dt)<=0){this.esto=null;this.harm(DAMAGE.esto)}
  }else if((this.estoT-=dt)<=0){this.esto={gap:200};this.estoT=Math.max(6,12-this.i*.5)}
 }
 if(this.n&&!this.lost){
  this.gap=Math.min(200,this.gap+30*flying+(this.runner*this.player-this.speed*this.enemy)*.4*(dt-flying))
  while(this.gap<=0&&this.life){
   this.harm(DAMAGE.swarm)
   if(this.life)this.gap+=45
   else{this.gap=0;this.lost=true}
  }
 }
 }
}
export function progress(raw){
 const best=levels.map((_,i)=>Number.isSafeInteger(raw?.best?.[i])&&raw.best[i]>0?raw.best[i]:0)
 const rank=best.filter(Boolean).length
 const owned=weapons.map((_,i)=>i).filter(i=>i===0||Array.isArray(raw?.owned)&&raw.owned.includes(i))
 const equipped=owned.includes(raw?.equipped)?raw.equipped:0
 const coins=Number.isSafeInteger(raw?.coins)&&raw.coins>=0?raw.coins:100+100*rank
 const jetpack=raw?.jetpack===true||best[0]>0
 const allies=titans.map((_,i)=>i).filter(i=>i===0||Array.isArray(raw?.allies)&&raw.allies.includes(i))
 if(best[5]&&!allies.includes(3))allies.push(3)
 const ally=allies.includes(raw?.ally)?raw.ally:0
 return {best,rank,owned,equipped,coins,jetpack,allies,ally}
}
export function enterStage(save,index){
 if(index===5&&!save.allies.includes(3)){save.allies.push(3);save.ally=3;return true}
 if(index!==0||save.jetpack)return false
 save.jetpack=true
 return true
}
export function award(raw,i,score){
 const result=progress(raw)
 result.coins+=100
 result.best[i]=Math.max(result.best[i],score)
 return progress(result)
}

// Keep the next battle frozen until the new scene is fully visible.
export function stageFrame(stage,time){
 const next=stage+1<levels.length?stage+1:null
 if(time<1.35)return {phase:'burst',opacity:0,next}
 if(time<1.95)return {phase:'out',opacity:(time-1.35)/.6,next}
 if(time<3.75)return {phase:'title',opacity:1,next}
 if(time<4.45)return {phase:'in',opacity:(4.45-time)/.7,next}
 return {phase:'done',opacity:0,next}
}

// Layout in CSS pixels, before scaling the pixel-art canvas.
export function sceneLayout(width,height,top,bottom,menu){
 const portrait=height>width
 const floor=Math.min(height*(portrait?.68:.72),height-bottom-14)
 const size=Math.max(.1,Math.min(width/(portrait?414:485),height/315,
  (floor-top-(menu?17:7))/(menu?112:161)))
 return {floor,size}
}

export function hammerPose(elapsed){
 const travel=Math.max(0,Math.min(1,elapsed/.45,(1.2-elapsed)/.6))
 return {travel,lift:4*travel*(1-travel),angle:-.55-travel*(Math.PI*2-.55)}
}

export const unlocked=(save,i)=>Number.isInteger(i)&&i>=0&&i<levels.length&&(i<6||save.best[5]>0)&&(i<12||save.best[11]>0)
// Portable save code so progress can move between browsers or devices.
export const exportSave=save=>'KIS1:'+btoa(JSON.stringify(progress(save)))
export function importSave(code){
 try{
  if(typeof code!=='string'||!code.trim().startsWith('KIS1:'))return null
  return progress(JSON.parse(atob(code.trim().slice(5))))
 }catch{return null}
}
