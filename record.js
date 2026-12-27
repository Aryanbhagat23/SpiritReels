// The "My own voice" box: record line by line, or add one file. Recordings stay in this browser and are never sent anywhere.
import {RATE,clean,split} from './myvoice.js'
import {readStory,direct} from './engine/director.js'
import {EFFECTS} from './maker.js'
import {hit} from './review.js'
const $=id=>document.getElementById(id),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e}
const LONGEST=30
// ---- the browser's own storage, so a reload does not lose the recordings
let opened;const db=()=>opened??=new Promise((ok,no)=>{const q=indexedDB.open('spiritreel-voice',1);q.onupgradeneeded=()=>q.result.createObjectStore('lines');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)})
const put=async f=>{try{const t=(await db()).transaction('lines','readwrite');f(t.objectStore('lines'));await new Promise((ok,no)=>{t.oncomplete=ok;t.onerror=t.onabort=()=>no(t.error)});return true}catch(e){console.warn(e);return false}}
const kept=new Map(),odd=new Set()
const loaded=(async()=>{try{const s=(await db()).transaction('lines').objectStore('lines');await new Promise((ok,no)=>{const q=s.openCursor();q.onsuccess=()=>{const c=q.result;if(!c)return ok();if(!kept.has(c.key))kept.set(c.key,c.value);c.continue()};q.onerror=()=>no(q.error)})}catch(e){console.warn(e)}})()
// A recording belongs to the words of its line. Changing the words asks for a new one; moving the line does not.
function linesOf(text){const {lines,chars}=readStory(text),seen={};return direct(lines,chars).filter(s=>s.text).map(s=>{const k=s.text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim(),n=seen[k]=(seen[k]||0)+1;return {text:s.text,quote:s.quote,who:s.voice,key:k+'|'+n}})}
export function setupRecorder({text,chosen,changed}){
  const box=$('mybox'),list=$('mylines'),say=(t,bad)=>{$('mysay').textContent=t;$('mysay').className='small'+(bad?' bad':'')}
  let L=[],mic=null,busy=false,ctx=null,playing=null,locked=false
  const have=()=>L.filter(l=>kept.has(l.key)).length
  const save=(l,a,o)=>{kept.set(l.key,a);o?odd.add(l.key):odd.delete(l.key);return put(s=>s.put(a,l.key))}
  const effect=()=>$('myeffect').value
  function hush(){if(playing){playing.src.onended=null;try{playing.src.stop()}catch{}playing.b.textContent='Play';playing=null}}
  async function play(l,b){const same=playing?.b===b;hush();if(same)return;ctx??=new AudioContext();await ctx.resume();const a=(EFFECTS[effect()]||EFFECTS.none)(kept.get(l.key)),u=ctx.createBuffer(1,a.length,RATE);u.copyToChannel(a,0);const s=ctx.createBufferSource();s.buffer=u;s.connect(ctx.destination);s.start();b.textContent='Stop';playing={src:s,b};s.onended=hush}
  function draw(){hush();list.replaceChildren(...L.map((l,i)=>{const r=el('li'),on=kept.has(l.key),t=el('span','said',l.quote?`“${l.text}”`:l.text),m=el('span','mark'+(odd.has(l.key)?' odd':on?' on':''),odd.has(l.key)?'Listen to this one':on?'Recorded':l.quote?`${l.who[0].toUpperCase()+l.who.slice(1)}’s computer voice`:'Computer voice');const w=el('div','words2');w.append(t,m);r.append(w)
      if(on){const p=el('button','btn slim','Play');p.type='button';p.setAttribute('aria-label',`Play line ${i+1}`);p.onclick=()=>play(l,p);r.append(p)}
      const b=el('button','btn slim',on?'Redo':'Record');b.type='button';b.setAttribute('aria-label',`${on?'Record again':'Record'} line ${i+1}`);b.onclick=()=>record([l]);r.append(b);return r}))
    const n=have(),all=L.length;$('myrec').textContent=!n||n===all?(n?'Record everything again':'Start recording'):all-n===1?'Record the missing line':`Record the ${all-n} missing lines`;$('mydel').hidden=!kept.size
    $('mycount').textContent=!all?'':n===all?`All ${all} lines are in your voice.`:`${n} of ${all} lines are in your voice. The other lines use the computer voice.`
    for(const b of box.querySelectorAll('button,input,select'))if(!b.closest('#prompter'))b.disabled=busy||locked;$('myrec').disabled||=!all}
  function refresh(){box.hidden=!chosen();if(box.hidden){hush();return}if(busy)return;try{L=linesOf(text())}catch(e){L=[];say(e.message,true);return draw()}if($('mysay').className.includes('bad'))say('');draw()}
  // ---- microphone
  async function openMic(){
    if(!navigator.mediaDevices?.getUserMedia||!window.AudioWorkletNode)throw Error('This browser cannot record. Use Chrome or Edge, or add a voice file.')
    let st;try{st=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:false,noiseSuppression:true,autoGainControl:true}})}catch(e){throw Error(e.name==='NotFoundError'?'No microphone was found. Plug one in, or add a voice file.':e.name==='NotAllowedError'?'The microphone is blocked. Click the icon next to the web address, allow the microphone, and try again.':'The microphone could not start. Another program may be using it.')}
    const c=new AudioContext();try{await c.audioWorklet.addModule(new URL('./mic.worklet.js',import.meta.url));await c.resume();const src=c.createMediaStreamSource(st),node=new AudioWorkletNode(c,'mic',{numberOfOutputs:0}),m={parts:[],n:0,peak:0,rate:c.sampleRate,close(){node.port.onmessage=null;src.disconnect();for(const t of st.getTracks())t.stop();c.close()},
      cut(){const a=new Float32Array(m.n);let k=0;for(const p of m.parts){a.set(p,k);k+=p.length}m.parts=[];m.n=0;return a}}
      node.port.onmessage=e=>{let p=0;for(const x of e.data)p=Math.max(p,Math.abs(x));m.peak=Math.max(p,m.peak*.985);if(m.n<m.rate*LONGEST){m.parts.push(e.data);m.n+=e.data.length}};src.connect(node);st.getAudioTracks()[0].onended=()=>m.gone?.();return m}catch(e){for(const t of st.getTracks())t.stop();c.close();throw Error('The microphone could not start. Reload the page and try again.')}}
  const to24=async(a,rate)=>{if(rate===RATE||!a.length)return a;const o=new OfflineAudioContext(1,Math.max(1,Math.ceil(a.length*RATE/rate)),RATE),b=o.createBuffer(1,a.length,rate);b.copyToChannel(a,0);const s=o.createBufferSource();s.buffer=b;s.connect(o.destination);s.start();return (await o.startRendering()).getChannelData(0).slice()}
  async function record(todo){
    if(busy||locked||!todo.length)return;hush();busy=true;draw();say('Allow the microphone when your browser asks.');let i=0,anim=0
    try{mic=await openMic()}catch(e){busy=false;draw();return say(e.message,true)}
    hit('record-voice','Recorded their own voice');say('');$('prompter').hidden=false
    const face=()=>{const l=todo[i];$('pnum').textContent=todo.length>1?`Line ${i+1} of ${todo.length}`:'Read this line';$('pline').textContent=l.text;$('pwho').textContent=l.quote?`${l.who[0].toUpperCase()+l.who.slice(1)} says this`:'';$('pnext').textContent=i+1<todo.length?'Next line':'Finish';$('pskip').hidden=todo.length<2}
    const meter=()=>{$('plevel').value=Math.min(1,Math.sqrt(mic?.peak||0));anim=requestAnimationFrame(meter)}
    let wait=false
    const end=t=>{cancelAnimationFrame(anim);mic?.close();mic=null;$('prompter').hidden=true;busy=false;draw();say(t||'');changed();$('myrec').focus({preventScroll:true})}
    const step=()=>{mic.cut();if(++i>=todo.length)end(have()===L.length?'Done. Press Play to hear a line, or make your video.':'');else face()}
    $('pnext').onclick=async()=>{if(wait||!mic)return;wait=true;const rate=mic.rate,l=todo[i],a=clean(await to24(mic.cut(),rate));wait=false;if(!mic)return;if(!a){$('phint').textContent='I did not hear you. Say the line, then press the button.';mic.cut();return}$('phint').textContent='';if(!await save(l,a))say('This browser could not keep the recording. It stays until you close the page.',true);if(mic)step()}
    $('pagain').onclick=()=>{mic?.cut();$('phint').textContent='Say the line again.'}
    $('pskip').onclick=()=>{if(!wait&&mic){$('phint').textContent='';step()}}
    $('pstop').onclick=()=>{if(mic)end('')}
    mic.gone=()=>{if(mic){end('');say('The microphone was turned off.',true)}}
    $('phint').textContent='';face();meter();$('prompter').scrollIntoView({block:'center',behavior:'smooth'});$('pnext').focus({preventScroll:true})}
  $('myrec').onclick=()=>{const miss=L.filter(l=>!kept.has(l.key));record(miss.length?miss:[...L])}
  // ---- one file with the whole story
  $('myfile').onchange=async e=>{const f=e.target.files[0];if(!f)return;const T=$('mywhat').value==='all'?L:L.filter(l=>!l.quote);if(!T.length)return say('Write a story first.',true);busy=true;draw();say('Listening to your file…')
    let done='',bad=false;try{let b;try{b=await new OfflineAudioContext(1,1,48000).decodeAudioData(await f.arrayBuffer())}catch{throw Error('That file could not be read. Use an MP3, M4A or WAV file.')}if(b.duration>600)throw Error('That file is longer than 10 minutes.')
      const m=new Float32Array(b.length);for(let c=0;c<b.numberOfChannels;c++){const d=b.getChannelData(c);for(let i=0;i<m.length;i++)m[i]+=d[i]/b.numberOfChannels}
      const parts=split(await to24(m,b.sampleRate),T.map(l=>l.text));let o=0;for(const [i,p] of parts.entries()){const a=clean(p.a);if(!a){o++;continue}if(p.odd)o++;await save(T[i],a,p.odd)}
      hit('upload-voice','Added a voice file');done=o?`Your file was cut into ${T.length} lines. Listen to the marked lines first.`:`Your file was cut into ${T.length} lines. Press Play to check them.`}catch(x){done=x.message;bad=true}
    e.target.value='';busy=false;draw();say(done,bad);changed()}
  $('myeffect').onchange=()=>{hush();changed()}
  $('mydel').onclick=async()=>{if(!confirm('Delete all your recordings from this browser?'))return;kept.clear();odd.clear();const ok=await put(s=>s.clear());draw();say(ok?'Your recordings were deleted.':'The recordings could not be deleted from this browser.',!ok);changed()}
  addEventListener('pagehide',()=>mic?.close())
  loaded.then(refresh)
  return {refresh,lock(b){locked=b;if(b)hush();if(!box.hidden)draw()},recording:()=>busy,
    // The recordings in story order, for the video. A line without one stays empty.
    async take(){if(!chosen())return {};await loaded;const l=linesOf(text());return {mine:l.map(x=>kept.get(x.key)),effect:effect(),full:l.every(x=>kept.has(x.key))}}}}
