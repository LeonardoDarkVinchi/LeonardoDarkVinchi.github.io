__mods["src/ui/CharacterAnimation.js"]=(()=>{
const {startMouth}=__mods["src/ui/MouthMotion.js"];
const {rigs}=__mods["data/rigs.js"];
const {performance}=__mods["data/performance.js"];
const {camera,crowd}=__mods["src/ui/Broadcast.js"];
let uid=0;const exchanges=new WeakMap();
function animatedPortrait(id,cls=''){
 const raw=rigs[id];if(!raw)return '';const prefix=`rig${++uid}-`;let svg=raw.replace(/id="([^"]+)"/g,(_,v)=>`id="${prefix}${v}"`).replace(/url\(#([^\)]+)\)/g,(_,v)=>`url(#${prefix}${v})`);
 // The studio shot crops at the waist behind a real foreground desk.
 return `<span class="portrait rig ${cls}" data-character="${id}" data-style="${performance[id]?.gesture||'careful'}" data-pose="idle" role="img" aria-label="Анимированный портрет персонажа">${svg}</span>`;
}
function pose(root,id,state){for(const node of root.querySelectorAll(`.rig[data-character="${id}"]`)){if(node.dataset.pose===state)continue;node.dataset.pose=state;node.closest('.studio-actor')?.classList.toggle('speaking',['talk','cheer','laugh','frustrated'].includes(state));}}
function resetPoses(root){for(const node of root.querySelectorAll('.rig')){node.dataset.pose='idle';node.closest('.studio-actor')?.classList.remove('speaking');}}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function playExchange(root,lines,audio,settings){
 const screen=root.querySelector('.character-live');if(!screen)return;
 const token={};exchanges.set(screen,token);const current=()=>screen.isConnected&&exchanges.get(screen)===token;
 const speaker=screen.querySelector('.live-speaker'),text=screen.querySelector('.live-text'),skip=screen.querySelector('.skip-exchange');
 let skipped=false,stopMouth=()=>{},resolveSkip;const skipSignal=new Promise(r=>resolveSkip=r);const skipNow=()=>{if(!current())return;skipped=true;stopMouth();audio.stopSpeech();audio.stopSample?.();resolveSkip();};
 if(skip){skip.hidden=false;skip.addEventListener('click',skipNow);}
 try{for(const line of lines){if(!current()||skipped)return;resetPoses(root);pose(root,line.id,line.pose||'talk');if(line.listener)pose(root,line.listener,line.reaction||'listen');camera(root,'close');screen.dataset.focus=line.id;const external=!screen.querySelector(`[data-actor="${line.id}"]`);screen.classList.toggle('cross-reaction',external);const cross=screen.querySelector('.cross-portrait');if(cross){cross.innerHTML=external?animatedPortrait(line.id,'cross-rig'):'';cross.hidden=!external;if(external)pose(root,line.id,line.pose||'talk');}screen.querySelectorAll('.studio-actor').forEach(n=>n.classList.toggle('in-focus',n.dataset.actor===line.id));speaker.textContent=line.name;text.textContent=settings.censor?line.text.replace(/хуесос/gi,'везунчик').replace(/говна/gi,'бракованного металла'):line.text;
 const speed=settings.reduced?5:Math.max(1,settings.speed||1),duration=Math.max(300,Math.min(3500,650+line.text.length*21)/speed);
 const sample=line.sample?audio.playSample?.(line.sample):null;const speech=line.silent?null:audio.speak(line.name,text.textContent);if(!settings.reduced&&['talk','think'].includes(line.pose||'talk'))stopMouth=startMouth(root,line.id,text.textContent,speech&&speed===1?Math.max(duration,Math.min(6500,text.textContent.length*70)):sample?25000/Math.min(2,speed):duration);
 if(line.pose==='laugh')crowd(root,'laugh',audio);if(line.pose==='cheer')crowd(root,'applause',audio);if(line.pose==='sad'||line.pose==='frustrated')crowd(root,'gasp',audio);
 await Promise.race([skipSignal,Promise.all([wait(duration),sample||Promise.resolve(),speech&&speed===1?Promise.race([speech,wait(6500)]):Promise.resolve()])]);stopMouth();if(!current()||skipped)return;
 }}finally{stopMouth();if(skip){if(current())skip.hidden=true;skip.removeEventListener('click',skipNow);}if(current()){resetPoses(root);screen.classList.remove('cross-reaction');const cross=screen.querySelector('.cross-portrait');if(cross){cross.hidden=true;cross.innerHTML='';}screen.querySelectorAll('.in-focus').forEach(n=>n.classList.remove('in-focus'));camera(root,'wide');}}
}
function spinPerformance(root,id,on){pose(root,id,on?'pull':'idle');camera(root,on?'machine':'wide');const machine=root.querySelector('.machine');if(machine&&!on)machine.classList.remove('actor-grip');}

return {animatedPortrait,pose,resetPoses,playExchange,spinPerformance};
})();
