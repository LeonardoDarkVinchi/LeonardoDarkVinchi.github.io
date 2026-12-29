'use strict';
const assert = require('node:assert/strict');
const {
  makeGame,
  act,
  actor,
  canBuild,
  rent,
  wealth,
  decide,
  drain,
  travel,
  full,
  exposure,
} = require('../engine.cjs');
const init = (mode = 'classic', n = 2) =>
  makeGame(
    { mode },
    Array.from({ length: n }, (_, i) => ({ name: 'P' + i })),
  );
const doIt = (g, type, params = {}) => act(g, actor(g), { type, ...params });
const land = (g, i) => {
  g.phase = 'resolve';
  g.queue = [{ kind: 'done' }];
  travel(g, g.players[0], i, true);
  drain(g);
};
let tests = 0;
function test(name, f) {
  f();
  console.log('PASS', name);
  tests++;
}
test('Draft deals all 27 unique firms with positive cash', () => {
  for (let i = 0; i < 100; i++) {
    const g = init('draft', 3);
    for (const p of g.players) {
      assert.equal(Object.values(g.props).filter((a) => a.owner === p.id).length, 9);
      assert.ok(p.money >= 1000);
    }
  }
});
test('Turn, balance and bid validation', () => {
  const g = init();
  assert.throws(() => act(g, 1, { type: 'roll' }));
  land(g, 3);
  const s = JSON.stringify(g);
  doIt(g, 'skip');
  assert.equal(g.auction.amount, 300);
  doIt(g, 'bid');
  assert.equal(actor(g), 0);
  assert.throws(() => doIt(g, 'bid', { extra: -200 }));
  doIt(g, 'pass');
  assert.equal(g.players[1].money, 14700);
  assert.equal(g.props[3].owner, 1);
  const snap = JSON.parse(s);
  assert.throws(() => doIt(snap, 'roll'));
  doIt(snap, 'buy');
  assert.equal(snap.props[3].owner, 0);
});
test('No ghost rent or later re-credit when a debtor surrenders', () => {
  const g = init(),
    [a, b] = g.players;
  a.money = 90;
  a.creditCooldown = 3;
  g.props[39].owner = 1;
  g.props[1].owner = 0;
  land(g, 39);
  assert.equal(g.phase, 'debt');
  assert.equal(b.money, 15000);
  doIt(g, 'mortgage', { cell: 1 });
  assert.equal(a.money, -110);
  doIt(g, 'surrender');
  assert.equal(b.money, 15390);
  assert.equal(g.stats.totalRentTurnover, 390);
  assert.equal(g.winner, 1);
  assert.throws(() => doIt(g, 'surrender'));
});
test('Rent tax and creditor survive a save during a debt', () => {
  let g = init();
  g.players[0].money = 300;
  g.props[39].owner = 1;
  g.props[1].owner = 0;
  g.matchSeconds = 61 * 60;
  land(g, 39);
  g = JSON.parse(JSON.stringify(g));
  doIt(g, 'mortgage', { cell: 1 });
  assert.equal(g.phase, 'done');
  assert.equal(g.players[1].money, 15250);
  assert.equal(g.players[0].money, 100);
  assert.equal(g.stats.taxesPaid, 250);
});
test('Debt queue survives an out-of-turn bankruptcy', () => {
  const g = init('classic', 3);
  g.players[1].money = 40;
  g.phase = 'resolve';
  g.queue = [{ kind: 'gift', id: 1, amount: 250 }, { kind: 'gift', id: 2, amount: 250 }, { kind: 'done' }];
  drain(g);
  assert.equal(actor(g), 1);
  doIt(g, 'surrender');
  assert.equal(actor(g), 0);
  assert.equal(g.players[0].money, 15290);
  assert.equal(g.players[2].money, 14750);
});
test('Credit is a liability, matures once after 15 turns', () => {
  const g = init();
  doIt(g, 'loan');
  assert.equal(wealth(g, g.players[0]), 14000);
  for (let i = 0; i < 29; i++) {
    g.phase = 'done';
    doIt(g, 'end');
  }
  assert.equal(g.players[0].money, 14000);
  assert.equal(g.players[0].credit, null);
  assert.equal(g.players[0].creditCooldown, 3);
});
test('Building limits and mortgage restrictions', () => {
  const g = init();
  g.props[1].owner = 0;
  g.props[3].owner = 0;
  assert.equal(rent(g, g.cells[1]), 40);
  doIt(g, 'build', { cell: 1 });
  assert.throws(() => doIt(g, 'mortgage', { cell: 3 }));
  assert.throws(() => doIt(g, 'build', { cell: 3 }));
  g.built = {};
  assert.equal(canBuild(g, g.players[0], g.cells[1]), false);
  assert.equal(canBuild(g, g.players[0], g.cells[3]), true);
  doIt(g, 'sell', { cell: 1 });
  doIt(g, 'mortgage', { cell: 1 });
  assert.equal(rent(g, g.cells[3]), 40);
});
test('Trade validation and no transfer without consent', () => {
  const g = init();
  g.props[3].owner = 0;
  const ask = { give: [3], take: [], ask: 600, pay: 0, to: 1 };
  for (const bad of [{ give: [3, 3] }, { ask: 18000 }, { pay: -1 }, { give: [1] }])
    assert.throws(() => doIt(g, 'offer', { ...ask, ...bad }));
  doIt(g, 'offer', ask);
  assert.equal(g.props[3].owner, 0);
  assert.throws(() => act(g, 0, { type: 'yes' }));
  doIt(g, 'no');
  assert.equal(g.props[3].owner, 0);
  assert.equal(g.players[1].money, 15000);
});
test('Shuffle independent construction, no phantom full group', () => {
  const g = init('shuffle'),
    c = g.cells.find((x) => x.industry === 'hotels');
  g.props[c.id].owner = 0;
  assert.equal(full(g, c, 0), false);
  assert.equal(rent(g, c), c.rent[0]);
  doIt(g, 'build', { cell: c.id });
});
test('Non-active, mortgaged cars do not increase rent', () => {
  const g = init();
  g.props[5].owner = 1;
  g.props[15].owner = 1;
  assert.equal(rent(g, g.cells[5]), 500);
  g.props[15].mortgageTurns = 7;
  assert.equal(rent(g, g.cells[5]), 250);
});
test('Portal avoids hostile rent and rejected target cannot be used', () => {
  const g = init();
  land(g, 27);
  g.options = [39, 0, 30];
  g.props[39].owner = 1;
  assert.equal(decide(g).cell, 0);
  assert.throws(() => doIt(g, 'pick', { cell: 23 }));
  doIt(g, 'pick', { cell: 0 });
  assert.equal(g.players[0].money, 16000);
});
test('Third consecutive double sends player to jail', () => {
  const g = init();
  g.doubles = 2;
  const saved = Math.random;
  Math.random = () => 0.31;
  try {
    doIt(g, 'roll');
  } finally {
    Math.random = saved;
  }
  assert.equal(g.players[0].pos, 10);
  assert.ok(g.players[0].inJail);
});
test('Risk includes all 36 roll pairs', () => {
  const g = init();
  g.props[5].owner = 1;
  const e = exposure(g, g.players[0]);
  assert.ok(Math.abs(e.probability - 7 / 36) < 1e-8);
  assert.equal(e.worst, 2000);
});
test('Retro has no auctions', () => {
  const g = init('retro');
  land(g, 3);
  doIt(g, 'skip');
  assert.equal(g.phase, 'done');
});
test('Limited round ends on wealth, skipping bankrupt players', () => {
  const g = init('classic', 3);
  g.limit = 20;
  g.round = 20;
  g.currentIdx = 1;
  g.players[2].bankrupt = true;
  g.props[3].owner = 1;
  g.phase = 'done';
  doIt(g, 'end');
  assert.equal(g.phase, 'over');
  assert.equal(g.winner, 1);
});
console.log(tests, 'checks passed');
