__mods["src/core/GameState.js"]=(()=>{
const {heroes,opponents}=__mods["data/characters.js"];const {fresh,relationKey}=__mods["src/characters/CharacterSystem.js"];const {seed}=__mods["src/core/RandomEngine.js"];
function newGame(hero,rng=seed()){if(!heroes.some(h=>h.id===hero))throw Error('Unknown hero');return {version:1,hero,rng:rng>>>0||1,scene:'letter',league:0,people:Object.fromEntries([...heroes,...opponents].map(h=>[h.id,fresh(h.id)])),relations:Object.fromEntries([[0,1],[0,2],[1,2]].map(([a,b])=>[relationKey(heroes[a].id,heroes[b].id),65])),flags:{},wallet:45,inventory:[],usedQuestions:[],match:null,history:[],penalties:0,wins:0,ending:null,debug:false,log:[],hubActions:0,hubEvent:null,achievements:[]};}
function log(s,speaker,text){s.log.push({speaker,text});if(s.log.length>150)s.log.shift();}

return {newGame,log};
})();
