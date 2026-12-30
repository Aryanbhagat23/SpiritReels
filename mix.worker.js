// Makes the music and effects, then mixes them under the voice. 48 kHz stereo out.
import {score,deepVoice} from './engine/music.js'
import {resample} from './sound.js'
const SR=48000
// One broken number would make everything after it silent, so it becomes a moment of silence.
const clean=ch=>{let bad=0;for(const c of new Set(ch))for(let i=0;i<c.length;i++)if(!Number.isFinite(c[i])){c[i]=0;bad++}return bad}
const biquad=(b0,b1,b2,a1,a2)=>{let x1=0,x2=0,y1=0,y2=0;return x=>{const y=b0*x+b1*x1+b2*x2-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=y;return y}}
export function loudness(ch){ // integrated loudness, ITU-R BS.1770
  const n=ch[0].length,hop=4800,pw=new Float64Array(Math.ceil(n/hop));for(const c of ch){const a=biquad(1.53512485958697,-2.69169618940638,1.19839281085285,-1.69065929318241,.73248077421585),b=biquad(1,-2,1,-1.99004745483398,.99007225036621);for(let i=0;i<n;i++){const y=b(a(c[i]));pw[i/hop|0]+=y*y/hop}}
  const bl=[];for(let i=0;i+4<=pw.length;i++)bl.push((pw[i]+pw[i+1]+pw[i+2]+pw[i+3])/4);const lu=x=>-.691+10*Math.log10(x||1e-12),mean=a=>a.reduce((s,x)=>s+x,0)/(a.length||1);let g=bl.filter(x=>lu(x)>-70);const r=lu(mean(g))-10;g=g.filter(x=>lu(x)>r);return g.length?lu(mean(g)):-70}
const scale=(ch,to)=>{const g=Math.min(20,10**((to-loudness(ch))/20));for(const c of ch)for(let i=0;i<c.length;i++)c[i]*=g}
function limit(ch,lim=.6){const n=ch[0].length,L=144,q=new Int32Array(n),pk=i=>Math.max(Math.abs(ch[0][i]),Math.abs(ch[1][i]));let h=0,t=0,g=1;const rel=1-Math.exp(-1/(SR*.06)),att=1-Math.exp(-1/(SR*.0007)),out=[new Float32Array(n),new Float32Array(n)]
  for(let i=0;i<n+L;i++){if(i<n){const p=pk(i);while(t>h&&pk(q[t-1])<=p)t--;q[t++]=i}const o=i-L;if(o<0)continue;while(q[h]<o)h++;const w=Math.min(1,lim/Math.max(1e-9,pk(q[h])));g+=(w-g)*(w<g?att:rel);for(let c=0;c<2;c++)out[c][o]=Math.max(-lim*1.03,Math.min(lim*1.03,ch[c][o]*g))}return out}
onmessage=e=>{try{
  const {shots,len,parts,own,volume=.65}=e.data,n=Math.ceil(len*SR),v=new Float32Array(n)
  for(const {at,a,deep} of parts){const x=resample(deep?deepVoice(a):a,.5),s=Math.floor(at*SR);for(let i=0;i<x.length&&s+i<n;i++)v[s+i]+=x[i]}
  let bad=clean([v]);scale([v,v],-15);const {music,fx}=score(shots,len);let m=music;if(own)bad+=clean(own);bad+=clean([...music,...fx])
  if(own){m=[0,1].map(c=>{const o=own[c]||own[0],r=new Float32Array(n);for(let i=0;i<n;i++)r[i]=o[i%o.length]*Math.min(1,(n-i)/SR/.5);return r});scale(m,-16)}
  const O=[new Float32Array(n),new Float32Array(n)],at=1-Math.exp(-1/(SR*.012)),re=1-Math.exp(-1/(SR*.22)),rm=1-Math.exp(-1/(SR*.01));let p=0,env=0
  for(let i=0;i<n;i++){p+=(v[i]*v[i]-p)*rm;const x=Math.sqrt(p);env+=(x-env)*(x>env?at:re);const d=env>.02?(env/.02)**(-7/8):1;for(let c=0;c<2;c++)O[c][i]=v[i]+m[c][i]*volume*d+fx[c][i]*.6}
  const r=limit(O);postMessage({ch:r,lufs:loudness(r),bad},r.map(c=>c.buffer))
}catch(x){postMessage({error:String(x?.message||x)})}}
