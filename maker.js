// Story text in, finished MP4 out. Everything runs in this browser tab.
import {readStory,direct,words,VOICES} from './engine/director.js'
import {Muxer,ArrayBufferTarget} from './vendor/mp4-muxer.mjs'
export {readStory,direct}
export const FPS=24,RATE=24000
const {w:W=1080,h:H=1920}=window.STAGE||{}
export class Stopped extends Error{}
let vw,seq=0;const wait=new Map()
function voice(q,onLoad){
  if(!vw){vw=new Worker(new URL('./voice.worker.js',import.meta.url),{type:'module'});vw.onerror=e=>{for(const w of wait.values())w.no(Error('The voice could not start. '+(e.message||'Reload the page and try again.')));wait.clear();vw=null}
    vw.onmessage=e=>{const d=e.data;if(d.t==='load'){for(const w of wait.values())w.onLoad?.(d);return}const w=wait.get(d.id);wait.delete(d.id);d.t==='error'?w?.no(Error(d.error)):w?.ok(d)}}
  return new Promise((ok,no)=>{const id=++seq;wait.set(id,{ok,no,onLoad});vw.postMessage({id,...q})})}
const trim=a=>{let s=0,e=a.length;while(s<e&&Math.abs(a[s])<.012)s++;while(e>s&&Math.abs(a[e-1])<.012)e--;return a.slice(Math.max(0,s-480),Math.min(a.length,e+960))}
export const speak=async(text,who,onLoad,sid)=>trim((await voice({text,sid:sid??VOICES[who]??6,speed:who==='spirit'?1.18:who==='narrator'?1.12:1.05},onLoad)).a)
let scene;export function openScene(){return scene??=import('./engine/scene.js').catch(e=>{scene=null;throw Error('The 3D scene could not start. '+e.message)})}
// Gives every shot its start and end time. With no voices yet, times are estimated from the text.
export function time(shots,meta,len){let t=.05;shots.forEach((s,i)=>{const d=s.text?len?.(i)??Math.max(.8,s.text.length/16):s.hold-.09;s.t0=i?t:0;s.t1=t+d+.09;s.caps=[];if(s.text){const ws=words(s.text),tot=ws.reduce((a,w)=>a+w.length+2,0);let c=t;s.caps=ws.map(x=>{const a=c;c+=d*(x.length+2)/tot;return {x,a,b:c}});s.caps.at(-1).b=s.t1}t=s.t1})
  if(meta)shots[0].meta={series:meta.series,part:meta.part,last:meta.last};shots.at(-1).t1=t+=meta?.series?1.7:.7;return t}
export async function previews(text,onPicture,stopped=()=>false){
  const {meta,lines,chars}=readStory(text),shots=direct(lines,chars),len=time(shots,meta);await openScene();window.setShots(shots,chars)
  for(const [i,s] of shots.entries()){if(stopped())throw new Stopped();const c=await window.frame(s.t0+(s.t1-s.t0)*.55),o=document.createElement('canvas');o.width=270;o.height=480;const g=o.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(c,0,0,270,480);onPicture(o,i,s,shots.length);await rest()}
  return {shots,len}}
const ch=new MessageChannel(),q=[];ch.port1.onmessage=()=>q.shift()?.();const rest=()=>new Promise(r=>{q.push(r);ch.port2.postMessage(0)})
const pick=async(E,list)=>{for(const c of list)try{const r=await E.isConfigSupported(c);if(r.supported)return c}catch{}return null}
export async function canMake(){
  if(!('VideoEncoder' in window)||!('AudioEncoder' in window)||!('OffscreenCanvas' in window))return {ok:false}
  const base={width:W,height:H,bitrate:9e6,framerate:FPS},v=await pick(VideoEncoder,['avc1.640028','avc1.4d0028','avc1.42e028'].map(codec=>({codec,...base,avc:{format:'avc'}})))
  const a=await pick(AudioEncoder,[['mp4a.40.2',192000],['opus',160000]].map(([codec,bitrate])=>({codec,bitrate,sampleRate:48000,numberOfChannels:2})));return {ok:!!(v&&a),v,a}}
export async function tune(name){const r=await fetch(new URL(`./music/${name}.mp3`,import.meta.url));if(!r.ok)throw Error('The music could not be loaded. Check your connection and try again.');const b=await new OfflineAudioContext(2,1,48000).decodeAudioData(await r.arrayBuffer());return [0,1].map(c=>b.getChannelData(c).slice())}
export const mix=(shots,len,parts,own,volume)=>new Promise((ok,no)=>{const w=new Worker(new URL('./mix.worker.js',import.meta.url),{type:'module'});w.onmessage=e=>{w.terminate();e.data.error?no(Error(e.data.error)):ok(e.data)};w.onerror=e=>{w.terminate();no(Error('The music could not be made. '+(e.message||'')))};w.postMessage({shots,len,parts,own,volume})})
export async function encode(len,draw,sound,{v,a},on,stopped=()=>false){
  const N=Math.ceil(len*FPS),mux=new Muxer({target:new ArrayBufferTarget(),video:{codec:'avc',width:W,height:H,frameRate:FPS},audio:{codec:a.codec==='opus'?'opus':'aac',sampleRate:48000,numberOfChannels:2},fastStart:'in-memory'})
  let bad;const err=e=>bad=e,ve=new VideoEncoder({output:(c,m)=>mux.addVideoChunk(c,m),error:err}),ae=new AudioEncoder({output:(c,m)=>mux.addAudioChunk(c,m),error:err})
  try{ve.configure(v);ae.configure(a)
    const n=Math.min(sound[0].length,Math.round(N/FPS*48000)),B=4800;for(let i=0;i<n;i+=B){const k=Math.min(B,n-i),d=new Float32Array(k*2);d.set(sound[0].subarray(i,i+k),0);d.set(sound[1].subarray(i,i+k),k);const x=new AudioData({format:'f32-planar',sampleRate:48000,numberOfFrames:k,numberOfChannels:2,timestamp:Math.round(i/48000*1e6),data:d});ae.encode(x);x.close()}
    for(let f=0;f<N;f++){if(stopped())throw new Stopped();if(bad)throw bad;const c=await draw(f/FPS),x=new VideoFrame(c,{timestamp:Math.round(f/FPS*1e6),duration:Math.round(1e6/FPS)});ve.encode(x,{keyFrame:f%48===0});x.close();while(ve.encodeQueueSize>3&&!bad)await new Promise(r=>{ve.addEventListener('dequeue',r,{once:true});if(ve.encodeQueueSize<=3)r()});on?.((f+1)/N);await rest()}
    await ve.flush();await ae.flush();if(bad)throw bad;mux.finalize();return new Blob([mux.target.buffer],{type:'video/mp4'})
  }finally{for(const e of [ve,ae])if(e.state!=='closed')e.close()}}
// on(step, fraction 0..1, note)
export async function make(text,{on=()=>{},stopped=()=>false,own,volume}={}){
  const {meta,lines,chars}=readStory(text),shots=direct(lines,chars),can=await canMake();if(!can.ok)throw Error('This browser cannot save videos. Open this page in Chrome or Edge on a computer.')
  const check=()=>{if(stopped())throw new Stopped()},talk=shots.filter(s=>s.text),clips=new Map();let k=0
  for(const s of talk){check();on('voice',k/talk.length);clips.set(s,await speak(s.text,s.voice,d=>on('load',d.got/d.all,d.starting),chars.find(c=>c.name===s.voice)?.sid));k++}
  const real=s=>clips.get(s).length/(s.voice==='spirit'?.74:1)/RATE+(s.voice==='spirit'?.4:0),len=time(shots,meta,i=>real(shots[i]));if(len>180)throw Error(`This story is ${Math.round(len)} seconds long. Keep it under 3 minutes.`)
  check();on('music',0);if(!own&&meta.music&&meta.music!=='dark')own=await tune(meta.music);const parts=talk.map(s=>({at:s.t0||.05,a:clips.get(s),deep:s.voice==='spirit'})),{ch:sound,lufs}=await mix(shots,len,parts,own,volume??(+meta.volume||undefined))
  check();on('picture',0);await openScene();window.setShots(shots,chars);const blob=await encode(len,window.frame,sound,can,x=>on('picture',x,window.soft),stopped);return {blob,meta,len,lufs,shots,aac:can.a.codec!=='opus',title:meta.title||lines[0].replace(/^\[[^\]]*\]\s*/,'').slice(0,95),caption:(meta.caption||'').replaceAll('\\n','\n')}}
