// Turns sentences into speech on the visitor's own computer. Model: Kokoro v0.19 (Apache-2.0).
import * as ort from './vendor/ort.wasm.min.mjs'
import {phonemize} from './vendor/phonemizer.js'
ort.env.wasm.wasmPaths=new URL('./vendor/',import.meta.url).href;ort.env.wasm.numThreads=self.crossOriginIsolated?Math.min(4,navigator.hardwareConcurrency||1):1
const SIZES=[456379,1604915,10781122,10788193,10247791,8814188,9188924,8026471,8371722,8018281,8348670,7349955],TOTAL=139942881,STEP=Math.ceil(TOTAL/SIZES.length),VOICES=5755904,STYLE=511,DIM=256
const url=f=>new URL('./voice/'+f,import.meta.url).href,pause=ms=>new Promise(r=>setTimeout(r,ms)),name=i=>`part${String(i).padStart(2,'0')}.z`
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
  const c=await box('spiritreel-voice-2'),todo=SIZES.map((_,i)=>i),tell=(i,n)=>{seen[i]=n;postMessage({t:'load',got:seen.reduce((a,b)=>a+b,0),all:sum})}
  const one=async()=>{while(todo.length){const i=todo.shift(),f=name(i),place=all?.subarray(i*STEP,Math.min(TOTAL,(i+1)*STEP));let hit=await c?.match(url(f)).catch(()=>null)
    if(hit){if(!all){tell(i,SIZES[i]);continue}try{await unpack(await hit.arrayBuffer(),place);tell(i,SIZES[i]);continue}catch{await c.delete(url(f)).catch(()=>{})}}
    if(!all&&!c)return
    let z=await get(f,SIZES[i],n=>tell(i,n));if(all)try{await unpack(z,place)}catch{z=await get(f,SIZES[i],n=>tell(i,n));await unpack(z,place)}
    try{await c?.put(url(f),new Response(z))}catch{}}}
  await Promise.all([one(),one(),one(),one()])}
// People who made a video before December 28 already have the voice in one old, bigger form. They need no new download.
const OLD=[['model.0',35e6],['model.1',35e6],['model.2',35e6],['model.3',29186977],['voices.bin',VOICES]]
async function older(all){const c=await box('spiritreel-voice-1');if(!c)return false;const r=await Promise.all(OLD.map(([f])=>c.match(url(f)).catch(()=>null)));if(!r.every(Boolean))return false;if(!all)return true
  let at=0;for(const [i,[,n]] of OLD.entries()){const b=new Uint8Array(await r[i].arrayBuffer());if(b.length!==n)return false;all.set(b,at);at+=n}return true}
let ready
async function load(){
  if(typeof DecompressionStream==='undefined')throw Error('This browser is too old for the voice. Update it, or use Chrome or Edge.')
  // Each part goes straight to its place, so the voice is in memory only once.
  const all=new Uint8Array(TOTAL),tok=fetch(url('tokens.txt')).then(r=>{if(!r.ok)throw 0;return r.text()}).catch(async()=>new TextDecoder().decode(await get('tokens.txt',1078,()=>{})));tok.catch(()=>{});if(!await older(all))await parts(all)
  const ids={};for(const l of (await tok).split('\n')){const m=l.match(/^(.) (\d+)\s*$/u);if(m)ids[m[1]]=+m[2]}
  postMessage({t:'load',got:1,all:1,starting:true})
  const s=await ort.InferenceSession.create(all.subarray(0,TOTAL-VOICES),{executionProviders:['wasm']})
  return {s,ids,voices:new Float32Array(all.slice(TOTAL-VOICES).buffer)}}
async function sounds(text,british){
  const o=[];for(const part of text.replace(/[‘’]/g,"'").replace(/…/g,'...').split(/([,.!?;:]+)/)){if(!part)continue;if(/^[,.!?;:]+$/.test(part)){o.push(part[0]+' ');continue}
    if(/\w/.test(part))o.push((await phonemize(part.trim(),british?'en':'en-us')).join(' '))}
  return o.join('').trim().replace(/ʲ/g,'j').replace(/r/g,'ɹ').replace(/x/g,'k').replace(/ɬ/g,'l')}
async function say({text,sid,speed}){
  ready??=load();const {s,ids,voices}=await ready,ph=await sounds(text,sid>6),k=[...ph].map(c=>ids[c]).filter(x=>x!==undefined).slice(0,STYLE-2)
  const at=(sid*STYLE+Math.min(k.length,STYLE-1))*DIM,f={}
  f[s.inputNames[0]]=new ort.Tensor('int64',BigInt64Array.from([0,...k,0].map(BigInt)),[1,k.length+2])
  f[s.inputNames[1]]=new ort.Tensor('float32',voices.slice(at,at+DIM),[1,DIM]);f[s.inputNames[2]]=new ort.Tensor('float32',[speed],[1])
  const r=await s.run(f);return {ph,a:Float32Array.from(r[s.outputNames[0]].data)}}
let chain=Promise.resolve()
onmessage=e=>{const {id,...q}=e.data;chain=chain.then(async()=>{try{if(q.early){if(!await older())await parts();postMessage({id,t:'done'});return}if(q.warm){ready??=load();await ready;postMessage({id,t:'done'});return}const {a,ph}=await say(q);postMessage({id,t:'done',a,ph},[a.buffer])}catch(x){ready=null;postMessage({id,t:'error',error:String(x?.message||x)})}})}
