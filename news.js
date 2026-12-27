// The update line at the top of the page. Put the newest one first: date (year-month-day), a short text, and where the button goes.
export const NEWS=[
  {date:'2026-12-27',text:'You can now use your OWN voice in your videos. A subscriber asked for it!',go:'#make',button:'Try it'},
  {date:'2026-12-27',text:'New storyteller voices: Fast rant, Fast rant girl, and Deep and slow. Also a subscriber idea!'},
  {date:'2026-12-26',text:'Videos now finish more often on slow internet and on phones.'},
  {date:'2026-12-25',text:'Make your own characters: choose the hair, the clothes and the voice.',go:'#guide',button:'See how'},
  {date:'2026-12-25',text:'The game page opens faster and runs more smoothly.'},
  {date:'2026-12-24',text:'Fight scenes: punches, kicks, beams and slow motion.',go:'#guide',button:'See how'},
  {date:'2026-12-22',text:'Make your own 3D chase game and share it with a link.',go:'game/',button:'Make a game'}]
const box=document.getElementById('news'),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e}
const day=d=>new Date(d+'T12:00:00').toLocaleDateString('en',{month:'short',day:'numeric'}),row=n=>{const r=[el('time','',day(n.date)),el('span','what',n.text)];r[0].dateTime=n.date;if(n.go){const a=el('a','',n.button||'Open');a.href=n.go;r.push(a)}return r}
if(box&&NEWS.length){const id=NEWS[0].date+NEWS[0].text;let seen='';try{seen=localStorage.getItem('spiritreel.news')||''}catch{}
  const top=el('div','newsline');top.append(el('b',seen===id?'tag old':'tag',seen===id?'Latest':'New'),...row(NEWS[0]));box.append(top)
  if(NEWS.length>1){const b=el('button','linkish','All updates'),l=el('ul');b.type='button';l.id='newslist';l.hidden=true;for(const n of NEWS.slice(1)){const i=el('li');i.append(...row(n));l.append(i)}b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','newslist');b.onclick=()=>{l.hidden=!l.hidden;b.textContent=l.hidden?'All updates':'Close';b.setAttribute('aria-expanded',String(!l.hidden))};top.append(b);box.append(l)}
  box.hidden=false;try{localStorage.setItem('spiritreel.news',id)}catch{}}
