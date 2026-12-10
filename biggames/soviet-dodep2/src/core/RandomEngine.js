__mods["src/core/RandomEngine.js"]=(()=>{
/** Reproducible xorshift32; state is stored in save. */
function random(state){let x=state.rng>>>0||1;x^=x<<13;x^=x>>>17;x^=x<<5;state.rng=x>>>0;return state.rng/4294967296;}
function pick(state,list){return list[Math.floor(random(state)*list.length)];}
function shuffle(state,list){const a=[...list];for(let i=a.length-1;i>0;i--){let j=Math.floor(random(state)*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function seed(){return globalThis.crypto?.getRandomValues(new Uint32Array(1))[0]||Date.now()>>>0||1;}

return {random,pick,shuffle,seed};
})();
