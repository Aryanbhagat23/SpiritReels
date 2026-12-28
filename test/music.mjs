// Checks the "No music" choice: the voice and the effects stay, the music is gone (needs playwright): node test/music.mjs
import {createRequire} from 'node:module';import {serve} from './serve.mjs'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT||'playwright'),s=await serve(0),U=`http://127.0.0.1:${s.address().port}/`;let bad=0;const ok=(n,v)=>{if(!v)bad++;console.log(v?'ok ':'BAD',n)}
const b=await chromium.launch({executablePath:process.env.CHROME||undefined}),p=await b.newPage();p.on('pageerror',e=>ok('no page error: '+e.message,false))
await p.addInitScript(()=>localStorage.setItem('spiritreel.subscribe',Date.now()));await p.goto(U+'?testreview');await p.waitForFunction(()=>document.getElementById('story').value)
// 8 seconds: a "voice" (a tone) from 1 to 2, a sound effect (drop) at 5
const m=await p.evaluate(async()=>{const {mix}=await import('/maker.js'),shot=(t0,t1,fx)=>({t0,t1,fx,who:['leo'],acts:['stand'],place:'street',time:'night'}),shots=[shot(0,5,[]),shot(5,8,['drop'])],a=Float32Array.from({length:24000},(_,i)=>.3*Math.sin(i*.06)),o={}
  for(const [k,v] of [['dark',undefined],['none',0]]){const {ch}=await mix(shots,8,[{at:1,a:a.slice()}],undefined,v),rms=(x,y)=>Math.sqrt(ch[0].slice(x*48000,y*48000).reduce((s,q)=>s+q*q,0)/((y-x)*48000));o[k]={voice:rms(1.2,1.8),gap:rms(3,4),effect:rms(5,5.6)}}return o})
console.log(JSON.stringify(m));ok('dark music plays between the lines',m.dark.gap>.01);ok('no music: silent between the lines',m.none.gap<1e-4);ok('no music: the voice is there',m.none.voice>.05);ok('no music: the sound effect is there',m.none.effect>.02)
const at=()=>p.evaluate(()=>[document.getElementById('tune').value,document.getElementById('music').files.length].join())
await p.locator('#music').evaluate(e=>e.closest('details').open=true);await p.setInputFiles('#music',{name:'a.mp3',mimeType:'audio/mpeg',buffer:Buffer.from('x')});await p.selectOption('#tune','none');ok('choosing No music takes the music file away',await at()==='none,0')
await p.waitForTimeout(1200);await p.reload();await p.waitForFunction(()=>document.getElementById('story').value);ok('the choice is still there after a reload',await at()==='none,0')
await p.selectOption('#tune','dark');ok('Dark can be chosen again',await at()==='dark,0')
await p.setViewportSize({width:360,height:800});await p.selectOption('#tune','none');ok('fits on a small phone',await p.evaluate(()=>document.documentElement.scrollWidth<=360));if(process.argv[2]){await p.locator('#tune').scrollIntoViewIfNeeded();await p.screenshot({path:process.argv[2]})}
await b.close();console.log(bad?bad+' problems':'all good');process.exit(bad?1:0)
