// A phone with little memory: the page dies while it is busy, and must explain itself and use less. Needs playwright: node test/memory.mjs
import {createRequire} from 'node:module';import {serve} from './serve.mjs';const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT||'playwright')
const s=await serve(0),b=await chromium.launch({executablePath:process.env.CHROME,args:['--ignore-gpu-blocklist','--enable-unsafe-swiftshader']}),c=await b.newContext({viewport:{width:400,height:740},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Mobile Safari/537.36'}),mk=()=>c.newPage();let p=await mk(),bad=0
const ok=(n,x)=>{console.log(x?'ok  ':'FAIL',n);if(!x)bad++};p.on('pageerror',e=>ok('no error: '+e.message,false));await p.addInitScript(()=>{try{localStorage.setItem('spiritreel.subscribe',Date.now())}catch{}})
const u=`http://127.0.0.1:${s.address().port}/`,open=async()=>{await p.goto(u);await p.waitForFunction(()=>window.pageReady)},light=()=>p.evaluate(()=>window.LIGHT),say=()=>p.textContent('#status'),seen=()=>p.waitForFunction(()=>/These are/.test(document.getElementById('status').textContent),null,{timeout:80000})
await open();ok('a phone starts in the phone mode',await light()===1);await p.fill('#story','I found a sword.\nI ran to the beach.');await p.evaluate(()=>document.getElementById('studio').scrollIntoView());await p.waitForFunction(()=>document.getElementById('sload').hidden,null,{timeout:40000})
await p.evaluate(()=>document.getElementById('look').click());await seen();ok('preview works',await p.locator('#strip canvas').count()===2);ok('the character stage went to sleep',/Tap anything/.test(await p.textContent('#sload')))
await p.click('#stab1');await p.waitForFunction(()=>document.getElementById('sload').hidden,null,{timeout:40000});ok('and wakes up again',true)
// a normal reload in the middle is not a crash
await p.reload();await p.waitForFunction(()=>window.pageReady);ok('a normal reload stays quiet',!/out of memory/.test(await say())&&await light()===1)
const flag=await p.evaluate(()=>{document.getElementById('look').click();return sessionStorage.getItem('spiritreel.busy')});ok('it remembers that it is busy',flag==='preview')
// The browser gives a crashed tab its memory back. The test tool cannot open a crashed tab again, so a new one gets the same memory.
await p.close();p=await c.newPage();p.on('pageerror',e=>ok('no error: '+e.message,false));await p.goto(u+'test/blank.html');await p.evaluate(f=>sessionStorage.setItem('spiritreel.busy',f),flag);await open()
ok('after a crash it says what happened',/ran out of memory/.test(await say()));ok('the story is still there',/found a sword/.test(await p.inputValue('#story')));ok('it uses less memory now',await light()===2)
await p.evaluate(()=>document.getElementById('look').click());await seen();ok('preview works in the light mode',true);await open();ok('the message comes only once',!/out of memory/.test(await say())&&await light()===2)
const v=await p.evaluate(async()=>{const m=await import('/maker.js'),n=await m.canMake();return n.v?.width});ok('and it saves 720 wide',v===720||v===undefined);if(v===undefined)console.log('     (no video maker in this test browser)')
await b.close();s.close();console.log(bad?bad+' problems':'all good');process.exit(bad?1:0)
