// Story text in, finished MP4 out. Everything runs in this browser tab.
import {calm} from './engine/calm.js'
import {readStory,direct,words,VOICES} from './engine/director.js'
import {captions} from './myvoice.js'
import {online} from './online.js'
import {CASTS} from './lang.js'
import {resample as faster,tight,SOUND} from './sound.js'
import {Muxer,ArrayBufferTarget} from './vendor/mp4-muxer.mjs'
export {readStory,direct}
export const FPS=24,RATE=24000
let {w:W=1080,h:H=1920}=window.STAGE||{}
// Tall is for Shorts and Reels, wide is for normal YouTube videos.
export const shape=wide=>{if(window.STAGE)return;[W,H]=wide?[1920,1080]:[1080,1920]}
export const isWide=meta=>/^(wide|16:9|landscape|long|horizontal)$/i.test(meta?.shape||'')
// The longest story, in seconds. A phone keeps the whole video in its memory, so it stops earlier.
export const longest=()=>PHONE||window.LIGHT?180:300
export class Stopped extends Error{}
// Phones have little memory, so they load one big thing at a time and draw smaller.
export const PHONE=navigator.userAgentData?.mobile??/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
// 0: full quality. 1: phones. 2: devices with very little memory, and those where the page ran out of memory before.
export const setLight=n=>{window.LIGHT=n};if(window.LIGHT===undefined)setLight(PHONE?(navigator.deviceMemory??4)<=2?2:1:0)
let seq=0,lean=false;const crew=[]
function hire(i){const w=new Worker(new URL('./voice.worker.js',import.meta.url),{type:'module'}),me=crew[i]={w,jobs:new Map()}
  const lose=m=>{if(crew[i]===me)crew[i]=null;w.terminate();for(const j of me.jobs.values())j.no(m);me.jobs.clear()};me.lose=lose
  w.onerror=e=>lose(Error('The voice could not start. '+(e.message||'Reload the page and try again.')))
  w.onmessage=e=>{const d=e.data;if(d.t==='load'||d.t==='retry'){for(const j of me.jobs.values())j.onLoad?.(d);return}const j=me.jobs.get(d.id);me.jobs.delete(d.id);d.t==='error'?j?.no(Error(d.error)):j?.ok(d)};return me}
// In other languages somebody else speaks each part. Their voices are quieter, so they are turned up.
const voice=async(q,onLoad,i)=>{const c=CASTS[q.lang]?.[q.sid];if(!c)return ask(q,onLoad,i);const r=await ask({...q,sid:c[0],speed:q.speed/c[1]},onLoad,i),a=c[1]===1?r.a:faster(r.a,c[1]);let p=0;for(const x of a)p=Math.max(p,Math.abs(x));const g=p>.05?Math.min(2,.9/p):1;return {...r,a:a.map(x=>x*g)}}
const ask=(q,onLoad,i=0)=>new Promise((ok,no)=>{const id=++seq,me=crew[i]||hire(i);me.jobs.set(id,{ok,no,onLoad});me.w.postMessage({id,lean:lean||window.LIGHT>1,small:PHONE||window.LIGHT>0,...q})})
export const closeVoices=()=>{for(const c of [...crew])c?.lose(new Stopped())}
// Starts getting the voice early, so it is ready sooner.
export const warm=(lang,story)=>{let texts;if(story&&lang!=='en'){const r=readStory(story);texts=direct(r.lines,r.chars).map(s=>s.text).filter(Boolean)}voice({warm:1,lang,texts}).catch(()=>{})}
// Only downloads the voice, while somebody is still writing. It starts nothing, so it needs almost no memory.
export const early=(on,lang)=>voice({early:1,lang},d=>{if(d.t==='load')on?.(d.got/d.all)})
export const VOICE_MB=63,voiceMB=l=>l&&l!=='en'?75:63
const trim=a=>{let s=0,e=a.length;while(s<e&&Math.abs(a[s])<.012)s++;while(e>s&&Math.abs(a[e-1])<.012)e--;return a.slice(Math.max(0,s-480),Math.min(a.length,e+960))}
// Who tells the story. "gap" is the longest pause that stays, in seconds. "up" plays the voice faster and higher, like a sped-up tape.
export const TELLERS={classic:{sid:6,speed:1.12},rant:{sid:5,speed:.88,up:1.28,gap:.13},deep:{sid:10,speed:1.02},girl:{sid:3,speed:.98,up:1.18,gap:.13},woman:{sid:3,speed:1.08},grandpa:{as:'grandpa'},villain:{as:'villain'},little:{as:'little'},god:{as:'god'}}
// Voices made from the ones above. k plays it higher (more than 1) or deeper, speed is how fast they talk.
export const CHANGED={little:{sid:4,speed:.86,k:1.24},grandpa:{sid:10,speed:1,k:.88,fx:'shaky'},grandma:{sid:3,speed:.94,k:.93,fx:'shaky'},villain:{sid:9,speed:1.12,k:.82},robot:{sid:6,speed:1.05,k:.98,fx:'robot'},monster:{sid:10,speed:1.4,k:.68,fx:'growl'},ghost:{sid:1,speed:1,k:1.05,fx:'ghost'},god:{sid:9,speed:1.18,k:.84,fx:'hall'},goddess:{sid:3,speed:1.02,k:.97,fx:'hall'}}
// Feelings in the voice: [how fast, how high, what else]. The voice itself has only one mood, so the rest is done here.
export const FEEL={happy:[1.05,1.06],excited:[1.14,1.1,'loud'],sad:[.88,.955,'soft'],crying:[.86,1.03,'sob'],angry:[1.08,.96,'hard'],shout:[1.02,1.07,'shout'],scared:[1.13,1.075,'shiver'],whisper:[.92,1,'whisper'],calm:[.9,.985,'soft']}
export const speak=async(text,who,onLoad,sid,i,teller,kind,tone,lang)=>{const f=who!=='spirit'&&FEEL[tone];if(!f)return plain(text,who,onLoad,sid,i,teller,kind,1,lang)
  // An exclamation mark or a pause also changes the melody of the voice.
  const x=/^(excited|angry|shout)$/.test(tone)?text.replace(/[.]+$/,'!'):/^(sad|crying|calm)$/.test(tone)?text.replace(/[!]+$/,'.'):text
  const a=faster(await plain(x,who,onLoad,sid,i,teller,kind,f[0]/f[1],lang),f[1]);return f[2]?SOUND[f[2]](a):a}
const plain=async(text,who,onLoad,sid,i,teller,kind,rate=1,lang)=>{const c=CHANGED[who==='narrator'?TELLERS[teller]?.as:kind];if(c){const a=trim((await voice({text,sid:c.sid,speed:c.speed*rate,lang},onLoad,i)).a);return (SOUND[c.fx]||(x=>x))(faster(a,c.k))}const t=who==='narrator'&&Object.hasOwn(TELLERS,teller)?TELLERS[teller]:TELLERS.classic,a=trim((await voice({text,sid:who==='narrator'?t.sid:sid??VOICES[who]??6,speed:(who==='spirit'?1.18:who==='narrator'?t.speed:1.05)*rate,lang},onLoad,i)).a);if(who!=='narrator')return a;const b=t.up?faster(a,t.up):a;return t.gap?tight(b,t.gap):b}
// What can be done to your own recording, so it can sound different from you.
export const EFFECTS={none:a=>a,rant:a=>tight(faster(a,1.2),.13),high:a=>faster(a,1.32),deep:a=>faster(a,.84)}
// The browser remembers a file that failed, so a new try needs a new address.
let scene,failed=0;export function openScene(){if(PHONE&&!scene)dispatchEvent(new Event('scene-opens'));return scene??=(async()=>{for(let i=0;;i++)try{return await import('./engine/scene.js'+(failed?'?again='+failed:''))}catch(e){failed++;const net=/import/i.test(e.message);if(net&&i<4){dispatchEvent(new Event('slow-pictures'));await new Promise(o=>setTimeout(o,1000*2**i));await online();continue}scene=null;throw Error('The 3D scene could not start. '+(net?'Check your internet connection and press the button again. Your story is safe.':e.message))}})()}
// Gives every shot its start and end time. With no voices yet, times are estimated from the text.
// The line "captions: off" gives a video without words on the picture.
export function time(shots,meta,len,when){const bare=/^(off|no|none)$/i.test(meta?.captions||'');let t=.05;shots.forEach((s,i)=>{const d=s.text?len?.(i)??Math.max(.8,s.text.length/16):s.hold-.09;s.t0=i?t:0;s.t1=t+d+.09;s.caps=[];if(s.text){const ws=words(s.text),tot=ws.reduce((a,w)=>a+w.length+2,0);let c=t;s.caps=ws.map(x=>{const a=c;c+=d*(x.length+2)/tot;return {x,a,b:c}});const o=when?.(i,ws);if(o)s.caps.forEach((x,j)=>{x.a=t+d*o[j];x.b=t+d*(o[j+1]??1)});s.caps.at(-1).b=s.t1;if(bare)s.caps=[]}t=s.t1})
  if(meta)shots[0].meta={series:meta.series,part:meta.part,last:meta.last};shots.at(-1).t1=t+=meta?.series?1.7:.7;return t}
// One 3D scene draws everything, so the pictures wait for each other.
let queue=Promise.resolve();const turn=f=>{const p=queue.then(f);queue=p.catch(()=>{});return p}
const small_=(c,w,h)=>{const o=document.createElement('canvas');o.width=w;o.height=h;const g=o.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(c,0,0,w,h);return o}
// The picture of one line of the story. "still" can say no when something else needs the scene by then.
export const picture=(text,li,still=()=>true)=>turn(async()=>{if(!still())return null;const {meta,lines,chars}=readStory(text),shots=direct(lines,chars).filter(s=>s.li===li);if(!shots.length)return null;time(shots,null);await openScene();await calm();if(!still())return null;shape(isWide(meta));window.setStage(W,H);window.setShots(shots,chars);const s=shots[0];return small_(await window.frame(s.t0+(s.t1-s.t0)*.55),W>H?480:270,W>H?270:480)})
// One free picture in any size, for thumbnails. "people" is the same picture with nothing behind the people.
// a smaller size is drawn for trying things out on a phone
export const poster=({shot,chars,w,h},still=()=>true)=>turn(async()=>{if(!still())return null;await openScene();if(!still())return null;window.setStage(w,h);window.setShots([{t0:0,t1:2,caps:[],text:'',quote:false,voice:'narrator',items:[],fx:[],...shot}],chars);const all=small_(await window.frame(shot.when??1.1),w,h),people=window.cutout();window.setStage(W,H);return {all,people}})
export async function previews(text,onPicture,stopped=()=>false){
  const {meta,lines,chars}=readStory(text),shots=direct(lines,chars),len=time(shots,meta);await openScene();await queue;shape(isWide(meta));window.setStage(W,H);window.setShots(shots,chars)
  for(const [i,s] of shots.entries()){if(stopped())throw new Stopped();await calm();const c=await window.frame(s.t0+(s.t1-s.t0)*.55),o=document.createElement('canvas');o.width=W>H?480:270;o.height=W>H?270:480;const g=o.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(c,0,0,o.width,o.height);onPicture(o,i,s,shots.length);await rest()}
  return {shots,len}}
const ch=new MessageChannel(),q=[];ch.port1.onmessage=()=>q.shift()?.();const rest=()=>new Promise(r=>{q.push(r);ch.port2.postMessage(0)})
const pick=async(E,list)=>{for(const c of list)try{const r=await E.isConfigSupported(c);if(r.supported)return c}catch{}return null}
const SMALL=1.5
// Every video needs a picture maker from the browser. Phones that cannot save the full size get a smaller one (720 x 1280).
// The sound is always AAC, because many players stay silent with anything else. Browsers without an AAC maker use ours.
const small=()=>pick(VideoEncoder,['avc1.64001f','avc1.4d001f','avc1.42e01f','avc1.42001f','avc1.42e028'].flatMap(codec=>[8e6,4e6,2e6].map(bitrate=>({codec,width:W/SMALL,height:H/SMALL,bitrate,framerate:FPS,avc:{format:'avc'}}))))
// Some browsers and phones have no H.264 maker at all. Then the video is saved as VP9 or AV1. YouTube takes both, but some apps cannot open them.
const other=()=>pick(VideoEncoder,(PHONE||window.LIGHT?[SMALL]:[1,SMALL]).flatMap(k=>['vp09.00.40.08','vp09.00.31.08','av01.0.08M.08'].map(codec=>({codec,width:W/k,height:H/k,bitrate:k>1?5e6:9e6,framerate:FPS}))))
export const plainVideo=v=>/^avc/.test(v.codec)
export async function canMake(){
  if(!('VideoEncoder' in window)||!('VideoFrame' in window)||typeof WebAssembly==='undefined')return {ok:false}
  const v=!(window.LIGHT>1)&&await pick(VideoEncoder,['avc1.640028','avc1.4d0028','avc1.42e028'].map(codec=>({codec,width:W,height:H,bitrate:9e6,framerate:FPS,avc:{format:'avc'}})))||await small()||await other()
  const a='AudioEncoder' in window&&'AudioData' in window?await pick(AudioEncoder,[{codec:'mp4a.40.2',bitrate:192000,sampleRate:48000,numberOfChannels:2}]):null;return {ok:!!v,v,a}}
// Says in simple words why this browser cannot save a video, and what to do.
export function whyNot(){const u=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(u)||/Mac/.test(u)&&navigator.maxTouchPoints>1
  if(/FBAN|FBAV|Instagram|Snapchat|TikTok|musical_ly|; wv\)/.test(u))return 'You opened this page inside another app, and it cannot save videos there. Tap the three dots, choose “Open in browser”, and try again.'
  if(ios)return 'This iPhone or iPad needs iOS 16.4 or newer to save videos. Open Settings, General, Software Update. Then come back and try again.'
  if(/Android/.test(u))return 'This browser cannot save videos. Open spiritreels.app in the Chrome app and update Chrome if it still does not work.'
  if(navigator.maxTouchPoints>1&&/Linux/.test(u))return 'This browser cannot save videos. If you are on a phone, tap the three dots, turn off “Desktop site”, and reload this page.'
  return 'This browser cannot save videos. Open spiritreels.app in the newest Chrome or Edge on a Windows or Mac computer.'}
// Our own AAC maker (FFmpeg, in a worker). Gives the finished pieces and the header that the file needs.
async function aac(sound,n){const w=new Worker(new URL('./vendor/aac-encoder.worker.js',import.meta.url));let id=0;const jobs=new Map(),fail=e=>{for(const j of jobs.values())j.no(e);jobs.clear()}
  let timer;const alive=()=>{clearTimeout(timer);timer=setTimeout(()=>fail(Error('The sound could not be saved. The sound maker stopped answering.')),40000)};alive()
  w.onmessage=e=>{alive();const j=jobs.get(e.data.id);jobs.delete(e.data.id);e.data.success?j?.ok(e.data.data):j?.no(Error('The sound could not be saved. '+(e.data.error?.message||'')))};w.onerror=e=>fail(Error('The sound could not be saved. Check your connection and try again. '+(e.message||'')))
  const ask=(type,data,move=[])=>new Promise((ok,no)=>{jobs.set(++id,{ok,no});w.postMessage({id,command:{type,data}},move)})
  try{const {ctx,frameSize:F,extradata}=await ask('init',{numberOfChannels:2,sampleRate:48000,bitrate:192000}),out=[];let wait=[]
    for(let i=0;i<n;i+=F){const d=new Float32Array(F*2);for(let k=0;k<F&&i+k<n;k++){d[2*k]=sound[0][i+k];d[2*k+1]=sound[1][i+k]}wait.push(ask('encode',{ctx,audioData:d.buffer,timestamp:i},[d.buffer]));if(wait.length>63){for(const x of await Promise.all(wait))out.push(...x.packets);wait=[]}}
    for(const x of await Promise.all(wait))out.push(...x.packets);out.push(...(await ask('flush',{ctx})).packets);return {packets:out,description:new Uint8Array(extradata)}
  }finally{clearTimeout(timer);w.terminate()}}
// A short break in the connection must not cost somebody a video, so this asks a few times.
export async function tune(name){let r;for(let i=0;;i++)try{r=await fetch(new URL(`./music/${name}.mp3`,import.meta.url));if(!r.ok)throw 0;r=await r.arrayBuffer();break}catch{if(i>2)throw Error('The music could not be loaded. Check your connection and try again.');await new Promise(o=>setTimeout(o,700*2**i))}const b=await new OfflineAudioContext(2,1,48000).decodeAudioData(r);return [0,1].map(c=>b.getChannelData(c).slice())}
export const mix=(shots,len,parts,own,volume)=>new Promise((ok,no)=>{const w=new Worker(new URL('./mix.worker.js',import.meta.url),{type:'module'});w.onmessage=e=>{w.terminate();e.data.error?no(Error(e.data.error)):ok(e.data)};w.onerror=e=>{w.terminate();no(Error('The music could not be made. '+(e.message||'')))};w.postMessage({shots,len,parts,own,volume})})
export async function encode(len,draw,sound,{v,a},on,stopped=()=>false){
  const N=Math.ceil(len*FPS),mux=new Muxer({target:new ArrayBufferTarget(),video:{codec:plainVideo(v)?'avc':/^vp09/.test(v.codec)?'vp9':'av1',width:v.width,height:v.height,frameRate:FPS},audio:{codec:'aac',sampleRate:48000,numberOfChannels:2},fastStart:'in-memory'})
  let bad;const err=e=>bad=e,ve=new VideoEncoder({output:(c,m)=>mux.addVideoChunk(c,m),error:err});let ae=null;const native=()=>new AudioEncoder({output:(c,m)=>mux.addAudioChunk(c,m),error:err})
  const little=v.width===W?null:Object.assign(document.createElement('canvas'),{width:v.width,height:v.height}),lg=little?.getContext('2d');if(lg)lg.imageSmoothingQuality='high'
  try{ve.configure(v);const n=Math.min(sound[0].length,Math.round(N/FPS*48000)),B=4800
    // Our own AAC maker is the same on every phone. The one in the phone can give a silent file, so it is only the spare.
    const made=await aac(sound,n).catch(e=>{if(!a)throw e;console.warn(e);return null})
    if(made){const {packets,description}=made,t0=packets[0].pts;packets.forEach((p,i)=>mux.addAudioChunkRaw(new Uint8Array(p.encodedData),'key',Math.round((p.pts-t0)/48000*1e6),Math.round(p.duration/48000*1e6),i?undefined:{decoderConfig:{codec:'mp4a.40.2',sampleRate:48000,numberOfChannels:2,description}}))}
    else{ae=native();ae.configure(a);for(let i=0;i<n;i+=B){const k=Math.min(B,n-i),d=new Float32Array(k*2);d.set(sound[0].subarray(i,i+k),0);d.set(sound[1].subarray(i,i+k),k);const x=new AudioData({format:'f32-planar',sampleRate:48000,numberOfFrames:k,numberOfChannels:2,timestamp:Math.round(i/48000*1e6),data:d});ae.encode(x);x.close()}}
    for(let f=0;f<N;f++){if(stopped())throw new Stopped();if(bad)throw bad;const c=await draw(f/FPS);lg?.drawImage(c,0,0,v.width,v.height);const x=new VideoFrame(little||c,{timestamp:Math.round(f/FPS*1e6),duration:Math.round(1e6/FPS)});ve.encode(x,{keyFrame:f%48===0});x.close();for(const t0=Date.now();ve.encodeQueueSize>3&&!bad;){await new Promise(r=>{ve.addEventListener('dequeue',r,{once:true});setTimeout(r,500);if(ve.encodeQueueSize<=3)r()});if(stopped())throw new Stopped();if(Date.now()-t0>4e4)throw Error('The video encoder stopped answering.')}on?.((f+1)/N,c);await rest()}
    await ve.flush();await ae?.flush();if(bad)throw bad;mux.finalize();return new Blob([mux.target.buffer],{type:'video/mp4'})
  }finally{for(const e of [ve,ae])if(e&&e.state!=='closed')e.close()}}
// The computer's own video chip is fast but can fail. Then the same video is made again without it, and at last in the small size.
let last;async function save(len,sound,can,on,stopped){let v=can.v,again=0;for(;;)try{last=v;return await encode(len,window.frame,sound,{...can,v},on,stopped)}catch(e){if(e instanceof Stopped||e.lost||/sound could not/.test(e.message)||again>2)throw e;console.warn(e)
  const next=again++?null:await pick(VideoEncoder,[{...can.v,hardwareAcceleration:'prefer-software'},{...can.v,bitrate:5e6}]);if(!next&&again<2)again=2;v=next||(again<3?await small():null)||await other();if(!v)throw e;if(!plainVideo(v))again=3}}
// Without a graphics card the first picture blocks the page for a while, so nothing is drawn early there.
let weak=null;const slow=()=>{if(weak===null){const g=document.createElement('canvas').getContext('webgl2'),d=g?.getExtension('WEBGL_debug_renderer_info');weak=!g||/swiftshader|llvmpipe|basic render|software/i.test(g.getParameter(d?d.UNMASKED_RENDERER_WEBGL:g.RENDERER));g?.getExtension('WEBGL_lose_context')?.loseContext()}return weak}
const two=async()=>{if(PHONE||(navigator.deviceMemory??4)<8||(navigator.hardwareConcurrency||2)<6)return false;for(const [c,f] of [['spiritreel-voice-2','part11.z'],['spiritreel-voice-1','model.3']])try{if(await (await caches.open(c)).match(new URL('./voice/'+f,import.meta.url).href))return true}catch{}return false}
// on(step, fraction 0..1, note). Steps: load, voice, scene, music, picture
export async function make(text,{on=()=>{},stopped=()=>false,own,volume,mine=[],effect='none',quiet=false}={}){let plan=false
  const {meta,lines,chars}=readStory(text);shape(isWide(meta));const shots=direct(lines,chars),can=await canMake();if(!can.ok)throw Error(whyNot())
  const check=()=>{if(stopped())throw new Stopped()},talk=shots.filter(s=>s.text),clips=new Map(),said=new Set()
  // Lines that you recorded need no computer voice.
  talk.forEach((s,i)=>{if(mine[i]){clips.set(s,(EFFECTS[effect]||EFFECTS.none)(mine[i]));said.add(s)}});// Quiet: no computer voice at all, only the captions, the music and the sounds.
  const todo=quiet?[]:talk.filter(s=>!said.has(s))
  // While the voices are made, the scenes get ready and can already be seen.
  let enough=false,show=null,again=false;const look=()=>{if(PHONE||show||slow())return;show=previews(text,(c,i,s,n)=>on('scene',i/n,c),()=>enough||stopped()).catch(()=>{})}
  const ear=setInterval(()=>{if(stopped())closeVoices()},150)
  const hear=(s,i)=>speak(s.text,s.voice,d=>{if(i)return;look();on('load',d.t==='retry'?null:d.got/d.all,d.starting)},chars.find(c=>c.name===s.voice)?.sid,i,meta.voice,chars.find(c=>c.name===s.voice)?.voice,s.tone,lines.lang)
  // The voice can fail to start when memory is short. It gets one more chance in a fresh, smaller helper.
  const say=async(s,i)=>{clips.set(s,await hear(s,i).catch(e=>{if(i||again||e instanceof Stopped||/download|too old/.test(e.message))throw e;again=true;lean=true;crew[0]?.lose(new Stopped());return hear(s,i)}));on('voice',clips.size/talk.length)}
  const run=async i=>{while(todo.length){check();const s=todo.shift();try{await say(s,i)}catch(e){if(!i)throw e;todo.unshift(s);return}}}
  try{on('voice',0);look();if(todo.length)await say(todo.shift(),0);const helper=todo.length>3&&await two();await Promise.all([run(0),helper?run(1):0]);await run(0)}finally{clearInterval(ear);enough=true;if(PHONE)closeVoices();else crew[1]?.lose(new Stopped())}
  const real=s=>!clips.has(s)?undefined:clips.get(s).length/(s.voice==='spirit'?.74:1)/RATE+(s.voice==='spirit'?.4:0),len=time(shots,meta,i=>real(shots[i]),(i,ws)=>said.has(shots[i])&&shots[i].voice!=='spirit'?captions(clips.get(shots[i]),ws):null);if(len>longest())throw Error(`This story is ${Math.round(len)} seconds long. Keep it under ${longest()/60} minutes${longest()<300?' on a phone. On a computer it can be 5 minutes':''}.`);if(len>180&&can.v.bitrate>6e6)can.v={...can.v,bitrate:6e6}
  check();on('music',0);const silent=!own&&meta.music==='none';if(!own&&!silent&&meta.music&&meta.music!=='dark')own=await tune(meta.music).catch(()=>{plan=true;return undefined});const parts=talk.filter(s=>clips.has(s)).map(s=>({at:s.t0||.05,a:clips.get(s),deep:s.voice==='spirit'})),{ch:sound,lufs}=await mix(shots,len,parts,own,silent?0:volume??(+meta.volume||undefined))
  await show;check();on('picture',0);await openScene();await queue;window.setStage(W,H);window.setShots(shots,chars);const blob=await save(len,sound,can,(x,c)=>on('picture',x,c),stopped);return {blob,meta,len,lufs,shots,otherMusic:plan,plain:!last||plainVideo(last),title:meta.title||lines[0].replace(/^\[[^\]]*\]\s*/,'').slice(0,95),caption:(meta.caption||'').replaceAll('\\n','\n')}}
