// Waits until the internet is back, but not longer than a minute.
export const online=()=>navigator.onLine!==false?null:new Promise(o=>{addEventListener('online',o,{once:true});setTimeout(o,60000)})
