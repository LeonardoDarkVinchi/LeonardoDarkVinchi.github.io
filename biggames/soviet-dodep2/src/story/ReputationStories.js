__mods["src/story/ReputationStories.js"]=(()=>{
const {standing,reputationChange}=__mods["src/competition/Reputation.js"];
const {heroes}=__mods["data/characters.js"];
const {change,teamTrust}=__mods["src/characters/CharacterSystem.js"];
const {log}=__mods["src/core/GameState.js"];
const episodes={
 audience:{title:'Письмо из редакции',text:'Зрители просят отряд КАЛ дать интервью. Редактор хочет услышать, что важнее: первое место или товарищество.',choices:[['Рассказать о вкладе каждого друга','Редактор записывает имена всех троих. Друзья улыбаются.',{audience:5,host:2},-5,3],['Пообещать громкую победу','Газета выходит с броским заголовком. Ожидания публики растут.',{audience:7,host:-2},5,-1]]},
 inspector:{title:'Профилактическая беседа',text:'Майор Сидоров приглашает команду на беседу. Предыдущие протоколы вызвали вопросы, но новых санкций нет.',choices:[['Признать ошибки и обсудить правила','Инспектор отмечает готовность соблюдать регламент.',{inspectors:7,host:3},-4,2],['Попросить письменное разъяснение','Комиссия выдаёт выписку. Друзья внимательно изучают её.',{inspectors:3,host:1},2,0]]},
 host:{title:'Репетиция прямого эфира',text:'Геннадий Аркадьевич предлагает короткую репетицию. Команде нужно решить, как представиться в следующем эфире.',choices:[['Представить всех по очереди','Ведущий благодарит за слаженное выступление.',{host:5,audience:2},-4,2],['Устроить импровизированное выступление','Публика смеётся, ведущий просит уложиться в регламент.',{audience:4,host:-1},-2,0]]}
};
function reputationEpisode(s){if(s.scene!=='hub'||s.league===0||s.flags[`press_${s.league}`]!==undefined)return null;const r=standing(s);const kind=r.inspectors<40?'inspector':r.audience>=65?'audience':'host';return {kind,...episodes[kind]};}
function chooseReputation(s,choice){const ep=reputationEpisode(s),i=Number(choice);if(!ep||!['0','1'].includes(String(choice)))return false;const [,text,rep,stress,trust]=ep.choices[i];s.flags[`press_${s.league}`]=`${ep.kind}:${i}`;reputationChange(s,rep);heroes.forEach(h=>change(s.people[h.id],{stress,morale:2}));if(trust)teamTrust(s,s.hero,trust);s.hubEvent=text;log(s,'Редакция / комитет',text);return true;}

return {reputationEpisode,chooseReputation};
})();
