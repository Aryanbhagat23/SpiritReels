// Repairs a story that has words the site does not know, so one wrong word does not stop the video.
// It only runs when the strict reader says no. A story that is fine is never touched.
import {COLOR_NAMES,SKINS,STYLES,WEARS,HATS,SIZES,VOICE_NAMES,EXTRAS,BADGES,PANTS,SLEEVES,FIELDS,MOST,ANIMALS} from './custom.js'
import {ITEM_NAMES} from './items.js'
const map=s=>Object.fromEntries(s.trim().split(/\s*\n\s*/).flatMap(l=>{const [to,from]=l.split(/\s*:\s*/);return from.split(/\s+/).map(x=>[x,to])}))
const PLACE=map(`room: bedroom house home apartment kitchen livingroom hospital office bathroom hotel lab laboratory clinic library indoors
school: classroom hallway corridor university college academy gym
canteen: cafeteria cafe restaurant diner teastall teashop foodcourt dhaba stall
street: city town alley road alleyway sidewalk neighborhood neighbourhood downtown market park bridge outside outdoors highway playground carnival
plaza: square mall station airport shop store marketplace
gate: entrance wall prison portal doorway
basement: cave dungeon tunnel sewer cellar underground crypt tomb bunker vault jail
shrine: temple church altar sanctuary dojo cathedral
forest: woods jungle swamp meadow wilderness farm lake river field cemetery graveyard
beach: ocean sea island shore desert ship boat underwater
rooftop: roof tower skyscraper building skyline sky cliff heaven
arena: stadium colosseum battleground ring dojoring void
snow: ice mountain mountains tundra winter icecave
castle: throne throneroom fortress
volcano: hell lava underworld inferno ruins wasteland
moon: space galaxy planet spaceship cosmos dimension
camp: battlefield tent war warzone`),TIME=map(`day: morning noon afternoon midday daytime sunny
dusk: evening sunset dawn sunrise twilight golden
night: midnight dark nighttime
blood: red apocalypse eclipse bloodmoon crimson
storm: rain rainy thunder thunderstorm stormy cloudy
dream: heaven magic flashback memory fantasy`),CAM=map(`push: zoom zoomin dolly medium mid normal static default front slowzoom forward follow
close: closeup facecam portrait extremeclose macro
closeside: overshoulder shoulder ots profile
wide: establishing full long far wideshot drone landscape
low: lowangle ground hero worm
top: overhead birdseye bird aerial high highangle above
pull: zoomout back backward
crash: shake shaky handheld whip fast
orbit: circle rotate around pan tracking arc
eyes: eye
behind: pov backshot
tilt: dutch`),DO=map(`stand: stare look watch wait nothing listen freeze smirk smile nod
idle: none rest breathe
walk: enter leave approach step exit stepforward march
run: chase escape sprint flee rush charge
talk: say speak yell scream shout whisper tell ask
shock: gasp surprised scare scared react fear panic afraid shocked
point: show blame accuse
punch: attack fight hit_someone fist beat jab
strike: slash swing cut stab swordslash sword slice
beam: blast shoot fire laser energy fireball kamehameha
powerup: transform awaken charge_up glow unleash power aura
cast: magic spell summon
fall: collapse die faint defeated dead trip lie
kneel: beg bow_down pray
cry: weep sob
sad: lonely depressed
laugh: giggle chuckle
float: levitate hover
teleport: vanish disappear appear dash_away
block: defend guard protect
dodge: evade
hit: hurt damaged damage
raise: lift hold grab take pickup reach give
sit: sitdown
sleep: rest_in_bed dream
sneak: hide crawl
shiver: tremble shaking shake nervous
ready: stance pose fightpose
think: wonder confused
turn: turnaround lookback spin_around
fly: thrown knockback`),MOOD=map(`happy: smile excited joy proud confident love laughing smirk cheerful hopeful relieved kind friendly
sad: crying cry lonely hurt depressed tired pain guilty disappointed broken
angry: mad rage furious evil serious determined annoyed hate cold intense menacing
shock: scared surprised fear shocked afraid worried nervous confused terrified panic
neutral: calm normal none default plain bored silent thinking
waterfall: waterfalls bawling flood floods
bigeyes: big_eyes gianteyes giant_eyes eyepop popeyes popping_eyes
jawdrop: jaw jaw_drop jawdropped gobsmacked
steam: steaming boiling fuming
hearts: heart hearteyes heart_eyes inlove lovestruck`),TONE=map(`plain: normal neutral none serious default cold robotic
happy: cheerful proud kind warm friendly
excited: energetic hyped
sad: lonely tired hurt
crying: cry sobbing
angry: mad furious evil rage menacing
shout: yell scream shouting screaming loud yelling
scared: fear nervous shaky afraid panic worried shocked surprised
whisper: quiet soft whispering low
calm: gentle slow deep`),FXS=map(`impact: explosion explode boom shake screenshake shockwave quake earthquake punch
lightning: thunder electric electricity spark sparks
embers: fire flames burn burning flame
flash: light glow blast white
redlight: blood red alarm danger
tears: cry crying
speed: speedlines fast motion blur
slow: slowmo slowmotion slow-motion
calm: silence quiet soft fog smoke mist dark
snow: ice frost
money: coins gold cash
confetti: party celebrate
petals: flowers sakura
drop: bass beat music
eye: eyes glowingeyes`),COL=map(`red: crimson orange scarlet blood pink-red
blue: cyan teal navy aqua lightblue
gold: yellow golden orange-gold
green: lime emerald
purple: pink violet magenta black dark
white: silver grey gray`),INK=map(`grey: gray silver ash
red: crimson scarlet ruby
blue: royalblue skyblue azure
cyan: teal aqua turquoise lightblue
yellow: gold golden
green: lime emerald olive
purple: violet magenta lavender
pink: rose
brown: chestnut tan auburn beige
blond: blonde
black: dark
white: snow cream ivory`),ITEM=map(`sword: knife blade dagger katana axe weapon
phone: smartphone cellphone mobile
gift: box present package
book: notebook diary scroll
moneybag: money cash bag
letter: note paper
spear: staff lance
car: truck taxi
rose: flower flowers
chest: treasure
clocktower: clock bigben
bell: churchbell gong
statue: monument sculpture
throne: kingschair
rocket: spaceship rocketship
boat: ship sailboat pirateship
campfire: bonfire`),WHO=map(`mum: mom mother mommy mama woman
dad: father daddy papa man
brother: bro son kid boy child littlebrother
girl: sister daughter maya friend girlfriend heroine
rex: bully enemy rival villain boss
mayor: oldman grandpa grandfather teacher principal boss_man
guard: soldier police cop officer
hollow: monster demon ghost shadow creature beast spirit_monster
leo: hero me i main protagonist mc player boy_hero`),MUSICS=map(`dark: sad horror scary suspense mysterious tense default
aura: epic phonk hype action battle intense slowed
funny: comedy silly
happy: upbeat cheerful chill lofi
none: off no silent silence`)
const KINGDOM={king:'hair=brown wear=royal top=red extra=crown,beard size=big voice=man',queen:'hair=blond style=long wear=gown top=purple hat=tiara voice=woman',prince:'hair=blond style=messy wear=royal top=blue voice=boy',princess:'hair=blond style=long wear=gown top=pink hat=tiara voice=girl',knight:'wear=knight top=blue hat=knight voice=tough',wizard:'hair=white wear=robe top=purple hat=wizard extra=beard voice=old',robot:'skin=grey style=none wear=armor top=grey voice=robot',god:'hair=white style=long wear=divine top=white extra=halo voice=god',dragon:'skin=red wear=dragon top=red extra=horns,wings,tail size=big voice=monster',alien:'skin=green style=none wear=suit top=purple extra=antennas voice=kid'}
const LOOKS=['hair=black style=spiky wear=jacket top=red voice=boy','hair=blond style=long wear=hoodie top=purple voice=girl','hair=white style=messy wear=robe top=navy voice=tough','hair=red style=short wear=sport top=green voice=man','hair=black style=long wear=jacket top=pink voice=girl','hair=brown style=curly wear=hoodie top=yellow voice=boy','hair=blond style=short wear=suit top=blue voice=man']
const near=(a,b)=>{if(Math.abs(a.length-b.length)>2)return 9;let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=q}return p[b.length]}
// the closest word on the list, or '' when nothing is close
export function closest(x,list,also={}){
  x=x.toLowerCase().trim();if(list.includes(x))return x
  const own=(o,k)=>Object.hasOwn(o,k)?o[k]:'',flat=x.replace(/[^\p{L}\p{N}#]/gu,''),find=w=>list.includes(w)?w:own(also,w)
  let r=find(flat)||own(also,x);if(r)return r
  for(const e of [/s$/,/ing$/,/ed$/,/d$/,/ning$/,/ting$/,/ping$/,/es$/]){const s=flat.replace(e,'');if(s.length>1&&s!==flat&&(r=find(s)||find(s+'e')))return r}
  const parts=x.split(/[^\p{L}\p{N}]+/u).filter(Boolean);for(const w of parts.length>1?[...parts].reverse():[])if(r=find(w))return r
  if(flat.length>=4){const all=[...list,...Object.keys(also)].filter(w=>w.length>=4),hit=all.filter(w=>flat.includes(w)).sort((a,b)=>b.length-a.length)[0];if(hit)return find(hit)
    const b=all.map(w=>[near(flat,w),w]).sort((p,q)=>p[0]-q[0])[0];if(b&&b[0]<=(flat.length>6?2:1))return find(b[1])}
  return ''}
const KEYS=['place','time','who','do','mood','fx','cam','says','hold','item','at','look','back','backdo','backmood','tone','show']
const KEY2={location:'place',scene:'place',setting:'place',camera:'cam',action:'do',characters:'who',character:'who',person:'who',effect:'fx',effects:'fx',speaker:'says',say:'says',emotion:'mood',duration:'hold',voice:'tone',items:'item',actions:'do',background:'back'}
// "place = royal palace, who=leo, mum" becomes [['place','royal palace'],['who','leo, mum']]
function pairs(s,keys,also={}){const eq=s.includes('='),all=[...keys,...Object.keys(also)].sort((a,b)=>b.length-a.length).join('|'),re=new RegExp(`(?:^|[\\s,;|])["'“]?(${all})["'”]?\\s*${eq?'=':'[:=]'}\\s*`,'gi'),m=[...s.matchAll(re)]
  return m.map((x,i)=>[Object.hasOwn(also,x[1].toLowerCase())?also[x[1].toLowerCase()]:x[1].toLowerCase(),s.slice(x.index+x[0].length,m[i+1]?.index??s.length).replace(/["'“”]/g,'').replace(/[\s,;|]+$/,'').trim().toLowerCase()])}
const list=v=>v.split(/\s*[,;|/+&]\s*|\s+and\s+/).map(x=>x.trim()).filter(Boolean)
export function mend(text,D){
  const {CAST,PLACES,TIMES,ACTIONS,FX,MUSIC,COLORS,CAMERAS,SPOTS,LOOKS:TURN,BACKS,MOODS,TONES,PEOPLE}=D,notes=[],seen=new Set()
  const say=(from,to)=>{const k=from+'>'+to;if(from===to||seen.has(k))return;seen.add(k);notes.push(to?`“${to}” instead of “${from}”`:`nothing for “${from}”`)}
  const swap=(x,l,also)=>{const y=closest(x,l,also);say(x,y);return y}
  // chat decoration: stars, bullets, numbers and headings around a line
  const clean=l=>l.replace(/^[\s>#]*(?:[-*•]\s+|\d+[.)]\s+)?/,'').replace(/\*\*|__|`/g,'').replace(/^\*+|\*+$/g,'').trim()
  let raw=text.replace(/^\uFEFF/,'').replace(/\r/g,'').split('\n').map(l=>/^\s*(?:[-*_]\s*){3,}$|^\s*[—–]{1,}\s*$/.test(l)?'---':clean(l))
  {const i=raw.findIndex(l=>/^title\s*[:=]/i.test(l)),j=raw.findIndex(l=>/^\[|^characters?\s*[:=]/i.test(l));if(i>0&&(j<0||i<j)&&!raw.slice(0,i).includes('---'))raw=raw.slice(i)}
  const HEAD=/^(title|series|part|music|captions?|voice|language|shape)\s*[:=]\s*/i,ruled=raw.includes('---')&&!/^\[/m.test(raw.slice(0,raw.indexOf('---')).join('\n')),head=[],chars=[],lines=[];let body=false
  for(const l of raw){if(!l||/^```/.test(l))continue;if(l==='---'){body=body||head.length>0||chars.length>0;continue}
    if(/^characters?\s*(?:\d+\s*)?[:=]\s*\S/i.test(l)){chars.push(l.replace(/^characters?\s*(?:\d+\s*)?[:=]\s*/i,''));continue}
    if(!body&&(HEAD.test(l)||ruled&&/^\w+\s*:/.test(l))){const m=l.match(/^(\w+)\s*[:=]\s*/);head.push([m[1].toLowerCase(),l.slice(m[0].length)]);continue}
    if(/^(scene|part|act|shot|story|the story)\s*\d*\s*[:.—–-]?$/i.test(l)||/^characters?\s*:?$/i.test(l))continue
    body=true;lines.push(l)}
  // the goodbye of an AI chat is not part of the story
  while(lines.length>1&&/^(let me know|want me to|would you like|do you want me|if you(?:'d| would|’d)? (?:like|want)|i can also|hope you|enjoy)\b/i.test(lines.at(-1))&&/^\[/.test(lines[0]))lines.pop()
  for(const h of head)if(h[0]==='music'){const m=closest(h[1],MUSIC,MUSICS)||'dark';say(h[1].toLowerCase(),m);h[1]=m}
  // ---------- your own people
  const people=[],names={},taken=()=>[...CAST,'narrator','spirit',...people.map(p=>p.name)]
  const tidy=x=>x.toLowerCase().replace(/\b(the|a|an|my|mr|mrs|ms|dr|sir|lord)\b\.?/g,' ').replace(/[^a-z]/g,'').slice(0,12)
  const color=(x,k)=>{x=x.toLowerCase();const l=Object.keys(k==='skin'?SKINS:COLOR_NAMES);if(/^#[0-9a-f]{6}$/.test(x))return x;if(/^#[0-9a-f]{3}$/.test(x))return '#'+[...x.slice(1)].map(c=>c+c).join('');const y=closest(x,l,k==='skin'?{pale:'light',white:'light',fair:'light',black:'dark',olive:'tan',medium:'tan',yellow:'gold',pink:'peach'}:INK);say(x,y);return y}
  const PICK={style:[STYLES,{afro:'curly',straight:'long',ponytail:'pony',pigtails:'twin',wavy:'long',bald:'none',buzz:'short',braids:'twin',ponytails:'twin',wild:'spiky'}],wear:[WEARS,{shirt:'plain',tshirt:'plain',tuxedo:'suit',uniform:'student',coat:'jacket',cloak:'robe',sweater:'hoodie',casual:'plain',skirt:'dress',swimsuit:'sport',tracksuit:'sport',costume:'hero',samurai:'kimono',king:'royal'}],hat:[HATS,{crown:'regal',hat:'cap',witch:'wizard',baseball:'cap'}],size:[Object.keys(SIZES),{tall:'big',large:'big',short:'small',tiny:'small',little:'small',huge:'giant',medium:'normal',average:'normal'}],voice:[Object.keys(VOICE_NAMES),{male:'man',female:'woman',deep:'villain',young:'kid',child:'kid',soft:'girl',evil:'villain',teen:'boy',demon:'monster',hero:'boy',old:'grandpa'}],badge:[BADGES,{lightning:'bolt',fire:'flame'}],pants:[PANTS,{}],sleeves:[SLEEVES,{}],animal:[ANIMALS,{snake:'cobra',serpent:'cobra',bird:'pigeon',dove:'pigeon',lioness:'lion',tiger:'lion',cub:'lion',kitten:'cat',kitty:'cat',human:'none',person:'none'}]}
  for(const c of chars){const m=c.match(/^["“]?(?:(?:princess|prince|king|queen|captain|sir|lady|lord|dr\.?|mr\.?|mrs\.?)\s+(?=[\p{L}]+(?:[\s,;:("”-]|$)))?([^\s,;:(="”-]+)/iu),ps=pairs(' '+c.slice(m?m[0].length:0),FIELDS,{name:'name',clothes:'wear',outfit:'wear',eye:'eyes',shirt:'top',color:'top',colour:'top',pant:'pants',shoe:'shoes',extras:'extra',haircolor:'hair',hairstyle:'style'});let nm=tidy(ps.find(p=>p[0]==='name')?.[1]||m?.[1]||'');const said=nm,v={}
    if(!ps.length)for(const x of c.toLowerCase().matchAll(/\b([a-z]+)\s+(hair|eyes|skin|shoes|hoodie|jacket|robe|dress|suit|armor|kimono|shirt)\b/g)){const g=closest(x[1],Object.keys(x[2]==='skin'?SKINS:COLOR_NAMES),INK);if(g)v[['hair','eyes','skin','shoes'].includes(x[2])?x[2]:'top']=g;else if(x[2]==='hair'&&STYLES.includes(x[1]))v.style=x[1];if(WEARS.includes(x[2]))v.wear=x[2]}
    if(!ps.length){const y=c.toLowerCase().match(/\b(long|short|spiky|curly|messy)\s+(?:\p{L}+\s+)?hair/u);if(y)v.style=y[1]}
    for(const [k,x] of ps){if(k==='name'||!x)continue;let y;if(k==='extra')y=list(x).map(e=>closest(e,EXTRAS,{sunglasses:'shades',necklace:'chain',goldchain:'chain',gamcha:'neckcloth',bandana:'neckcloth',goggles:'glasses',earrings:'shine',mustache:'beard',bandage:'scar'})).filter(Boolean).join();else if(k==='as')y=closest(x,CAST,WHO);else if(PICK[k])y=swap(x.split(',')[0],...PICK[k]);else y=color(x.split(',')[0],k);if(y)v[k]=y}
    if(people.length>=MOST||nm.length<2)continue
    if(CAST.includes(nm)&&!v.as&&!people.some(p=>p.v.as===nm)){v.as=nm;nm=('my'+nm).slice(0,12)}else if(taken().includes(nm)){if(people.some(p=>p.name===nm))continue;nm=('my'+nm).slice(0,12);if(taken().includes(nm))continue}
    if(v.as&&people.some(p=>p.v.as===v.as))delete v.as
    people.push({name:nm,v});if(said&&!v.as)names[said]=nm}
  const free=()=>CAST.find(x=>!Object.values(names).includes(x)&&!used.has(x))||'girl',used=new Set()
  for(const l of lines)for(const [k,v] of pairs((l.match(/^\[([^\]]*)\]?/)||['',''])[1],KEYS,KEY2))if(k==='who'||k==='says')for(const x of list(v))if(CAST.includes(x))used.add(x)
  // a name nobody made: a person you know, a king, or somebody new
  const person=x=>{const n=tidy(x),own=people.map(p=>p.name);if(CAST.includes(x)||own.includes(x))return x;if(!n){if(Object.hasOwn(names,x))return names[x];const y=names[x]=free();say(x,y);return y}
    if(n==='spirit')return 'hollow';if(n==='narrator')return 'leo';if(Object.hasOwn(names,n))return names[n];if(CAST.includes(n)||own.includes(n))return n
    let y=Object.hasOwn(WHO,n)?WHO[n]:'';const typo=[...own,...CAST].find(w=>w.length>3&&near(n,w)<=1);if(!y&&typo)y=typo
    if(!y&&people.length<MOST&&n.length>1){const k=Object.keys(KINGDOM).find(k=>n===k||n.endsWith(k));people.push({name:n,line:(k?KINGDOM[k]:LOOKS[/a$/.test(n)?[1,4][people.filter(p=>/a$/.test(p.name)).length%2]:[0,2,3,5,6][people.length%5]])});names[n]=n;notes.push(`a new character for “${x}”`);return n}
    if(!y)y=free();names[n]=y;say(x,y);return y}
  // ---------- the lines
  const out=lines.map(l=>{const m=l.match(/^\[([^\]]*)\]\s*/);if(!m)return l;let words=l.slice(m[0].length).trim();const o={};for(const [k,v] of pairs(m[1],KEYS,KEY2))if(v)o[k]=v
    const t=[],put=(k,v)=>{if(v)t.push(k+'='+v)},had=/[\p{L}\p{N}]/u.test(words)
    if(o.place)put('place',swap(o.place,PLACES,PLACE));if(o.time)put('time',swap(o.time,TIMES,TIME))
    let who=o.who?[...new Set(list(o.who).filter(x=>!/^(narrator|none|nobody|no one|everyone|all)$/.test(x)).map(person))].slice(0,PEOPLE):[];if(who.length)put('who',who.join())
    const many=(k,l2,also,d)=>{if(!o[k])return;const a=list(o[k]).map(x=>x==='none'&&k==='do'?'idle':swap(x,l2,also)||d).slice(0,k==='do'?6:PEOPLE);if(a.some(Boolean))put(k,a.map(x=>x||d).join())}
    many('do',ACTIONS,DO,'idle');many('mood',MOODS,MOOD,'neutral');many('at',['auto',...Object.keys(SPOTS)],{center:'middle',centre:'middle'},'auto');many('look',['auto',...Object.keys(TURN)],{forward:'camera',front:'camera',back:'away'},'auto')
    if(o.back)put('back',closest(list(o.back)[0]||'',BACKS,{some:'few',yes:'few',lots:'many',people:'few'}));if(o.backdo)put('backdo',closest(list(o.backdo)[0]||'',ACTIONS,DO));if(o.backmood)put('backmood',closest(list(o.backmood)[0]||'',MOODS,MOOD));if(o.tone)put('tone',swap(list(o.tone)[0]||'plain',TONES,TONE))
    const lead=who[0]||'leo'
    if(o.fx){const a=[];for(const f of list(o.fx)){const [,n='',c='',w='']=f.match(/^([^:@]+)(?::([^@]*))?(?:@(.*))?$/)||[],k=n.trim()==='none'?'':swap(n.trim(),FX,FXS);if(!k)continue;if(['spirit','aura','hands','shield'].includes(k)){const cc=closest(c||'blue',COLORS,COL)||'blue';a.push(`${k}:${cc}@${w.trim()?person(w.trim()):lead}`)}else a.push(k==='number'&&/^\d{1,5}$/.test(c)?k+':'+c:k)}put('fx',[...new Set(a)].join()||'none')}
    if(o.item){const a=[];for(const f of list(o.item)){const [,n='',c='',w='']=f.match(/^([^:@]+)(?::([^@]*))?(?:@(.*))?$/)||[];if(!n||n.trim()==='none')continue;const k=swap(n.trim(),ITEM_NAMES,ITEM);if(!k)continue;const cc=c?closest(c,Object.keys(COLOR_NAMES).filter(x=>/^[a-z]+$/.test(x)),INK):'';a.push(k+(cc?':'+cc:'')+(w.trim()?'@'+person(w.trim()):''))}put('item',a.slice(0,4).join())}
    if(o.says&&!/^(narrator|none|nobody)/.test(o.says)){const x=list(o.says)[0]||'';put('says',/^(spirit|voice|god voice)$/.test(x)?'spirit':person(x))}else if(/^narrator/.test(o.says||''))words=words.replace(/[“”"«»]/g,'')
    if(o.cam)put('cam',swap(list(o.cam)[0]||'',CAMERAS,CAM));if(/^(all|yes|true)$/.test(o.show||''))put('show','all')
    const h=parseFloat(o.hold);if(!had){put('hold',String(Math.min(6,Math.max(.3,h||1.5))));words=''}else if(h)put('hold',String(h))
    return `[${t.join(' ')}] ${words}`.trim()})
  const own=people.map(p=>'character: '+p.name+(p.line?' '+p.line:Object.entries(p.v).map(([k,v])=>` ${k}=${v}`).join('')))
  return {text:[...head.filter(h=>h[1]).map(h=>h[0]+': '+h[1]),'---',...own,...out].join('\n'),notes}}
