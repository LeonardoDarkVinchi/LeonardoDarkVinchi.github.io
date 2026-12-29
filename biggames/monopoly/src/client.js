let lastFrame = Date.now(),
  saveError = false;
function saveLocal() {
  if (!game || net) return;
  if (game.phase === 'over') {
    try {
      localStorage.removeItem(SAVE);
    } catch {}
    return;
  }
  const ok = writeLocal(SAVE, { g: game, left: Math.max(500, deadline - Date.now()) });
  if (!ok && !saveError) {
    toast('Браузер заблокировал сохранение');
    saveError = true;
  }
}
function startBoard(g, left = seconds(g) * 1000) {
  epoch++;
  resetShows();
  game = g;
  busy = false;
  lastFrame = Date.now();
  if (!net) started = Date.now() - g.matchSeconds * 1000;
  deadline = Date.now() + left;
  botAt = Date.now() + 870;
  shell();
  render();
  saveLocal();
}
async function acceptState(next) {
  const old = game,
    version = ++epoch;
  if (
    modal.open &&
    (modalKey !== 'reactions' || ['debt', 'trade', 'target', 'portal', 'over'].includes(next.phase))
  )
    close();
  game = next;
  if (next.phase === 'over') captureMatch();
  const duration = prefs.speed ? motionTime(game) / prefs.speed : 0;
  if (!net) deadline = Date.now() + duration + seconds(game) * 1000;
  saveLocal();
  if (next.revision === old.revision + 1) await animate(old, next, version);
  if (net && deadline - Date.now() > seconds(game) * 1000) {
    busy = true;
    await pause(deadline - Date.now() - seconds(game) * 1000);
  }
  if (version !== epoch) return;
  botAt = Date.now() + (game.phase === 'auction' ? 450 : Math.round(780 / (prefs.speed || 1)));
  receiveShows(old.lastMoment || 0);
  render(old);
  pumpShows();
}
async function send(o, auto = false) {
  if (!game || pending || busy || (!auto && !controlled())) return;
  if (net) return netAction('act', { action: o });
  const next = structuredClone(game);
  act(next, actor(next), o);

  await acceptState(next);
}
function tickClock() {
  if (!game) return;
  const now = Date.now(),
    ms = Math.max(0, deadline - now);
  const elapsed = Math.max(0, Math.floor((now - started) / 1000));
  if (game.phase !== 'over') game.matchSeconds = elapsed;
  const t = game.matchSeconds * game.timeScale;
  if ($('#elapsed'))
    $('#elapsed').textContent =
      String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
  if ($('#time'))
    $('#time').textContent =
      game.phase === 'over' ? '—' : Math.min(seconds(game), Math.ceil(ms / 1000)) + ' с';
  if ($('.turnBar i'))
    $('.turnBar i').style.transform =
      'scaleX(' + (game.phase === 'over' ? 0 : Math.min(1, ms / (seconds(game) * 1000))) + ')';
}
setInterval(() => {
  if (!game) return;
  const now = Date.now(),
    dt = now - lastFrame;
  lastFrame = now;
  if (!net && (document.hidden || ['pause', 'settings', 'rules', 'results'].includes(modalKey))) {
    started += dt;
    deadline += dt;
    botAt += dt;
    return;
  }
  tickClock();
  if (busy || net || game.phase === 'over') return;
  if (active().isAI && now >= botAt) {
    botAt = now + 1200;
    send(decide(game), true).catch((e) => toast(e.message));
  } else if (now >= deadline) send(timeoutAction(game), true).catch((e) => toast(e.message));
}, 125);
document.addEventListener('click', async (e) => {
  const b = e.target.closest('button[data-do]');
  if (!b || b.disabled || pending || (busy && game && !['skipShow', 'close', 'sound'].includes(b.dataset.do)))
    return;
  if (prefs.sound) sfx.init();
  try {
    await actions[b.dataset.do]?.(b.dataset.v, b);
  } catch (err) {
    toast(err.message);
  }
});
document.addEventListener('keydown', (e) => {
  if (
    e.repeat ||
    !game ||
    modal.open ||
    busy ||
    pending ||
    ['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName) ||
    e.ctrlKey ||
    e.altKey ||
    e.metaKey
  )
    return;
  if (e.code === 'Escape') return runningShow ? finishShow() : pauseMenu();
  if (e.code === 'KeyR') return reactionsPanel();
  if (!controlled()) return;
  const ph = game.phase;
  if (e.code === 'Space' || e.code === 'Enter') {
    if (e.target.tagName === 'BUTTON' && e.code === 'Enter') return;
    e.preventDefault();
    if (ph === 'roll' || ph === 'done')
      send({ type: ph === 'roll' ? 'roll' : 'end' }).catch((e) => toast(e.message));
  }
  if (ph === 'buy' && ['KeyB', 'KeyA'].includes(e.code))
    send({ type: e.code === 'KeyB' ? 'buy' : 'skip' }).catch((e) => toast(e.message));
  if (e.code === 'KeyT') exchange();
  if (e.code === 'KeyC') bank();
  if (e.code === 'KeyP') analysis();
});
window.addEventListener('pagehide', saveLocal);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) saveLocal();
  else if (net) sync();
});
if (!playerProfile.equippedByCell) playerProfile.equippedByCell = {};
syncPrefs();
home();
if (location.protocol !== 'file:') {
  try {
    net = JSON.parse(sessionStorage.getItem(SESSION));
  } catch {}
  if (net) {
    show(
      'sync',
      'Возвращаемся за стол',
      '<p>Проверяем связь с комнатой.</p>' + btn('quit', 'В главное меню', '', 'wide'),
      'globe',
      '',
      true,
    );
    sync();
  } else if (new URL(location.href).searchParams.get('room')) network();
}
