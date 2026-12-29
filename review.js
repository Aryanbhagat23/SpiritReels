// Counts visits and button presses without cookies, and asks for a star review before a person uses the site a second time.
import {HOMES,COUNTER,CHANNEL} from './config.js'
const get=k=>{try{return localStorage.getItem('spiritreel.'+k)}catch{return null}},set=(k,v)=>{try{localStorage.setItem('spiritreel.'+k,v)}catch{}}
const PRIVACY=new URL('./privacy/',import.meta.url).href
export const on=!!COUNTER&&(HOMES.includes(location.hostname)||new URLSearchParams(location.search).has('testreview'))
const wait=[],ready=()=>typeof window.goatcounter?.count==='function'
const flush=()=>{while(ready()&&wait.length)window.goatcounter.count(wait.shift())}
export function hit(path,title=path){if(!on)return;wait.push({path,title,event:true});flush()}
if(on){const s=document.createElement('script');s.async=true;s.dataset.goatcounter=`https://${COUNTER}.goatcounter.com/count`;s.src='https://gc.zgo.at/count.js';s.onload=flush;if(HOMES.includes(location.hostname))document.head.append(s)
 for(const e of document.querySelectorAll('[data-counted]'))e.hidden=false}
// Call when a person finished something (a video, or a game link).
export const used=()=>set('used','1')
const WORDS=['','Bad','Not great','Okay','Good','Amazing']
let box=null
function build(){box=document.createElement('dialog');box.className='review';box.setAttribute('aria-labelledby','rv-t')
 box.innerHTML=`<form method="dialog"><h2 id="rv-t">How many stars?</h2><p id="rv-why"></p>
<fieldset><legend class="rv-hide">Your rating</legend><div class="rv-stars">${[1,2,3,4,5].map(i=>`<label><input type="radio" name="rv" value="${i}" required><span aria-hidden="true">★</span><span class="rv-hide">${i} ${i>1?'stars':'star'}, ${WORDS[i]}</span></label>`).join('')}</div></fieldset>
<p id="rv-word" class="rv-word" aria-hidden="true"></p>
<label class="rv-label" for="rv-text">What should we add or fix? (optional)</label><textarea id="rv-text" rows="3" maxlength="300" placeholder="More places, new characters, a new power"></textarea>
<p class="rv-small">Only the site owner reads this. Do not write your name or other private details. <a href="${PRIVACY}" target="_blank">Privacy</a></p>
<div class="rv-acts"><button class="btn" type="button" id="rv-no">Not now</button><button class="btn main" type="submit" id="rv-ok" disabled>Send my review</button></div></form>`
 document.body.append(box)
 const stars=[...box.querySelectorAll('input')],paint=n=>stars.forEach((x,i)=>x.parentNode.classList.toggle('on',i<n)),val=()=>+(stars.find(x=>x.checked)?.value||0)
 stars.forEach((x,i)=>{x.onchange=()=>{paint(val());box.querySelector('#rv-word').textContent=WORDS[val()];box.querySelector('#rv-ok').disabled=false};x.parentNode.onmouseenter=()=>paint(i+1)})
 box.querySelector('.rv-stars').onmouseleave=()=>paint(val())
 box.querySelector('#rv-no').onclick=()=>box.close('')
 box.querySelector('form').onsubmit=e=>{e.preventDefault();const n=val(),t=box.querySelector('#rv-text').value.replace(/\s+/g,' ').trim().slice(0,300);if(!n)return
  hit(`review-${n}-stars`,`Review: ${n} of 5 stars`);if(t)hit(`feedback (${n} of 5): ${t}`,'Feedback');set('reviewed',n);box.close('sent')}}
// Opens the review. Gives true when it was sent.
export function ask(why='Your rating and ideas decide what gets added next.'){if(!on)return Promise.resolve(true);if(!box)build();if(box.open)return Promise.resolve(false);box.querySelector('#rv-why').textContent=why;box.returnValue='';box.showModal();return new Promise(ok=>box.addEventListener('close',()=>ok(box.returnValue==='sent'),{once:true}))}
// The first use is open to everyone. The second one needs a review, one time only.
export const gate=async()=>!on||!get('used')||!!get('reviewed')||ask('You already used this once. Rate the site one time, and then you can keep using it.')
// ---- "Send an idea": a box without stars. The idea arrives in the same list, on a line that starts with "idea:"
let idea=null
function buildIdea(){idea=document.createElement('dialog');idea.className='review';idea.setAttribute('aria-labelledby','id-t');idea.innerHTML=`<form><h2 id="id-t">What should we add?</h2><p>A character, a place, a voice, or something that is too hard to use. Every idea helps.</p><label class="rv-label" for="id-text">Your idea</label><textarea id="id-text" rows="4" maxlength="300" required placeholder="A pirate ship with a talking parrot"></textarea><p class="rv-small">Only the site owner reads this. Do not write your name or other private details. <a href="${PRIVACY}" target="_blank">Privacy</a></p><p id="id-say" class="rv-word" role="status"></p><div class="rv-acts"><button class="btn" type="button" id="id-no">Close</button><button class="btn main" type="submit" id="id-ok">Send my idea</button></div></form>`
 document.body.append(idea);const q=x=>idea.querySelector(x),say=t=>q('#id-say').textContent=t;q('#id-no').onclick=()=>idea.close()
 q('form').onsubmit=e=>{e.preventDefault();const t=q('#id-text').value.replace(/\s+/g,' ').trim().slice(0,300);if(t.length<4)return say('Write a few words first.')
  let sent=[];try{sent=JSON.parse(get('ideas')||'[]').filter(x=>Date.now()-x<864e5)}catch{}if(sent.length>=5)return say('You sent five ideas today. Thank you! Come back tomorrow.')
  if(!ready())return say('It could not be sent. A blocker in your browser may stop it. Write your idea under a video on YouTube.')
  hit('idea: '+t,'Idea');set('ideas',JSON.stringify([...sent,Date.now()]));q('#id-text').value='';say('Thank you! Your idea was sent.')}}
for(const b of document.querySelectorAll('.sendidea')){b.hidden=!on;b.onclick=()=>{if(!idea)buildIdea();idea.querySelector('#id-say').textContent='';if(!idea.open)idea.showModal()}}
// ---- Subscribe buttons, and a request before a video. After a press it stays away for one day
const SUB=CHANNEL&&CHANNEL+'?sub_confirmation=1',pressed=()=>{set('subscribe',Date.now());hit('subscribe','Pressed Subscribe')}
for(const a of document.querySelectorAll('.subscribe'))if(SUB){a.href=SUB;a.target='_blank';a.rel='noopener';a.hidden=false;a.addEventListener('click',pressed)}
let sub=null
export function askSubscribe(){if(!SUB||Date.now()-(+get('subscribe')||0)<864e5)return Promise.resolve();
 if(!sub){sub=document.createElement('dialog');sub.className='review';sub.setAttribute('aria-labelledby','sb-t');sub.innerHTML=`<h2 id="sb-t">This site is free. Help it grow?</h2><p>One person makes it, on the YouTube channel Leozu. Subscribe to see new characters and how-to videos first.</p><div class="rv-acts"><button class="btn" type="button" id="sb-go">Continue to my video</button><a class="btn yt" id="sb-yes" target="_blank" rel="noopener">Subscribe on YouTube</a></div>`;document.body.append(sub);const y=sub.querySelector('#sb-yes');y.href=SUB;y.onclick=()=>{pressed();sub.close()};sub.querySelector('#sb-go').onclick=()=>sub.close()}
 if(sub.open)return Promise.resolve();sub.querySelector('#sb-t').textContent='This site is free. Help it grow?';sub.showModal();return new Promise(ok=>sub.addEventListener('close',()=>ok(),{once:true}))}
