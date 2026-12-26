// Turns sentences into speech on the visitor's own computer. Model: Kokoro v0.19 (Apache-2.0).
import * as ort from './vendor/ort.wasm.min.mjs'
import {phonemize} from './vendor/phonemizer.js'
ort.env.wasm.wasmPaths=new URL('./vendor/',import.meta.url).href;ort.env.wasm.numThreads=self.crossOriginIsolated?Math.min(4,navigator.hardwareConcurrency||1):1
const PARTS=[['model.0',35e6],['model.1',35e6],['model.2',35e6],['model.3',29186977]],VOICES=5755904,STYLE=511,DIM=256
const url=f=>new URL('./voice/'+f,import.meta.url).href,pause=ms=>new Promise(r=>setTimeout(r,ms))
// Fills "o" with one file. When the connection drops or stalls, it goes on from the same place.
async function get(f,o,onBytes=()=>{}){
  let c=null;try{c=await caches.open('spiritreel-voice-1')}catch{}
  const hit=await c?.match(url(f));if(hit){const b=new Uint8Array(await hit.arrayBuffer());if(b.length===o.length){o.set(b);onBytes(b.length);return}}
  let n=0;for(let miss=0;;){const stop=new AbortController();let timer;const alive=()=>{clearTimeout(timer);timer=setTimeout(()=>stop.abort(),25000)}
    try{alive();const r=await fetch(url(f),{signal:stop.signal,headers:n?{Range:`bytes=${n}-`}:{}});if(!r.ok)throw Error('answer '+r.status);if(n&&r.status!==206){onBytes(-n);n=0}
      const rd=r.body.getReader();for(;;){const {done,value}=await rd.read();if(done)break;alive();if(n+value.length>o.length)throw Error('wrong size');o.set(value,n);n+=value.length;onBytes(value.length);miss=0}
      if(n!==o.length)throw Error('cut off');break
    }catch(e){if(/wrong size/.test(e.message)){onBytes(-n);n=0}if(navigator.onLine===false){for(let i=0;i<300&&!navigator.onLine;i++)await pause(1000);miss=0}if(++miss>6)throw Error('The voice download stopped. Check your internet connection and press Make my video again.');postMessage({t:'retry'});await pause(Math.min(8000,800*2**miss))}finally{clearTimeout(timer)}}
  try{await c?.put(url(f),new Response(o))}catch{}}
let ready
async function load(){
  let got=0;const bump=n=>{got+=n;postMessage({t:'load',got,all:139942881})},vb=new Uint8Array(VOICES),all=new Uint8Array(PARTS.reduce((a,p)=>a+p[1],0)),tok=new Uint8Array(1078);let at=0
  // Each part goes straight to its place, so the file is in memory only once.
  await Promise.all([get('tokens.txt',tok),get('voices.bin',vb,bump),...PARTS.map(([f,n])=>{const o=all.subarray(at,at+n);at+=n;return get(f,o,bump)})])
  const ids={};for(const l of new TextDecoder().decode(tok).split('\n')){const m=l.match(/^(.) (\d+)\s*$/u);if(m)ids[m[1]]=+m[2]}
  postMessage({t:'load',got:1,all:1,starting:true})
  const s=await ort.InferenceSession.create(all,{executionProviders:['wasm']})
  return {s,ids,voices:new Float32Array(vb.buffer)}}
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
onmessage=e=>{const {id,...q}=e.data;chain=chain.then(async()=>{try{if(q.warm){ready??=load();await ready;postMessage({id,t:'done'});return}const {a,ph}=await say(q);postMessage({id,t:'done',a,ph},[a.buffer])}catch(x){ready=null;postMessage({id,t:'error',error:String(x?.message||x)})}})}
