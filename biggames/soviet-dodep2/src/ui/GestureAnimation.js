__mods["src/ui/GestureAnimation.js"]=(()=>{
// Original vector hand poses, drawn as separate articulated fingers and palm.
const skin='#d6a17b', edge='#59372e';
const finger=(d)=>`<path d="${d}" fill="${skin}" stroke="${edge}" stroke-width="2.4" stroke-linejoin="round"/>`;
function handPose(gesture){
 const extended={paper:['M47 64 L43 25 Q42 13 49 12 Q56 11 57 23 L61 57 Z','M63 59 L64 14 Q65 4 72 5 Q79 6 79 16 L78 58 Z','M80 60 L85 19 Q87 10 94 12 Q101 14 99 24 L96 64 Z','M98 68 L108 37 Q111 28 117 32 Q123 35 120 45 L111 80 Z'],scissors:['M48 66 L29 23 Q24 12 31 9 Q38 7 43 18 L65 59 Z','M65 60 L80 14 Q84 3 91 6 Q98 9 94 20 L82 65 Z','M84 62 Q95 51 103 59 L105 80 L84 88 Z','M102 68 Q115 61 119 73 L115 92 L99 92 Z'],rock:['M43 69 L42 51 Q42 41 52 41 Q62 41 65 51 L65 75 Z','M62 64 L61 43 Q62 32 73 33 Q83 34 83 46 L83 72 Z','M82 66 L82 45 Q84 36 94 38 Q104 40 104 50 L103 75 Z','M103 69 L104 54 Q106 45 115 49 Q123 52 121 63 L118 86 Z']}[gesture]||[];
 return `<svg viewBox="0 0 160 150" aria-hidden="true"><defs><linearGradient id="cuff-${gesture}" x2="0" y2="1"><stop stop-color="#d6c7a6"/><stop offset="1" stop-color="#80735f"/></linearGradient></defs><path d="M65 108 L63 145 H119 L113 106" fill="#a99b80" stroke="${edge}" stroke-width="2.5"/><g>${extended.map(finger).join('')}<path d="M45 70 Q43 61 55 58 L104 62 Q120 64 120 80 Q119 107 108 115 L72 117 Q59 109 52 94 Z" fill="${skin}" stroke="${edge}" stroke-width="2.5"/><path d="M59 96 Q43 95 33 83 Q27 76 32 70 Q38 64 46 72 L65 83 Q78 84 78 97" fill="${skin}" stroke="${edge}" stroke-width="2.5" stroke-linecap="round"/><path d="M82 98 Q94 95 104 99 M80 107 Q92 103 104 108" fill="none" stroke="#9b654d" stroke-width="1.7" stroke-linecap="round"/>${gesture==='rock'?'<path d="M59 64 Q69 80 81 65 M80 65 Q92 81 102 69" fill="none" stroke="#9b654d" stroke-width="2"/>':''}</g><path d="M61 117 H120 L122 150 H60 Z" fill="#473b31" stroke="#251e1a" stroke-width="2"/><path d="M63 118 H118 V126 H63 Z" fill="#eee0c1"/><circle cx="111" cy="139" r="3" fill="#c1a06b"/></svg>`;
}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
// Visual choreography adapted from the supplied 1.6.0-1989 HTML. No RNG or score changes.
function gestureOutcome(result){return result==='tie'?['tie','tie']:result==='player'?['winner','loser']:['loser','winner'];}
async function animateGesture(board,result,audio,settings){
 if(!board)return;const hands=[...board.querySelectorAll('.rps-hand')],count=board.querySelector('.rps-count'),out=board.querySelector('.rps-outcome'),center=board.querySelector('.rps-versus'),beatLabel=board.querySelector('.rps-beat-label');
 const speed=settings.reduced?5:Math.max(1,settings.speed||1),motion=!settings.reduced&&!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 board.style.setProperty('--rps-speed',String(speed));
 const ring=kind=>{if(!motion||!center)return;const el=document.createElement('i');el.className=kind;el.setAttribute('aria-hidden','true');center.append(el);};
 const words=['Камень!','Ножницы!','Бумага!'];
 for(let i=0;i<words.length;i++){
  count.textContent=words[i];if(beatLabel)beatLabel.textContent=`${i+1} / 3`;center?.querySelectorAll('i').forEach(el=>el.remove());ring('rps-beat-ring');
  hands.forEach((h,j)=>{h.classList.remove('rps-swing-left','rps-swing-right');void h.offsetWidth;if(motion)h.classList.add(j?'rps-swing-right':'rps-swing-left');});
  audio.play('tick');await wait(420/speed);
 }
 const outcomes=gestureOutcome(result.result);
 hands.forEach((h,i)=>{h.classList.remove('rps-swing-left','rps-swing-right');h.innerHTML=handPose(i===0?result.player:result.enemy);h.dataset.outcome=outcomes[i];if(motion)h.classList.add(i?'rps-reveal-right':'rps-reveal-left');});
 center?.querySelectorAll('i').forEach(el=>el.remove());ring('rps-clash-ring');if(beatLabel)beatLabel.textContent=result.result==='tie'?'НИЧЬЯ':'ИТОГ';count.textContent=result.result==='tie'?'Ничья!':'Бросок засчитан';out.hidden=false;audio.play(result.result==='tie'?'click':'rps');
 await wait(450/speed);
 hands.forEach((h,i)=>{h.classList.remove('rps-reveal-left','rps-reveal-right');if(motion&&outcomes[i]!=='tie')h.classList.add(outcomes[i]==='winner'?'rps-winner-hand':'rps-loser-hand');});
 if(result.result!=='tie')audio.crowd?.(result.result==='player'?'applause':'gasp');
 await wait(250/speed);center?.querySelectorAll('i').forEach(el=>el.remove());
}

return {handPose,gestureOutcome,animateGesture};
})();
