// A game is a small list of choices. This file knows every choice, checks them, and packs them into a link.
export const HEROES={leo:'Leo',girl:'Maya',rex:'Rex',brother:'Milo',mum:'Mum',dad:'Dad',rival:'Kai',guard:'Guard',mayor:'Mayor'}
export const HUNTERS={hollow:'The Hollow',monster:'Shadow giant',rival:'Kai',mayor:'Mayor',guard:'Guard',rex:'Rex',girl:'Maya',leo:'Leo'}
export const FACES=[...new Set([...Object.keys(HEROES),...Object.keys(HUNTERS)])] // the order in media/faces.jpg
export const PLACES={street:'Street',plaza:'Town square',shrine:'Forest shrine',school:'School hall'}
export const SKIES={day:'Day',dusk:'Sunset',night:'Night',blood:'Red sky'}
export const RULES={eye:['The moon is an eye','When it opens, do not move.'],lamp:['Only light is safe','They cannot enter the light, but each light burns out.'],look:['Do not turn around','They only move behind your back.'],chase:['Just run','They never stop chasing you.']}
export const POWERS={blast:['Spirit blast','Throws everyone near you back.'],freeze:['Stop time','Freezes them for three seconds.'],dash:['Dash','A burst of speed.']}
export const ITEMS={orb:'Orbs',coin:'Coins',star:'Stars'}
export const COLORS={purple:'Purple',blue:'Blue',red:'Red',gold:'Gold',green:'Green',white:'White'}
export const BASE={title:'The Moon Is Watching',hero:'leo',hunter:'hollow',place:'street',sky:'night',rule:'eye',power:'blast',item:'orb',color:'purple',count:6,hunters:2,speed:3,start:'In this town, nobody moves when the moon opens its eye.',win:'You made it out. But the eye followed you home.',lose:'It saw you move.'}
export const EXAMPLES=[BASE,
 {title:'Stay in the Light',hero:'girl',hunter:'monster',place:'shrine',sky:'blood',rule:'lamp',power:'dash',item:'star',color:'gold',count:6,hunters:1,speed:3,start:'In this town, the dark has teeth.',win:'The sun came back. Nobody else did.',lose:'The light went out.'},
 {title:'Do Not Turn Around',hero:'brother',hunter:'mayor',place:'school',sky:'night',rule:'look',power:'freeze',item:'coin',color:'red',count:6,hunters:2,speed:2,start:'In this school, the mayor only moves when you blink.',win:'You got out. He is still smiling.',lose:'You looked away.'},
 {title:'Rex Wants a Fight',hero:'rival',hunter:'rex',place:'plaza',sky:'dusk',rule:'chase',power:'blast',item:'orb',color:'blue',count:8,hunters:2,speed:3,start:'Rex says this town only has room for one of us.',win:'Rex went home early.',lose:'Rex wins this time.'}]
const pick=(v,o,d)=>typeof v==='string'&&Object.hasOwn(o,v.toLowerCase())?v.toLowerCase():d,num=(v,a,b,d)=>v!==null&&v!==''&&Number.isFinite(+v)?Math.min(b,Math.max(a,Math.round(+v))):d,text=(v,n,d)=>typeof v==='string'&&v.trim()?v.replace(/\s+/g,' ').trim().slice(0,n):d
// Anything odd or missing falls back to a safe choice, so a shared link can never break the page.
export function clean(r){r=r&&typeof r==='object'?r:{};return {title:text(r.title,40,BASE.title),hero:pick(r.hero,HEROES,BASE.hero),hunter:pick(r.hunter,HUNTERS,BASE.hunter),place:pick(r.place,PLACES,BASE.place),sky:pick(r.sky,SKIES,BASE.sky),rule:pick(r.rule,RULES,BASE.rule),power:pick(r.power,POWERS,BASE.power),item:pick(r.item,ITEMS,BASE.item),color:pick(r.color,COLORS,BASE.color),count:num(r.count,3,10,6),hunters:num(r.hunters,1,3,2),speed:num(r.speed,1,5,3),start:text(r.start,110,BASE.start),win:text(r.win,90,'You made it out.'),lose:text(r.lose,90,'They got you.')}}
export const pack=r=>{const b=new TextEncoder().encode(JSON.stringify(Object.values(clean(r))));return btoa(String.fromCharCode(...b)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
export function unpack(s){try{const v=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));if(!Array.isArray(v))return null;const k=Object.keys(clean({}));return clean(Object.fromEntries(k.map((x,i)=>[x,v[i]])))}catch{return null}}
// Reads what an AI chat answered, even with extra words or a code block around it.
export function readAnswer(s){const a=s.indexOf('{'),b=s.lastIndexOf('}');if(a<0||b<a)return null;try{const o=JSON.parse(s.slice(a,b+1).replace(/[“”]/g,'"').replace(/,\s*}/g,'}'));return Object.keys(o).some(k=>k in BASE)?clean(o):null}catch{return null}}
const list=o=>Object.entries(o).map(([k,v])=>`"${k}"${Array.isArray(v)?` (${v[0]}: ${v[1]})`:''}`).join(', ')
export const prompt=idea=>`You are designing a small 3D chase game with block characters. The player collects things, avoids the hunters, then escapes through a red door. There are three nights, each harder.

My idea: ${idea.trim()||'surprise me with one strange rule'}

Answer with one JSON object and nothing else. Use only these choices:
title: up to 40 letters
hero: ${list(HEROES)}
hunter: ${list(HUNTERS)}
place: ${list(PLACES)}
sky: ${list(SKIES)}
rule: ${list(RULES)}
power: ${list(POWERS)}
item: ${list(ITEMS)}
color: ${list(COLORS)}
count: how many things to collect on the first night, 3 to 10
hunters: how many hunters on the first night, 1 to 3
speed: hunter speed, 1 to 5
start: one creepy opening line, up to 110 letters
win: one line for when the player escapes, up to 90 letters
lose: one line for when the player is caught, up to 90 letters

Write original names and lines. Do not use names from any show, film or game.`
