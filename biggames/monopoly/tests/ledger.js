'use strict';
const assert = require('node:assert/strict');
const e = require('../engine.cjs');
const init = (mode = 'classic', n = 2) =>
  e.makeGame(
    { mode, limit: 20 },
    Array.from({ length: n }, (_, i) => ({ name: 'P' + i })),
  );
const play = (g, type, params = {}) => e.act(g, e.actor(g), { type, ...params });
const report = e.ledgerReport;
function land(g, i) {
  g.phase = 'resolve';
  g.queue = [{ kind: 'done' }];
  e.travel(g, g.players[0], i, true);
  e.drain(g);
}
function test(label, fn) {
  fn();
  console.log('PASS', label);
}
test('24 independent comparisons, fractional costs and zero budget', () => {
  const rows = Object.values(e.IDEAS).flat();
  assert.equal(rows.length, 24);
  for (const row of rows) {
    const [, , , cost, units] = row;
    assert.equal(e.purchasingPower(-50, row), 0);
    assert.equal(e.purchasingPower(0, row), 0);
    for (const cash of [1, 11, 312, 30000, 79100, 550000]) {
      const n = e.purchasingPower(cash, row);
      assert.ok(n * cost <= cash * units && (n + 1) * cost > cash * units);
    }
  }
  assert.equal(e.purchasingPower(79100, rows[0]), 39);
  assert.equal(e.purchasingPower(79100, rows[1]), 164791);
});
test('Initial table, winner and final total', () => {
  const g = init('soviet');
  g.round = 20;
  g.currentIdx = 1;
  g.phase = 'done';
  g.players[0].money += 4000;
  play(g, 'end');
  const r = report(g);
  assert.deepEqual(r.budgets, { start: 30000, total: 34000, winner: 19000, spent: 0, rent: 0 });
  assert.deepEqual(r.steps.at(-1), [20, 19000, 15000]);
});
test('Bankruptcy counts actual rent, excludes outstanding shortfall', () => {
  const g = init();
  g.players[0].money = 100;
  g.props[39].owner = 1;
  land(g, 39);
  assert.equal(report(g).budgets.spent, 0);
  play(g, 'surrender');
  const r = report(g);
  assert.equal(r.budgets.spent, 100);
  assert.equal(r.budgets.rent, 100);
  assert.equal(r.peak.value, 100);
  assert.equal(r.players[1].earned, 100);
  assert.equal(r.order[0], 1);
});
test('Gross rent includes withheld tax once', () => {
  const g = init();
  g.matchSeconds = 61 * 60;
  g.props[39].owner = 1;
  land(g, 39);
  const r = report(g);
  assert.equal(r.stats.taxesPaid, 250);
  assert.equal(r.budgets.spent, 500);
  assert.equal(r.budgets.rent, 500);
  assert.equal(r.players[1].earned, 250);
});
test('Auction price versus face value', () => {
  const g = init();
  land(g, 3);
  play(g, 'skip');
  play(g, 'bid');
  play(g, 'pass');
  const r = report(g);
  assert.equal(r.totals.firms, 300);
  assert.equal(r.players[1].account.auctions, 1);
  assert.equal(r.budgets.total, 30300);
});
test('Draft initial distribution', () => {
  const g = init('draft', 3);
  const r = report(g);
  assert.equal(r.budgets.start, 75000);
  assert.equal(r.budgets.spent, 75000 - g.players.reduce((n, p) => p.money + n, 0));
});
test('Loans: liability and repayment', () => {
  const g = init('soviet');
  g.players[0].money = 100;
  play(g, 'loan');
  const r = report(g);
  assert.equal(r.budgets.total, 14900);
  g.players[0].money += 500;
  play(g, 'repay');
  assert.equal(report(g).totals.bank, 5200);
});
test('Resume without books omits incomplete statistics', () => {
  const g = init();
  delete g.books;
  land(g, 3);
  play(g, 'buy');
  const r = report(g);
  assert.equal(r.budgets.spent, undefined);
  assert.equal(r.budgets.total, 30000);
  assert.deepEqual(r.steps, []);
});
test('Bounded timeline over 500 rounds and explicit final point', () => {
  const g = init();
  g.limit = 0;
  for (let i = 0; i < 500; i++) {
    g.currentIdx = 1;
    g.phase = 'done';
    play(g, 'end');
  }
  g.limit = g.round;
  g.currentIdx = 1;
  g.phase = 'done';
  play(g, 'end');
  const r = report(g);
  assert.ok(r.steps.length <= 128);
  assert.equal(r.steps[0][0], 0);
  assert.equal(r.steps.at(-1)[0], 501);
  for (let i = 1; i < r.steps.length; i++) assert.ok(r.steps[i][0] > r.steps[i - 1][0]);
});
