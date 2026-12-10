__mods["src/competition/RockPaperScissors.js"]=(()=>{
const gestures=['rock','scissors','paper'];
function rps(a,b){if(!gestures.includes(a)||!gestures.includes(b))throw Error('Invalid gesture');if(a===b)return 'tie';return (gestures.indexOf(a)+1)%3===gestures.indexOf(b)?'player':'enemy';}

return {gestures,rps};
})();
