'use strict';
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { setTimeout: sleep } = require('node:timers/promises');
const port = 8984;
const proc = spawn(process.execPath, ['server.js'], {
  cwd: require('node:path').resolve(__dirname, '..'),
  env: { ...process.env, PORT: port, HOST: '127.0.0.1' },
});
async function post(op, s = {}, args = {}) {
  const res = await fetch('http://127.0.0.1:' + port + '/api', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ op, code: s.code, token: s.token, ...args }),
  });
  return res.json();
}
(async () => {
  await sleep(600);
  const a = await post('create', {}, { name: 'А', mode: 'classic', capacity: 2 });
  const b = await post('join', a, { name: 'Б' });
  assert.ok((await post('start', b)).error);
  assert.ok((await post('sync', { ...b, token: 'missing' })).error);
  const r = await post('start', a);
  assert.equal(r.game.revision, 0);
  assert.ok(!JSON.stringify(r).includes(b.token));
  assert.ok((await post('act', b, { rev: 0, action: { type: 'roll' } })).error);
  console.log('Room started. Host stops sending heartbeats.');
  for (let i = 0; i < 14; i++) {
    await sleep(1000);
    await post('sync', b);
  }
  const snap = await post('sync', b);
  assert.ok(!snap.people[0].online && snap.game.revision > 0);
  const back = await post('sync', a);
  assert.ok(back.people[0].online);
  assert.equal(back.seat, 0);
  assert.ok(!back.game.players[0].isAI);
  console.log('PASS disconnect, bot takeover and seat recovery, revision', back.rev);
})().finally(() => proc.kill());
