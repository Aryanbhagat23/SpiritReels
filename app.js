import {VIDEOS,HOURS,SOURCE} from './config.js'
import {hit,used as usedOnce,gate,ask as review,askSubscribe} from './review.js'
import {setupRecorder} from './record.js'
import * as maker from './maker.js'
import {LANGS,EXAMPLES} from './lang.js'
const {make,previews,canMake,warm=()=>{},early,setLight=()=>{},VOICE_MB=63,voiceMB=()=>VOICE_MB,closeVoices=()=>{},PHONE,isWide=()=>false,longest=()=>180,readStory,direct,time,Stopped,whyNot=()=>'This browser cannot save videos. Open this page in Chrome.'}=maker
import {setupStudio,MOVES,moveName} from './studio.js'
import {setupBuilder} from './builder.js'
import {READY} from './ready.js'
import {COLOR_NAMES,SKINS,STYLES,WEARS,HATS,SIZES,VOICE_NAMES,EXTRAS,BADGES} from './engine/custom.js'
import {setupHome} from './home.js';import {PLACES,placeSpot,TIMES,ACTIONS,CAMERAS,CAST,COLORS,SPOTS,LOOKS,BACKS,TONES} from './engine/director.js';import {ITEM_NAMES} from './engine/items.js'
const $=id=>document.getElementById(id),store={get(k){try{return JSON.parse(localStorage.getItem('spiritreel.'+k))}catch{return null}},set(k,v){try{localStorage.setItem('spiritreel.'+k,JSON.stringify(v))}catch{}}}
const STARTERS=[['The door that was not there',null],['The day the sun did not come up (wide animal adventure)','84 the day the sun did not come up'],['The lion who bought the canteen (funny animals)','81 the lion who bought the canteen'],['The cobra and the last samosa (funny animals)','82 the cobra and the last samosa'],['The little cub’s first job (wide, for YouTube)','83 the little cubs first job'],['The knight who said goodbye (a sad love story)','71 the knight who said goodbye'],['I borrowed the moon (magic and own characters)','41 borrowed the moon'],['The Boy With No Spirit, part 1','11 no spirit part 1'],['Count Mine (a full fight)','21 count mine'],['The Boy With No Spirit, part 3 (big fight)','13 no spirit part 3'],['I sold my brother to aliens (own characters)','31 sold my brother'],['My brother returned me to the shop (funny rant)','51 returned me'],['One lie','01 one lie'],['The red streetlight','02 the red streetlight'],['My level says zero','03 my level says zero']]
const FIRST=`title: The Door That Was Not There | Part 1
series: The Hidden Door
part: 1
---
[place=street time=night who=leo do=walk fx=calm cam=wide] Every night at midnight, a red door appears on my street.
[place=street time=night who=leo,girl do=stand mood=shock says=girl cam=side] "Nobody who opens it comes back," Maya said.
[place=street time=night who=leo do=stand mood=sad fx=door cam=low] Last night, I heard my brother behind it.
[place=street time=blood who=hollow do=land fx=none cam=low hold=1.4]
[place=street time=blood who=hollow do=stand fx=none cam=crash] Something was guarding it.
[place=street time=blood who=leo do=powerup mood=angry fx=drop,spirit:blue@leo,aura:blue@leo cam=rise] So I woke up my spirit.
[place=street time=blood who=leo,hollow do=strike,hit mood=angry fx=versus,aura:blue@leo,slash cam=spin] And I did not hold back.
[place=street time=night who=leo do=turn mood=shock fx=giant,calm says=spirit cam=behind] "You opened the wrong door."`
let busy=false,stop=false,url=null,out=null
// Some apps open links in a small browser of their own, which often cannot save a file.
const UA=navigator.userAgent,IPHONE=/iPhone|iPad|iPod/.test(UA)||(/Macintosh/.test(UA)&&navigator.maxTouchPoints>1),INAPP=/; wv\)|FBAN|FBAV|FB_IAB|Instagram|musical_ly|BytedanceWebview|TikTok|Snapchat|Pinterest\/|\bLine\//.test(UA)||(/iPhone|iPad|iPod/.test(UA)&&!/Safari\//.test(UA)&&!navigator.standalone)
if(INAPP){$('inapp').hidden=false;$('inwhich').textContent=IPHONE?'Safari':'Chrome';hit('inside-an-app','Opened inside another app');$('inlink').onclick=async e=>{const b=e.target;try{await navigator.clipboard.writeText(location.origin+'/');b.textContent='Copied'}catch{b.textContent=location.host}setTimeout(()=>b.textContent='Copy the link',4000)}}
// The share menu of the phone can also save the video.
let film=null;function sharing(blob,name){film=null;try{const f=new File([blob],name,{type:'video/mp4'});if(PHONE&&navigator.canShare?.({files:[f]}))film=f}catch{}$('share').hidden=!film
  $('savehelp').textContent=!PHONE?'':INAPP&&!film?`Nothing happens when you tap Download? This app cannot save files. Open the page in ${IPHONE?'Safari':'Chrome'} and make the video there.`:film?(IPHONE?'To put it in your photos, tap “Share or save” and choose “Save Video”.':'After you tap Download, look in your Downloads folder. Not there? Tap “Share or save”.'):'After you tap Download, look in your Downloads folder.'}
$('share').onclick=async()=>{if(!film)return;hit('share-video','Pressed Share or save');try{await navigator.share({files:[film]})}catch(e){if(e.name!=='AbortError')$('savehelp').textContent=INAPP?`This app cannot save the video. Open the page in ${IPHONE?'Safari':'Chrome'} and make it there.`:'The share menu did not open. Tap “Download the video” instead.'}}
const frame_=()=>$('stage').classList.toggle('wideshot',$('shape').value==='wide')
const setText=t=>{let m={meta:{},lines:[],chars:[]};try{m=readStory(t)}catch{};extra=Object.fromEntries(Object.entries(m.meta).filter(([k])=>!['title','series','part','music','voice','language','captions','shape'].includes(k)&&m.meta[k]));$('shape').value=isWide(m.meta)?'wide':'tall';frame_();$('title').value=m.meta.title||'';$('series').value=m.meta.series||'';$('part').value=m.meta.part||'';$('tune').value=m.meta.music||'dark';$('lang').value=m.lines.lang||'en';if(m.meta.captions)$('caps').checked=!/^(off|no|none)$/i.test(m.meta.captions);$('teller').value=m.meta.voice||($('teller').value==='mine'?'mine':'classic');if(!$('teller').value)$('teller').value='classic';$('story').value=[...m.chars.map(c=>c.line),...m.lines].join('\n');changed()}
let extra={},mended=[];const one=x=>x.replace(/\s+/g,' ').trim()
function full(){const m={...extra,title:one($('title').value),series:one($('series').value),part:$('series').value.trim()?($('part').value||'1'):'',music:$('tune').value==='dark'?'':$('tune').value,voice:$('teller').value==='classic'?'':$('teller').value,language:$('lang').value==='en'?'':$('lang').value,captions:$('caps').checked?'':'off',shape:$('shape').value==='wide'?'wide':''};return Object.entries(m).filter(([,v])=>v).map(([k,v])=>`${k}: ${v}`).join('\n')+'\n---\n'+$('story').value}
// what was repaired in the story, in plain words
function told_(n){const b=$('mended');b.hidden=!n.length;if(!n.length)return;b.textContent='Your story works. Small fixes: '+n.slice(0,4).join(', ')+(n.length>4?` and ${n.length-4} more`:'')+'.'}
function changed(){const t=$('story').value.trim();if(!t){$('count').textContent='';return}try{const {meta,lines,chars,notes}=readStory(full());told_(notes.length?notes:mended);if(lines.lang!==$('lang').value){$('lang').value=lines.lang;langs?.()}const n=time(direct(lines,chars),meta);$('count').textContent=`About ${Math.round(n)} seconds`+(n>longest()?`. The limit here is ${longest()/60} minutes.`:n>60&&$('shape').value!=='wide'?'. Shorter stories usually hold people better.':'')}catch(e){$('count').textContent=e.message}clearTimeout(rt);rt=setTimeout(()=>{mine?.refresh();people()},250)}
var rt,mine,studio,whoBox,builder,home;let st;let langs;const typed=()=>{changed();clearTimeout(st);$('saved').textContent='';st=setTimeout(()=>{store.set('draft',full());$('saved').textContent='Saved in this browser'},500)}
// The last choice counts: "No music" takes away a music file that was picked before.
$('tune').addEventListener('input',()=>{if($('tune').value==='none')$('music').value=''})
$('shape').addEventListener('change',()=>{frame_();hit($('shape').value==='wide'?'shape-wide':'shape-tall','Chose the video shape')})
for(const k of ['shape','title','series','part','tune','teller','lang','story','caps'])$(k).addEventListener('input',typed)
addEventListener('pagehide',()=>store.set('draft',full()))
STARTERS.forEach(([n],i)=>$('starter').add(new Option(n,i)));$('starter').add(new Option('Empty page','x'))
$('starter').selectedIndex=store.get('draft')?-1:0
$('starter').onchange=async e=>{const old=full(),had=store.get('mine');if(had&&!confirm('Replace the story in the box?')){e.target.selectedIndex=-1;return}const v=e.target.value,f=v==='x'?'':STARTERS[v][1];try{setText(v==='x'?'':f?await (await fetch(`stories/${encodeURIComponent(f)}.txt`)).text():FIRST);store.set('mine',false);store.set('draft',full())}catch{say('That story could not be loaded. Check your connection and try again.',true)}}
// A whole answer from an AI chat can be pasted into the story box: the title, series and part go to their own fields.
// Words the site does not know are repaired, and the box shows the repaired story.
function whole(pasted){let v=$('story').value;const i=v.search(/^[\s*#>-]*(title|series|music|captions?|characters?)[\s*]*:/im),head=i>=0&&/^[\s*#>-]*title[\s*]*:|^\s*---\s*$/im.test(v);if(!head&&!pasted)return;if(head&&!pasted&&!/^---\s*$/m.test(v))return
  if(head){v=v.slice(i).trimStart();const end=v.search(/^\s*```\s*$/m);if(end>0)v=v.slice(0,end)}else v=full();try{const {notes}=readStory(v);if(!head&&!notes.length)return;setText(v);mended=notes;told_(notes);if(notes.length)hit('story-repaired','Repaired a story');$('story').scrollTop=0}catch(e){$('count').textContent=e.message}}
$('story').addEventListener('input',()=>mended=[],true)
$('story').addEventListener('input',e=>{store.set('mine',true);whole(/paste|drop/i.test(e.inputType||''))})
// Clear empties the story and its title. The voice, the language and the music stay. Undo swaps back, so nothing is lost by accident.
let gone=null;const shown=()=>{store.set('draft',full());mine?.refresh();builder?.refresh();$('cundo').hidden=true}
$('clear').onclick=()=>{if(!$('story').value.trim()&&!$('title').value.trim())return $('clearsay').textContent='The story box is already empty.';gone={text:full(),mine:store.get('mine')};extra={};for(const k of ['title','series','part','story'])$(k).value='';$('starter').selectedIndex=-1;store.set('mine',false);$('unclear').hidden=false;$('clearsay').textContent='The story is cleared.';$('saved').textContent='';changed();shown();hit('cleared','Cleared the story')}
$('unclear').onclick=()=>{if(!gone)return;const now=$('story').value.trim()?{text:full(),mine:store.get('mine')}:null;setText(gone.text);store.set('mine',gone.mine);gone=now;$('unclear').hidden=!now;$('clearsay').textContent='Your story is back.';shown()}
setText(store.get('draft')||FIRST)
// A link like /?story=51#make opens that starter story. A story that somebody wrote is only replaced after a yes.
{const u=new URL(location),q=u.searchParams.get('story'),i=q?STARTERS.findIndex(x=>x[1]?.startsWith(q+' ')):-1;if(q){u.searchParams.delete('story');history.replaceState(null,'',u)}if(i>=0){$('starter').value=i;$('starter').onchange({target:$('starter')})}}
mine=setupRecorder({text:full,chosen:()=>$('teller').value==='mine',changed(){store.set('effect',$('myeffect').value)}});$('myeffect').value=store.get('effect')||'none';if(!$('myeffect').value)$('myeffect').value='none';$('teller').addEventListener('change',()=>{mine.refresh();if($('teller').value==='mine')$('mybox').scrollIntoView({block:'center',behavior:'smooth'})})
// ---- limit (kept in this browser, so it is a gentle limit and not a lock)
const used=()=>(store.get('made')||[]).filter(t=>Date.now()-t<HOURS*36e5),room=()=>!VIDEOS||used().length<VIDEOS
const when=()=>{const m=Math.ceil((Math.min(...used())+HOURS*36e5-Date.now())/6e4);return m>=60?`${Math.floor(m/60)} h ${m%60} min`:`${m} min`}
function limits(){$('left').textContent=!VIDEOS?'':room()?`${VIDEOS-used().length} of ${VIDEOS} videos left. Previews are unlimited.`:`You have made ${VIDEOS} videos. The next one is ready in ${when()}. You can keep writing and previewing.`;$('go').disabled=busy;$('go').classList.toggle('off',!room()||!able)}
$('limitq').hidden=!VIDEOS;$('limita').textContent=`You can make ${VIDEOS} videos every ${HOURS} hours. Previews have no limit. Your phone or computer draws every video itself, so the limit also gives it a break.`
// When a browser runs out of memory it starts the page again without a word. This tab remembers that it was busy, so we can explain it and use less memory.
addEventListener('black-picture',e=>hit('black-picture-'+e.detail,'The picture was black: '+e.detail))
const tabbed={get(k){try{return sessionStorage.getItem('spiritreel.'+k)}catch{return null}},set(k,v){try{v?sessionStorage.setItem('spiritreel.'+k,v):sessionStorage.removeItem('spiritreel.'+k)}catch{}}},died=tabbed.get('busy');tabbed.set('busy','')
const again=died&&Date.now()-(store.get('light')||0)<14*864e5;if(again&&/drawing|preview/.test(died))store.set('plain',Date.now())
// The second time in the drawing: no shadows and no smooth edges, which needs the least memory.
if(Date.now()-(store.get('plain')||0)<14*864e5)window.PLAIN=true
if(died){store.set('light',Date.now());hit('ran-out-of-memory-'+died,'The page ran out of memory: '+died)}
if(Date.now()-(store.get('light')||0)<14*864e5)setLight(2)
let able=true;canMake().then(c=>{able=c.ok;if(!able)say('You can write and preview stories here. '+whyNot(),true);limits()});setInterval(()=>{if(!busy)limits()},30000);limits()
if(died){const v=again&&/voice/.test(died);say(v?'Your browser ran out of memory again while it made the voice. Your story is still here. Press “Make it without the voice”: you get the pictures, the music and the sounds, and it needs much less memory. You can also record your own voice.':'Your browser ran out of memory and started this page again. Your story is still here. The site now uses less memory: close your other tabs and apps, then press the button again.',true);if(v)$('skipbox').hidden=false;setTimeout(()=>$('status').scrollIntoView({block:'center'}),300)}
// ---- status
function say(t,bad){$('status').textContent=t;$('status').className=bad?'bad':''}
function bar(x){$('barbox').hidden=x==null;if(x==null)return;$('bar').value=x}
function lock(b,what=''){busy=b;tabbed.set('busy',b?what:'');stop=false;for(const k of ['look','starter','lang','langexample','clear','unclear','caps','shape'])$(k).disabled=b;$('stop').hidden=!b;mine.lock(b);limits()}
$('stop').onclick=()=>{stop=true;say('Stopping…')};addEventListener('beforeunload',e=>{if(busy)e.preventDefault()});addEventListener('pagehide',()=>tabbed.set('busy',''));addEventListener('pageshow',e=>{if(e.persisted&&busy)tabbed.set('busy','back')})
addEventListener('slow-pictures',()=>{if(busy&&!stop)say('The connection is slow. Trying again…')})
const fail=e=>{bar(null);e instanceof Stopped?say('Stopped. Nothing was saved.'):say(e.message||'Something went wrong. Reload the page and try again.',true);if(!(e instanceof Stopped))console.error(e)}
const show=el=>{$('empty').hidden=true;$('result').hidden=el!==$('result');$('stage').querySelector('canvas')?.remove();if(el!==$('result')){$('result').pause();$('stage').append(el)}}
$('look').onclick=async()=>{if(!$('story').value.trim())return say('Write a story first.',true);hit('preview','Previewed the scenes');lock(true,'preview');bar(0);say('Setting up the scenes…');$('strip').replaceChildren();$('done').hidden=true
  try{await previews(full(),(c,i,s,n)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',`Scene ${i+1}: ${s.text||'action'}`);b.append(c);b.onclick=()=>{for(const x of $('strip').children)x.setAttribute('aria-pressed',x===b);const k=document.createElement('canvas');k.width=c.width;k.height=c.height;k.getContext('2d').drawImage(c,0,0);show(k)};$('strip').append(b);$('strip').hidden=false;if(!i)b.click();bar((i+1)/n);say(`Scene ${i+1} of ${n}`)},()=>stop);bar(null);say('These are your scenes. Tap one to see it larger.')}catch(e){fail(e)}lock(false)}
const all_=()=>voiceMB($('lang').value),mb=x=>Math.round(x*all_())
// How long the voice download still takes, from the speed of the last seconds
let pace=[];const left_=x=>{const t=performance.now();if(pace.length&&x<pace.at(-1)[1])pace=[];pace.push([t,x]);while(t-pace[0][0]>8000&&pace.length>2)pace.shift();const [t0,x0]=pace[0];if(t-t0<2500||x<=x0)return '';const s=(1-x)*(t-t0)/(x-x0)/1000;return s>90?`, about ${Math.round(s/60)} minutes left`:s>8?`, about ${Math.ceil(s/10)*10} seconds left`:', almost done'}
// Copying a prompt, writing or previewing means a video comes soon. The voice then downloads in the background.
// Not with mobile data, data saver or a weak connection, and not for somebody who reads the story aloud.
let begun=false;function soon(){const n=navigator.connection;if(begun||busy||$('teller').value==='mine'||!early||!able||!room()||n?.saveData||n?.type==='cellular'||(PHONE&&n?.type!=='wifi')||/2g|3g/.test(n?.effectiveType||''))return;begun=true
  const tell=t=>{if(!busy)$('early').textContent=t};early(x=>tell(x<.999?`Getting the voice ready while you write: ${mb(x)} of ${all_()} MB`:''),$('lang').value).then(()=>tell('The voice is ready.')).catch(()=>{begun=false;tell('')})}
for(const k of ['ask','askfight','askown','askpets','look'])$(k)?.addEventListener('click',soon);$('story').addEventListener('input',soon)
// Somebody who cannot wait for the voice still gets a video, with captions and music.
let quiet=false,skip=false,waiting;$('skip').onclick=()=>{if(busy){skip=true;$('skipbox').hidden=true;say('Going on without the voice…')}else{quiet=true;hit('without-voice','Made it without the voice');$('go').onclick().finally(()=>quiet=false)}}
let step='',told=0;addEventListener('pagehide',()=>{if(busy&&step)hit('left-while-'+step,'Left the page: '+step)})
const NAME=document.title,tab=t=>document.title=t?t+' | SpiritReels':NAME
$('go').onclick=async()=>{if(!$('story').value.trim())return say('Write a story first.',true);if(!able){hit('cannot-make-'+('VideoEncoder' in window?'no-video-type':'no-encoder'),'This browser cannot save videos');return say(whyNot(),true)}if(!room()){limits();return say($('left').textContent,true)}if(mine.recording())return say('Finish your recording first.',true);try{const r=readStory(full());direct(r.lines,r.chars)}catch(e){return say(e.message,true)}
  if(!await gate())return say('Give a star rating to make your next video.');const voice=await mine.take();lock(true,'video');$('early').textContent='';if(!voice.full&&!quiet)warm($('lang').value,full());await askSubscribe();hit('make-video','Pressed Make my video');bar(0);$('done').hidden=true;const t0=performance.now();let p0=0,wake=null,live=null,v0=null;$('skipbox').hidden=true
  const next=s=>{if(step!==s){step=s;if(busy)tabbed.set('busy','video-'+s);hit('step-'+s,'Reached: '+s)}},seen=n_=>{const c=n_;if(!live){live=document.createElement('canvas');{const w=n_.width>n_.height;live.width=w?480:270;live.height=w?270:480}show(live);$('stage').scrollIntoView({block:'nearest',behavior:'smooth'})}live.getContext('2d').drawImage(c,0,0,live.width,live.height)}
  const lost=()=>say('No internet connection. The download goes on when you are back online.',true);addEventListener('offline',lost)
  try{const file=$('music').files[0];let own;if(file){say('Reading your music…');const x=new OfflineAudioContext(2,1,48000);let b;try{b=await x.decodeAudioData(await file.arrayBuffer())}catch{throw Error('That music file could not be read. Use an MP3, M4A or WAV file.')}own=[...Array(Math.min(2,b.numberOfChannels)).keys()].map(c=>b.getChannelData(c).slice(0,48000*240))}
    wake=await navigator.wakeLock?.request('screen').catch(()=>null);step='voice'
    skip=false;tabbed.set('busy','video-'+step);clearTimeout(waiting);waiting=setTimeout(()=>{if(busy&&!stop&&!skip&&!quiet&&!voice.full&&/^voice/.test(step))$('skipbox').hidden=false},12000);const job=q=>make(full(),{own,...voice,quiet:q,stopped:()=>stop||(skip&&!q),on:(k,x,n)=>{if(stop||(skip&&!q))return
      if(k==='music')$('skipbox').hidden=true
      if(k==='load'){if(x==null)return say('The connection is slow. Trying again from the same place…');bar(x*.5);if(!n&&x<.999)tab(Math.floor(x*50)+'%');say(n||x>=.999?'Starting the voice…':`Getting the voice: ${mb(x)} of ${all_()} MB${left_(x)}. This is only needed once.`)}
      if(k==='voice'&&x&&!q){next('voices');const t=performance.now();v0??=[t,x];const s=x>v0[1]?(1-x)*(t-v0[0])/(x-v0[1])/1000:0;bar(.05+x*.25);tab(Math.floor(5+x*25)+'%');say(`Recording the voices: ${Math.round(x*100)}%`+(s>90?`, about ${Math.round(s/60)} minutes left`:s>8?`, about ${Math.ceil(s/10)*10} seconds left`:''))}if(k==='voice'&&!x&&!q)say('Starting the voice…')
      if(k==='scene')seen(n);if(k==='music'){bar(.3);say(own||$('tune').value!=='none'?'Making the music…':'Making the sounds…')}
      if(k==='picture'){if(!x){p0=performance.now();next('drawing');say('Drawing the first picture…');return}bar(.3+x*.7);if(n?.getContext&&performance.now()-told>250){told=performance.now();seen(n)}tab(Math.floor(30+x*70)+'%');if(x>.5)next('half-drawn');if(x>.02){const s=(performance.now()-p0)/x*(1-x)/1000;say(`Drawing: ${Math.floor(x*100)}%, ${s>90?`about ${Math.round(s/60)} minutes left`:s>10?`about ${Math.round(s/10)*10} seconds left`:'almost done'}.`+(window.soft?' No graphics card was found, so this is slow.':''))}}}})
    let r;try{r=await job(quiet)}catch(e){if(!skip||stop||quiet||!(e instanceof Stopped))throw e;quiet=true;$('skipbox').hidden=true;hit('without-voice','Made it without the voice');r=await job(true)}
    store.set('made',[...used(),Date.now()]);usedOnce();hit('video-finished','Finished a video');if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(r.blob);out=r;$('result').src=url;show($('result'));$('strip').hidden=true;$('save').href=url;$('save').download=(r.title.replace(/[^\p{L}\p{M}\p{N} _-]+/gu,'').trim().slice(0,60)||'spiritreel')+'.mp4';$('done').hidden=false;sharing(r.blob,$('save').download)
    $('note').textContent=`${Math.round(r.len)} seconds, ${(r.blob.size/1e6).toFixed(0)} MB.`+(r.plain===false?' Your browser saved it as a newer video type (VP9 or AV1). YouTube takes it, but some apps cannot open it.':'')+(quiet&&!voice.full?' Made without the computer voice.':'')+(r.otherMusic?' Your music could not be loaded, so it has the dark music.':'');bar(null);if(r.plain===false)hit('saved-other-type','Saved as VP9 or AV1');say(`Your video is ready. It took ${Math.max(1,Math.round((performance.now()-t0)/6e4))} min.`);tab('Ready');out.sounded=true
  }catch(e){fail(e);tab();if(!(e instanceof Stopped)&&/^voice/.test(step)&&!quiet){$('skipbox').hidden=false;say(e.message.replace(/ Uncaught.*$/,'')+' You can still make your video without the voice.',true)}else $('skipbox').hidden=true;hit(e instanceof Stopped?'stopped-'+step:`problem-${step}: ${String(e.message).slice(0,90)}`,e instanceof Stopped?'Pressed Stop: '+step:'Something broke: '+step)}removeEventListener('offline',lost);step='';clearTimeout(waiting);quiet=false;wake?.release?.();lock(false)}
addEventListener('focus',()=>{if(!busy)tab()})
// In another language the AI chat gets one more rule.
const inLang=t=>{const l=$('lang')?.value;if(!l||l==='en'||!/^(Format:|title:)/m.test(t))return t;return t+`\n\nLanguage: write the title and everything that is said or told in ${LANGS[l]}${l==='hi'?', in Hindi letters (Devanagari)':''}. Everything in square brackets, the character lines and the names in them stay in English, exactly as in the lists. Put the line "language: ${l}" under the title. The page finds places, moves and objects only in the brackets, so every line needs place, time, who and do.`}
// Some phones and apps block copying. Then the older way is tried, and at last the text is shown so people can copy it themselves.
const oldCopy=t=>{const a=document.createElement('textarea');a.value=t;a.readOnly=true;a.style.cssText='position:fixed;top:0;left:0;opacity:0;font-size:16px';document.body.append(a);a.select();a.setSelectionRange(0,t.length);let ok=false;try{ok=document.execCommand('copy')}catch{}a.remove();return ok}
async function copy(b,t){const o=b.dataset.name??=b.textContent,text=inLang(t),prompt=/^ask/.test(b.id),box=$('copybox');let ok=true;try{await navigator.clipboard.writeText(text)}catch{ok=oldCopy(text)}b.textContent=ok?'Copied':'Copy it below';clearTimeout(b.wait);b.wait=setTimeout(()=>b.textContent=o,2500)
  if(!ok)hit('copy-blocked','Copying was blocked');if(ok&&!prompt){box.hidden=true;return}
  (b.closest('.row')||b).after(box);box.hidden=false;$('copysay').textContent=(ok?'Copied. ':'This browser blocks copying. Hold your finger on the text below, choose “Select all”, then “Copy”. ')+(prompt?'Paste it into an AI chat, like ChatGPT, Gemini or Claude. Write your idea where it says [WRITE YOUR IDEA HERE]. Then copy the whole answer and paste it into the story box here.':'');const a=$('copytext');a.hidden=ok;a.value=ok?'':text;if(!ok){a.focus();a.select()}}
$('copycap').onclick=e=>out&&copy(e.target,out.title+(out.caption?'\n\n'+out.caption:''))
const FXW=['drop','calm','spirit:blue@leo','aura:purple@leo','versus','slash','impact','speed','crowd','kneeling','hollows','giant','eye','blink','hand','redlight','rain','flash','bell','door','monster','dog','slow','crater','ufo','money','hands:gold@leo','shield:blue@leo','portal','lightning','snow','embers','petals','confetti']
const ITEMW=ITEM_NAMES
const WORDS=`Only use these words:
place: ${PLACES.join(', ')}
time: ${TIMES.join(', ')} (blood is a red sky)
who: ${CAST.join(', ')} (1 to 4, separated by commas; hollow is the masked monster). says can also be spirit (a deep voice from the sky)
do: ${ACTIONS.join(', ')}
mood: neutral, happy, sad, angry, shock (one for each person, in the same order as who). For funny stories there are also waterfall (two waterfalls of tears), bigeyes (the eyes jump out), jawdrop (the mouth falls to the floor), steam (red face, steam from the ears) and hearts (heart eyes)
tone: ${TONES.join(', ')} (how a line in quotes is said; only when the feeling matters)
at: ${Object.keys(SPOTS).join(', ')} (optional, where each person stands, in the same order as who)
look: ${Object.keys(LOOKS).join(', ')} (optional, where each person looks)
back: ${BACKS.join(', ')} (optional, people in the background; backdo is their action and backmood their mood)
fx: ${FXW.join(', ')}, none. spirit, aura, hands (glowing hands) and shield need a colour and a character. Colours: ${COLORS.join(', ')}
cam: ${CAMERAS.join(', ')}
item: ${ITEMW.join(', ')} (a thing the person holds, wears or stands next to; only when the story has it). A colour and an owner are optional: item=sword:red@leo. Write it on every line where it should be seen.

Reply with the story text only.`
$('rate').onclick=async()=>{if(await review())$('rate').textContent='Thank you for your review'}
for(const [k,n] of [['ask','copy-story-prompt'],['askown','copy-character-prompt'],['askpets','copy-animal-prompt'],['askfight','copy-fight-prompt'],['save','download-video']])$(k).addEventListener('click',()=>hit(n))
$('askfight').onclick=e=>copy(e.target,`Write a 25 to 35 second anime-style fight for a vertical video with block characters. My two fighters and the reason they fight: [WRITE YOUR IDEA HERE]

The fight has five parts, in this order:
1. The stare. One short line of speech, then cam=eyes.
2. The first hit. The hero is losing. Use combo with stagger.
3. The silence. fx=calm, one very short line, cam=eyes.
4. The answer. fx=drop, powerup, then two or three different moves. Use fx=slow on one of them only.
5. The biggest hit, then a question. Do not say who won, or show that something worse is coming.

Rules:
- Original characters and story only. Do not use names from existing anime or games.
- 11 to 15 lines. Every line starts with directions in square brackets. Speech goes in "quotes" and the line needs says=NAME.
- A line with a fight move and no words needs hold=2 (seconds, 0.3 to 6).
- In a fight, who has two people and fx has versus. do has one action for each of them. Keep the same person first in every fight line.
- These moves belong together: uppercut or spinkick with launch, combo with stagger, strike with hit or dodge, kick with launch, teleport with struck, beam with block or beam, clash with clash.
- Give each fighter an aura in their own colour.

Example:
title: ...
series: ...
part: 1
---
[place=street time=dusk who=leo do=stand mood=neutral fx=none says=leo cam=eyes] "No."
[place=street time=blood who=rex,leo do=combo,stagger mood=angry,shock fx=versus,drop,aura:red@rex cam=low hold=2.3]
[place=street time=blood who=rex,leo do=launch,kick mood=shock,angry fx=versus,slow,aura:purple@leo cam=side hold=2.4]

${WORDS}`)
$('ask').onclick=e=>copy(e.target,`Write a 35 to 50 second supernatural anime-style story for a vertical video with block characters. My idea: [WRITE YOUR IDEA HERE]

Rules:
- First line is a hook. Short, simple sentences. 14 to 20 lines. End on a cliffhanger.
- Original characters and story only. Do not use names from existing anime or games.
- Every line starts with directions in square brackets, then what is said. Speech goes in "quotes" and the line needs says=NAME.
- A line with action and no words needs hold=1.5 (seconds).
- Use fx=drop when the heavy music starts and fx=calm when it goes quiet. Use fx=versus when two characters fight, and one action for each of them, such as do=strike,hit.

Format:
title: ...
series: ...
part: 1
---
[place=street time=night who=leo do=walk fx=calm cam=wide] Every night at midnight, a red door appears on my street.
[place=street time=blood who=leo,hollow do=strike,hit mood=angry fx=versus,drop,aura:blue@leo cam=spin hold=1.5]

${WORDS}`)
$('askpets').onclick=e=>{const w=$('shape').value==='wide';copy(e.target,`Write an adventure with funny talking animals that live like people. My idea: [WRITE YOUR IDEA HERE]

${w?'It is a wide video of 90 to 150 seconds, with 22 to 34 story lines.':'It is a Short of 30 to 45 seconds, with 10 to 13 story lines.'}

The story has five parts:
1. The first line is something impossible, or a big problem for everybody.
2. A small hero wants to fix it. Nobody believes in him.
3. He finds a funny friend, who is afraid of one thing.
4. The villain is stronger. The hero loses first. Then the friend does the thing he is afraid of, and they win.
5. Everybody is happy. The last line is a new question, so people want part 2.

Rules:
- Original animals and names only. Do not copy animals from other channels or films.
- First, 3 or 4 character lines. The animals are lion, cat, cobra and pigeon. style=none makes a lion without a mane, like a cub.
- Give everybody clothes that fit the story: extra=cape,backpack for a traveller, wear=dragon with extra=horns,cape for a villain, extra=chain,shades for somebody rich, wear=tunic with extra=patches for somebody poor.
- Go to 3 or 4 different places. Change the time of day too.
- Short, simple sentences. Every line starts with directions in square brackets.
- Speech goes in "quotes" and the line needs says=NAME.
- A fight line has two people, fx=versus, one action for each of them, no words and hold=1.8 (seconds).

A character line looks like these, and uses only words like these:
${READY.find(g=>g[0]==='Animals')[1].map(l=>'character: '+l).join('\n')}
voice: ${Object.keys(VOICE_NAMES).join(', ')}

Format:
title: ...
${w?'shape: wide\n':''}music: funny
character: ...
---
[place=village time=night who=kip do=lookup mood=shock back=few backdo=lookup fx=none cam=push] One morning, the sun did not come up.
[place=village time=night who=kip do=point mood=angry fx=none says=kip cam=close] "Then I will bring it back!"
[place=volcano time=blood who=kip,zarok do=uppercut,launch mood=angry,shock fx=versus,aura:gold@kip cam=low hold=1.8]

${WORDS.replace('who: ','who: your own characters, or ')}`)}
$('askown').onclick=e=>copy(e.target,`Write a funny 20 to 30 second Short with block characters that you design. My idea: [WRITE YOUR IDEA HERE]

The story has four parts:
1. A strange first line that nobody expects.
2. It gets worse.
3. A surprise.
4. A last line that goes back to the first line, so people watch it again.

Rules:
- Original characters and story only. Do not copy anyone from a game, an anime or a film.
- First, design 2 or 3 characters. One line for each, before the story. Give every character one thing people remember: a colour, a hat, a size.
- Then 8 to 10 story lines. Short, simple sentences. Every line starts with directions in square brackets.
- Speech goes in "quotes" and the line needs says=NAME.
- Speech is always shown close to the face. To show something big (ufo, money, a fall), use a line without words and with hold=1.6 (seconds), or a line without quotes.
- With two people, do has one action for each of them.

A character line uses only these words:
character: NAME (one word, 2 to 12 letters, not a name from the who list below)
skin: ${Object.keys(SKINS).join(', ')}
hair, tips, eyes, top, legs, shoes, accent (cape, hat, trim and badge): ${Object.keys(COLOR_NAMES).join(', ')}, or a code like #ff7a1f
style: ${STYLES.join(', ')} (the hair)
wear: ${WEARS.join(', ')}
hat: ${HATS.join(', ')}
badge: ${BADGES.join(', ')} (on the chest)
size: ${Object.keys(SIZES).join(', ')}
voice: ${Object.keys(VOICE_NAMES).join(', ')}
extra: ${EXTRAS.join(', ')} (one or more, separated by commas)
music: funny, happy, dark or aura (slow and heavy, for powers) (none only if I ask for no music)

Format:
title: ...
music: funny
character: max hair=black tips=blue style=messy wear=hoodie top=blue eyes=blue voice=boy
character: zib skin=green style=none wear=suit top=purple size=big voice=tough extra=antennas
---
[place=street time=night who=max do=stand mood=happy fx=none says=max cam=close] "I sold my brother to aliens."
[place=street time=night who=max,zib do=point,shock mood=happy fx=ufo cam=wide hold=1.6]

${WORDS.replace('who: ','who: your own characters, or ')}`)
const el2=(t,x)=>{const e=document.createElement(t);e.textContent=x;return e}
// an effect like "aura:blue@leo" goes to the first person of the line
function forMe(x){if(!x.includes('@'))return x;const a=$('story'),t=a.value,s=t.lastIndexOf('\n',a.selectionStart-1)+1,m=t.slice(s).split('\n')[0].match(/\bwho=(\w+)/);return m?x.replace(/@\w+$/,'@'+m[1]):x}
// your own characters also get a button under "Who"
function people(){if(!whoBox)return;let c=[];try{c=readStory(full()).chars.filter(c=>!c.as)}catch{return}whoBox.querySelectorAll('.own').forEach(b=>b.remove());whoBox.prepend(...c.map(({name})=>{const b=el2('button',name);b.type='button';b.className='own';b.onclick=()=>{put('who',name);b.textContent='Added';setTimeout(()=>b.textContent=name,700)};return b}));studio?.roles();builder?.refresh();home?.mark()}
// ---- word buttons: put a direction into the line under the cursor
const GROUPS=[['Background','place',PLACES],['Time','time',TIMES],['Who','who',CAST],...MOVES.map(([n,l])=>['Moves: '+n.toLowerCase(),'do',l]),['Object','item',ITEMW],['Effect','fx',FXW],['Camera','cam',CAMERAS]]
function put(k,v){const a=$('story'),t=a.value,own=/^\s*character\s*:/i;let c=a.selectionStart,s=t.lastIndexOf('\n',c-1)+1;while(own.test(t.slice(s))&&t.indexOf('\n',s)>=0)c=s=t.indexOf('\n',s)+1;const e=(t.indexOf('\n',c)+1||t.length+1)-1;let l=t.slice(s,e);const m=l.match(/^\[([^\]]*)\]\s*/);let p=m?m[1].split(/\s+/).filter(Boolean):[];const body=m?l.slice(m[0].length):l,i=p.findIndex(x=>x.startsWith(k+'=')),list=['who','do','fx','item'].includes(k)
  if(i<0)p.push(`${k}=${v}`);else{let old=p[i].slice(k.length+1).split(',').filter(x=>x!=='none');if(k==='do'&&old.length>=(p.find(x=>x.startsWith('who='))||'').split(',').length)old=old.slice(0,-1);p[i]=`${k}=`+(list?(old.includes(v)&&k!=='do'?old.filter(x=>x!==v):[...old,v].slice(k==='fx'?-6:-3)).join(','):v);if(p[i]===k+'=')p.splice(i,1)}
  l=(p.length?`[${p.join(' ')}] `:'')+body;a.value=t.slice(0,s)+l+t.slice(e);const q=s+l.length;a.setSelectionRange(q,q);store.set('mine',true);typed();$('now').textContent='Your line: '+l;$('now').hidden=false}
const nice=(k,x)=>k==='do'?moveName(x):x.replace(/[:@]/g,' ')
for(const [n,k,v] of GROUPS){const d=document.createElement('div'),h=document.createElement('h3'),r=document.createElement('div');h.textContent=n;for(const x of v){const b=document.createElement('button');b.type='button';const t=el2('span',nice(k,x));if(k==='place'){const pic=el2('i',''),q=placeSpot(x);pic.style.backgroundSize=q.size;pic.style.backgroundPosition=q.at;b.className='pic';b.append(pic)}b.append(t);b.onclick=()=>{put(k,k==='fx'?forMe(x):x);t.textContent='Added';setTimeout(()=>t.textContent=nice(k,x),700)};r.append(b)}d.append(h,r);if(k==='who')whoBox=r;$('words').append(d)}
studio=setupStudio({story:$('story'),changed(){store.set('mine',true);typed();people()},addMove(a){put('do',a)},goPreview(){$('look').scrollIntoView({behavior:'smooth',block:'center'});if(!busy)$('look').click()}})
// ---- scene cards and ideas
builder=setupBuilder({story:$('story'),full,changed(){store.set('mine',true);typed()},busy:()=>busy,phone:PHONE,picture:maker.picture,stage:show,moves:MOVES,moveName,hit,saved:()=>store.get('mine'),load(k,v){if(k==='story'){setText(v);store.set('mine',false);store.set('draft',full());$('starter').selectedIndex=-1}else store.set(k,v)},note(t,bad){$('cnote').textContent=t;$('cnote').className='small'+(bad?' bad':'')}})
if(store.get('cards'))builder.show(true,true)
home=setupHome({story:$('story'),changed(){store.set('mine',true);typed();people()},busy:()=>busy,hit})
people()
{let a;const b=$('hearteller'),t=$('teller'),f=()=>b.hidden=t.value==='mine';t.addEventListener('change',f);f();b.onclick=()=>{a?.pause();a=new Audio($('lang').value!=='en'?`media/voices/${$('lang').value}-${t.value}.mp3`:`media/voices/${/^(classic|rant|girl|deep|woman)$/.test(t.value)?'t-':''}${t.value}.mp3`);a.play().catch(()=>say('The example could not be played. Try again.',true))}}
// ---- the language of the story
{const L=$('lang');let was=L.value;langs=()=>{const l=L.value,n=LANGS[l];$('langbox').hidden=l==='en';$('langnote').textContent=l==='en'?'':`Write the words of your story in ${n}. This page does not translate. Words in [square brackets] stay in English. Places, moves and objects come only from the brackets, or from the scene cards.`;$('langexample').textContent=`Use a ${n} example`.replace('a I','an I')
  // A download for the other language stops. What is already here is kept.
  if(l!==was){was=l;begun=false;if(!busy){closeVoices();$('early').textContent=''}}}
 L.addEventListener('change',()=>{langs();if(L.value!=='en')hit('language-'+L.value,'Chose '+LANGS[L.value])})
 $('langexample').onclick=()=>{if(store.get('mine')&&!confirm('Replace the story in the box?'))return;setText(EXAMPLES[L.value]);store.set('mine',false);store.set('draft',full());$('starter').selectedIndex=-1};langs()}
// On GitHub Pages the source link points at the repository by itself.
if(SOURCE)$('source').href=SOURCE;const gh=location.hostname.match(/^([\w-]+)\.github\.io$/);if(gh){const r=location.pathname.split('/')[1]||location.hostname;$('source').href=`https://github.com/${gh[1]}/${r}`}
// the sample video only plays while it can be seen

window.pageReady=true
