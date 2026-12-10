__mods["src/characters/CharacterSystem.js"]=(()=>{
const {hasPerk}=__mods["data/perks.js"];
const {bondChange}=__mods["src/characters/Relationships.js"];
const {cast,heroes}=__mods["data/characters.js"];
const clamp=(n,min=0,max=100)=>Math.max(min,Math.min(max,n));
const fresh=id=>({id,stress:12,fatigue:0,morale:80,warnings:0,disqualified:false,used:0});
function change(c,delta){for(const [k,v] of Object.entries(delta))c[k]=clamp(c[k]+v);}
function concentration(c){return Math.round(clamp(100-c.stress*.55-c.fatigue*.45-(80-c.morale)*.25));}
function mood(c){return c.disqualified?'Дисквалифицирован':c.stress>=78?'Ментальный упадок':c.stress>=55?'Напряжение':c.fatigue>=65?'Истощение':concentration(c)<45?'Рассеянность':c.morale<35?'Упадок духа':c.morale>=85?'Воодушевление':'Спокойствие';}
function effort(c,success,kind){const p=cast[c.id];const stress=success?-3:Math.round(5+(100-p.stats.resilience)/10)+(c.id==='leonid'&&kind==='slot'?3:0);change(c,{stress:success?stress:Math.max(0,stress-(hasPerk(c,'comeback')?2:0)),fatigue:kind==='quiz'?7-(hasPerk(c,'reserve')||hasPerk(c,'efficient')?2:0):5,morale:success?4:-Math.round(3+(100-p.stats.resilience)/18)});}
function recovery(c,amount=15){change(c,{stress:-amount,fatigue:-amount,morale:Math.round(amount/2)});}
function accuracy(c,q){const p=cast[c.id];return clamp(.34+(p.stats.intellect+(c.training?.intellect||0))/155+(p.specialty.includes(q.category)?.09:0)+(hasPerk(c,'analysis')&&['Логика','Наука'].includes(q.category)?.04:0)+(hasPerk(c,'logic')&&['Математика','Логика','Техника'].includes(q.category)?.05:0)-q.level*.065-c.stress*.0032-c.fatigue*.0022+(c.morale-80)*.0015-(concentration(c)<45?.07:0),.12,.96);}
const relationKey=(a,b)=>[a,b].sort().join(':');
function trust(s,a,b,delta){if(a===b)return;const key=relationKey(a,b);s.relations[key]=clamp((s.relations[key]??65)+delta);bondChange(s,a,b,delta>=0?{friendship:Math.ceil(delta/2),resentment:-Math.ceil(delta/2)}:{friendship:Math.floor(delta/2),resentment:-delta});}
function friendship(s){return Object.values(s.relations).reduce((a,b)=>a+b,0)/3;}
function teamTrust(s,id,delta){for(const h of heroes)if(h.id!==id)trust(s,id,h.id,delta);}

return {clamp,fresh,change,concentration,mood,effort,recovery,accuracy,relationKey,trust,friendship,teamTrust};
})();
