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
