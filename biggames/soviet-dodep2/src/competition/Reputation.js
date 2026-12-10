__mods["src/competition/Reputation.js"]=(()=>{
const clamp=n=>Math.max(0,Math.min(100,n));
const standing=s=>s.reputation??{audience:50,host:50,inspectors:50};
function reputationChange(s,delta){s.reputation??={...standing(s)};for(const k of Object.keys(s.reputation))if(Number.isInteger(delta[k]))s.reputation[k]=clamp(s.reputation[k]+delta[k]);}
function reputationForAction(s,action){const delta={taunt:{audience:1},provoke:{audience:-2,host:-2},peace:{audience:2,host:3},respect:{audience:3,host:2},support:{audience:2},joke:{audience:2},argue:{host:-3},cheat:{host:-6}}[action];if(delta)reputationChange(s,delta);}

return {standing,reputationChange,reputationForAction};
})();
