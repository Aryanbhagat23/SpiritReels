// How Hindi, Spanish, French, Italian and Portuguese words sound: eSpeak NG (GPL-3.0).
// It has its own worker, which is closed after use, so its memory is free again before the voice opens.
import start from './vendor/espeak-ng.js'
onmessage=async e=>{const {z,lang,list}=e.data;try{
  const code=await WebAssembly.compile(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
  const run=async text=>{const m=await start({arguments:['--phonout','o','-q','--ipa','--tie=^','-v',{fr:'fr-fr',pt:'pt-br'}[lang]||lang,'-f','i'],preRun:[x=>x.FS.writeFile('i',text+'\n')],print(){},printErr(){},instantiateWasm:(im,ok)=>{WebAssembly.instantiate(code,im).then(i=>ok(i,code));return {}}});return m.FS.readFile('o',{encoding:'utf8'})}
  // All at once, one line for each. When a line is missing or cut in two, one after the other.
  let out=(await run(list.join('\n\n'))).split('\n').filter(x=>x.trim());if(out.length!==list.length){out=[];for(const x of list)out.push(await run(x))}
  postMessage({out})}catch(x){postMessage({error:String(x?.message||x)})}}
