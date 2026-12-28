// Checks the sound tools: node test/sound.mjs
import {resample,tight} from '../sound.js';let bad=0;const ok=(n,v)=>{if(!v)bad++;console.log(v?'ok ':'BAD',n)}
const R=24000,sine=(f,s=1)=>Float32Array.from({length:R*s},(_,i)=>.5*Math.sin(2*Math.PI*f*i/R)),amp=(a,f,r=R)=>{let x=0,y=0,n=0;for(let i=2000;i<a.length-2000;i++){x+=a[i]*Math.sin(2*Math.PI*f*i/r);y+=a[i]*Math.cos(2*Math.PI*f*i/r);n++}return 2*Math.hypot(x,y)/n},rms=a=>Math.sqrt(a.slice(2000,-2000).reduce((s,x)=>s+x*x,0)/(a.length-4000)),db=(x,y)=>20*Math.log10(x/y)
const up=resample(sine(1000),1.28);ok('28% faster is 28% shorter',Math.abs(up.length-R/1.28)<3);ok('and 28% higher, just as loud',Math.abs(db(amp(up,1280),.5))<.1)
ok(`tones too high for the new speed disappear (${db(rms(resample(sine(11000),1.28)),.354).toFixed(0)} dB)`,db(rms(resample(sine(11000),1.28)),.354)<-50)
const two=resample(sine(8000),.5);ok(`twice as many samples adds no false tone (${db(amp(two,16000,48000),.5).toFixed(0)} dB)`,db(amp(two,16000,48000),.5)<-60&&Math.abs(db(amp(two,8000,48000),.5))<.1)
const say=new Float32Array(R*2);say.set(sine(300,.5),0);say.set(sine(300,.5),R*1.5);const t=tight(say,.13);ok(`a pause of 1 second becomes .13 (${((t.length/R)-1).toFixed(2)})`,Math.abs(t.length/R-1.13)<.03)
const p=tight(Float32Array.from(say,(x,i)=>x||.008*Math.sin(i/9)),.13);let jump=0;for(let i=1;i<p.length;i++)if(Math.abs(p[i])<.012&&Math.abs(p[i-1])<.012)jump=Math.max(jump,Math.abs(p[i]-p[i-1]));ok('the cut does not click',jump<.004);ok('no pause, no change',tight(sine(300),.13).every((x,i)=>x===sine(300)[i]||i>50))
console.log(bad?bad+' problems':'all good');process.exit(bad?1:0)
