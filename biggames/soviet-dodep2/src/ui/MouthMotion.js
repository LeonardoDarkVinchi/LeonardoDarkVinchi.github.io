__mods["src/ui/MouthMotion.js"]=(()=>{
/** Approximate visemes from Russian/English text. Presentation only: never changes match RNG. */
function mouthShape(char){const c=(char||'').toLowerCase();if(/[оуёюowu]/.test(c))return 'round';if(/[аэяеaie]/.test(c))return 'open';if(/[иыийy]/.test(c))return 'wide';if(/[мбпфвmbpfv\s.,!?—;:]/.test(c))return 'closed';return 'narrow';}
function startMouth(root,id,text,duration){const nodes=[...root.querySelectorAll(`.rig[data-character="${id}"]`)];if(!nodes.length)return ()=>{};const start=performance.now(),letters=[...text];let raf=0,stopped=false,last='';function stop(){if(stopped)return;stopped=true;cancelAnimationFrame(raf);nodes.forEach(n=>delete n.dataset.mouth);}function frame(now){if(stopped||!nodes.some(n=>n.isConnected)||now-start>=duration){stop();return;}const i=Math.min(letters.length-1,Math.floor((now-start)/duration*letters.length));const shape=mouthShape(letters[i]);if(shape!==last){last=shape;nodes.forEach(n=>{if(n.isConnected)n.dataset.mouth=shape;});}raf=requestAnimationFrame(frame);}raf=requestAnimationFrame(frame);return stop;}

return {mouthShape,startMouth};
})();
