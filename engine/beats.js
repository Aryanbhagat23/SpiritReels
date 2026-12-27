// Moments inside an action (seconds from the start of the shot) shared by picture and sound.
export const HITS={strike:[.3,.7,1.15],dash:[.42],land:[.3],hand:[.5],slash:[.12,.38,.66],powerup:[.7],flash:[0],impact:[.05],fly:[.12],blink:[.55],combo:[.18,.32,.46,.6,.74,.88,1.02,1.35],kick:[.36],clash:[.36],beam:[1],teleport:[.62],spinkick:[.42],uppercut:[.42],slam:[.7],cast:[.78],throw:[.5],backflip:[.98],roll:[.95],cartwheel:[1.1],clap:[],lightning:[.12,.95]}
export const BIG=new Set(['land','hand','powerup','impact','clash','beam','teleport','slam','cast'])
// "slow" plays the action at less than half speed, so the hits come later too.
export const rate=s=>s.fx.includes('slow')?.4:1
export const events=s=>{const o=[],d=(s.t1-s.t0)*rate(s);for(const k of [...new Set([...(s.carry?[]:s.acts||[]),...s.fx.map(f=>f.split(':')[0])])])for(const h of HITS[k]||[])if(h<d-.05)o.push({k,t:h/rate(s),big:BIG.has(k)||(k==='combo'&&h>1.3)||['kick','spinkick','uppercut'].includes(k)});return o}
