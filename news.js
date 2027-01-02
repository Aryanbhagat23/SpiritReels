// The update line at the top of the page. Only the big new things, newest first. Small fixes do not belong here.
// date (year-month-day), a short title, one short sentence, where a tap goes and, for the three at the front, a picture.
export const NEWS=[
  {date:'2027-01-02',pic:'media/home/big.webp',title:'Big objects',text:'A clock tower, a giant bell, a ship, a rocket, a throne, a statue, a fountain and a campfire. Subscribers asked for this.',go:'#wordbox'},
  {date:'2027-01-01',pic:'media/home/funny.webp',title:'Funny faces',text:'Waterfall tears, giant eyes, a jaw on the floor, steam and heart eyes. A subscriber asked for this.',go:'#make'},
  {date:'2026-12-31',pic:'media/home/canteen.webp',title:'Funny animals',text:'A lion, a cat, a cobra and a pigeon, with their own stories.',go:'#studio'},
  {date:'2026-12-31',title:'Wide videos',text:'For normal YouTube videos. On a computer, up to 5 minutes long.',go:'#shape'},
  {date:'2026-12-29',title:'The old kingdom',text:'Kings, knights, a horse and a ring.',go:'#make'},
  {date:'2026-12-29',title:'5 more languages',text:'Hindi, Spanish, French, Italian and Portuguese.',go:'#make'},
  {date:'2026-12-29',title:'Captions on or off',text:'And school is really dark at night now.',go:'#caps'},
  {date:'2026-12-28',title:'Build your story with scene cards',text:'Tap to choose the place, the words and the camera. Control every person, not only the hero.',go:'#make'},
  {date:'2026-12-28',title:'Gods, new voices and feelings',text:'22 ready-made characters, 9 new voices, and voices that whisper, cry or shout.',go:'#studio'},
  {date:'2026-12-28',title:'Free music: Moonfall Aura',text:'A dark, slowed song. Listen, download it, or put it in your video.',go:'#song'},
  {date:'2026-12-28',title:'Objects in your story',text:'Write “I found a red sword” and he holds it. 12 objects, from a pizza to a car. A subscriber asked for this.',go:'#wordbox'},
  {date:'2026-12-27',title:'Design your own character',text:'Tap to choose the hair, clothes and voice. Watch them move in 3D.',go:'#studio'},
  {date:'2026-12-27',title:'New worlds and moves',text:'8 new backgrounds, 24 new moves, and magic hands, shields and portals.',go:'#wordbox'},
  {date:'2026-12-27',title:'Use your own voice',text:'Read your story aloud and your voice is in the video. A subscriber asked for this.',go:'#make'},
  {date:'2026-12-24',title:'Fight scenes',text:'Punches, kicks, beams and slow motion.',go:'#guide'},
  {date:'2026-12-22',title:'Make a 3D game',text:'Build a chase game and share it with a link.',go:'game/'}]
const box=document.getElementById('news'),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e}
const day=d=>new Date(d+'T12:00:00').toLocaleDateString('en',{month:'short',day:'numeric'})
const link=(n,c)=>{const a=el('a',c);a.href=n.go;a.onclick=()=>{const d=document.querySelector(n.go[0]==='#'?n.go:'#x');if(d?.tagName==='DETAILS')d.open=true};return a}
if(box&&NEWS.length){const id=NEWS[0].date+NEWS[0].title;let seen='';try{seen=localStorage.getItem('spiritreel.news')||''}catch{}
  const a=link(NEWS[0],'newest');a.append(el('b','tag',seen===id?'Latest':'New'),el('span','',NEWS[0].title));box.append(a);box.hidden=false;try{localStorage.setItem('spiritreel.news',id)}catch{}}
const cards=document.getElementById('newcards')
if(cards){const text=n=>{const t=el('time','',day(n.date));t.dateTime=n.date;return [t,el('b','',n.title),el('span','',n.text)]}
  for(const n of NEWS.filter(n=>n.pic)){const c=link(n,'newcard'),i=el('img');i.loading='lazy';i.alt='';i.width=480;i.height=270;i.src=n.pic;c.append(i,...text(n).slice(1));cards.append(c)}
  const d=el('details','older'),l=el('ul');for(const n of NEWS.filter(n=>!n.pic)){const i=el('li'),c=link(n);c.append(...text(n));i.append(c);l.append(i)}d.append(el('summary','','More updates'),l);cards.after(d)}
