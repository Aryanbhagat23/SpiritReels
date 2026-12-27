// The update line at the top of the page. Only the big new things, newest first. Small fixes do not belong here.
// date (year-month-day), a short title, one short sentence, and where a tap goes.
export const NEWS=[
  {date:'2026-12-27',title:'Use your own voice',text:'Read your story aloud and your voice is in the video. A subscriber asked for this.',go:'#make'},
  {date:'2026-12-27',title:'4 storyteller voices',text:'Pick Classic, Fast rant, Fast rant girl, or Deep and slow.',go:'#make'},
  {date:'2026-12-25',title:'Your own characters',text:'Choose the hair, the clothes and the voice.',go:'#guide'},
  {date:'2026-12-24',title:'Fight scenes',text:'Punches, kicks, beams and slow motion.',go:'#guide'},
  {date:'2026-12-22',title:'Make a 3D game',text:'Build a chase game and share it with a link.',go:'game/'}]
const box=document.getElementById('news'),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e}
const day=d=>new Date(d+'T12:00:00').toLocaleDateString('en',{month:'short',day:'numeric'})
if(box&&NEWS.length){const id=NEWS[0].date+NEWS[0].title;let seen='';try{seen=localStorage.getItem('spiritreel.news')||''}catch{}
  const top=el('div','newsline'),a=el('a','newest'),b=el('button','newsmore','What’s new'),l=el('ul','newslist');a.href=NEWS[0].go;a.append(el('b',seen===id?'tag old':'tag',seen===id?'Latest':'New'),el('span','',NEWS[0].title));top.append(a,b);b.type='button';l.id='newslist';l.hidden=true
  for(const n of NEWS){const i=el('li'),c=el('a'),d=el('time','',day(n.date));d.dateTime=n.date;c.href=n.go;c.append(d,el('b','',n.title),el('span','',n.text));c.onclick=()=>open(false);i.append(c);l.append(i)}
  const open=o=>{l.hidden=!o;b.textContent=o?'Close':'What’s new';b.setAttribute('aria-expanded',String(o))};open(false);b.setAttribute('aria-controls','newslist');b.onclick=()=>open(l.hidden)
  box.append(top,l);box.hidden=false;try{localStorage.setItem('spiritreel.news',id)}catch{}}
