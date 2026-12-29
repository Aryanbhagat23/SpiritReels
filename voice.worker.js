// Turns sentences into speech on the visitor's own computer. Model: Kokoro v0.19 (Apache-2.0).
import * as ort from './vendor/ort.wasm.min.mjs'
import {phonemize} from './vendor/phonemizer.js'
ort.env.wasm.wasmPaths=new URL('./vendor/',import.meta.url).href;ort.env.wasm.numThreads=self.crossOriginIsolated?Math.min(4,navigator.hardwareConcurrency||1):1
// The voice: the packed size of each part and the place where it ends when unpacked. At the end are the speakers, as half-size numbers.
const GRAPH=144409,SIZES=[5677248,5232317,5070202,5419413,5218377,5117914,5318372,5495672,5173630,5263402,5257199,5166431],ENDS=[27787264,34603008,40894464,48234496,55574528,62390272,69730304,77594624,84410368,91750400,98041856,104977835],TOTAL=ENDS[11],SPEAKERS=[1,3,4,5,6,9,10],STYLE=511,DIM=256,VOICES=SPEAKERS.length*STYLE*DIM*2
// Gives memory back at once, without waiting for the browser to tidy up.
const drop=b=>{try{b.transfer(0)}catch{}}
// On phones the voice is loaded in a way that needs less memory.
let small=false
const url=f=>new URL('./voice/'+f,import.meta.url).href,pause=ms=>new Promise(r=>setTimeout(r,ms)),name=(i,n='small')=>`${n}${String(i).padStart(2,'0')}.z`
const box=n=>caches.open(n).catch(()=>null)
// Downloads one file. When the connection drops or stalls, it goes on from the same place.
async function get(f,size,seen){
  const o=new Uint8Array(size);let n=0;for(let miss=0;;){const stop=new AbortController();let timer;const alive=()=>{clearTimeout(timer);timer=setTimeout(()=>stop.abort(),25000)}
    try{alive();const r=await fetch(url(f),{signal:stop.signal,headers:n?{Range:`bytes=${n}-`}:{}});if(!r.ok)throw Error('answer '+r.status);if(n&&r.status!==206)seen(n=0)
      const rd=r.body.getReader();for(;;){const {done,value}=await rd.read();if(done)break;alive();if(n+value.length>size)throw Error('wrong size');o.set(value,n);seen(n+=value.length);miss=0}
      if(n!==size)throw Error('cut off');return o
    }catch(e){if(/wrong size/.test(e.message))seen(n=0);if(navigator.onLine===false){for(let i=0;i<300&&!navigator.onLine;i++)await pause(1000);miss=0}if(++miss>6)throw Error('The voice download stopped. Check your internet connection and press Make my video again.');postMessage({t:'retry'});await pause(Math.min(8000,800*2**miss))}finally{clearTimeout(timer)}}}
// Unpacks a part into its place. The packing has a checksum, so a damaged part throws.
async function unpack(z,o){const rd=new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip')).getReader();let n=0;for(;;){const {done,value}=await rd.read();if(done)break;if(n+value.length>o.length)throw Error('wrong size');o.set(value,n);n+=value.length}if(n!==o.length)throw Error('wrong size')}
// The voice is 12 small packed parts, four at a time. A finished part is kept, so closing the page does not lose it. With no "all" they are only downloaded.
const seen=SIZES.map(()=>0),sum=SIZES.reduce((a,b)=>a+b,0)
async function parts(all){
  const c=await box('spiritreel-voice-3'),todo=SIZES.map((_,i)=>i),tell=(i,n)=>{seen[i]=n;postMessage({t:'load',got:seen.reduce((a,b)=>a+b,0),all:sum})}
  const one=async()=>{while(todo.length){const i=todo.shift(),f=name(i),place=all?.subarray(ENDS[i-1]||0,ENDS[i]);let hit=await c?.match(url(f)).catch(()=>null)
    if(hit){if(!all){tell(i,SIZES[i]);continue}try{const z=await hit.arrayBuffer();await unpack(z,place);drop(z);tell(i,SIZES[i]);continue}catch{await c.delete(url(f)).catch(()=>{})}}
    if(!all&&!c)return
    let z=await get(f,SIZES[i],n=>tell(i,n));if(all)try{await unpack(z,place)}catch{z=await get(f,SIZES[i],n=>tell(i,n));await unpack(z,place)}
    try{await c?.put(url(f),new Response(z))}catch{}drop(z.buffer)}}
  await Promise.all((small&&all?[1]:[1,2,3,4]).map(one))}
// People who already have the voice in an older, bigger form need no new download. Gives nothing when it is not all there.
const FIRST=['model.0','model.1','model.2','model.3','voices.bin'],WHOLE=139942881,BIG=5755904,STEP=Math.ceil(WHOLE/12)
async function older(use){
  for(const [b,files] of [['spiritreel-voice-2',SIZES.map((_,i)=>name(i,'part'))],['spiritreel-voice-1',FIRST]])try{
    if(!await caches.has(b))continue;const c=await caches.open(b),r=await Promise.all(files.map(f=>c.match(url(f))));if(!r.every(Boolean)){await caches.delete(b);continue}if(!use)return true
    const all=new Uint8Array(WHOLE);let at=0
    for(const [i,x] of r.entries()){const z=await x.arrayBuffer();if(b.endsWith('2'))await unpack(z,all.subarray(i*STEP,Math.min(WHOLE,at=(i+1)*STEP)));else{all.set(new Uint8Array(z),at);at+=z.byteLength}}
    if(b.endsWith('1')&&at!==WHOLE)throw Error('wrong size');const v=new Float32Array(all.slice(WHOLE-BIG).buffer);return {model:all.subarray(0,WHOLE-BIG),speaker:(sid,row)=>v.slice((sid*STYLE+row)*DIM,(sid*STYLE+row+1)*DIM)}
  }catch{await caches.delete(b).catch(()=>{})}}
const half=h=>{const e=h>>10&31,m=h&1023;return (h>>15?-1:1)*(e?2**(e-15)*(1+m/1024):m*2**-24)}
async function newest(){
  // Each part goes straight to its place, so the voice is in memory only once.
  const all=new Uint8Array(TOTAL);await parts(all);const v=new Uint16Array(all.slice(TOTAL-VOICES).buffer)
  return {model:all.subarray(0,TOTAL-VOICES),speaker:(sid,row)=>{const at=(Math.max(0,SPEAKERS.indexOf(sid))*STYLE+row)*DIM;return Float32Array.from(v.subarray(at,at+DIM),half)}}}
// graph.z is the plan of the voice without its numbers. The numbers are read from the download itself, so they are in memory once and not three times.
async function graph(){const c=await box('spiritreel-voice-plan'),u=url('graph.z'),hit=await c?.match(u).catch(()=>null);if(hit)return hit.arrayBuffer();const z=await get('graph.z',GRAPH,()=>{});await c?.put(u,new Response(z)).catch(()=>{});return z}
let ready
async function load(){
  if(typeof DecompressionStream==='undefined')throw Error('This browser is too old for the voice. Update it, or use Chrome or Edge.')
  const tok=fetch(url('tokens.txt')).then(r=>{if(!r.ok)throw 0;return r.text()}).catch(async()=>new TextDecoder().decode(await get('tokens.txt',1078,()=>{})));tok.catch(()=>{});const old=await older(true),{model,speaker}=old||await newest()
  const ids={};for(const l of (await tok).split('\n')){const m=l.match(/^(.) (\d+)\s*$/u);if(m)ids[m[1]]=+m[2]}
  postMessage({t:'load',got:1,all:1,starting:true})
  // The setting unpacks the small numbers once at the start. Without it that happens again for every sentence.
  const go={executionProviders:['wasm'],...(small?{enableCpuMemArena:false,enableMemPattern:false}:{}),extra:{session:{disable_quant_qdq:'1',...(small?{disable_prepacking:'1'}:{})}}}
  const plan=old?null:await graph().then(async z=>new Uint8Array(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())).catch(()=>null)
  const s=await (plan?ort.InferenceSession.create(plan,{...go,externalData:[{path:'w',data:model}]}):ort.InferenceSession.create(model,go));drop(model.buffer);return {s,ids,speaker}}
async function sounds(text,british){
  const o=[];for(const part of text.replace(/[‘’]/g,"'").replace(/…/g,'...').split(/([,.!?;:]+)/)){if(!part)continue;if(/^[,.!?;:]+$/.test(part)){o.push(part[0]+' ');continue}
    if(/\w/.test(part))o.push((await phonemize(part.trim(),british?'en':'en-us')).join(' '))}
  return o.join('').trim().replace(/ʲ/g,'j').replace(/r/g,'ɹ').replace(/x/g,'k').replace(/ɬ/g,'l')}
async function say({text,sid,speed}){
  ready??=load();const {s,ids,speaker}=await ready,ph=await sounds(text,sid>6),k=[...ph].map(c=>ids[c]).filter(x=>x!==undefined).slice(0,STYLE-2)
  const f={}
  f[s.inputNames[0]]=new ort.Tensor('int64',BigInt64Array.from([0,...k,0].map(BigInt)),[1,k.length+2])
  f[s.inputNames[1]]=new ort.Tensor('float32',speaker(sid,Math.min(k.length,STYLE-1)),[1,DIM]);f[s.inputNames[2]]=new ort.Tensor('float32',[speed],[1])
  const r=await s.run(f);return {ph,a:Float32Array.from(r[s.outputNames[0]].data)}}
let chain=Promise.resolve()
onmessage=e=>{const {id,...q}=e.data;chain=chain.then(async()=>{try{if(!ready){small=!!(q.small||q.lean);if(q.lean)ort.env.wasm.numThreads=1}if(q.early){if(!await older(false)){await graph().catch(()=>{});await parts()}postMessage({id,t:'done'});return}if(q.warm){ready??=load();await ready;postMessage({id,t:'done'});return}const {a,ph}=await say(q);postMessage({id,t:'done',a,ph},[a.buffer])}catch(x){ready=null;postMessage({id,t:'error',error:String(x?.message||x)})}})}
