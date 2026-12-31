// Characters written in the story: "character: tim hair=#b8501a style=messy top=orange size=small voice=kid as=brother"
export const COLOR_NAMES={black:'#1c1a24',white:'#f2f2f6',grey:'#8b8b94',red:'#d8343a',orange:'#ff7a1f',yellow:'#ffc93a',green:'#3fae5a',blue:'#2f6fd6',navy:'#1c2748',cyan:'#38c8e8',purple:'#7a4fd8',pink:'#ff6fa8',brown:'#6b3f26',blond:'#e8c060'}
export const SKINS={light:'#fbdcc0',peach:'#f6c8a0',tan:'#e2a679',brown:'#b97a50',dark:'#8a5636',green:'#74dd72',blue:'#6cb8f0',purple:'#a98af0',red:'#e8605a',grey:'#b8bac8',gold:'#f0c040'}
export const STYLES=['short','messy','spiky','curly','bob','long','pony','twin','bun','mohawk','flame','flow','none']
export const WEARS=['suit','hoodie','jacket','hero','sport','armor','ninja','overalls','dress','robe','blouse','plaid','stripe','varsity','police','plain','student','kimono','battle','royal','toga','divine','dragon','knight','gown','maiden','tunic']
export const HATS=['none','beanie','cap','wizard','cowboy','chef','top','police','laurel','tiara','helmet','knight','regal','hennin','hood','feather','straw','waiter']
export const SIZES={small:.78,normal:1,big:1.15,giant:1.42}
export const VOICE_NAMES={boy:6,kid:4,girl:1,woman:3,man:9,tough:5,old:10,little:4,grandpa:10,grandma:3,villain:9,robot:6,monster:10,ghost:1,god:9,goddess:3}
export const EXTRAS=['none','glasses','beard','lashes','blush','freckles','scar','smirk','mask','headphones','antennas','horns','ears','crown','halo','cape','wings','tail','scarf','backpack','sunring','orbs','ribbon','shoulders','marks','thirdeye','shine','fur','shades','chain','neckcloth','patches','apron','bowtie']
export const ANIMALS=['none','lion','cat','cobra','pigeon']
// what an animal looks like when the story does not say it
const BEAST={cat:{skin:'#8d95a5',eyes:'#4fbf4a',hair:'#454c5c',brow:'#2c313d',eyeY:500,eyeK:1.5,slit:1},lion:{skin:'#e2a23c',eyes:'#7a4a12',hair:'#8f2f16',brow:'#5a1c0c',eyeY:505,eyeK:1.42},cobra:{skin:'#1f9fa0',eyes:'#ffb81f',hair:'#0a3a40',brow:'#0a3a40',eyeY:440,eyeK:1.5,slit:1},pigeon:{skin:'#8b99b3',eyes:'#ff6a1a',hair:'#4c566c',brow:'#2c3344',eyeY:490,eyeK:1.35}}
export const BADGES=['none','star','heart','bolt','moon','flame','drop']
export const PANTS=['plain','jeans','shorts'],SLEEVES=['long','short']
export const MOST=8
export const FIELDS=['skin','hair','tips','style','eyes','wear','top','legs','shoes','accent','badge','pants','sleeves','hat','size','voice','extra','animal','as']
export function readCharacter(text,taken=[],roles=[]){
  const [raw='',...parts]=text.trim().toLowerCase().split(/\s+/),name=raw.replace(/[,;]$/,''),bad=m=>{throw Error(`Character "${name}": ${m}`)}
  if(!/^[a-z]{2,12}$/.test(name))throw Error('A character needs a one-word name with 2 to 12 letters, for example: character: tim hair=brown top=orange')
  if(taken.includes(name))bad('that name is already used. Pick another name.')
  const v={};for(const p of parts){const i=p.indexOf('='),k=p.slice(0,i),x=p.slice(i+1).replace(/[,;]$/,'');if(i<1||!x)bad(`"${p}" should look like hair=brown.`);if(!FIELDS.includes(k))bad(`unknown word "${k}". Use ${FIELDS.join(', ')}.`);v[k]=x}
  const color=(k,d,names=COLOR_NAMES)=>{const x=v[k]??d;if(Object.hasOwn(names,x))return names[x];if(/^#[0-9a-f]{6}$/.test(x))return x;return bad(`unknown ${k} colour "${x}". Use ${Object.keys(names).join(', ')}, or a code like #ff7a1f.`)}
  const pick=(k,d,list)=>{const x=v[k]??d;return list.includes(x)?x:bad(`unknown ${k} "${x}". Use ${list.join(', ')}.`)}
  const animal=pick('animal','none',ANIMALS),beast=BEAST[animal]
  const extra=(v.extra||'none').split(',').filter(Boolean);for(const x of extra)if(!EXTRAS.includes(x))bad(`unknown extra "${x}". Use ${EXTRAS.join(', ')}.`)
  if(v.as&&!roles.includes(v.as))bad(`"as" is the person they replace in the story. Use ${roles.join(', ')}.`)
  const style=pick('style','messy',STYLES),hat=pick('hat','none',HATS),has=x=>extra.includes(x)?1:0,top=color('top','blue'),accent=v.accent?color('accent'):'',logo=pick('badge','none',BADGES),pants=pick('pants','plain',PANTS)
  return {name,as:v.as||'',sid:VOICE_NAMES[pick('voice','boy',Object.keys(VOICE_NAMES))],voice:v.voice||'boy',look:{id:'own-'+name,letter:name[0].toUpperCase(),skin:parseInt((beast&&!v.skin?beast.skin:color('skin','peach',SKINS)).slice(1),16),eye:beast&&!v.eyes?beast.eyes:color('eyes','blue'),hair:beast&&!v.hair?beast.hair:color('hair','brown'),...(v.tips?{hair2:color('tips')}:{}),style:style==='none'?'short':style,bald:style==='none'||!!beast,...(beast?{animal,mane:style!=='none',brow:beast.brow,eyeY:beast.eyeY,eyeK:beast.eyeK,slit:beast.slit}:{}),
    wear:pick('wear','hoodie',WEARS),top,trim:accent||'#f2f2f6',...(accent?{accent}:{}),...(logo!=='none'?{logo}:{}),legs:color('legs','navy'),jeans:pants==='jeans'?1:0,shorts:pants==='shorts'?1:0,short:pick('sleeves','long',SLEEVES)==='short'?1:0,...(v.shoes?{shoe:color('shoes')}:{}),...(hat!=='none'?{hat,hatc:accent||top}:{}),glasses:has('glasses'),beard:has('beard'),lash:has('lashes'),blush:has('blush'),freckles:has('freckles'),scar:has('scar'),smirk:has('smirk'),veil:has('mask'),headphones:has('headphones'),antennas:has('antennas'),horns:has('horns'),ears:has('ears'),crown:has('crown'),halo:has('halo'),cape:has('cape'),wings:has('wings'),tail:has('tail'),scarf:has('scarf'),backpack:has('backpack'),sunring:has('sunring'),orbs:has('orbs'),ribbon:has('ribbon'),shoulders:has('shoulders'),marks:has('marks'),thirdeye:has('thirdeye'),shine:has('shine'),fur:has('fur'),shades:has('shades'),chain:has('chain'),neckcloth:has('neckcloth'),patches:has('patches'),apron:has('apron'),bowtie:has('bowtie'),s:SIZES[pick('size','normal',Object.keys(SIZES))]}}}
