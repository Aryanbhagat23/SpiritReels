// Reads a story file and turns every sentence into a shot.
import {readCharacter,MOST} from './custom.js'
import {findItems,readItems,ITEMS} from './items.js'
import {langOf} from '../lang.js'
import {mend} from './mend.js'
export const VOICES={leo:6,mum:3,dad:9,brother:4,girl:1,rex:5,mayor:10,guard:9,monster:10,hollow:5,rival:5,spirit:9,narrator:6}
const BUILT=Object.keys(VOICES).filter(x=>!['narrator','spirit'].includes(x))
export const CAST=BUILT
export const PLACES=['street','room','plaza','gate','school','basement','shrine','forest','beach','rooftop','arena','snow','castle','volcano','moon','palace','village','garden','balcony','chapel','camp','canteen']
// how the picture of a place is found in media/places3.jpg: seven in a row
export const placeSpot=p=>{const i=PLACES.indexOf(p),n=Math.ceil(PLACES.length/7);return {size:`700% ${n*100}%`,at:`${i%7*100/6}% ${Math.floor(i/7)*100/(n-1)}%`}}
export const TIMES=['day','dusk','night','blood','dream','storm']
export const ACTIONS=['idle','walk','run','talk','sad','punch','sweep','shock','raise','point','strike','dash','hit','fly','land','jump','float','powerup','kneel','fall','turn','lookup','stand','combo','stagger','block','dodge','kick','launch','clash','beam','teleport','struck','wave','laugh','cry','cheer','clap','dance','spin','think','shrug','bow','salute','sit','sleep','sneak','shiver','throw','ready','backflip','cartwheel','roll','spinkick','uppercut','slam','cast','soar']
// a person can do these while they speak
const WHILE=new Set(['wave','laugh','cry','cheer','clap','dance','think','shrug','bow','salute','sit','sneak','shiver','ready','cast','soar'])
export const FX=['number','redlight','bell','door','monster','flash','rain','dog','broom','crowd','switch','nowall','spirit','aura','kneeling','hollows','eye','blink','tears','giant','hand','slash','impact','speed','versus','drop','calm','slow','crater','ufo','money','hands','shield','portal','lightning','snow','embers','petals','confetti']
export const MUSIC=['dark','aura','funny','happy','none']
export const COLORS=['red','blue','gold','green','purple','white']
export const CAMERAS=['push','wide','close','closeside','low','orbit','side','top','bell','wall','sky','behind','spin','rise','crash','pull','tilt','fly','eyes','fist']
// Where a person stands [left-right, front-back] and where they look
export const SPOTS={left:[-2.6,0],middle:[0,0],right:[2.6,0],frontleft:[-2.2,1.9],front:[0,1.9],frontright:[2.2,1.9],backleft:[-3.3,-4],back:[0,-4],backright:[3.3,-4]}
export const LOOKS={camera:0,left:-1.25,right:1.25,away:Math.PI}
// How many people are in the background
export const BACKS=['none','few','many','crowd']
// The last five are funny faces (gag.js)
export const MOODS=['neutral','happy','sad','angry','shock','waterfall','bigeyes','jawdrop','steam','hearts']
// How a line is said. A quote with a feeling gets one by itself.
export const TONES=['plain','happy','excited','sad','crying','angry','shout','scared','whisper','calm']
const FEELS={happy:'happy',sad:'sad',angry:'angry',shock:'scared',waterfall:'crying',bigeyes:'scared',jawdrop:'scared',steam:'angry',hearts:'happy'}
export const PEOPLE=4 // in one scene
// Reads a story. When it has words that the site does not know, they are repaired first and "notes" says what changed.
export function readStory(text){
  try{if(messy(text))throw Error('');const s=strict(text);direct(s.lines,s.chars);return {...s,notes:[]}}catch(e){
    if(/has no lines/.test(e.message))throw e
    const m=mend(text,{CAST:BUILT,PLACES,TIMES,ACTIONS,FX,MUSIC,COLORS,CAMERAS,SPOTS,LOOKS,BACKS,MOODS,TONES,PEOPLE}),s=strict(m.text)
    // the last way out: a line that still cannot be read keeps only its words
    s.lines.forEach((l,i)=>{try{direct([l],s.chars)}catch{s.lines[i]=l.replace(/^\[[^\]]*\]?\s*/,'').trim()||'[hold=1.5]'}})
    return {...s,notes:m.notes}}}
// stars, bullets and numbers from an AI chat would be read aloud, and [place: room] would not be seen
const messy=t=>/\*\*|^[ \t]*(?:[-*•>#]+|\d+[.)])[ \t]*\[|^[ \t]*\[\s*(?:place|time|who|do|mood|cam|fx|says)\s*(?::|\s=)/im.test(t)||/^\s*title\s*:/im.test(t)&&!/^---\s*$/m.test(t)
export function strict(text){
  text=text.replace(/^\uFEFF/,'').replace(/\r/g,'').replace(/^\s*```\w*\s*$/gm,'')
  const cut=text.search(/^---\s*$/m),meta={}
  if(cut>=0)for(const l of text.slice(0,cut).split('\n')){const m=l.match(/^(\w+)\s*:\s*(.*)$/);if(m)meta[m[1].toLowerCase()]=m[2].trim()}
  const lines=(cut>=0?text.slice(cut).replace(/^---\s*/,''):text).split('\n').map(s=>s.trim()).filter(Boolean)
  const own=/^character\s*:\s*/i,chars=[];for(const l of text.split('\n').map(s=>s.trim()).filter(s=>own.test(s)))chars.push({...readCharacter(l.replace(own,''),[...Object.keys(VOICES),...chars.map(c=>c.name)],CAST),line:l})
  for(const c of chars)if(c.as&&chars.find(x=>x.as===c.as)!==c)throw Error(`Two characters replace ${c.as}. Only one of them can use as=${c.as}.`)
  if(chars.length>MOST)throw Error(`A story can have ${MOST} of your own characters.`)
  if(meta.music&&!MUSIC.includes(meta.music=meta.music.toLowerCase()))throw Error(`Unknown music "${meta.music}". Use ${MUSIC.join(', ')}.`)
  const said=lines.filter(l=>!own.test(l));delete meta.character;said.lang=langOf(meta.language,said.join(' '))
  if(!said.length)throw Error('The story has no lines after the --- line.')
  return {meta,lines:said,chars}}
const has=(s,...w)=>w.some(x=>new RegExp('\\b('+x+')\\b','i').test(s))
function tags(l){const o={};const m=l.match(/^\[([^\]]*)\]\s*/);if(m)for(const p of m[1].split(/\s+/)){const i=p.indexOf('=');if(i>0)o[p.slice(0,i).toLowerCase()]=p.slice(i+1).toLowerCase()}return [o,m?l.slice(m[0].length):l]}
function guess(s,st){
  const was=st.place
  if(has(s,'street','house','houses','outside','road','rain'))st.place='street'
  if(has(s,'bell','mayor','whole town','square'))st.place='plaza'
  if(has(s,'gate','guard','king','army','bridge'))st.place='gate'
  if(has(s,'school','teacher','class','desk'))st.place='school'
  if(has(s,'breakfast','dinner','bed','kitchen','my room','sleep','window'))st.place='room'
  if(has(s,'under our floor','basement','underground','tunnel'))st.place='basement'
  if(has(s,'forest','woods'))st.place='forest'
  if(has(s,'beach','ocean'))st.place='beach'
  if(has(s,'rooftop','skyscraper'))st.place='rooftop'
  if(has(s,'arena','stadium'))st.place='arena'
  if(has(s,'castle','throne'))st.place='castle'
  if(has(s,'palace'))st.place='palace'
  if(has(s,'village'))st.place='village'
  if(has(s,'royal garden','rose garden','castle garden'))st.place='garden'
  if(has(s,'balcony'))st.place='balcony'
  if(has(s,'chapel','wedding day','at the altar'))st.place='chapel'
  if(has(s,'battlefield','war camp'))st.place='camp'
  if(has(s,'canteen','tea stall','chai','samosa'))st.place='canteen'
  if(has(s,'volcano','lava'))st.place='volcano'
  if(has(s,'on the moon','in space'))st.place='moon'
  if(has(s,'night','midnight','tonight','dark','sleep'))st.time='night'
  if(has(s,'morning','breakfast','noon'))st.time='day'
  // School is in the day, unless the story says that it is night there.
  else if(has(s,'school')&&was!=='school'&&!has(s,'night','midnight','tonight','dark'))st.time='day'}
const KIN=[['mum','mum|mom|mother'],['dad','dad|father'],['brother','brother'],['girl','girl|sister|maya'],['rex','rex|bully|rival'],['mayor','mayor'],['guard','guard|old man']]
function people(s,own=[]){const w=own.filter(k=>has(s,k));for(const [k,r] of KIN)if(has(s,r))w.push(k)
  if(has(s,'I','me','my','we','our')||!w.length)w.unshift('leo');return w.slice(0,3)}
// who has the thing: the last person named before it ("Rex dropped his sword"), if that person is in the picture
function owner(s,who,own){let at=-1,w='';for(const [k,r] of [['leo','I|me|my|we|our'],...KIN,...own.map(k=>[k,k])])for(const m of s.matchAll(new RegExp('\\b('+r+')\\b','gi')))if(m.index>at){at=m.index;w=k}return who.includes(w)?w:''}
function act(s){if(has(s,'ran','run','running','followed','chase'))return 'run';if(has(s,'walk','walked','went','comes?','came'))return 'walk';if(has(s,'punch','hit','threw','throw'))return 'punch';if(has(s,'sweeps?','swept','broom'))return 'sweep';if(has(s,'shaking','sad','cry','crying','alone','nobody'))return 'sad';if(has(s,'exploded','vanish','gone','never','forever','silence'))return 'shock';return 'idle'}
function effects(s){const f=[];const n=s.match(/\b(\d{1,5})\b/);if(has(s,'number','level','wrist'))f.push('number:'+(n?n[1]:'0'));if(has(s,'rain','raining'))f.push('rain');if(has(s,'bell rang','bell rings','bell'))f.push('bell');if(has(s,'monster'))f.push('monster');if(has(s,'exploded','punch'))f.push('flash');if(has(s,'dog'))f.push('dog');if(has(s,'broom','sweeps?'))f.push('broom');if(has(s,'everybody','everyone','whole street','whole town','crowd'))f.push('crowd');if(has(s,'red'))f.push('redlight');if(has(s,'door'))f.push('door');if(has(s,'switch'))f.push('switch');return f}
// a letter or a number, in any language
const WORD=/[\p{L}\p{N}]/u
const CAMS=['push','wide','close','low','orbit','side']
export function direct(lines,chars=[]){
  const own=chars.map(c=>c.name),CAST=[...BUILT,...own],english=(lines.lang||langOf('',lines.join(' ')))==='en'// places, moves and things are only guessed from English words
  const st={place:'street',time:'dusk'},out=[];let c=0
  lines.forEach((raw,li)=>{
    const [t,l]=tags(raw);if(english)guess(l,st)
    if(t.place){if(!PLACES.includes(t.place))throw Error(`Line ${li+1+chars.length}: unknown place "${t.place}". Use ${PLACES.join(', ')}.`);st.place=t.place}
    if(t.time){if(!TIMES.includes(t.time))throw Error(`Line ${li+1+chars.length}: unknown time "${t.time}". Use ${TIMES.join(', ')}.`);st.time=t.time}
    if(t.cam&&!CAMERAS.includes(t.cam))throw Error(`Line ${li+1+chars.length}: unknown camera "${t.cam}". Use ${CAMERAS.join(', ')}.`)
    const who=t.who?t.who.split(','):people(l,own);for(const w of who)if(!CAST.includes(w))throw Error(`Line ${li+1+chars.length}: unknown character "${w}". Use ${CAST.join(', ')}.`)
    const row=Math.max(1,who.length),each=(k,list,n)=>{const v=t[k]?t[k].split(','):[];for(const x of v)if(!list.includes(x))throw Error(`Line ${li+1+chars.length}: unknown ${n} "${x}". Use ${list.join(', ')}.`);return v}
    if(who.length>PEOPLE)throw Error(`Line ${li+1+chars.length}: a scene can have ${PEOPLE} people.`)
    const at=each('at',['auto',...Object.keys(SPOTS)],'position').slice(0,row),look=each('look',['auto',...Object.keys(LOOKS)],'direction').slice(0,row),[bn]=each('back',BACKS,'background people'),[bd]=each('backdo',ACTIONS,'action'),[bm]=each('backmood',MOODS,'feeling'),[tone]=each('tone',TONES,'way of speaking');each('mood',MOODS,'feeling')
    const more={li,...(at.length?{at}:{}),...(look.length?{look}:{}),...(bn||bd||bm?{back:{n:bn||'few',act:bd||'idle',mood:bm||''}}:{})},ml=(t.mood||'').split(',')
    for(const f of (t.fx||'').split(','))if(f&&f!=='none'&&!FX.includes(f.split(':')[0]))throw Error(`Line ${li+1+chars.length}: unknown effect "${f}". Use ${FX.join(', ')}.`)
    for(const f of (t.fx||'').split(','))if(/^(spirit|aura|hands|shield)/.test(f)){const [,c,w]=f.match(/^\w+:(\w+)@(\w+)$/)||[];if(!COLORS.includes(c)||!CAST.includes(w))throw Error(`Line ${li+1+chars.length}: write "${f.split(':')[0]}" as ${f.split(':')[0]}:blue@leo. Colours: ${COLORS.join(', ')}.`)}
    const seen=!english?{items:[],rest:''}:t.item?{rest:findItems(l).rest}:findItems(l);let items=[];if(t.item)try{items=readItems(t.item,CAST)}catch(e){throw Error(`Line ${li+1+chars.length}: ${e.message}`)}
    const dos=t.do?t.do.split(','):[];for(const a of dos)if(!ACTIONS.includes(a))throw Error(`Line ${li+1+chars.length}: unknown action "${a}". Use ${ACTIONS.join(', ')}.`)
    const fxs=t.fx?t.fx.split(',').filter(x=>x!=='none'):null,once=['drop','calm','blink','hand','slash','impact','flash']
    if(!l.trim()){const h=+t.hold;if(!(h>=.3&&h<=6))throw Error(`Line ${li+1+chars.length}: a line without words needs hold=1.5 (seconds, 0.3 to 6).`);const a=dos.length?dos:['idle'];out.push({...more,text:'',hold:h,quote:false,voice:'narrator',place:st.place,time:st.time,who,act:a[0],acts:a,mood:t.mood||'',fx:fxs||[],items,cam:t.cam||CAMS[c++%CAMS.length]});return}
    const units=[];for(const part of l.split(/([“"«][^”"»]+[”"»])/)){if(!part.trim())continue;const q=/^[“"«]/.test(part.trim())
      const clean=part.replace(/[“”"«»]/g,'').trim();if(!WORD.test(clean))continue
      for(const s of clean.match(/[^.!?…।]+[.!?…।]*/g)||[clean]){const x=s.trim();if(!WORD.test(x))continue;const p=units.at(-1);if(p&&p.q===q&&(x.length<14||p.x.length<14)&&p.x.length+x.length<46)p.x+=' '+x;else units.push({x,q})}}
    const spk=t.says||people(l,own).find(w=>w!=='leo')||'leo';if(spk!=='spirit'&&!CAST.includes(spk))throw Error(`Line ${li+1+chars.length}: unknown speaker "${spk}".`)
    units.forEach((u,i)=>{const far=spk==='spirit',on=u.q&&!far,ac=on?[WHILE.has(dos[Math.max(0,who.indexOf(spk))]??'')?dos[Math.max(0,who.indexOf(spk))]:'talk']:dos.length?dos:[english?act(l):'idle'],all=on&&t.show==='all'&&who.length>(who.includes(spk)?1:0),cast=all?who.includes(spk)?who:[spk,...who].slice(0,PEOPLE):who,cam=((i===0||far)&&t.cam)||(all?'push':on?(c%2?'close':'closeside'):CAMS[c%CAMS.length]);c++;if(!t.item&&english)for(const x of findItems(u.x).items)if(items.length<3&&!items.some(o=>o.k===x.k))items=[...items,{...x,w:u.q?'':owner(u.x.slice(0,x.i),who,own)}]
      const nth=Math.max(0,who.indexOf(spk)),one=on&&!all?{at:at[nth]?[at[nth]]:undefined,look:look[nth]?[look[nth]]:undefined}:all&&cast!==who?{at:at.length?['front',...at]:undefined,look:look.length?['camera',...look]:undefined}:{}
      if(all){const said=ac[0];ac.splice(0,1,...cast.map(w=>w===spk?said:dos[who.indexOf(w)]||'idle'))}
      const tn=tone||(on?FEELS[ml[nth]||ml[0]]:'')
      out.push({...more,...one,...(tn&&tn!=='plain'&&!far?{tone:tn}:{}),text:u.x,quote:u.q,voice:u.q?spk:'narrator',place:st.place,time:st.time,who:all?cast:on?[spk]:who,carry:!on&&i>0&&ac.some(a=>['fall','turn','kneel','land','powerup','float','fly','jump'].includes(a)),
        act:ac[0],acts:ac,mood:(all&&cast!==who&&t.mood?','+t.mood:on&&!all&&t.mood?ml[nth]||ml[0]:t.mood)||(u.q&&['sad','shock'].includes(dos[0])?dos[0]:''),fx:fxs?fxs.filter(f=>i===0||!once.includes(f)):effects(seen.rest),items,cam:!t.cam&&!on&&items.some(x=>(['car','chest','campfire'].includes(x.k)||ITEMS[x.k].room))&&!['push','wide','side'].includes(cam)?'push':cam})})})
  // "as" lets one of your own people take somebody's part without changing the story
  const as=Object.fromEntries(chars.filter(c=>c.as).map(c=>[c.as,c.name])),to=w=>Object.hasOwn(as,w)?as[w]:w
  if(chars.some(c=>c.as))for(const s of out){s.who=[...new Set(s.who.map(to))];s.voice=to(s.voice);s.fx=s.fx.map(f=>f.replace(/@(\w+)$/,(m,w)=>'@'+to(w)));s.items=s.items.map(x=>({...x,w:to(x.w)}))}
  return out}
export function words(text){const w=text.split(/\s+/),o=[];let b='';for(const x of w){if(b&&(b.length+x.length>17||/[.,!?…।]$/.test(b))){o.push(b);b=x}else b=b?b+' '+x:x}if(b)o.push(b);if(o.length>1&&/^[\u0900-\u097f]{1,3}।?$/.test(o.at(-1))&&!/[.,!?…।]$/.test(o.at(-2)))o.push(o.splice(-2).join(' '));return o}
