__mods["src/slot/SlotMachine.js"]=(()=>{
const {symbols}=__mods["data/rules.js"];const {random}=__mods["src/core/RandomEngine.js"];
// Published modulation: high luck increases the weight of common symbols, making pairs more likely.
function weights(luck=50){const k=(luck-50)/50*0.08;return symbols.map((s,i)=>s.weight*(1+k*(2-i)/5));}
function payout(reels){if(!Array.isArray(reels)||reels.length!==3||!reels.every(x=>symbols.some(s=>s.id===x)))return 0;if(reels.every(x=>x===reels[0]))return symbols.find(x=>x.id===reels[0])?.points||0;return new Set(reels).size===2?30:0;}
function spin(state,luck){const w=weights(luck),total=w.reduce((a,b)=>a+b,0);const reels=Array.from({length:3},()=>{let n=random(state)*total;for(let i=0;i<w.length;i++){n-=w[i];if(n<0)return symbols[i].id;}return symbols.at(-1).id;});return {reels,points:payout(reels)};}

return {weights,payout,spin};
})();
