__mods["src/competition/TensionSystem.js"]=(()=>{
const {cast,heroes,leagues}=__mods["data/characters.js"];
const {change,clamp,concentration,recovery,trust}=__mods["src/characters/CharacterSystem.js"];
const {log}=__mods["src/core/GameState.js"];
const tensionInitial=()=>({grudges:{},cooldowns:{},timeouts:{player:0,enemy:0},conflicts:{player:0,enemy:0}});
const tension=s=>s.match.tension??=tensionInitial();
const key=(a,b)=>`${a}:${b}`;
const grudge=(s,a,b)=>s.match?.tension?.grudges?.[key(a,b)]??0;
const timeoutAvailable=(s,side)=>!(s.match?.tension?.timeouts?.[side]);
const roster=(s,side)=>(side==='player'?heroes.map(h=>h.id):leagues[s.league].ids).filter(id=>!s.people[id].disqualified);
function remember(s,a,b,n){const t=tension(s),k=key(a,b);t.grudges[k]=clamp(grudge(s,a,b)+n);if(!t.grudges[k])delete t.grudges[k];}
function rememberExchange(s,e){remember(s,e.target,e.actor,e.action==='provoke'?22:5);}
function record(s,kind,side,actor,target,text){const entry={kind,side,actor,target,text};(s.match.result.incidents??=[]).push(entry);s.match.result.notes.push(text);log(s,cast[actor].name,text);return entry;}
function timeout(s,side){if(!timeoutAvailable(s,side))return false;const ids=roster(s,side);if(!ids.length)return false;tension(s).timeouts[side]=1;for(const id of ids)recovery(s.people[id],22);return record(s,'timeout',side,ids[0],null,'Технический тайм-аут: команда отдыхает. Стресс и усталость −22, мораль +11. Ход сохраняется.');}
function reconcile(s,side,actor,target){const other=side==='player'?'enemy':'player';if(!roster(s,side).includes(actor)||!roster(s,other).includes(target))return false;remember(s,actor,target,-25);remember(s,target,actor,-25);change(s.people[actor],{stress:-6,morale:3});change(s.people[target],{stress:-8,morale:3});return record(s,'peace',side,actor,target,`${cast[actor].name} → ${cast[target].name}: «Давайте по правилам, без личного». Неприязнь −25 в обе стороны.`);}
const lines={kirill:'Я больше не могу всё держать в голове. Дайте мне минуту.',anton:'Хватит спорить! Надо решить, что делать дальше.',leonid:'Мы теряем очки из-за координации. Давайте пересмотрим план.',trus:'Я предупреждал, что мы запутаемся!',balbes:'Ну всё, товарищи, я уже не понимаю, кто за кого!',byvaly:'Прекратить суету! Сначала распределим обязанности.',tsoi:'Слишком много шума. Сосредоточимся.',hoy:'Ребята, мы же в одной команде. Давайте без этого!',letov:'Наш спор уже стал важнее самого вопроса.',vjlink:'Стоп эфир! Мы вообще договорились о тактике?',arthas:'Мы опять обсуждаем одно и то же вместо ответа!',vanomas:'Нужен нормальный порядок действий, иначе ничего не получится.',van:'Comrades. Дисциплина прежде всего.',billy:'Давайте соберёмся. Мы одна команда.',mark:'Перестаньте спорить, время идёт.'};
// An outburst is a consequence of an actual failed action, not an automatic rule violation.
function mediateTeam(s,side,target){for(const id of roster(s,side)){if(id===target)continue;remember(s,target,id,-10);remember(s,id,target,-10);}}
function afterFailure(s,side,result){if(result.correct)return;const a=result.quizId,c=s.people[a],t=tension(s);if(c.disqualified||c.stress<65||concentration(c)>52||(t.cooldowns[a]??0)>=s.match.round)return;const ids=roster(s,side).filter(id=>id!==a);if(!ids.length)return;const b=ids.sort((x,y)=>s.people[y].fatigue-s.people[x].fatigue)[0];t.cooldowns[a]=s.match.round+2;t.conflicts[side]++;change(c,{stress:5,morale:-5});change(s.people[b],{stress:7,morale:-4});remember(s,a,b,12);if(side==='player')trust(s,a,b,-4);record(s,'conflict',side,a,b,`${cast[a].name}: «${lines[a]}» ${cast[b].name} напряжён: стресс +7. Командная координация ухудшилась.`);s.match.result.notes.push('Ведущий просит команду восстановить порядок. ОБХСС не штрафует за эмоциональную реакцию.');}
function decayTension(s){const t=tension(s);for(const k of Object.keys(t.grudges)){t.grudges[k]=Math.max(0,t.grudges[k]-2);if(!t.grudges[k])delete t.grudges[k];}}
function teamFriction(s,id){const side=heroes.some(h=>h.id===id)?'player':'enemy';return Math.max(0,...roster(s,side).filter(x=>x!==id).map(x=>grudge(s,id,x)));}

return {tensionInitial,tension,grudge,timeoutAvailable,rememberExchange,timeout,reconcile,mediateTeam,afterFailure,decayTension,teamFriction};
})();
