// The website moved from GitHub to its own address. This sends visitors of the old address to the new one and takes their saved
// stories, characters and limits with them. A copy of this site on any other address never does this.
(()=>{const OLD='aryanbhagat23.github.io',BASE='/SpiritReels',NEW='https://spiritreels.app',MINE=/^(spiritreel\.|spiritplay)/
if(location.hostname==='www.spiritreels.app')return location.replace(NEW+location.pathname+location.search+location.hash)
if(location.origin===NEW){const m=/^#moved=([^&]*)&to=(.*)$/.exec(location.hash);if(!m)return
  // Only what comes from the old address counts, and nothing that is already here is replaced.
  try{if(new URL(document.referrer).hostname===OLD)for(const [k,v] of Object.entries(JSON.parse(decodeURIComponent(m[1]))))if(MINE.test(k)&&typeof v==='string'&&localStorage.getItem(k)===null)localStorage.setItem(k,v)}catch{}
  return history.replaceState(null,'',location.pathname+location.search+decodeURIComponent(m[2]))}
if(location.hostname!==OLD||!location.pathname.startsWith(BASE))return
// Voice recordings cannot move, so somebody who has some may finish that video here.
const recorded=async()=>{try{if(!(await indexedDB.databases()).some(d=>d.name==='spiritreel-voice'))return false;return await new Promise(ok=>{const q=indexedDB.open('spiritreel-voice');q.onerror=()=>ok(false);q.onsuccess=()=>{const db=q.result,end=x=>{db.close();ok(x)};try{const c=db.transaction('lines').objectStore('lines').count();c.onsuccess=()=>end(c.result>0);c.onerror=()=>end(false)}catch{end(false)}}})}catch{return false}}
const go=()=>{const o={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(MINE.test(k))o[k]=localStorage.getItem(k)}}catch{}
  location.replace(NEW+(location.pathname.slice(BASE.length)||'/')+location.search+'#moved='+encodeURIComponent(JSON.stringify(o))+'&to='+encodeURIComponent(location.hash))}
const bar=()=>{const d=document.createElement('div'),b=document.createElement('button');d.className='moved';d.setAttribute('role','status');d.append('SpiritReels moved to spiritreels.app. Your voice recordings are only on this old address, so finish that video first. ',b);b.type='button';b.textContent='Go to the new address';b.onclick=go;document.body.prepend(d)}
// The new address has to answer first. When it does not, everything stays as it is.
fetch(NEW+'/here.txt',{cache:'no-store',signal:AbortSignal.timeout?.(6000)}).then(r=>r.text()).then(async t=>{if(!/^SpiritReels is here/.test(t))return;if(!await recorded())go();else if(document.body)bar();else addEventListener('DOMContentLoaded',bar)}).catch(()=>{})})()
