import {HEROES,HUNTERS,PLACES,SKIES,RULES,POWERS,ITEMS,COLORS,EXAMPLES,FACES,clean,pack,unpack,readAnswer,prompt} from './recipe.js'
import {begin,step,bot} from './sim.js'
import {hit,used,gate,ask} from '../review.js'
import * as snd from './sound.js'
const $=i=>document.getElementById(i),stage=$('stage'),cv=$('view'),SW={purple:'#9a3dff',blue:'#2f9bff',red:'#ff2a3a',gold:'#ffb81f',green:'#2fe07a',white:'#dfe9ff'},SETS={hero:HEROES,hunter:HUNTERS,place:PLACES,sky:SKIES,rule:RULES,power:POWERS,item:ITEMS,color:COLORS}
let V,R,s=null,mode='title',t=0,best=0,noteT=0,clear=0,got=0
const shared=location.hash.startsWith('#g=')?unpack(location.hash.slice(3)):null;let kept=null;try{kept=JSON.parse(localStorage.spiritplay||'null')}catch{}R=shared||(kept?clean(kept):clean(EXAMPLES[0]))
// ---------- the maker
const boxOf=k=>$(k==='power'?'power_':k)
for(const [k,o] of Object.entries(SETS))for(const [v,n] of Object.entries(o)){const b=document.createElement('button');b.type='button';b.dataset.v=v;if(k==='hero'||k==='hunter'){const f=document.createElement('span');f.className='face';f.style.backgroundPosition=`${FACES.indexOf(v)/(FACES.length-1)*100}% 0`;b.append(f,n)}else if(Array.isArray(n)){const h=document.createElement('b');h.textContent=n[0];b.append(h,n[1])}else{if(k==='color'){const i=document.createElement('i');i.style.background=SW[v];b.append(i)}b.append(n)}b.onclick=()=>change({[k]:v});boxOf(k).append(b)}
function show(){for(const k in SETS)for(const b of boxOf(k).children)b.setAttribute('aria-pressed',b.dataset.v===R[k]);for(const k of ['count','hunters','speed']){$(k).value=R[k];$(k).nextElementSibling.textContent=R[k]}for(const k of ['title','start','win','lose'])if(document.activeElement!==$(k))$(k).value=R[k]
 $('ctitle').textContent=R.title;$('cline').textContent=R.start;$('crule').textContent=`${RULES[R.rule][0]}. ${RULES[R.rule][1]}`;$('keys').textContent=matchMedia('(pointer:fine)').matches?`Move: W A S D or arrow keys. Look: drag the mouse. Jump: Space. ${POWERS[R.power][0]}: E.`:'Move with the left circle. Drag the picture to look around.';$('pname').textContent=POWERS[R.power][0]+(matchMedia('(pointer:fine)').matches?' (E)':'')}
const seen=r=>[r.hero,r.hunter,r.place,r.sky,r.rule,r.item,r.color,r.hunters].join()
function change(o,said=''){const was=seen(R);R=clean({...R,...o});try{localStorage.spiritplay=JSON.stringify(R)}catch{}if(location.hash)history.replaceState(null,'',location.pathname);show();$('said').textContent=said;if(V&&was!==seen(R))scene()}
// shows the chosen game behind the title; the old picture stays until the new one is ready
let fresh=false,dirty=2;async function scene(){fresh=false;V.use(R);if(await V.prep()){fresh=true;dirty=2;sum=n=0;stage.classList.add('live');V.faces()}}
for(const k of ['count','hunters','speed','title','start','win','lose'])$(k).oninput=e=>change({[k]:e.target.value})
for(const k of ['title','start','win','lose'])$(k).onblur=show
let ex=0;$('dice').onclick=()=>{ex++;const any=o=>{const k=Object.keys(o);return k[Math.random()*k.length|0]};if(ex<EXAMPLES.length)change(EXAMPLES[ex]);else{const o={};for(const k in SETS)o[k]=any(SETS[k]);while(o.hunter===o.hero)o.hunter=any(HUNTERS);change(o)}stage.scrollIntoView({block:'nearest'})}
const copy=async(x,el,ok)=>{try{await navigator.clipboard.writeText(x);el.textContent=ok}catch{el.textContent=x}}
const link=()=>location.origin+location.pathname+'#g='+pack(R);let sent='';$('share').onclick=async()=>{const l=link();if(l!==sent&&!await gate())return $('said').textContent='Give a star rating to share your next game.';sent=l;hit('share-game','Copied a game link');await copy(l,$('said'),'Copied. Anyone who opens the link can play your game.');used()}
$('rate').onclick=async()=>{if(await ask())$('rate').textContent='Thank you for your review'}
$('copy').onclick=()=>{$('aisaid').className='';copy(prompt($('idea').value),$('aisaid'),'Copied. Paste it into an AI chat.')}
$('build').onclick=async()=>{const r=readAnswer($('answer').value),a=$('aisaid');if(r&&!await gate()){a.className='';a.textContent='Give a star rating to build your next game.';return}if(r)hit('build-game','Built a game from an AI answer');a.className=r?'':'bad';a.textContent=r?`“${r.title}” is ready.`:'I could not find a game in that text. Copy the whole answer, from { to }.';if(r){change(r);stage.scrollIntoView()}}
// ---------- playing
const key={},I={mx:0,mz:0,jump:false,power:false,yaw:Math.PI,half:1};let drag=null,st=null,look=0
const MAP={KeyW:'u',ArrowUp:'u',KeyS:'d',ArrowDown:'d',KeyA:'l',ArrowLeft:'l',KeyD:'r',ArrowRight:'r'}
addEventListener('keydown',e=>{if(mode!=='play')return;if(MAP[e.code]){key[MAP[e.code]]=1;e.preventDefault()}else if(e.code==='Space'){I.jump=true;e.preventDefault()}else if(e.code==='KeyE'||e.code==='KeyF')I.power=true;else if(e.code==='Escape')title()});addEventListener('keyup',e=>{if(MAP[e.code])key[MAP[e.code]]=0});addEventListener('blur',()=>{for(const k in key)key[k]=0})
cv.addEventListener('pointerdown',e=>{if(mode==='play'){drag={x:e.clientX,y:e.clientY,id:e.pointerId};cv.setPointerCapture(e.pointerId)}});cv.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;V.yaw-=(e.clientX-drag.x)*.0062;V.pitch=Math.min(.95,Math.max(.12,V.pitch+(e.clientY-drag.y)*.004));drag.x=e.clientX;drag.y=e.clientY;look=1.6});for(const n of ['pointerup','pointercancel'])cv.addEventListener(n,()=>drag=null)
const sk=$('stick'),knob=sk.firstElementChild,mv=e=>{const r=sk.getBoundingClientRect();let x=(e.clientX-r.left-68)/46,y=(e.clientY-r.top-68)/46;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}st={x,y};knob.style.transform=`translate(${x*40}px,${y*40}px)`};sk.style.pointerEvents='auto';sk.onpointerdown=e=>{sk.setPointerCapture(e.pointerId);mv(e)};sk.onpointermove=e=>{if(st)mv(e)};sk.onpointerup=sk.onpointercancel=()=>{st=null;knob.style.transform=''}
$('power').onpointerdown=()=>I.power=true;$('jump').onpointerdown=()=>I.jump=true;$('power').onclick=e=>{if(e.detail===0)I.power=true}
let quiet=false;$('mute').onclick=()=>{quiet=!quiet;snd.mute(quiet);$('mute').textContent=quiet?'Sound off':'Sound on'};$('quit').onclick=()=>title()
document.addEventListener('visibilitychange',()=>snd.rest(document.hidden))
const note=(x,d=2,big=false)=>{$('note').textContent=x;$('note').className='note'+(big?' big':'');noteT=d},flash=k=>{const f=$('flash');f.className='flash';if(k){void f.offsetWidth;f.className='flash '+k}}
const FIRST={eye:'Freeze when the eye opens',lamp:'Hide in the light',look:'They move behind your back',chase:'Run'}
function hud(){const h=$('hearts');if(h.childElementCount!==3)h.replaceChildren(...[0,1,2].map(()=>document.createElement('i')));[...h.children].forEach((x,i)=>x.className=i<s.hearts?'':'off');h.setAttribute('aria-label',`${s.hearts} of 3 hearts`);$('night').textContent=`Night ${s.night+1} of 3`;const all=s.items.length,n=s.items.filter(q=>q.got).length;$('left').textContent=s.door?'Get to the red door':`${ITEMS[R.item]}: ${n} of ${all}`}
function go(night=0,hearts=3){if(night===0)clear=0;s=begin(R,night,hearts,game.seed??(Math.random()*1e6|0));mode='play';got=0;V.use(R);stage.classList.add('live');V.yaw=Math.PI;V.pitch=.42;I.jump=I.power=false;stage.classList.add('on');document.body.style.overflow='hidden';$('card').hidden=true;$('hud').hidden=false;flash();hud();note(night?`Night ${night+1}`:FIRST[R.rule],2.4,true);snd.tune('heavy');fit()}
function title(){mode='title';s=null;stage.classList.remove('on');document.body.style.overflow='';$('hud').hidden=true;$('card').hidden=false;$('again').hidden=true;$('play').textContent='Play';flash();show();scene();snd.tune('calm');fit()}
function over(win){mode='over';$('hud').hidden=true;$('card').hidden=false;flash();$('ctitle').textContent=win?'You escaped':'They got you';$('cline').textContent=win?R.win:R.lose;const k='best:'+pack(R);let b=0;try{b=+localStorage[k]||0;if(win&&(!b||clear<b)){localStorage[k]=clear.toFixed(1);b=clear}}catch{}$('crule').textContent=win?`Your time: ${clear.toFixed(1)} seconds. Best: ${b.toFixed(1)}.`:`You reached night ${s.night+1} of 3.`;$('keys').textContent='';$('play').textContent='Play again';$('again').hidden=false;$('play').focus({preventScroll:true});snd.tune('calm')}
$('play').onclick=()=>{snd.unlock();hit('play-game',shared?'Played a shared game':'Played a game');go()};$('again').onclick=()=>{title();$('maker').scrollIntoView()}
let endT=0
function tick(dt,auto){t+=dt;if(mode==='title'){V.title(t,dt,still);return}
 if(mode==='play'){if(auto)Object.assign(I,auto);else{const x=(key.r?1:0)-(key.l?1:0)+(st?.x||0),y=(key.d?1:0)-(key.u?1:0)+(st?.y||0),fx=Math.sin(V.yaw),fz=Math.cos(V.yaw);I.mx=-fz*x-fx*y;I.mz=fx*x-fz*y;look-=dt;if(look<0&&!drag&&(x||y)&&R.rule!=='look'){const w=(Math.atan2(I.mx,I.mz)-V.yaw+Math.PI*5)%(Math.PI*2)-Math.PI;if(Math.abs(w)<2.5)V.yaw+=w*Math.min(1,dt*1.5)}}
  I.yaw=V.yaw;step(s,dt,I);I.jump=I.power=false
  for(const e of s.ev){V.hit(e);snd.play(e.k,e.k==='item'?got++:0);if(e.k==='item')hud();if(e.k==='hurt'){hud();flash('hurt');note(e.why==='eye'?'It saw you move':'Caught',1.3)}else if(e.k==='warn'){flash('warn');note('It is waking up',1.4)}else if(e.k==='eyeopen'){flash('eye');note('Do not move',2.3,true)}else if(e.k==='eyeclose'){flash();note('Run',.8)}else if(e.k==='door'){hud();note('The red door is open',2.2,true)}else if(e.k==='dark')note('The light went out',1.2)
   else if(e.k==='next'||e.k==='win'||e.k==='lose'){clear+=s.t;endT=e.k==='lose'?2.4:1.5;mode='end';note(e.k==='lose'?'':`Night ${s.night+1} survived`,3,true)}}s.ev.length=0
  const p=$('power'),full=R.power==='dash'?5:8,k=s.cool<=0?1:1-s.cool/full;$('fill').style.height=k*100+'%';p.classList.toggle('ready',k===1)}
 else if(mode==='end'){endT-=dt;if(endT<=0){if(s.state==='next')go(s.night+1,Math.min(3,s.hearts+1));else over(s.state==='win')}}
 if(noteT>0){noteT-=dt;if(noteT<=0)$('note').textContent=''}
 V.play(s,t,dt)}
// ---------- picture size: gets lighter by itself on slow computers, and remembers it for a week
const LV=[[2,1],[1.5,1],[1,1],[1,2],[.75,0],[.55,0]];let q=1,still=matchMedia('(prefers-reduced-motion:reduce)').matches,fitted=''
function fit(){const w=stage.clientWidth,h=stage.clientHeight,r=Math.min(devicePixelRatio||1,LV[q][0],mode==='title'?1.25:9),k=[w,h,r].join();dirty=2;if(w&&h&&k!==fitted){fitted=k;V.size(w,h,r)}}
const level=k=>{q=k;V.shadows(LV[k][1]);fit()},keep=()=>{try{localStorage['spiritplay.speed']=JSON.stringify([q,still?1:0,Date.now()])}catch{}}
const lower=()=>{const a=Math.min(devicePixelRatio||1,LV[q][0]),b=LV[q][1];let k=q;while(k<LV.length-1){k++;if(Math.min(devicePixelRatio||1,LV[k][0])<a||LV[k][1]!==b)break}if(k!==q)level(k);keep()}
function guess(){let m=null;try{m=JSON.parse(localStorage['spiritplay.speed']||'null')}catch{}if(m&&Date.now()-m[2]<6048e5&&LV[m[0]]){still||=!!m[1];level(m[0])}else level(V.soft?5:V.small?2:1);if(V.soft)still=true}
// the scene behind the title is only drawn when it can be seen, never while the page scrolls, and stays a still picture on slow computers
let part=1,moved=-1e4;new IntersectionObserver(e=>{part=e.at(-1).intersectionRatio},{threshold:[0,.2,.4,.6,1]}).observe(stage);addEventListener('scroll',()=>{moved=performance.now();sum=n=0},{passive:true})
let last=0,sum=0,n=0,drawn=0;const loop=now=>{requestAnimationFrame(loop);if(game.manual)return;const raw=(now-last)/1000;last=now;if(document.hidden)return
 if(mode==='title'){if(!fresh||(!dirty&&(still||part<.4||now-moved<200||now-drawn<30)))return;if(dirty)dirty--}
 if(raw<.5){sum+=raw;n++;if(n>=40||(n>=12&&sum>1)){if(sum/n>.026){if(mode==='title'){still=true;keep()}else if(mode==='play')lower()}sum=n=0}}
 const dt=Math.min(.05,mode==='title'?(now-drawn)/1000:raw);drawn=now;tick(dt)}
const game=window.game={get s(){return s},get mode(){return mode},get V(){return V},get R(){return R},I,tick,go,title,change,bot,fit,manual:false,lower,get level(){return [q,still]}}
show()
try{const {create}=await import('./view.js');V=await create(cv);guess();V.use(R);const first=scene();$('play').disabled=false;$('play').textContent='Play';await first;new ResizeObserver(fit).observe(stage);fit();requestAnimationFrame(loop);game.ready=true}
catch(e){console.error(e);$('play').textContent='This browser cannot show 3D';$('keys').textContent='Try Chrome, Edge, Firefox or Safari with hardware acceleration turned on.'}
