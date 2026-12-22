import {score} from '../engine/music.js'
// 16 bars at 130 beats a minute, folded so the end runs into the start without a gap
const LEN=16*4*60/130,N=Math.round(LEN*48000)
for(const k of ['calm','drop']){const {music:[l,r]}=score([{t0:0,t1:LEN+3,fx:[k],who:[],acts:[],act:'idle',place:'x',time:'x',quiet:true}],LEN+3);for(const a of [l,r])for(let i=0;i<48000;i++)a[i]=a[i]*(i/48000)+(a[N+i]||0)*(1-i/48000);const o={k:k==='calm'?'calm':'heavy',l:l.slice(0,N),r:r.slice(0,N)};postMessage(o,[o.l.buffer,o.r.buffer])}
