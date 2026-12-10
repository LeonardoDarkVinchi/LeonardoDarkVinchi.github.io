__mods["src/characters/Progression.js"]=(()=>{
const {perks,hasPerk}=__mods["data/perks.js"];
const {log}=__mods["src/core/GameState.js"];
const {cast}=__mods["data/characters.js"];
const pointsLeft=s=>3+2*s.wins-Object.keys(perks).reduce((n,id)=>n+(s.people[id].perks?.length||0),0);
function canUnlock(s,id,node){const def=perks[id]?.find(p=>p.id===node);const c=s.people[id];return s.scene==='hub'&&!!def&&!!c&&pointsLeft(s)>0&&!hasPerk(c,node)&&(!def.requires||hasPerk(c,def.requires));}
function unlock(s,id,node){if(!canUnlock(s,id,node))return false;(s.people[id].perks??=[]).push(node);log(s,cast[id].name,`Освоен навык «${perks[id].find(p=>p.id===node).name}».`);return true;}
function validPerks(s){return Object.entries(s.people).every(([id,c])=>c.perks===undefined||Array.isArray(c.perks)&&new Set(c.perks).size===c.perks.length&&c.perks.every(k=>{const p=perks[id]?.find(x=>x.id===k);return p&&(!p.requires||c.perks.includes(p.requires));}))&&pointsLeft(s)>=0;}

return {pointsLeft,canUnlock,unlock,validPerks};
})();
