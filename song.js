// The free song near the top of the page: listen, download, or put it in your video.
import {hit} from './review.js'
const $=id=>document.getElementById(id),b=$('songplay'),bar=$('songbar'),t=$('songtime'),say=x=>$('songsay').textContent=x
const mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');let a=null,busy=false,held=false
const show=()=>{const on=a&&!a.paused;b.classList.toggle('on',!!on);b.setAttribute('aria-label',on?'Pause Moonfall Aura':'Play Moonfall Aura')}
// Safari only plays sound that it can ask for in pieces, and our host sends whole files. So the page gets the file first.
async function start(){if(busy)return;busy=true;b.classList.add('wait');say('')
  try{const x=new Audio();x.loop=true;const r=await fetch(new URL('./music/aura.mp3',import.meta.url));if(!r.ok)throw 0;x.src=URL.createObjectURL(new Blob([await r.arrayBuffer()],{type:'audio/mpeg'}));x.onplay=x.onpause=show;x.ontimeupdate=()=>{t.textContent=mmss(x.currentTime);if(!held&&x.duration)bar.value=x.currentTime/x.duration*1000};a=x;bar.disabled=false;hit('song-play','Played Moonfall Aura');await a.play()}
  catch(e){say(a&&e?.name==='NotAllowedError'?'The song is ready. Press Play again.':'The song could not be loaded. Check your connection and try again.')}
  busy=false;b.classList.remove('wait');show()}
b.onclick=()=>a?a.paused?(say(''),a.play().catch(()=>{})):a.pause():start()
bar.oninput=()=>{held=true;if(a?.duration)t.textContent=mmss(bar.value/1000*a.duration)};bar.onchange=()=>{held=false;if(a?.duration)a.currentTime=Math.min(a.duration-.05,bar.value/1000*a.duration)}
$('songget').addEventListener('click',()=>hit('song-download','Downloaded Moonfall Aura'))
$('songuse').onclick=()=>{a?.pause();const s=$('tune');s.value='aura';$('music').value='';s.dispatchEvent(new Event('input'));hit('song-use','Chose Moonfall Aura for a video');say('Done. Moonfall Aura is the music of your video now.');s.scrollIntoView({block:'center'});s.focus({preventScroll:true})}
$('songcredit').onclick=async()=>{const c='Music: Moonfall Aura (Slowed) by Leozu - youtube.com/@leozzu';try{await navigator.clipboard.writeText(c);say('Copied. Paste it in your description.')}catch{say(c)}}
// The video maker needs the sound and the power of the device for itself.
for(const id of ['go','look','myrec'])$(id)?.addEventListener('click',()=>a?.pause())
addEventListener('play',e=>{if(!e.target.muted)a?.pause()},true)
window.songReady=true
