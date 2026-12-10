__mods["src/persistence/SaveManager.js"]=(()=>{
const {rps}=__mods["src/competition/RockPaperScissors.js"];
const {validPerks}=__mods["src/characters/Progression.js"];
const {relationshipKeys}=__mods["src/characters/Relationships.js"];
const {opponentAbilities}=__mods["data/opponentAbilities.js"];
const {heroes,leagues,cast}=__mods["data/characters.js"];
const {settingsDefault,symbols,quizPoints}=__mods["data/rules.js"];
const {questions}=__mods["data/questions.js"];
const {payout}=__mods["src/slot/SlotMachine.js"];
const KEY='dodep2-save-v1',SET='dodep2-settings-v1';
const scenes=['letter','intro','hub','match','postmatch','prize','ending'];
const phases=['rps','rps-reveal','setup','spin','quiz','enemy-spin','enemy-quiz','enemy-result','result','tiequiz','tieagain','complete'];
const endings=['million','heroes','cost','friend','protocol','popular','stop','again'];
const heroIds=heroes.map(h=>h.id), knownIds=Object.keys(cast), questionMap=new Map(questions.map(q=>[q.id,q]));
const object=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const int=(x,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isInteger(x)&&x>=min&&x<=max;
const string=x=>typeof x==='string';
const strings=x=>Array.isArray(x)&&x.every(string);
const bool=x=>typeof x==='boolean';
const gesture=x=>['rock','paper','scissors'].includes(x);
const score=x=>object(x)&&int(x.player)&&int(x.enemy);
const roleValid=(r,ids)=>object(r)&&ids.includes(r.slot)&&ids.includes(r.quiz)&&r.slot!==r.quiz&&(r.support==null||(ids.includes(r.support)&&![r.slot,r.quiz].includes(r.support)));
function qValid(q){const orig=questionMap.get(q?.id);return !!orig&&q.level===orig.level&&q.text===orig.text&&q.correct===orig.correct&&q.category===orig.category&&q.explanation===orig.explanation&&Array.isArray(q.options)&&q.options.length===4&&new Set(q.options).size===4&&q.options.every(a=>orig.options.includes(a));}
function roundResult(r,ids,q,answered){return object(r)&&Array.isArray(r.reels)&&r.reels.length===3&&r.reels.every(x=>symbols.some(y=>y.id===x))&&r.points===payout(r.reels)&&ids.includes(r.slotId)&&ids.includes(r.quizId)&&r.slotId!==r.quizId&&(answered?q.options.includes(r.answer)&&r.correct===(r.answer===q.correct)&&r.quizPoints===(r.correct?quizPoints[q.level]:0):r.answer===null&&r.correct===null&&r.quizPoints===0);}
// Optional v0.8 fields preserve v0.7 saves but reject malformed dialogue actors.
function socialValid(entries,enemy){return entries===undefined||Array.isArray(entries)&&entries.length<=2&&entries.every(e=>object(e)&&['player','enemy'].includes(e.side)&&['taunt','provoke'].includes(e.action)&&(e.side==='player'?heroIds.includes(e.actor)&&enemy.includes(e.target):enemy.includes(e.actor)&&heroIds.includes(e.target))&&int(e.impact,0,100)&&(e.severity===null||e.severity==='minor'));}
function tensionValid(t,enemy){if(t===undefined)return true;const ids=[...heroIds,...enemy];return object(t)&&object(t.grudges)&&Object.entries(t.grudges).every(([k,v])=>{const [a,b,...rest]=k.split(':');return !rest.length&&a!==b&&ids.includes(a)&&ids.includes(b)&&int(v,1,100);})&&object(t.cooldowns)&&Object.entries(t.cooldowns).every(([id,n])=>ids.includes(id)&&int(n))&&['timeouts','conflicts'].every(k=>object(t[k])&&['player','enemy'].every(side=>int(t[k][side],0,k==='timeouts'?1:Number.MAX_SAFE_INTEGER)));}
function incidentsValid(entries,enemy){return entries===undefined||Array.isArray(entries)&&entries.length<=4&&entries.every(e=>{if(!object(e)||!['timeout','peace','conflict'].includes(e.kind)||!['player','enemy'].includes(e.side)||!string(e.text))return false;const own=e.side==='player'?heroIds:enemy,other=e.side==='player'?enemy:heroIds;return own.includes(e.actor)&&(e.kind==='timeout'?e.target===null:e.kind==='peace'?other.includes(e.target):own.includes(e.target)&&e.target!==e.actor);});}
function contributionValid(r,enemy){if(r.contributions===undefined)return true;return Array.isArray(r.contributions)&&r.contributions.length===2&&r.contributions.every((c,i)=>{const ids=i===0?heroIds:enemy;return object(c)&&ids.includes(c.slotId)&&ids.includes(c.quizId)&&c.slotId!==c.quizId&&int(c.slotPoints,0,500)&&int(c.quizPoints,0,180)&&bool(c.correct)&&c.correct===(c.quizPoints>0)&&c.slotPoints+c.quizPoints===(i===0?r.player:r.enemy);});}
function extrasValid(s){return (s.reputation===undefined||object(s.reputation)&&Object.keys(s.reputation).length===3&&['audience','host','inspectors'].every(k=>int(s.reputation[k],0,100)))&&(s.bonds===undefined||object(s.bonds)&&Object.entries(s.bonds).every(([k,r])=>relationshipKeys.includes(k)&&object(r)&&Object.keys(r).length===4&&['respect','friendship','rivalry','resentment'].every(x=>int(r[x],0,100))));}
function matchValid(s){const m=s.match,enemy=leagues[s.league].ids;if(!object(m)||!phases.includes(m.phase)||!int(m.round,1)||!score(m.scores)||!Array.isArray(m.violations)||!Array.isArray(m.log)||!int(m.streak)||!int(m.tiebreak)||!bool(m.skillUsed)||!bool(m.appealed)||!strings(m.hint)||!roleValid(m.roles,heroIds))return false;
 if(!tensionValid(m.tension,enemy)||!m.log.every(r=>object(r)&&contributionValid(r,enemy)&&socialValid(r.social,enemy)&&incidentsValid(r.incidents,enemy))||!socialValid(m.result?.social,enemy)||!incidentsValid(m.result?.incidents,enemy))return false;
 if(m.result?.mentalBefore!==undefined){const before=m.result.mentalBefore;if(!object(before)||Object.keys(before).length!==6||![...heroIds,...enemy].every(id=>object(before[id])&&['stress','fatigue','morale'].every(k=>int(before[id][k],0,100))))return false;}
 if(!m.violations.every(v=>object(v)&&knownIds.includes(v.id)&&['player','enemy'].includes(v.side)&&['minor','medium','major'].includes(v.severity)&&string(v.reason)&&int(v.penalty,0,300)&&int(v.round,1)&&bool(v.appealed)&&bool(v.disqualified)&&(v.deducted===undefined||int(v.deducted,0,v.penalty))&&(v.priorMedium===undefined||int(v.priorMedium))&&(v.review===undefined||v.appealed&&object(v.review)&&['cancelled','reduced','upheld'].includes(v.review.status)&&int(v.review.refund,0,v.deducted??v.penalty)&&string(v.review.text))))return false;
 if(s.scene!=='match')return m.phase==='complete'&&['win','loss','dq'].includes(m.outcome)&&(s.scene!=='prize'||m.outcome==='win'&&s.league===3);
 if(m.phase==='complete'||!gesture(m.opGesture))return false;
 const active=heroIds.filter(id=>!s.people[id].disqualified);if(active.length<2||!roleValid(m.roles,active)||(active.length===3)!==!!m.roles.support)return false;
 if(m.phase==='rps'||m.phase==='rps-reveal'){if(m.first!==null)return false;if(m.phase==='rps')return true;const r=m.rpsResult;return object(r)&&gesture(r.player)&&gesture(r.enemy)&&r.enemy===m.opGesture&&r.result===rps(r.player,r.enemy)&&heroIds.includes(r.representative||s.hero)&&enemy.includes(r.opponent||enemy[0]);}
 if(!['player','enemy'].includes(m.first))return false;
 if(m.phase==='setup')return true;
 if(!roleValid(m.enemyRoles,enemy)||!qValid(m.question)||!qValid(m.enemyQuestion)||!m.hint.every(a=>m.question.options.includes(a)&&a!==m.question.correct))return false;
 if(['tiequiz','tieagain'].includes(m.phase))return m.enemyQuestion.options.includes(m.tieEnemy)&&(m.phase!=='tieagain'||object(m.tieFeedback)&&bool(m.tieFeedback.ok)&&bool(m.tieFeedback.enemyCorrect)&&string(m.tieFeedback.explanation));
 const r=m.result;if(r?.anikiPlayed!==undefined&&(r.anikiPlayed!==true||r.ability?.id!=='billy'))return false;if(r?.ability!=null){const a=r.ability,orig=opponentAbilities[a.id];if(!orig||!enemy.includes(a.id)||a.name!==orig.name||a.desc!==orig.desc||a.line!==orig.line||![0,.08,.09,.10,.12].includes(a.bonus))return false;}if(!object(r)||(r.dialogueChoice!==undefined&&(m.phase!=='result'||!['mediate','listen','move','calm','peace'].includes(r.dialogueChoice)))||(r.rivalTarget!==undefined&&!enemy.includes(r.rivalTarget))||!strings(r.notes)||!bool(r.enemySeen)||!roundResult(r.enemy,enemy,m.enemyQuestion,true)||r.enemy.slotId!==m.enemyRoles.slot||r.enemy.quizId!==m.enemyRoles.quiz||(r.player&&(r.player.slotId!==m.roles.slot||r.player.quizId!==m.roles.quiz)))return false;
 if(m.phase==='spin')return r.player===null&&(m.first==='player'?!r.enemySeen:r.enemySeen);
 if(m.phase==='quiz')return roundResult(r.player,heroIds,m.question,false)&&(m.first==='player'?!r.enemySeen:r.enemySeen);
 if(m.phase.startsWith('enemy-'))return !r.enemySeen&&(m.first==='player'?roundResult(r.player,heroIds,m.question,true):r.player===null);
 return m.phase==='result'&&r.enemySeen&&roundResult(r.player,heroIds,m.question,true);
}
function valid(s){try{return object(s)&&extrasValid(s)&&s.version===1&&heroIds.includes(s.hero)&&int(s.league,0,leagues.length-1)&&scenes.includes(s.scene)&&int(s.rng,1,0xffffffff)&&object(s.people)&&knownIds.every(id=>{const c=s.people[id];return object(c)&&c.id===id&&(c.training===undefined||object(c.training)&&Object.entries(c.training).every(([k,v])=>["intellect","control"].includes(k)&&int(v,0,8)))&&['stress','fatigue','morale'].every(k=>int(c[k],0,100))&&int(c.warnings)&&int(c.used,0,1)&&bool(c.disqualified);})&&validPerks(s)&&object(s.relations)&&Object.keys(s.relations).length===3&&['anton:kirill','anton:leonid','kirill:leonid'].every(k=>int(s.relations[k],0,100))&&object(s.flags)&&Object.entries(s.flags).filter(([k])=>k.startsWith('story_')).every(([k,v])=>/^story_(kirill|anton|leonid)_[0-3]$/.test(k)&&[0,1].includes(v))&&Object.entries(s.flags).filter(([k])=>k.startsWith('press_')).every(([k,v])=>/^press_[1-3]$/.test(k)&&/^(audience|inspector|host):[01]$/.test(v))&&int(s.flags.introIndex??0,0,4)&&['rest','talk'].every(k=>int(s.flags[k]??0))&&Array.isArray(s.usedQuestions)&&s.usedQuestions.every(id=>questionMap.has(id))&&Array.isArray(s.history)&&Array.isArray(s.log)&&s.log.every(l=>object(l)&&string(l.speaker)&&string(l.text))&&strings(s.inventory)&&strings(s.achievements)&&int(s.wallet)&&int(s.penalties)&&int(s.wins,0,4)&&int(s.hubActions,0,3)&&(s.hubEvent===null||string(s.hubEvent))&&(s.scene!=='ending'||endings.includes(s.ending))&&(!['match','postmatch','prize'].includes(s.scene)||matchValid(s));}catch{return false;}}
function load(slot='auto'){try{const s=JSON.parse(localStorage.getItem(`${KEY}:${slot}`));return valid(s)?s:null;}catch{return null;}}
function save(s,slot='auto'){try{localStorage.setItem(`${KEY}:${slot}`,JSON.stringify(s));return true;}catch{return false;}}
function normalizeSettings(raw){const result={...settingsDefault};if(!object(raw))return result;for(const k of ['master','music','sfx','speech'])if(typeof raw[k]==='number'&&Number.isFinite(raw[k]))result[k]=Math.max(0,Math.min(1,raw[k]));for(const k of ['musicAuto','voice','censor','reduced'])if(bool(raw[k]))result[k]=raw[k];if([1,2,5].includes(raw.speed))result.speed=raw.speed;return result;}
function readSettings(){try{return normalizeSettings(JSON.parse(localStorage.getItem(SET)||'{}'));}catch{return {...settingsDefault};}}
function storeSettings(s){try{localStorage.setItem(SET,JSON.stringify(normalizeSettings(s)));}catch{}}
function exportSave(s){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(s,null,2)],{type:'application/json'}));a.download='Dodep2-save.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}

return {valid,load,save,normalizeSettings,readSettings,storeSettings,exportSave};
})();
