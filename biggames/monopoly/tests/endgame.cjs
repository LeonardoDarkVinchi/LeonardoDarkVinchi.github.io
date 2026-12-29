// Test fixture only. Play a match with the regular engine up to the last End turn.
// The two occupied seats are handed back to humans before the last command.
const e = require('../engine.cjs');
const original = e.makeGame;
function nearEnd(options, players) {
  const random = Math.random;
  try {
    for (let seed = 7; seed < 90; seed++) {
      let x = seed;
      Math.random = () => (x = (Math.imul(x, 1664525) + 1013904223) >>> 0) / 4294967296;
      const g = original(
        { ...options, limit: 20 },
        players.map((p, i) => ({
          ...p,
          isAI: true,
          personality: ['banker', 'adventurer', 'shark', 'banker'][i],
        })),
      );
      for (let j = 0; j < 1000 && g.phase !== 'over'; j++) {
        g.matchSeconds = j * 4;
        if (
          g.round === g.limit &&
          g.phase === 'done' &&
          g.currentIdx === g.players.length - 1 &&
          g.books.peak &&
          g.stats.branchesBuilt
        ) {
          g.players.forEach((p) => (p.isAI = false));
          g.fx = [];
          return g;
        }
        e.act(g, e.actor(g), e.decide(g));
      }
    }
    throw Error('Could not simulate final turn');
  } finally {
    Math.random = random;
  }
}
if (require.main === module) {
  const opts = { mode: process.argv[2] || 'soviet' };
  const g = nearEnd(
    opts,
    ['Crazyiness', 'Макс', 'Алиса', 'Лев'].slice(0, Number(process.argv[3] || 4)).map((name) => ({ name })),
  );
  console.log(JSON.stringify({ g, left: 72000 }));
} else e.makeGame = nearEnd;
