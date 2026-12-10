__mods["src/competition/AbilityPresentation.js"]=(()=>{
// Persist presentation state independently of game RNG and ability effects.
function claimAniki(s){const m=s?.match,r=m?.result;if(s?.scene!=='match'||m?.phase!=='enemy-spin'||r?.ability?.id!=='billy'||r.anikiPlayed)return false;r.anikiPlayed=true;return true;}

return {claimAniki};
})();
