__mods["src/characters/MentalSystem.js"]=(()=>{
const {hasPerk}=__mods["data/perks.js"];
const {cast}=__mods["data/characters.js"];
const {clamp,change,concentration}=__mods["src/characters/CharacterSystem.js"];
// Concentration is derived, never stored: old saves remain compatible.
function skillAvailable(c){return !c.disqualified&&!c.used&&c.stress<78&&c.fatigue<85&&concentration(c)>=30;}
function pressure(c){return Math.round(c.stress*.5+c.fatigue*.3+(100-c.morale)*.2);}
function composure(c){return Math.round(clamp(cast[c.id].stats.control+(c.training?.control||0)+(hasPerk(c,'steel')?6:0)-c.stress*.32-c.fatigue*.18+(c.morale-70)*.1));}
// All changes symmetric; no influence on committed machine outcomes.
function roundPressure(c,losing,margin,streak){if(c.disqualified)return;const resilience=cast[c.id].stats.resilience;if(losing){const d=Math.round((2+Math.min(5,margin/65)+Math.min(3,streak))*(1.15-resilience*.006));change(c,{stress:d,morale:-Math.max(1,Math.round(d/2))});}else if(margin>=60){change(c,{stress:-2,morale:2});}}
function focus(c){change(c,{stress:hasPerk(c,'discipline')?-12:-9,fatigue:-6,morale:3});}

return {skillAvailable,pressure,composure,roundPressure,focus};
})();
