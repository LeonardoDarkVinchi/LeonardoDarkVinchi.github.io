__mods["src/ui/SlotAnimation.js"]=(()=>{
const {trackGrip,tripleCelebration}=__mods["src/ui/StageScenery.js"];
const {asset}=__mods["src/ui/Assets.js"];
const {symbols}=__mods["data/rules.js"];
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const image=id=>{const img=document.createElement('img');img.src=asset(`assets/symbols/${id}.svg`);img.alt=symbols.find(x=>x.id===id)?.name||'';img.draggable=false;return img;};
// Animations never produce a game result. All three stopping symbols come from the committed state.
async function animateSlot(el,reels,audio,settings){
 if(!el)return;const machine=el.closest('.machine'),display=machine.querySelector('.machine-display');const speed=settings.reduced?5:Math.max(1,settings.speed||1);machine.style.setProperty('--lever-time',`${980/speed}ms`);machine.style.setProperty('--actor-time',`${980/speed}ms`);machine.closest('.stage')?.style.setProperty('--actor-time',`${980/speed}ms`);const wrap=machine.closest('.machine-wrap');let stopGrip=()=>{};if(wrap?.querySelector('.machine-operator')){wrap.style.setProperty('--approach-time',`${440/speed}ms`);wrap.classList.add('operator-approach');await delay(440/speed);wrap.classList.remove('operator-approach');wrap.classList.add('operator-contact');stopGrip=trackGrip(machine);}machine.classList.add('pulling','actor-grip');display.textContent='ПУСК';audio.play('lever');await delay(320/speed);audio.play('spin');machine.classList.add('spinning');display.textContent='ВРАЩЕНИЕ';const release=setTimeout(()=>{stopGrip();wrap?.classList.remove('operator-contact');},660/speed);const suspense=reels[0]===reels[1];const windows=[...el.querySelectorAll('.reel')];machine.style.setProperty('--reel-settle-time',`${320/speed}ms`);windows.forEach(w=>w.classList.remove('settled','reel-lock10','reel-win10','reel-suspense12'));el.querySelectorAll('.payline10').forEach(n=>n.remove());
 try{await Promise.all([...el.querySelectorAll('.reel')].map(async(w,i)=>{
  const height=w.clientHeight||64, strip=document.createElement('div');strip.className='reel-strip';const current=w.querySelector('img')?.src;const count=24+i*7;
  for(let n=0;n<=count;n++){const cell=document.createElement('div');cell.className='reel-cell';cell.style.height=`${height}px`;const img=image(n===count?reels[i]:symbols[(n*5+i*3)%symbols.length].id);if(n===0&&current)img.src=current;cell.append(img);strip.append(cell);}
  w.replaceChildren(strip);const duration=(2800+i*700+(i===2&&suspense?650:0))/speed, distance=count*height;
  if(strip.animate){const anim=strip.animate([{transform:'translateY(0)'},{transform:`translateY(${-distance*.12}px)`,offset:.22},{transform:`translateY(${-distance*.83}px)`,offset:.76},{transform:`translateY(${-distance}px)`}],{duration,easing:'cubic-bezier(.36,.07,.29,1)',fill:'forwards'});await anim.finished.catch(()=>{});}else await delay(duration);
  w.replaceChildren(image(reels[i]));w.classList.remove('reel-suspense12');w.classList.add('settled','reel-lock10');audio.play('tick');if(i===1&&suspense){windows[2]?.classList.add('reel-suspense12');display.textContent='ДВА СОВПАДЕНИЯ…';audio.crowd?.('gasp');}
 }));const allSame=reels.every(r=>r===reels[0]);const anyPair=new Set(reels).size<3;display.textContent=allSame?'ТРОЙНАЯ КОМБИНАЦИЯ':anyPair?'ПАРА СИМВОЛОВ':'НЕТ КОМБИНАЦИИ';machine.classList.toggle('combo-glow',anyPair);if(anyPair){const counts=reels.map(x=>reels.filter(y=>x===y).length);[...el.querySelectorAll('.reel')].forEach((w,i)=>w.classList.toggle('reel-win10',counts[i]>1));const line=document.createElement('i');line.className='payline10';el.append(line);}if(allSame){audio.play('win');tripleCelebration(machine,speed);}else if(anyPair)audio.play('correct');await delay(650/speed);}finally{clearTimeout(release);stopGrip();wrap?.classList.remove('operator-contact','operator-approach');machine.classList.remove('spinning','pulling','combo-glow','actor-grip');windows.forEach(w=>w.classList.remove('reel-suspense12'));}
}

return {animateSlot};
})();
