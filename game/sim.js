// The rules of the game, with no drawing in it, so a test can play it thousands of times faster than a person.
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i))
export const MAPS={
 street:{x:12.4,z0:-62,z1:14,start:[0,9],door:[0,-60],c:[...range(5,i=>[-7.9,6-i*17,.6]),...range(4,i=>[7.9,-2-i*17,.6]),...range(4,i=>[-11.6,-11-i*17,.8]),...range(4,i=>[11.6,-17-i*17,.8]),[-8.4,-8,.7],[8.4,-12,.7],[8.2,-6,.6]],b:[[5,-13,2.1,4.4],[-5,-30,2.1,4.4],[5,-41,2.1,4.4]],lights:[[0,0],[-6,-14],[6,-24],[-3,-39],[6,-51]]},
 plaza:{x:20,z0:-27,z1:18,start:[0,13],door:[0,-25],c:[[-13,-24,.9],[13,-24,.9],[-13,-4,.9],[13,-4,.9],[-9,-12,.6],[9,-12,.6]],b:[[0,-16,4.6,2.6],[-10,-6,2.6,1],[10,-6,2.6,1]],lights:[[0,2],[-15,8],[15,8],[-15,-15],[15,-15]]},
 shrine:{x:10,z0:-38,z1:8,start:[0,5],door:[0,-36.5],c:[...[-13,-27].flatMap(z=>[[-6.3,z,1],[6.3,z,1]]),...range(5,i=>[-6.9,3-i*9,.9]),...range(5,i=>[6.9,3-i*9,.9])],b:[],lights:[[0,-3],[-5,-19.5],[5,-19.5],[0,-31]]},
 school:{x:9,z0:-30.5,z1:7,start:[0,4],door:[0,-30],c:[],b:[[-4,-8,1.3,1.3],[4.4,-16,1.3,1.3],[-3.6,-23,1.3,1.3]],lights:[[0,-3],[5.5,-10],[-5,-15.5],[3,-24]]}}
export const LIGHT=4.6,HERO=11.5
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const D=Math.hypot,cl=(v,a,b)=>Math.min(b,Math.max(a,v))
// keeps a round body out of walls and things; says if it touched one
export function solve(m,p,r){let hit=false;for(const [x,z,q] of m.c){const dx=p.x-x,dz=p.z-z,d=D(dx,dz)||1e-3,k=q+r;if(d<k){p.x=x+dx/d*k;p.z=z+dz/d*k;hit=true}}for(const [x,z,w,h] of m.b){const dx=p.x-x,dz=p.z-z,ox=w+r-Math.abs(dx),oz=h+r-Math.abs(dz);if(ox>0&&oz>0){hit=true;if(ox<oz)p.x=x+(dx<0?-1:1)*(w+r);else p.z=z+(dz<0?-1:1)*(h+r)}}p.x=cl(p.x,-m.x+r,m.x-r);p.z=cl(p.z,m.z0+r,m.z1-r);return hit}
export function begin(R,night=0,hearts=3,seed=1){const m=MAPS[R.place],rand=rng(seed*77+night*13+5),s={R,m,rand,night,hearts,t:0,state:'play',hero:{x:m.start[0],z:m.start[1],y:0,vy:0,vx:0,vz:0,a:Math.PI,safe:2,run:0,fast:0},items:[],hunters:[],door:null,cool:0,burst:0,still:0,eye:{on:0,next:6.5,warn:0},lights:R.rule==='lamp'?m.lights.map(([x,z])=>({x,z,left:5,dark:0})):[],ev:[]}
 const free=(x,z,r)=>{const p={x,z};solve(m,p,r);return D(p.x-x,p.z-z)<.01},n=Math.min(12,R.count+night*2)
 for(let i=0;i<n;i++){let best=null,bd=-1;for(let k=0;k<30;k++){const x=(rand()*2-1)*(m.x-2),z=m.z0+4+rand()*(m.z1-m.z0-10);if(!free(x,z,1.6)||D(x-s.hero.x,z-s.hero.z)<6)continue;const d=Math.min(12,...s.items.map(q=>D(q.x-x,q.z-z)));if(d>bd){bd=d;best={x,z,got:false}}}if(best)s.items.push(best)}
 const h=R.hunters+night;for(let i=0;i<h;i++){const z=m.z0+4+(m.z1-m.z0)*.28*(i/Math.max(1,h)),p={x:(i%2?1:-1)*(m.x*.55)*(h>1?1:.2),z,a:0,stun:1.2+i*.5,side:i%2?1:-1,slip:0,move:0,i};solve(m,p,1.3);s.hunters.push(p)}
 return s}
const hurt=(s,why)=>{const h=s.hero;if(h.safe>0)return;s.hearts--;h.safe=2.6;s.ev.push({k:'hurt',why});if(s.hearts<=0){s.state='lose';s.ev.push({k:'lose'})}for(const q of s.hunters){const dx=q.x-h.x,dz=q.z-h.z,d=D(dx,dz)||1;if(d<15){q.x=h.x+dx/d*15;q.z=h.z+dz/d*15;solve(s.m,q,1.3)}q.stun=Math.max(q.stun,1.6)}}
// input: mx,mz = where to go (length 0 to 1), jump, power, yaw = where the player looks, half = how far to each side they see
export function step(s,dt,I){if(s.state!=='play')return s;const {m,R,hero:h}=s;s.t+=dt;h.safe-=dt;s.cool-=dt;s.burst-=dt;s.still-=dt;h.fast-=dt
 const l=D(I.mx,I.mz),k=l>1?1/l:1,sp=HERO*(h.fast>0?2.1:1),f=1-Math.exp(-dt*14);h.vx+=(I.mx*k*sp-h.vx)*f;h.vz+=(I.mz*k*sp-h.vz)*f;h.x+=h.vx*dt;h.z+=h.vz*dt;solve(m,h,.95);h.run=D(h.vx,h.vz)
 if(h.run>.8){const a=Math.atan2(h.vx,h.vz);let q=(a-h.a+Math.PI*3)%(Math.PI*2)-Math.PI;h.a+=q*(1-Math.exp(-dt*13))}
 if(I.jump&&h.y===0){h.vy=15;s.ev.push({k:'jump'})}h.vy-=42*dt;h.y=Math.max(0,h.y+h.vy*dt);if(h.y===0)h.vy=0
 if(I.power&&s.cool<=0){s.cool=R.power==='dash'?5:8;s.burst=1.5;s.ev.push({k:'power'});if(R.power==='dash')h.fast=.5;else if(R.power==='freeze')s.still=3;else for(const q of s.hunters){const dx=q.x-h.x,dz=q.z-h.z,d=D(dx,dz)||1;if(d<13){q.kx=dx/d*34;q.kz=dz/d*34;q.stun=2.6}}}
 const E=s.eye;if(R.rule==='eye'){if(E.on>0){E.on-=dt;E.age+=dt;if(E.age>.35&&(h.run>1.2||h.y>0)&&h.safe<=0){hurt(s,'eye');E.on=0}if(E.on<=0){E.on=0;E.next=5.2-s.night*.5+s.rand()*2.6;s.ev.push({k:'eyeclose'})}}else{E.next-=dt;if(E.next<1.4&&!E.warn){E.warn=1;s.ev.push({k:'warn'})}if(E.next<=0){E.on=2.3;E.age=0;E.warn=0;s.ev.push({k:'eyeopen'})}}}
 for(const q of s.lights){const on=q.dark<=0;if(!on){q.dark-=dt;if(q.dark<=0){q.left=5;s.ev.push({k:'light'})}}else if(D(h.x-q.x,h.z-q.z)<LIGHT){q.left-=dt;if(q.left<=0){q.dark=7;s.ev.push({k:'dark'})}}else q.left=Math.min(5,q.left+dt*.5)}
 const lit=s.lights.find(q=>q.dark<=0&&D(h.x-q.x,h.z-q.z)<LIGHT);s.lit=!!lit
 const base=(6.2+R.speed*.95)*(1+s.night*.06)*(R.rule==='look'?1.25:1)
 for(const q of s.hunters){q.stun-=dt;q.slip-=dt;q.move=0;if(q.kx||q.kz){q.x+=q.kx*dt;q.z+=q.kz*dt;const g=Math.exp(-dt*5);q.kx*=g;q.kz*=g;if(D(q.kx,q.kz)<1)q.kx=q.kz=0;solve(m,q,1.3)}
  let dx=h.x-q.x,dz=h.z-q.z;const d=D(dx,dz)||1;q.seen=false;if(R.rule==='look'){let a=Math.atan2(q.x-h.x,q.z-h.z)-I.yaw;a=Math.abs((a+Math.PI*5)%(Math.PI*2)-Math.PI);q.seen=a<I.half}
  if(q.stun>0||s.still>0||E.on>0||q.seen){}
  else if(lit&&D(q.x-lit.x,q.z-lit.z)<LIGHT+2.4){const ax=q.x-lit.x,az=q.z-lit.z,e=D(ax,az)||1;q.x+=(-az/e*q.side*.5+ax/e*(LIGHT+2.3-e))*base*.5*dt;q.z+=(ax/e*q.side*.5+az/e*(LIGHT+2.3-e))*base*.5*dt;q.move=base*.4;solve(m,q,1.3)}
  else{dx/=d;dz/=d;for(const o of s.hunters)if(o!==q){const ox=q.x-o.x,oz=q.z-o.z,e=D(ox,oz)||1;if(e<5){dx+=ox/e*(5-e)*.22;dz+=oz/e*(5-e)*.22}}if(q.slip>0){const t=dx;dx=dx*.25-dz*q.side;dz=dz*.25+t*q.side}for(const o of s.lights)if(o.dark<=0){const ox=q.x-o.x,oz=q.z-o.z,e=D(ox,oz)||1;if(e<LIGHT+2.2){dx=ox/e-oz/e*q.side;dz=oz/e+ox/e*q.side}}
   const e=D(dx,dz)||1,px=q.x,pz=q.z;q.x+=dx/e*base*dt;q.z+=dz/e*base*dt;const hit=solve(m,q,1.3);q.move=base;if(hit&&D(q.x-px,q.z-pz)<base*dt*.6&&q.slip<=0){q.slip=.7;if(s.rand()<.3)q.side*=-1}}
  if(q.move||q.kx){let a=Math.atan2(h.x-q.x,h.z-q.z),w=(a-q.a+Math.PI*5)%(Math.PI*2)-Math.PI;q.a+=w*(1-Math.exp(-dt*9))}
  if(D(h.x-q.x,h.z-q.z)<2.15&&h.safe<=0&&q.stun<=0&&s.still<=0&&E.on<=0&&!(s.lit))hurt(s,'touch')
  if(s.state!=='play')return s}
 let left=0;for(const q of s.items)if(!q.got){if(D(h.x-q.x,h.z-q.z)<2.1){q.got=true;s.ev.push({k:'item',x:q.x,z:q.z})}else left++}s.left=left
 if(!left&&!s.door){s.door={x:m.door[0],z:m.door[1]};s.ev.push({k:'door'})}
 if(s.door&&D(h.x-s.door.x,h.z-s.door.z)<3){s.state=s.night>=2?'win':'next';s.ev.push({k:s.state})}
 return s}
// A careful robot player. Used by the test and by "watch it play".
export function bot(s,mem={}){const {hero:h,m,R}=s,I={mx:0,mz:0,jump:false,power:false,yaw:mem.yaw??Math.PI,half:1};const goal=s.door||s.items.filter(q=>!q.got).map(q=>{const near=Math.min(99,...s.hunters.map(g=>D(g.x-q.x,g.z-q.z)));return {x:q.x,z:q.z,w:D(q.x-h.x,q.z-h.z)+(near<9&&R.rule!=='look'?(9-near)*4:0)}}).sort((a,b)=>a.w-b.w)[0]
 const E=s.eye;if(R.rule==='eye'&&(E.on>0||E.next<.3)){return I}
 const close=Math.min(99,...s.hunters.map(g=>D(g.x-h.x,g.z-h.z)));let bx=0,bz=0,bs=-1e9;for(let i=0;i<24;i++){const a=i/24*Math.PI*2,dx=Math.sin(a),dz=Math.cos(a);let v=0,blocked=false;const p={x:h.x,z:h.z};for(let k=1;k<=6;k++){p.x+=dx*1.6;p.z+=dz*1.6;const q={...p};if(solve(m,q,1)){if(k<=2)blocked=true;else break}for(const g of s.hunters){const e=D(g.x-p.x,g.z-p.z),soft=g.stun>.4||s.still>.4||g.seen,rad=soft?3:7;if(e<rad)v-=(rad-e)*(soft?2.5:2.6)/(1+k*.15)}p.x=q.x;p.z=q.z}if(blocked)v-=40;if(goal){v+=(D(goal.x-h.x,goal.z-h.z)-D(goal.x-p.x,goal.z-p.z))*1.1;const e=D(goal.x-h.x,goal.z-h.z);if(e<9&&(dx*(goal.x-h.x)+dz*(goal.z-h.z))/e>.95)v+=8}v+=(dx*(mem.x||0)+dz*(mem.z||0))*1.4;if(v>bs){bs=v;bx=dx;bz=dz}}
 mem.x=bx;mem.z=bz;I.mx=bx;I.mz=bz;const near=s.hunters.filter(g=>g.stun<=0).map(g=>D(g.x-h.x,g.z-h.z)).sort((a,b)=>a-b)[0]??99;I.power=near<7.5&&s.cool<=0
 if(R.rule==='look'){const g=s.hunters.slice().sort((a,b)=>D(a.x-h.x,a.z-h.z)-D(b.x-h.x,b.z-h.z))[0];mem.yaw=D(g.x-h.x,g.z-h.z)<16?Math.atan2(g.x-h.x,g.z-h.z):Math.atan2(bx,bz)}else{const a=Math.atan2(bx,bz),y=mem.yaw??Math.PI,w=(a-y+Math.PI*5)%(Math.PI*2)-Math.PI;mem.yaw=y+w*.02}I.yaw=mem.yaw;return I}
