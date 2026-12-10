__mods["src/ai/OpponentAbilities.js"]=(()=>{
const {skillAvailable}=__mods["src/characters/MentalSystem.js"];
const {opponentAbilities}=__mods["data/opponentAbilities.js"];
const {cast,leagues}=__mods["data/characters.js"];
const {change}=__mods["src/characters/CharacterSystem.js"];
const {log}=__mods["src/core/GameState.js"];
/** At most one ability per round, one per opponent per match. Applied before question answer is committed. */
function enemyAbility(s,q){
 const m=s.match,ids=leagues[s.league].ids.filter(id=>!s.people[id].disqualified),people=ids.map(id=>s.people[id]),quiz=s.people[m.enemyRoles.quiz];
 const behind=m.scores.enemy<m.scores.player, stressed=people.some(c=>c.stress>=22),low=people.some(c=>c.morale<=75),tired=[...people].sort((a,b)=>b.fatigue-a.fatigue)[0];
 const strained=[...people].sort((a,b)=>(b.stress+b.fatigue)-(a.stress+a.fatigue))[0];const last=m.log.at(-1), error=last?.enemyCorrect===false;
 const conditions={trus:strained.stress+strained.fatigue>=24,balbes:low,byvaly:behind,tsoi:stressed,hoy:low,letov:q.level>=1,vjlink:behind,arthas:error,vanomas:['Техника','Наука','Математика'].includes(q.category),van:stressed,billy:behind,mark:Math.max(m.scores.enemy,m.scores.player)>=1000};
 if(m.round<2)return null;
 const id=ids.find(id=>skillAvailable(s.people[id])&&conditions[id]);if(!id)return null;
 const c=s.people[id],all=delta=>people.forEach(p=>change(p,delta));let bonus=0;
 switch(id){
 case 'trus':change(strained,{stress:-10,fatigue:-8});break;
 case 'balbes':all({morale:9,stress:-5});break;
 case 'byvaly':change(quiz,{fatigue:-10});all({morale:6});break;
 case 'tsoi':all({stress:-9});break;
 case 'hoy':change(tired,{morale:12,stress:-12});break;
 case 'letov':bonus=.08;change(c,{fatigue:5});break;
 case 'vjlink':all({morale:10});change(c,{fatigue:-8});break;
 case 'arthas':bonus=.12;change(c,{fatigue:8});break;
 case 'vanomas':bonus=.10;change(quiz,{stress:-5});break;
 case 'van':all({stress:-12,morale:4});break;
 case 'billy':people.filter(p=>p!==c).forEach(p=>change(p,{fatigue:-14,morale:10}));break;
 case 'mark':bonus=.09;change(c,{fatigue:6});break;
 }
 c.used=1;const a=opponentAbilities[id],text=`${cast[id].name} — «${a.name}»: ${a.desc}`;m.result.notes.push(text);log(s,cast[id].name,a.line);return {id,name:a.name,desc:a.desc,line:a.line,bonus};
}

return {enemyAbility};
})();
