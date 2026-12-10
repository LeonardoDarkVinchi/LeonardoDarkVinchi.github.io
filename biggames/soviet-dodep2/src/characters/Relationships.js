__mods["src/characters/Relationships.js"]=(()=>{
// The old trust map remains authoritative for compatibility with earlier saves.
const clamp=n=>Math.max(0,Math.min(100,n));
const relationshipKeys=['anton:kirill','anton:leonid','kirill:leonid'];
const defaults={respect:70,friendship:78,rivalry:18,resentment:5};
function relationship(s,a,b){const key=[a,b].sort().join(':');return {trust:s.relations[key]??65,...defaults,...(key==='anton:leonid'?{rivalry:26,resentment:10}:{}),...s.bonds?.[key]};}
function bondChange(s,a,b,delta){const key=[a,b].sort().join(':');if(!relationshipKeys.includes(key))return false;s.bonds??={};const row=s.bonds[key]??={...defaults,...(key==='anton:leonid'?{rivalry:26,resentment:10}:{})};for(const k of Object.keys(defaults))if(Number.isFinite(delta[k]))row[k]=clamp(row[k]+delta[k]);return true;}
function solidarity(s,id){const partners=relationshipKeys.filter(k=>k.split(':').includes(id));if(!partners.length)return 0;return partners.reduce((sum,k)=>{const [a,b]=k.split(':'),r=relationship(s,a,b);return sum+(r.respect-70)*.0004+(r.friendship-78)*.0004-(r.resentment-5)*.0006;},0)/partners.length;}

return {relationshipKeys,relationship,bondChange,solidarity};
})();
