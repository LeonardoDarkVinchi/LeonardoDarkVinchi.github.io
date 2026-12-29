const assert = require('node:assert/strict');
const { makeGame, act, decide, actor, GAME_MODES, ledgerReport, owned } = require('../engine.cjs');
let seed = 256;
Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
let count = 0;
const counters = {};
for (const mode in GAME_MODES) {
  let longest = 0;
  for (let run = 0; run < Number(process.argv[2] || 10); run++) {
    const n = mode === 'draft' ? 3 : 2 + (run % 3);
    const g = makeGame(
      { mode, limit: 40 },
      Array.from({ length: n }, (_, i) => ({
        isAI: true,
        personality: ['banker', 'shark', 'adventurer'][i % 3],
      })),
    );
    if (mode === 'draft') for (const p of g.players) assert.equal(owned(g, p.id).length, 9);
    while (g.phase !== 'over') {
      assert.ok(g.revision < 6000);
      const id = actor(g),
        action = decide(g);
      counters[action.type] = (counters[action.type] || 0) + 1;
      try {
        act(g, id, action);
      } catch (e) {
        console.error(mode, g.round, g.phase, id, action, g.players, g.history.slice(0, 6));
        throw e;
      }
      for (const p of g.players) {
        assert.ok(Number.isInteger(p.money) && p.pos >= 0 && p.pos < 40);
        if (p.money < 0) assert.equal(g.debt.id, p.id);
      }
      for (const a of Object.values(g.props)) {
        assert.ok(a.owner === null || !g.players[a.owner].bankrupt);
        assert.ok(a.stars >= 0 && a.stars <= 5 && (!a.stars || !a.mortgageTurns));
      }
    }
    assert.ok(!g.players[g.winner].bankrupt);
    const r = ledgerReport(g);
    assert.equal(r.budgets.rent, r.totals.rent);
    assert.equal(
      r.budgets.rent,
      r.players.reduce((sum, p) => sum + p.paid, 0),
    );
    assert.deepEqual(r.steps.at(-1), [g.round, ...r.players.map((p) => p.net)]);
    assert.equal(r.order[0], g.winner);
    assert.equal(r.budgets.winner, r.players[g.winner].net);
    assert.equal(
      r.budgets.spent,
      r.players.reduce((sum, p) => sum + Object.keys(r.totals).reduce((v, k) => v + p.account[k], 0), 0),
    );
    longest = Math.max(longest, g.revision);
    count++;
  }
  console.log(mode, 'max actions', longest);
}
console.log(count, 'games finished', counters);
