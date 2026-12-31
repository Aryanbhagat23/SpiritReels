// The front of the page: the characters, the places and the example. A tap changes the story text in the same way as writing it.
import {readStory,direct,PLACES,CAST} from './engine/director.js'
import {ALL,nameOf,picOf} from './ready.js'
import {MOST} from './engine/custom.js'
const $=id=>document.getElementById(id),cap=t=>t[0].toUpperCase()+t.slice(1)
const OWN=/^\s*character\s*:/i,ownName=l=>l.replace(OWN,'').trim().split(/\s+/)[0].toLowerCase(),asOf=l=>l.match(/\bas=(\w+)/i)?.[1].toLowerCase()
export const PLACE_NAMES={street:'Street',room:'Bedroom',plaza:'Town square',gate:'Old gate',school:'School',basement:'Basement',shrine:'Shrine',forest:'Forest',beach:'Beach',rooftop:'Rooftop',arena:'Arena',snow:'Snow',castle:'Throne room',volcano:'Volcano',moon:'Moon',palace:'Palace',village:'Village',garden:'Garden',balcony:'Balcony',chapel:'Chapel',camp:'Knight camp',canteen:'Canteen'}
const TOP=['canteen','village','beach','volcano','garden','moon','rooftop','school','arena']
// the person with the most scenes has the main part
export function mainOf(text){try{const {lines,chars}=readStory(text.split('\n').filter(l=>!OWN.test(l)).join('\n')),n={};for(const x of direct(lines,chars))for(const w of new Set(x.who))if(CAST.includes(w))n[w]=(n[w]||0)+1;return Object.entries(n).sort((a,b)=>b[1]-a[1])[0]?.[0]||''}catch{return 'leo'}}
export const playing=text=>{const l=text.split('\n').find(l=>OWN.test(l)&&asOf(l)&&ALL.some(x=>nameOf(x)===ownName(l)));return l?ownName(l):''}
// puts a ready character in the main part, or takes them out again
export function star(text,name){const L=text.split('\n'),now=playing(text),old=L.find(l=>OWN.test(l)&&ownName(l)===now),part=old?asOf(old):mainOf(text)
  const rest=L.filter(l=>!(OWN.test(l)&&(ownName(l)===now||ownName(l)===name||asOf(l)===part)));if(now===name)return {text:rest.join('\n'),part,out:true}
  if(!part)throw Error('This story has its own characters in every part. Choose another story in step 1, or change the people in the scene cards.')
  if(rest.filter(l=>OWN.test(l)).length>=MOST)throw Error(`A story can have ${MOST} extra people. Take one “character:” line out of the story first.`)
  return {text:[`character: ${ALL.find(l=>nameOf(l)===name)} as=${part}`,...rest].join('\n'),part}}
// the same place in every line
export const move=(text,place)=>text.split('\n').map(l=>{if(!l.trim()||OWN.test(l))return l;const m=l.match(/^(\s*\[)([^\]]*)(\].*)$/);if(!m)return `[place=${place}] ${l}`;const p=m[2].split(/\s+/).filter(x=>x&&!/^place=/i.test(x));return m[1]+[`place=${place}`,...p].join(' ')+m[3]}).join('\n')
export const onePlace=text=>{const s=text.split('\n').filter(l=>l.trim()&&!OWN.test(l)).map(l=>l.match(/^\s*\[[^\]]*\bplace=(\w+)/i)?.[1]);return s.length&&s.every(x=>x&&x===s[0])?s[0]:''}

export function setupHome({story,changed,busy,hit}){
  const el=(t,o={},...c)=>{const e=Object.assign(document.createElement(t),o);e.append(...c);return e},faces=[],places=[]
  const say=(box,t,undo)=>{const b=$(box);b.hidden=!t;b.querySelector('span').textContent=t;b.querySelector('button').hidden=!undo}
  let last=null
  const mark=()=>{const w=playing(story.value),p=onePlace(story.value);for(const [b,n] of faces)b.setAttribute('aria-pressed',String(n===w));for(const [b,n] of places)b.setAttribute('aria-pressed',String(n===p));if(last&&story.value!==last.now){last=null;say('picknote','');say('placenote','')}}
  const put=(box,text,t)=>{const was=story.value;story.value=text;last={was,now:text};changed();mark();say(box==='picknote'?'placenote':'picknote','');say(box,t,true)}
  const undo=()=>{if(!last)return;story.value=last.was;last=null;changed();mark();say('picknote','');say('placenote','')};$('pickundo').onclick=$('placeundo').onclick=undo
  const go=box=>$(box).closest('.step').scrollIntoView({block:'center'})
  function pickStar(n){if(busy())return say('picknote','Wait until the video is ready, or press Stop first.');if(!story.value.trim()){return say('picknote','The story is empty. Choose a story in step 1 first.')}
    try{const r=star(story.value,n);put('picknote',r.text,r.out?`${cap(n)} is out. ${cap(r.part)} plays again.`:`${cap(n)} has the main part now, instead of ${cap(r.part)}.`);if(!r.out)hit('front-character','Chose a character on the front')}catch(e){say('picknote',e.message)}}
  function pickPlace(p,far){if(far)go('placenote');if(busy())return say('placenote','Wait until the video is ready, or press Stop first.');if(!story.value.trim())return say('placenote','The story is empty. Choose a story in step 1 first.')
    if(onePlace(story.value)===p)return say('placenote',`Your story is already there: ${PLACE_NAMES[p]}.`);put('placenote',move(story.value,p),`Every scene is here now: ${PLACE_NAMES[p]}.`);hit('front-place','Chose a place on the front')}
  ALL.forEach((l,i)=>{const n=nameOf(l);const pic=el('i');pic.style.backgroundPosition=picOf(i);const b=el('button',{type:'button',className:'face',onclick:()=>pickStar(n)},pic,cap(n));faces.push([b,n]);$('pickfaces').append(b)})
  const order=[...TOP,...PLACES.filter(p=>!TOP.includes(p))];for(const p of order)for(const [box,far] of [['worldpics',true],['pickplaces',false]]){const b=el('button',{type:'button',className:'world',onclick:()=>pickPlace(p,far)},el('img',{loading:'lazy',decoding:'async',width:480,height:270,alt:'',src:`media/home/${p}.webp`}),el('span',{textContent:PLACE_NAMES[p]||cap(p)}));places.push([b,p]);$(box).append(b)}
  $('allworlds').onclick=()=>{$('worldpics').classList.add('all');$('allworlds').hidden=true}
  const d=$('example'),v=d.querySelector('video');let got=null;const play=()=>v.play().catch(()=>{v.muted=true;return v.play()}).catch(()=>{})
  // Safari only plays a video from a server that can send it in pieces. Ours cannot, so there the whole file is loaded first.
  const apple=/^((?!chrome|android|crios|fxios).)*safari/i.test(navigator.userAgent)||/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1
  $('showexample').onclick=async()=>{d.showModal();if(!v.src){if(!apple)v.src=v.dataset.src;else{got||=fetch(v.dataset.src).then(r=>{if(!r.ok)throw 0;return r.blob()});try{v.src=URL.createObjectURL(await got)}catch{got=null;v.src=v.dataset.src}}}if(d.open)play();hit('see-example','Watched the example')};d.onclick=e=>{if(e.target===d)d.close()};d.addEventListener('close',()=>v.pause())
  mark();return {mark}}
