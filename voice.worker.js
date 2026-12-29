// Turns sentences into speech on the visitor's own computer. Model: Kokoro v0.19 (Apache-2.0).
import * as ort from './vendor/ort.wasm.min.mjs'
import {phonemize} from './vendor/phonemizer.js'
ort.env.wasm.wasmPaths=new URL('./vendor/',import.meta.url).href;ort.env.wasm.numThreads=self.crossOriginIsolated?Math.min(4,navigator.hardwareConcurrency||1):1
// The voice: the packed size of each part and the place where it ends when unpacked. At the end are the speakers, as half-size numbers.
const PACKS={en:{dir:'voice',graph:144409,sizes:[5677248,5232317,5070202,5419413,5218377,5117914,5318372,5495672,5173630,5263402,5257199,5166431],ends:[27787264,34603008,40894464,48234496,55574528,62390272,69730304,77594624,84410368,91750400,98041856,104977835],speakers:[1,3,4,5,6,9,10],style:511,box:'spiritreel-voice-3',plan:'spiritreel-voice-plan'},
 world:{dir:'voice2',graph:133400,sizes:[4909592,4509901,4404498,4293469,3849220,3498848,3556032,3686380,3593554,3532489,3723942,4046297,5476242,4400526,3916964,3897536],ends:[5898240,11796480,17694720,23592960,29491200,35389440,41287680,47185920,53084160,58982400,64880640,70778880,76677120,82575360,88473600,94292992],speakers:[0,1,2,3,4,5,6,7,8,9,10,11,12],style:510,box:'spiritreel-voice-world-1',plan:'spiritreel-voice-world-plan-1'}}
// The pack in use, and its numbers. A story has one language, so only one voice is open.
const DIM=256,SPEECH=9137530;let GRAPH,SIZES,ENDS,TOTAL,SPEAKERS,STYLE,VOICES,DIR,BOX,PLAN,WORLD=false
function use(world){const p=PACKS[world?'world':'en'];WORLD=world;({graph:GRAPH,sizes:SIZES,ends:ENDS,speakers:SPEAKERS,style:STYLE,dir:DIR,box:BOX,plan:PLAN}=p);TOTAL=ENDS.at(-1);VOICES=SPEAKERS.length*STYLE*DIM*2;seen=SIZES.map(()=>0);sum=SIZES.reduce((a,b)=>a+b,0)+(world?SPEECH:0)}
let seen,sum
// Gives memory back at once, without waiting for the browser to tidy up.
const drop=b=>{try{b.transfer(0)}catch{}}
// On phones the voice is loaded in a way that needs less memory.
let small=false
const url=f=>new URL(`./${DIR}/${f}`,import.meta.url).href,pause=ms=>new Promise(r=>setTimeout(r,ms)),name=(i,n='small')=>`${n}${String(i).padStart(2,'0')}.z`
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
use(false)
async function parts(all){
  const c=await box(BOX),todo=SIZES.map((_,i)=>i),tell=(i,n)=>{seen[i]=n;postMessage({t:'load',got:seen.reduce((a,b)=>a+b,0),all:sum})}
  const one=async()=>{while(todo.length){const i=todo.shift(),f=name(i),place=all?.subarray(ENDS[i-1]||0,ENDS[i]);let hit=await c?.match(url(f)).catch(()=>null)
    if(hit){if(!all){tell(i,SIZES[i]);continue}try{const z=await hit.arrayBuffer();await unpack(z,place);drop(z);tell(i,SIZES[i]);continue}catch{await c.delete(url(f)).catch(()=>{})}}
    if(!all&&!c)return
    let z=await get(f,SIZES[i],n=>tell(i,n));if(all)try{await unpack(z,place)}catch{z=await get(f,SIZES[i],n=>tell(i,n));await unpack(z,place)}
    try{await c?.put(url(f),new Response(z))}catch{}drop(z.buffer)}}
  await Promise.all((small&&all?[1]:[1,2,3,4]).map(one))}
// People who already have the voice in an older, bigger form need no new download. Gives nothing when it is not all there.
const FIRST=['model.0','model.1','model.2','model.3','voices.bin'],WHOLE=139942881,BIG=5755904,STEP=Math.ceil(WHOLE/12)
async function older(use){
  if(WORLD)return
  for(const [b,files] of [['spiritreel-voice-2',PACKS.en.sizes.map((_,i)=>name(i,'part'))],['spiritreel-voice-1',FIRST]])try{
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
async function graph(){const c=await box(PLAN),u=url('graph.z'),hit=await c?.match(u).catch(()=>null);if(hit)return hit.arrayBuffer();const z=await get('graph.z',GRAPH,()=>{});await c?.put(u,new Response(z)).catch(()=>{});return z}
let ready
async function load(){
  if(typeof DecompressionStream==='undefined')throw Error('This browser is too old for the voice. Update it, or use Chrome or Edge.')
  const tok=fetch(url('tokens.txt')).then(r=>{if(!r.ok)throw 0;return r.text()}).catch(async()=>new TextDecoder().decode(await get('tokens.txt',WORLD?687:1078,()=>{})));tok.catch(()=>{});const old=await older(true),{model,speaker}=old||await newest()
  const ids={};for(const l of (await tok).split('\n')){const m=l.match(/^(.) (\d+)\s*$/u);if(m)ids[m[1]]=+m[2]}
  postMessage({t:'load',got:1,all:1,starting:true})
  // The setting unpacks the small numbers once at the start. Without it that happens again for every sentence.
  const go={executionProviders:['wasm'],...(small?{enableCpuMemArena:false,enableMemPattern:false}:{}),extra:{session:{disable_quant_qdq:'1',...(small?{disable_prepacking:'1'}:{})}}}
  const plan=old?null:await graph().then(async z=>new Uint8Array(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())).catch(()=>null)
  const s=await (plan?ort.InferenceSession.create(plan,{...go,externalData:[{path:'w',data:model}]}):ort.InferenceSession.create(model,go));drop(model.buffer);return {s,ids,speaker}}
// How the words of the other languages sound. The packed tool is kept like the voice. It works in speech.worker.js.
async function speechFile(){const c=await box(BOX),u=url('speech.z'),hit=await c?.match(u).catch(()=>null);if(hit)return hit.arrayBuffer();const z=await get('speech.z',SPEECH,()=>{});await c?.put(u,new Response(z)).catch(()=>{});return z.buffer}
// Every piece of the story is looked up once, before the voice opens. "known" keeps what was found.
const known=new Map(),pieces=text=>text.replace(/[।॥]/g,'.').replace(/…/g,'...').replace(/[¿¡«»“”"]/g,'').split(/([,.!?;:]+)/).map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean),isWord=x=>/[\p{L}\p{N}]/u.test(x)
async function learn(texts,lang){const list=[...new Set(texts.flatMap(pieces))].filter(x=>isWord(x)&&!known.has(lang+x));if(!list.length)return
  const z=await speechFile(),w=new Worker(new URL('./speech.worker.js',import.meta.url),{type:'module'})
  try{const out=await new Promise((ok,no)=>{w.onmessage=e=>e.data.error?no(Error(e.data.error)):ok(e.data.out);w.onerror=e=>no(Error('The voice could not start. '+(e.message||'')));w.postMessage({z,lang,list},[z])});list.forEach((x,i)=>known.set(lang+x,out[i]))}finally{w.terminate()}}
// Two sounds that are written as one letter in the voice
const PAIRS=[['a^ɪ','I'],['a^ʊ','W'],['d^z','ʣ'],['d^ʒ','ʤ'],['e^ɪ','A'],['o^ʊ','O'],['ə^ʊ','Q'],['s^s','S'],['t^s','ʦ'],['t^ʃ','ʧ'],['ɔ^ɪ','Y']]
async function worldSounds(text,lang){await learn([text],lang);let o='';for(const x of pieces(text)){if(!isWord(x)){if(/^[,.!?;:]/.test(x))o=o.trim()+x[0]+' ';continue}
    let r=known.get(lang+x).replace(/\([a-z][a-z-]*\)/g,'').replace(/\s+/g,' ').trim();for(const [a,b] of PAIRS)r=r.replaceAll(a,b);o+=r.replace(/[\^-]/g,'')+' '}return o.trim()}
async function sounds(text,british){
  const o=[];for(const part of text.replace(/[‘’]/g,"'").replace(/…/g,'...').split(/([,.!?;:]+)/)){if(!part)continue;if(/^[,.!?;:]+$/.test(part)){o.push(part[0]+' ');continue}
    if(/\w/.test(part))o.push((await phonemize(part.trim(),british?'en':'en-us')).join(' '))}
  return o.join('').trim().replace(/ʲ/g,'j').replace(/r/g,'ɹ').replace(/x/g,'k').replace(/ɬ/g,'l')}
async function say({text,sid,speed,lang}){
  ready??=load();const {s,ids,speaker}=await ready,ph=await (WORLD?worldSounds(text,lang):sounds(text,sid>6)),k=[...ph].map(c=>ids[c]).filter(x=>x!==undefined).slice(0,STYLE-2)
  const f={}
  f[s.inputNames[0]]=new ort.Tensor('int64',BigInt64Array.from([0,...k,0].map(BigInt)),[1,k.length+2])
  f[s.inputNames[1]]=new ort.Tensor('float32',speaker(sid,Math.min(k.length,STYLE-1)),[1,DIM]);f[s.inputNames[2]]=new ort.Tensor('float32',[speed],[1])
  const r=await s.run(f);return {ph,a:Float32Array.from(r[s.outputNames[0]].data)}}
let chain=Promise.resolve()
onmessage=e=>{const {id,...q}=e.data;chain=chain.then(async()=>{try{const world=!!q.lang&&q.lang!=='en';if(world!==WORLD){if(ready)await ready.then(r=>r.s.release()).catch(()=>{});ready=null;use(world)}if(!ready){small=!!(q.small||q.lean);if(q.lean)ort.env.wasm.numThreads=1}if(q.early){if(!await older(false)){await graph().catch(()=>{});await parts();if(WORLD)await speechFile()}postMessage({id,t:'done'});return}if(q.warm){if(WORLD&&q.texts)await learn(q.texts,q.lang);ready??=load();await ready;postMessage({id,t:'done'});return}const {a,ph}=await say(q);postMessage({id,t:'done',a,ph},[a.buffer])}catch(x){ready=null;postMessage({id,t:'error',error:String(x?.message||x)})}})}
