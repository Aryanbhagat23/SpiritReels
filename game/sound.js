// Music and effects. The music is the same original score SpiritReels uses, made in the background as two loops.
let C,master,music,calm,heavy,want='calm',src,muted=false
const mk=()=>{if(C)return;C=new AudioContext();master=C.createGain();master.connect(C.destination);master.gain.value=muted?0:.85;music=C.createGain();music.gain.value=.42;music.connect(master);const w=new Worker(new URL('./music.worker.js',import.meta.url),{type:'module'});w.onmessage=({data:d})=>{const b=C.createBuffer(2,d.l.length,48000);b.copyToChannel(d.l,0);b.copyToChannel(d.r,1);if(d.k==='calm')calm=b;else{heavy=b;w.terminate()}if(d.k===want)loop()};w.onerror=()=>w.terminate()}
const loop=()=>{const b=want==='calm'?calm:heavy;if(!C||!b||src?.buffer===b)return;const o=src;if(o)o.stop(C.currentTime+.05);src=C.createBufferSource();src.buffer=b;src.loop=true;src.connect(music);src.start()}
export const unlock=()=>{mk();C.resume()}
export const tune=k=>{want=k;loop()}
export const mute=v=>{muted=v;if(master)master.gain.setTargetAtTime(v?0:.85,C.currentTime,.03)}
export const rest=v=>{if(C)v?C.suspend():C.resume()}
const tone=(f,g,d,type='sine',to=f,at=0)=>{if(!C)return;const t=C.currentTime+at,o=C.createOscillator(),a=C.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+.01);a.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(a).connect(master);o.start(t);o.stop(t+d)}
let nb;const noise=(g,d,f0,f1)=>{if(!C)return;nb??=(()=>{const b=C.createBuffer(1,48000,48000),x=b.getChannelData(0);for(let i=0;i<48000;i++)x[i]=Math.random()*2-1;return b})();const t=C.currentTime,s=C.createBufferSource(),q=C.createBiquadFilter(),a=C.createGain();s.buffer=nb;q.type='bandpass';q.frequency.setValueAtTime(f0,t);q.frequency.exponentialRampToValueAtTime(f1,t+d);a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.0005,t+d);s.connect(q).connect(a).connect(master);s.start(t);s.stop(t+d)}
export function play(k,n=0){if(k==='item'){const f=523*2**([0,2,4,7,9,12,14,16,19,21,24,26][n%12]/12);tone(f,.22,.22,'triangle');tone(f*1.5,.13,.3,'triangle',f*1.5,.07)}
 else if(k==='jump')tone(220,.14,.16,'sine',470);else if(k==='power'){noise(.7,.5,300,3800);tone(120,.7,.9,'sine',34)}
 else if(k==='hurt'){tone(170,.7,.4,'square',50);noise(.5,.25,1800,300)}else if(k==='warn'){for(const i of [0,.35,.7])tone(880,.22,.2,'triangle',860,i)}
 else if(k==='eyeopen'){tone(46,.9,2.2,'sawtooth',40);tone(311,.12,1.4,'sawtooth',300)}else if(k==='eyeclose')tone(300,.15,.35,'sine',520)
 else if(k==='door'){for(const [i,f] of [392,523,659].entries())tone(f,.2,.7,'triangle',f,i*.12)}else if(k==='dark'){noise(.4,.18,4200,900);tone(90,.4,.4,'square',40)}else if(k==='light')tone(660,.1,.3,'sine',880)
 else if(k==='next'||k==='win'){for(const [i,f] of [523,659,784,1047].entries())tone(f,.22,.55,'triangle',f,i*.11)}else if(k==='lose'){tone(196,.4,1.2,'sawtooth',55);tone(65,.7,1.6,'sine',30)}}
