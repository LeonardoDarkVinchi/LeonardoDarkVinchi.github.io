'use strict';
const assert = require('node:assert/strict');
const { makeGame, act, actor, travel, drain, taunt, TAUNTS } = require('../engine.cjs');
const init = (mode = 'soviet') => makeGame({ mode }, [{ name: 'A' }, { name: 'B', isAI: true }]);
const play = (g, type, extra = {}) => act(g, actor(g), { type, ...extra });
const events = (g) =>
  g.history
    .filter((h) => h.show)
    .reverse()
    .map((h) => h.show.kind);
function land(g, i) {
  g.phase = 'resolve';
  g.queue = [{ kind: 'done' }];
  travel(g, g.players[0], i, true);
  drain(g);
}
function withRandom(values, fn) {
  const saved = Math.random;
  try {
    Math.random = () => values.shift() ?? 0.89;
    fn();
  } finally {
    Math.random = saved;
  }
}
const roll = (g, ...values) => withRandom(values, () => play(g, 'roll'));
function test(title, check) {
  check();
  console.log('PASS', title);
}
test('Lucker on 6+6, exact 65 percent threshold and turn counter', () => {
  const g = init();
  roll(g, 0.99, 0.99, 0.64999);
  assert.deepEqual(events(g), ['lucker']);
  const badge = () => g.players[0].luckerBadgeTurns;
  assert.equal(badge(), 2);
  play(g, 'buy');
  assert.equal(badge(), 2);
  for (const left of [1, 1, 0]) {
    g.phase = 'done';
    play(g, 'end');
    assert.equal(badge(), left);
  }
  const n = init();
  roll(n, 0.99, 0.99, 0.65);
  assert.deepEqual(events(n), []);
});
test('Triple with bonus die gives a certificate and keeps all 40 destinations', () => {
  const g = init('fast');
  g.round = 8;
  roll(g, 0, 0, 0, 0.1);
  assert.equal(g.phase, 'target');
  assert.equal(g.options.length, 40);
  assert.deepEqual(events(g), ['lucker']);
});
test('Ordinary double does not trigger a certificate', () => {
  const g = init();
  roll(g, 0.35, 0.35, 0.1);
  assert.deepEqual(events(g), []);
});
test('Arrest differs from visiting and from classic prison', () => {
  const g = init();
  land(g, 10);
  assert.deepEqual(events(g), []);
  land(g, 30);
  assert.deepEqual(events(g), ['obkhss']);
  assert(g.players[0].inJail);
  const n = init('classic');
  land(n, 30);
  assert(n.players[0].inJail);
  assert.deepEqual(events(n), []);
});
test('Multiple simultaneous events stay in order after reload', () => {
  const g = init();
  g.doubles = 2;
  roll(g, 0.99, 0.99, 0.1);
  assert.equal(g.players[0].pos, 10);
  assert.deepEqual(events(JSON.parse(JSON.stringify(g))), ['lucker', 'obkhss']);
  assert.equal(g.history[0].seq, g.lastMoment);
});
test('Three consecutive doubles, moves and two purchases', () => {
  const g = init();
  roll(g, 0.99, 0.99, 0.1);
  play(g, 'buy');
  roll(g, 0.35, 0.35);
  play(g, 'buy');
  roll(g, 0.22, 0.22);
  assert.deepEqual(events(g), ['lucker', 'obkhss']);
  assert.equal(g.phase, 'done');
});
test('Completing a sector, building the fifth branch', () => {
  const g = init();
  g.props[1].owner = 0;
  land(g, 3);
  play(g, 'buy');
  assert.deepEqual(events(g), ['five_year_plan']);
  g.props[1].stars = g.props[3].stars = 4;
  play(g, 'build', { cell: 1 });
  assert.deepEqual(events(g), ['five_year_plan', 'five_year_plan']);
});
test('Large rent, donation and insolvency reflect actual payment', () => {
  for (const mode of ['classic', 'soviet']) {
    const g = init(mode);
    g.props[39].owner = 1;
    g.props[39].stars = 1;
    withRandom([0.1], () => land(g, 39));
    assert.deepEqual(events(g), [mode === 'classic' ? 'donate' : 'party_rent']);
  }
  const n = init();
  n.props[39].owner = 1;
  n.props[39].stars = 1;
  n.players[0].money = 1;
  land(n, 39);
  assert.deepEqual(events(n), []);
  play(n, 'surrender');
  assert.deepEqual(events(n), ['nationalized']);
  assert.equal(n.phase, 'over');
});
test('Manual events are validated and do not alter turn, balances or revision', () => {
  const g = init();
  assert.equal(TAUNTS.length, 11);
  assert.throws(() => taunt(g, 0, 'obkhss', 1));
  assert.throws(() => taunt(g, 0, 'major', 9));
  for (const k of TAUNTS) taunt(g, 0, k, 1);
  assert.deepEqual(events(g), TAUNTS);
  assert.equal(g.revision, 0);
  assert.equal(g.phase, 'roll');
  assert.equal(actor(g), 0);
  assert.equal(g.players[1].luckerBadgeTurns, 2);
  assert.equal(g.players[1].inJail, false);
  assert.equal(g.players[1].money, 15000);
  g.players[1].bankrupt = true;
  assert.throws(() => taunt(g, 0, 'major', 1));
  assert.throws(() => taunt(g, 1, 'major', 0));
});
