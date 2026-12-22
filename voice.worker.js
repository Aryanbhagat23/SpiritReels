// Turns sentences into speech on the visitor's own computer. Model: Kokoro v0.19 (Apache-2.0).
import * as ort from './vendor/ort.wasm.min.mjs'
import {phonemize} from './vendor/phonemizer.js'
ort.env.wasm.wasmPaths=new URL('./vendor/',import.meta.url).href;ort.env.wasm.numThreads=self.crossOriginIsolated?Math.min(4,navigator.hardwareConcurrency||1):1
const PARTS=['model.0','model.1','model.2','model.3'],STYLE=511,DIM=256
const url=f=>new URL('./voice/'+f,import.meta.url).href
async function get(f,onBytes){
  let c=null;try{c=await caches.open('spiritreel-voice-1')}catch{}
  const hit=await c?.match(url(f));if(hit){const b=await hit.arrayBuffer();onBytes?.(b.byteLength);return b}
  const r=await fetch(url(f));if(!r.ok)throw Error(`The voice file ${f} could not be downloaded (${r.status}).`)
  const rd=r.body.getReader(),ch=[];let n=0;for(;;){const {done,value}=await rd.read();if(done)break;ch.push(value);n+=value.length;onBytes?.(value.length)}
  const o=new Uint8Array(n);let p=0;for(const x of ch){o.set(x,p);p+=x.length}
  try{await c?.put(url(f),new Response(o))}catch{}
  return o.buffer}
let ready
async function load(){
  let got=0;const bump=n=>{got+=n;postMessage({t:'load',got,all:139942881})}
  const [tok,vb,...ps]=await Promise.all([get('tokens.txt'),get('voices.bin',bump),...PARTS.map(p=>get(p,bump))])
  const ids={};for(const l of new TextDecoder().decode(tok).split('\n')){const m=l.match(/^(.) (\d+)\s*$/u);if(m)ids[m[1]]=+m[2]}
  const all=new Uint8Array(ps.reduce((a,p)=>a+p.byteLength,0));let p=0;for(const x of ps){all.set(new Uint8Array(x),p);p+=x.byteLength}
  postMessage({t:'load',got:1,all:1,starting:true})
  const s=await ort.InferenceSession.create(all,{executionProviders:['wasm']})
  return {s,ids,voices:new Float32Array(vb)}}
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
