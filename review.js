// Counts visits and button presses without cookies, and asks for a star review before a person uses the site a second time.
import {HOME,COUNTER,CHANNEL} from './config.js'
const get=k=>{try{return localStorage.getItem('spiritreel.'+k)}catch{return null}},set=(k,v)=>{try{localStorage.setItem('spiritreel.'+k,v)}catch{}}
export const on=!!COUNTER&&(location.hostname===HOME||new URLSearchParams(location.search).has('testreview'))
const wait=[],ready=()=>typeof window.goatcounter?.count==='function'
const flush=()=>{while(ready()&&wait.length)window.goatcounter.count(wait.shift())}
export function hit(path,title=path){if(!on)return;wait.push({path,title,event:true});flush()}
if(on){const s=document.createElement('script');s.async=true;s.dataset.goatcounter=`https://${COUNTER}.goatcounter.com/count`;s.src='https://gc.zgo.at/count.js';s.onload=flush;if(location.hostname===HOME)document.head.append(s)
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
<p class="rv-small">Only the site owner reads this. Do not write your name or other private details.</p>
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
// ---- Subscribe buttons, and a request before a video. After a press it stays away for one day
const SUB=CHANNEL&&CHANNEL+'?sub_confirmation=1',pressed=()=>{set('subscribe',Date.now());hit('subscribe','Pressed Subscribe')}
for(const a of document.querySelectorAll('.subscribe'))if(SUB){a.href=SUB;a.target='_blank';a.rel='noopener';a.hidden=false;a.addEventListener('click',pressed)}
let sub=null
export function askSubscribe(){if(!SUB||Date.now()-(+get('subscribe')||0)<864e5)return Promise.resolve();
 if(!sub){sub=document.createElement('dialog');sub.className='review';sub.setAttribute('aria-labelledby','sb-t');sub.innerHTML=`<h2 id="sb-t">This site is free. Help it grow?</h2><p>One person makes it, on the YouTube channel Leozu. Subscribe to see new characters and how-to videos first.</p><div class="rv-acts"><button class="btn" type="button" id="sb-go">Continue to my video</button><a class="btn yt" id="sb-yes" target="_blank" rel="noopener">Subscribe on YouTube</a></div>`;document.body.append(sub);const y=sub.querySelector('#sb-yes');y.href=SUB;y.onclick=()=>{pressed();sub.querySelector('#sb-t').textContent='Thank you!'};sub.querySelector('#sb-go').onclick=()=>sub.close()}
 if(sub.open)return Promise.resolve();sub.querySelector('#sb-t').textContent='This site is free. Help it grow?';sub.showModal();return new Promise(ok=>sub.addEventListener('close',()=>ok(),{once:true}))}
