// The five funny faces: words, voices, scene cards and pictures. Needs playwright: node test/funny.mjs
import {createRequire} from 'node:module';import {serve} from './serve.mjs';import {readStory,direct} from '../engine/director.js';const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT||'playwright')
let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok ':'BAD',n,v?'':x)},FUN=['waterfall','bigeyes','jawdrop','steam','hearts'],one=l=>{const s=readStory('title: x\n---\n'+l);return {...s,shots:direct(s.lines,s.chars)}}
for(const [w,m] of [['flood','waterfall'],['giant_eyes','bigeyes'],['jaw','jawdrop'],['steaming','steam'],['heart_eyes','hearts'],['crying','sad'],['scared','shock']])ok(`"${w}" becomes ${m}`,one(`[who=leo mood=${w}] Hi there.`).lines[0].includes('mood='+m+']'),one(`[who=leo mood=${w}] Hi there.`).lines[0])
for(const m of FUN){const s=one(`[who=leo mood=${m} says=leo] "Hi there."`);ok(m+' is known',!s.notes.length,s.notes)}
const s=await serve(0),b=await chromium.launch({executablePath:process.env.CHROME,args:['--ignore-gpu-blocklist','--enable-unsafe-swiftshader']}),p=await b.newPage();p.setDefaultTimeout(60000);const err=[];p.on('pageerror',e=>err.push(e.message));const url=`http://127.0.0.1:${s.address().port}`
await p.goto(url+'/test/blank.html')
// Calm, the five faces, then calm again: nothing may be left over
const r=await p.evaluate(async F=>{const m=await import('/maker.js'),L=[];const line=x=>`[place=plaza time=day who=leo do=stand mood=${x} cam=push hold=2]`;await m.previews('title: x\n---\n'+['neutral',...F,'neutral'].map(line).join('\n'),()=>{const c=document.createElement('canvas');c.width=90;c.height=160;const g=c.getContext('2d');g.drawImage(document.getElementById('c'),0,0,90,160);L.push(g.getImageData(0,0,90,160).data)});return L.map(d=>{let n=0;for(let i=0;i<d.length;i+=4)if(Math.abs(d[i]-L[0][i])+Math.abs(d[i+1]-L[0][i+1])+Math.abs(d[i+2]-L[0][i+2])>90)n++;return n})},FUN)
FUN.forEach((m,i)=>ok(`${m} can be seen (${r[i+1]} dots)`,r[i+1]>60));ok(`a calm face is calm again after them (${r[6]} dots)`,r[6]<r[1]/3&&r[6]<r[2],r.join())
// In the scene cards
await p.goto(url+'/');await p.waitForFunction(()=>window.pageReady);await p.getByText('Build it with scene cards').first().click();if(!await p.locator('.scard.open').count())await p.click('.scard >> nth=0 >> .chead');const f=p.locator('.scard.open').getByRole('combobox',{name:'Feeling',exact:true}).first()
for(const m of FUN){await f.selectOption(m);ok(m+' goes into the story',(await p.inputValue('#story')).includes('mood='+m))}
ok('no errors on the page',!err.length,err.join());await b.close();s.close();console.log(bad?bad+' BAD':'ALL GOOD');process.exit(bad?1:0)
