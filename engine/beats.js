// Moments inside an action (seconds from the start of the shot) shared by picture and sound.
export const HITS={strike:[.3,.7,1.15],dash:[.42],land:[.3],hand:[.5],slash:[.12,.38,.66],powerup:[.7],flash:[0],impact:[.05],fly:[.12],blink:[.55]}
export const BIG=new Set(['land','hand','powerup','impact'])
export const events=s=>{const o=[],d=s.t1-s.t0;for(const k of [...new Set([...(s.carry?[]:s.acts||[]),...s.fx.map(f=>f.split(':')[0])])])for(const h of HITS[k]||[])if(h<d-.05)o.push({k,t:h,big:BIG.has(k)});return o}
