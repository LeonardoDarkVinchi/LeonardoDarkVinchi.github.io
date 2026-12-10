__mods["src/competition/MatchReport.js"]=(()=>{
const {heroes,leagues}=__mods["data/characters.js"];
function matchReport(s){const m=s.match;if(!m)return null;const ids=[...heroes.map(h=>h.id),...leagues[s.league].ids],people=Object.fromEntries(ids.map(id=>[id,{id,slot:0,quiz:0,answers:0,correct:0,spins:0,pressure:0,penalty:0}]));let recorded=0;for(const round of m.log){if(Array.isArray(round.contributions)&&round.contributions.length===2){recorded++;for(const r of round.contributions){const a=people[r.slotId],b=people[r.quizId];if(!a||!b)continue;a.slot+=r.slotPoints;a.spins++;b.quiz+=r.quizPoints;b.answers++;b.correct+=Number(r.correct);}}for(const e of round.social||[])if(people[e.actor])people[e.actor].pressure+=e.impact;}for(const v of m.violations)if(people[v.id])people[v.id].penalty+=(v.deducted??v.penalty)-(v.review?.refund||0);return {recorded,total:m.log.length,people:Object.values(people)};}

return {matchReport};
})();
