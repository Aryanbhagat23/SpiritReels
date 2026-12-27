// Your own voice: cleans a recording, cuts a long file into story lines, and times captions to real speech. No page or browser code in here.
export const RATE=24000
const HOP=240,rms=(a,s,e)=>{let q=0;for(let i=s;i<e;i++)q+=a[i]*a[i];return Math.sqrt(q/Math.max(1,e-s))}
const db=x=>20*Math.log10(Math.max(x,1e-4)),at=(s,p)=>s[Math.min(s.length-1,Math.floor(s.length*p))]
// Which 10 ms pieces have speech in them. The limit follows how noisy the room is.
export function speech(a){const n=Math.floor(a.length/HOP),d=new Float32Array(n);for(let i=0;i<n;i++)d[i]=db(rms(a,i*HOP,i*HOP+HOP))
  const s=[...d].sort((x,y)=>x-y),low=n?at(s,.05):-80,top=n?at(s,.95):-80,cut=Math.min(top-10,Math.max(low+9,top-32)),runs=[];if(!n||top<-58)return {n,runs}
  let from=-1;for(let i=0;i<=n;i++){const on=i<n&&d[i]>cut;if(on&&from<0)from=i;if(!on&&from>=0){const p=runs.at(-1);if(p&&from-p[1]<6)p[1]=i;else runs.push([from,i]);from=-1}}
  return {n,runs:runs.filter(([s,e],i)=>e-s>=5)}}
// Takes away rumble, the silence at both ends, and mouse or key clicks. Gives every line the same loudness. Returns null when nobody spoke.
export function clean(a){
  const w=2*Math.PI*75/RATE,al=Math.sin(w)/1.4142,c=Math.cos(w),a0=1+al,b0=(1+c)/2/a0,a1=-2*c/a0,a2=(1-al)/a0;let x1=0,x2=0,y1=0,y2=0;const b=new Float32Array(a.length);for(let i=0;i<a.length;i++){const x=a[i],y=b0*(x-2*x1+x2)-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=y;b[i]=y}
  let {runs}=speech(b);while(runs.length>1&&runs[0][1]-runs[0][0]<9&&runs[1][0]-runs[0][1]>14)runs=runs.slice(1);while(runs.length>1&&runs.at(-1)[1]-runs.at(-1)[0]<9&&runs.at(-1)[0]-runs.at(-2)[1]>14)runs=runs.slice(0,-1)
  if(runs.reduce((s,[x,y])=>s+y-x,0)<12)return null
  const s=Math.max(0,runs[0][0]*HOP-960),e=Math.min(b.length,runs.at(-1)[1]*HOP+2160),o=b.slice(s,e);let q=0,k=0;for(const [x,y] of runs)for(let i=x*HOP;i<y*HOP;i++){q+=b[i]*b[i];k++}
  const g=Math.min(30,LOUD/Math.sqrt(q/k)),f=240;for(let i=0;i<o.length;i++){const v=o[i]*g,m=Math.abs(v);o[i]=(m>.6?Math.sign(v)*(.6+.35*Math.tanh((m-.6)/.35)):v)*Math.min(1,i/f,(o.length-1-i)/f/3)}return o}
export const LOUD=.085
// About how long a text takes to say: vowel groups, words, and numbers count.
export const weight=t=>{let n=0;for(const w of t.toLowerCase().match(/[\p{L}\p{N}']+/gu)||[]){if(/^\d/.test(w))n+=Math.min(8,1+w.length*1.4);else n+=Math.max(1,(w.replace(/e$/,'').match(/[aeiouy]+/g)||[]).length)+.12*w.length}return Math.max(1,n)}
// Cuts one long recording into the lines of the story. It looks for the cuts that fit both the pauses and the length of every line.
export function split(a,texts){
  const {runs}=speech(a),N=texts.length,R=runs.length;if(!R)throw Error('No voice was found in that file.')
  if(N===1)return [{a,odd:false}]
  if(R<N)throw Error(`The file has ${R} ${R===1?'part':'parts'} with a short pause between them, but the story has ${N} lines. Leave a short pause after every line, or record the lines here.`)
  const W=texts.map(weight),said=[0];for(const [s,e] of runs)said.push(said.at(-1)+e-s);const per=said[R]/W.reduce((x,y)=>x+y,0),gap=runs.slice(1).map((r,i)=>r[0]-runs[i][1]),big=[...gap].sort((x,y)=>y-x)[N-2]
  const fit=(i,j,k)=>{const want=W[i]*per,d=(said[k]-said[j]-want)/(12+want*.28);return d*d},stop=k=>k===R?0:1.6*Math.max(0,Math.log(big/gap[k-1]))
  let best=new Float64Array(R+1).fill(Infinity);best[0]=0;const back=[]
  for(let i=0;i<N;i++){const nx=new Float64Array(R+1).fill(Infinity),bk=new Int32Array(R+1);for(let k=i+1;k<=R-(N-1-i);k++)for(let j=i;j<k;j++){if(best[j]===Infinity)continue;const v=best[j]+fit(i,j,k)+stop(k);if(v<nx[k]){nx[k]=v;bk[k]=j}}best=nx;back.push(bk)}
  const cut=[R];for(let i=N-1;i>=0;i--)cut.unshift(back[i][cut[0]])
  return texts.map((t,i)=>{const j=cut[i],k=cut[i+1],s=j?Math.max(runs[j][0]-12,(runs[j-1][1]+runs[j][0])>>1):Math.max(0,runs[0][0]-12),e=k<R?Math.min(runs[k-1][1]+16,(runs[k-1][1]+runs[k][0])>>1):runs[R-1][1]+16;return {a:a.slice(s*HOP,Math.min(a.length,e*HOP)),odd:fit(i,j,k)>3.2}})}
// When each caption starts, as a part of the whole line (0..1). Captions after a comma or full stop are matched with the real pauses first. The others share the speech in between.
export function captions(a,ws){
  const {runs}=speech(a),len=a.length/HOP;if(!runs.length||ws.length<2)return null
  const said=[0];for(const [x,y] of runs)said.push(said.at(-1)+y-x);const all=said.at(-1),W=ws.map(weight),tot=W.reduce((x,y)=>x+y,0),sum=[0];for(const w of W)sum.push(sum.at(-1)+w)
  const time=v=>{for(const [i,[x,y]] of runs.entries())if(v<said[i+1]||i===runs.length-1)return Math.min(y,x+v-said[i])}
  // Places where a new part can start: v = speech before it, t = its time, c = how unlikely it is
  const ends=ws.map((w,i)=>i).filter(i=>i<ws.length-1&&/[.,!?…;:]$/.test(ws[i])),gaps=runs.slice(1).map((r,i)=>({v:said[i+1],t:r[0]-3,g:r[0]-runs[i][1]})).filter(x=>x.g>=8),big=Math.max(20,...gaps.map(x=>x.g))
  let row=[{v:0,t:0,cost:0,way:[]}],w0=0;const cost=(v,want)=>{const d=(v-want)/(8+want*.22);return d*d}
  for(const e of [...ends,-1]){const w1=e<0?tot:sum[e+1],full=/[.!?…]$/.test(ws[e]||'');const spots=e<0?[{v:all,t:len,c:0}]:[...gaps.map(g=>({...g,c:Math.log(big/g.g)})),{v:all*w1/tot,t:time(all*w1/tot),c:full?4:1.8}]
    row=spots.map(p=>{let b=null;for(const q of row){if(p.v<=q.v)continue;const c=q.cost+p.c+cost(p.v-q.v,(w1-w0)/tot*all);if(!b||c<b.cost)b={v:p.v,t:p.t,cost:c,way:[...q.way,{e,v:p.v,t:p.t}]}}return b}).filter(Boolean);w0=w1;if(!row.length)return null}
  const way=row[0].way,o=[0];let from={v:0,w:0};for(let i=0;i<ws.length-1;i++){const next=way.find(p=>p.e>=i||p.e<0);let t;if(next.e===i){t=next.t;from={v:next.v,w:sum[i+1]}}else{const wn=next.e<0?tot:sum[next.e+1];t=time(from.v+(next.v-from.v)*(sum[i+1]-from.w)/(wn-from.w))}
    o.push(Math.min(1,Math.max(o.at(-1)+.01,t/len)))}
  return o}
