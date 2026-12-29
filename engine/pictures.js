// Loads the pictures for the walls, the ground and the sky. A short break in the connection must not stop a video, so every picture gets a few tries.
import {online} from '../online.js'
const NAMES=['asphalt','paving','brick','brick2','grass','wood','plaster','roof','planks','square'].flatMap(n=>[n,n+'_n']).concat('cloth','denim','sky_day','sky_dusk'),WAIT=[600,1500,3000,6000,10000]
export async function picture(name){for(let i=0;;i++){const g=await new Promise(ok=>{const g=new Image();g.onload=()=>ok(g);g.onerror=()=>ok(null);g.src=new URL(`../assets/${name}.jpg${i?'?try='+i:''}`,import.meta.url)});if(g)return g
  if(i>=WAIT.length)throw Error('Some pictures did not load. Check your internet connection and press the button again. Your story is safe.')
  dispatchEvent(new Event('slow-pictures'));await new Promise(o=>setTimeout(o,WAIT[i]));await online()}}
export async function pictures(){const I={};await Promise.all(NAMES.map(async n=>{I[n]=await picture(n)}));return I}
