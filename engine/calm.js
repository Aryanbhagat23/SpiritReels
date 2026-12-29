// Heavy drawing waits while the page scrolls, so that scrolling stays smooth on a phone.
let at=-1e4;addEventListener('scroll',()=>{at=performance.now()},{passive:true})
export const small=matchMedia('(pointer:coarse)').matches||innerWidth<861
export const moving=()=>performance.now()-at<180
// waits until the page is still, but never longer than "most" milliseconds
export async function calm(most=2500){const t=performance.now();while(moving()&&performance.now()-t<most)await new Promise(r=>setTimeout(r,90))}
