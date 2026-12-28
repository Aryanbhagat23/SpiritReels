// Changes the speed of a sound cleanly. Each new sample is a weighted sum of its neighbours (a windowed sinc),
// so no harsh tones are added when a voice is sped up. k = 1.28 is 28% faster and higher, k = .5 doubles the samples.
const HALF=16,STEPS=256,tables={}
const table=cut=>tables[cut]??=(()=>{const w=HALF/cut,n=Math.ceil(w),t=new Float32Array((STEPS+1)*2*n);for(let p=0;p<=STEPS;p++){let sum=0;for(let j=0;j<2*n;j++){const x=j-n+1-p/STEPS,y=Math.PI*x*cut,q=Math.abs(x)<w?(.42+.5*Math.cos(Math.PI*x/w)+.08*Math.cos(2*Math.PI*x/w))*(y?Math.sin(y)/y:1):0;t[p*2*n+j]=q;sum+=q}for(let j=0;j<2*n;j++)t[p*2*n+j]/=sum}return {t,n}})()
export function resample(a,k){const {t,n}=table(k>1?.94/k:.97),b=new Float32Array(Math.max(0,Math.floor((a.length-1)/k)));for(let i=0;i<b.length;i++){const x=i*k,j=x|0,o=Math.round((x-j)*STEPS)*2*n,m=j-n+1;let s=0;for(let q=Math.max(0,-m),e=Math.min(2*n,a.length-m);q<e;q++)s+=a[m+q]*t[o+q];b[i]=s}return b}
// Shortens long pauses. The end of one word and the start of the next stay whole, and the cut is faded, so nothing clicks.
export function tight(a,gap,rate=24000){const n=240,F=n,need=Math.round(gap*rate),out=new Float32Array(a.length);let k=0,run=0
  const add=(s,e)=>{const f=k?Math.min(F,k,e-s):0;for(let i=0;i<f;i++){const w=i/f;out[k-f+i]=out[k-f+i]*(1-w)+a[s+i]*w}out.set(a.subarray(s+f,e),k);k+=e-s-f};let from=0
  for(let i=0;i<=a.length;i+=n){let quiet=i<a.length;if(quiet)for(let j=i;j<Math.min(a.length,i+n);j++)if(Math.abs(a[j])>=.012){quiet=false;break}
    if(quiet){run+=n;continue}if(run>need+2*F){add(from,i-run+(need>>1)+F);from=i-(need>>1)}run=0}
  if(from<a.length)add(from,a.length);return out.slice(0,k)}
// What makes a voice sound like a robot, a monster, a ghost, an old person or somebody in a huge hall. All of it is plain maths on the voice.
const TAU=Math.PI*2,even=(a,b)=>{let p=0,q=0;for(const x of a)p=Math.max(p,Math.abs(x));for(const x of b)q=Math.max(q,Math.abs(x));const k=q?p/q:1;for(let i=0;i<b.length;i++)b[i]*=k;return b}
const echo=(a,taps,tail,R=24000)=>{const b=new Float32Array(a.length+Math.round(tail*R));b.set(a);for(const [t,g] of taps){const d=Math.round(t*R);let y=0;for(let i=0;i<a.length&&i+d<b.length;i++){y+=(a[i]-y)*.35;b[i+d]+=y*g}}const f=Math.min(b.length,Math.round(tail*R));for(let i=0;i<f;i++)b[b.length-1-i]*=i/f;return even(a,b)}
const wobble=(a,depth,hz,R=24000)=>{const b=new Float32Array(a.length);for(let i=0;i<a.length;i++){const x=Math.max(0,Math.min(a.length-2,i+depth*R*Math.sin(TAU*hz*i/R))),j=x|0;b[i]=(a[j]+(a[j+1]-a[j])*(x-j))*(1+.12*Math.sin(TAU*hz*1.3*i/R))}return b}
function fft(re,im){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]]}}
 for(let l=2;l<=n;l<<=1){const a=-TAU/l;for(let i=0;i<n;i+=l)for(let k=0;k<l/2;k++){const c=Math.cos(a*k),s=Math.sin(a*k),p=i+k,q=p+l/2,x=re[q]*c-im[q]*s,y=re[q]*s+im[q]*c;re[q]=re[p]-x;im[q]=im[p]-y;re[p]+=x;im[p]+=y}}}
export const SOUND={
 robot:a=>{const n=171,b=new Float32Array(a.length);for(let i=0;i<a.length;i++){const m=.5+.5*Math.sign(Math.sin(TAU*92*i/24000));b[i]=Math.round((a[i]*(.42+.58*m)+(i>=n?b[i-n]*.5:0))*40)/40}return even(a,b)},
 growl:a=>{const b=new Float32Array(a.length);let y=0;for(let i=0;i<a.length;i++){const r=1+.4*Math.sin(TAU*31*i/24000);y+=(Math.tanh(a[i]*4.5*r)-y)*.42;b[i]=y*.7+a[i]*.6}return echo(even(a,b),[[.045,.3]],.08)},
 ghost:a=>echo(wobble(a,.0011,5.2),[[.09,.45],[.19,.36],[.31,.26],[.44,.16]],.42),
 shaky:a=>wobble(a,.00032,6.4),
 soft:a=>{const b=new Float32Array(a.length);let y=0;for(let i=0;i<a.length;i++){y+=(a[i]-y)*.5;b[i]=(y*.75+a[i]*.25)*.8}return b},
 loud:a=>a.map(x=>Math.tanh(x*1.5)*.95),
 hard:a=>{const b=new Float32Array(a.length);let y=0;for(let i=0;i<a.length;i++){y+=(a[i]-y)*.2;b[i]=Math.tanh((a[i]*1.25-y*.3)*2.6)*.8}return b},
 shout:a=>echo(a.map(x=>Math.tanh(x*3)*.95),[[.06,.16],[.13,.1]],.14),
 shiver:a=>wobble(a,.00042,8.6),
 sob:a=>{const b=wobble(a,.0006,5.6);for(let i=0;i<b.length;i++)b[i]*=.8*(1-.38*Math.max(0,Math.sin(TAU*3.1*i/24000))**3);return b},
 // Breath in place of the voice: the shape of every short moment stays, but its waves are mixed up.
 whisper:a=>{const N=512,H=128,b=new Float32Array(a.length+N),w=Float32Array.from({length:N},(_,i)=>.5-.5*Math.cos(TAU*i/N)),re=new Float32Array(N),im=new Float32Array(N);let seed=1;const rnd=()=>(seed=seed*16807%2147483647)/2147483647
  for(let s=0;s+N<=a.length;s+=H){for(let i=0;i<N;i++){re[i]=a[s+i]*w[i];im[i]=0}fft(re,im);for(let k=0;k<=N/2;k++){const m=Math.hypot(re[k],im[k])*Math.min(1.7,.35+k/42),p=rnd()*TAU;re[k]=m*Math.cos(p);im[k]=m*Math.sin(p);if(k&&k<N/2){re[N-k]=re[k];im[N-k]=-im[k]}}im[0]=im[N/2]=0;for(let i=0;i<N;i++)im[i]=-im[i];fft(re,im);for(let i=0;i<N;i++)b[s+i]+=re[i]/N*w[i]}
  const o=b.slice(0,a.length);even(a,o);return o.map(x=>x*.62)},
 hall:a=>echo(a,[[.031,.34],[.067,.3],[.113,.26],[.171,.21],[.247,.16],[.341,.11]],.36)}
