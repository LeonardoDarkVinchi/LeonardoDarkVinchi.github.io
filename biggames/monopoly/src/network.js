const SESSION = 'gold_room_v2';
let polling = false,
  lastSignal = 0,
  offline = false;
function nameField() {
  return (
    '<label>Ваше имя<input id="netName" maxlength="20" value="' + esc(config.players[0].name) + '"></label>'
  );
}
function network() {
  if (location.protocol === 'file:') {
    show(
      'network',
      'Сетевая игра',
      '<h3>На компьютере ведущего</h3><p>Распакуйте полный архив игры и запустите Start_LAN.cmd. Откроется игра с сервером. В ней создайте комнату и покажите друзьям QR-код.</p>' +
        '<h3>На устройстве гостя</h3><p>Откройте ссылку ведущего в той же сети Wi-Fi. Можно ввести адрес сервера ниже.</p><label>Адрес<input id="address" placeholder="http://192.168.1.10:8787" value="http://localhost:8787"></label>' +
        btn('visit', 'Открыть сервер', 'globe', 'gold wide') +
        btn('newGame', 'Игра на одном устройстве', 'users', 'wide'),
      'globe',
    );
    return;
  }
  const invite = new URL(location.href).searchParams.get('room') || '';
  show(
    'network',
    'Сетевая игра',
    nameField() +
      '<label>Код комнаты<input id="code" maxlength="6" placeholder="6 символов" value="' +
      esc(invite.toUpperCase()) +
      '"></label>' +
      btn('join', 'Войти по коду', 'right', invite ? 'gold wide' : 'wide') +
      '<div class="separator">или</div>' +
      btn('create', 'Создать комнату', 'plus', invite ? 'wide' : 'gold wide'),
    'globe',
  );
}
async function request(data) {
  let res;
  try {
    const r = await fetch('/api', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(6000),
    });
    res = await r.json();
  } catch {
    throw Error('Сервер недоступен. Проверьте подключение и адрес.');
  }
  if (res.error) throw Error(res.error);
  return res;
}
let selectedLink = '';
function invitation() {
  const localOnly = ['localhost', '127.0.0.1'].includes(location.hostname);
  const base = localOnly ? selectedLink || room.links?.[0] || location.origin : location.origin;
  const url = base + '/?room=' + room.code;
  const qr = qrcode(0, 'M');
  qr.addData(url);
  qr.make();
  return (
    (localOnly && room.links?.length > 1
      ? '<label>Сетевой адрес для приглашения<select id="lan">' +
        opts(Object.fromEntries(room.links.map((v) => [v, v])), base) +
        '</select></label>'
      : '') +
    (localOnly && !room.links?.length
      ? '<p class="warn">Этот адрес работает только на компьютере ведущего. На другом устройстве откройте локальный IP ведущего с портом сервера и введите код.</p>'
      : '') +
    '<div class="invitation">' +
    qr.createSvgTag({ cellSize: 3, margin: 12, scalable: true }) +
    '<div><small>Код комнаты</small><strong>' +
    room.code +
    '</strong><input readonly id="invite" value="' +
    esc(url) +
    '">' +
    btn('copy', 'Копировать ссылку', 'copy', 'nav') +
    '</div></div>'
  );
}
function waiting() {
  const r = room;
  const ok = r.people.length >= 2 && r.people.every((x) => x.online);
  show(
    'waiting',
    'Комната · ' + modeLabels[r.mode],
    invitation() +
      '<p>Откройте ссылку в той же сети Wi-Fi или отсканируйте код камерой телефона.</p>' +
      Array.from(
        { length: r.capacity },
        (_, i) =>
          '<div class="row datum">' +
          token(i) +
          '<b>' +
          esc(r.people[i]?.name || 'Свободно') +
          '</b><small>' +
          (!r.people[i]
            ? 'Бот при старте'
            : !r.people[i].online
              ? 'Нет связи'
              : i === r.seat
                ? 'Вы'
                : !i
                  ? 'Ведущий'
                  : 'В сети') +
          '</small></div>',
      ).join('') +
      (!r.seat && r.people.some((x) => !x.online)
        ? btn('freeSlots', 'Освободить места отключившихся', 'users', 'wide')
        : '') +
      (!r.seat
        ? btn('startNet', ok ? 'Начать игру' : 'Ожидаем игроков', 'dice', 'gold wide', '', !ok)
        : '<p>Ожидаем запуска партии ведущим.</p>') +
      btn('quit', 'Выйти из комнаты', '', 'wide'),
    'globe',
    '',
    true,
  );
  if ($('#lan'))
    $('#lan').onchange = (e) => {
      selectedLink = e.target.value;
      waiting();
    };
}
function forgetNet() {
  net = null;
  room = null;
  selectedLink = '';
  offline = false;
  lastSignal = 0;
  try {
    sessionStorage.removeItem(SESSION);
  } catch {}
  if (location.protocol !== 'file:') history.replaceState(null, '', location.pathname);
}
async function joinNetwork(create) {
  if (pending) return;
  const code = $('#code')?.value.trim().toUpperCase();
  if (!create && !/^[A-Z0-9]{6}$/.test(code)) return toast('Введите шесть символов кода');
  const name = cleanName(config.players[0].name, 0);
  pending = true;
  try {
    const r = await request({
      op: create ? 'create' : 'join',
      name,
      code,
      mode: config.mode,
      capacity: config.count,
      limit: config.limit,
    });
    net = { token: r.token, code: r.code };
    room = r;
    screen = 'waiting';
    prefs.name = name;
    syncPrefs();
    try {
      sessionStorage.setItem(SESSION, JSON.stringify(net));
    } catch {}
    waiting();
  } finally {
    pending = false;
  }
}
async function applyNet(r) {
  const changed = !room || room.seat !== r.seat || JSON.stringify(room.people) !== JSON.stringify(r.people);
  room = r;
  if (r.reaction && r.reaction.when > lastSignal) {
    lastSignal = r.reaction.when;
    if (game) toast(game.players[r.reaction.id].name + ' · ' + reactions[r.reaction.index]);
  }
  if (r.rev == null) {
    screen = 'waiting';
    if (changed || !modal.open) waiting();
    return;
  }
  deadline = Date.now() + r.left;
  started = Date.now() - r.elapsed * 1000;
  if (r.game) {
    if (!game) startBoard(r.game, r.left);
    else if (r.rev > game.revision) await acceptState(r.game);
    else if (r.rev === game.revision && r.game.lastMoment > (game.lastMoment || 0)) {
      const seen = game.lastMoment || 0;
      game.history = r.game.history;
      game.serial = r.game.serial;
      game.lastMoment = r.game.lastMoment;
      game.players.forEach((p, i) => (p.luckerBadgeTurns = r.game.players[i].luckerBadgeTurns || 0));
      roster();
      refreshJournal();
      receiveShows(seen);
      pumpShows();
    }
  } else if (changed && game) roster();
}
async function sync() {
  if (!net || polling || pending || busy) return;
  polling = true;
  const session = net,
    rev = game?.revision;
  try {
    const r = await request({ ...session, op: 'sync', rev, seen: game?.lastMoment });
    if (net !== session || pending || busy || rev !== game?.revision) return;
    if (offline) {
      toast('Связь восстановлена');
      offline = false;
    }
    await applyNet(r);
  } catch (e) {
    if (session !== net) return;
    if (e.message === 'Сессия закрыта') {
      forgetNet();
      home();
      toast(e.message);
    } else if (!offline) {
      offline = true;
      toast('Нет связи. Пытаюсь вернуться за стол…');
    }
  } finally {
    polling = false;
  }
}
async function netAction(op, data = {}) {
  const session = net;
  if (!session || pending) return;
  pending = true;
  try {
    const r = await request({ ...session, op, rev: game?.revision, seen: game?.lastMoment, ...data });
    if (net === session) {
      pending = false;
      await applyNet(r);
    }
  } finally {
    pending = false;
  }
}
Object.assign(actions, {
  network,
  create: () => setup(true),
  join: () => joinNetwork(false),
  host: () => joinNetwork(true),
  startNet: () => netAction('start'),
  freeSlots: () => netAction('free'),
  visit() {
    let a = $('#address').value.trim();
    if (!a.includes('://')) a = 'http://' + a;
    try {
      const u = new URL(a);
      if (!['http:', 'https:'].includes(u.protocol)) throw Error();
      location.href = u.href;
    } catch {
      toast('Проверьте адрес сервера');
    }
  },
  async copy() {
    const input = $('#invite');
    input.select();
    try {
      await navigator.clipboard.writeText(input.value);
    } catch {
      if (!document.execCommand('copy')) return toast('Ссылка выделена, скопируйте её вручную');
    }
    toast('Ссылка скопирована');
  },
  roomInfo: () =>
    show(
      'roomInfo',
      'Комната ' + room.code,
      room.people.map((x, i) => stat(esc(x.name), x.online ? 'В сети' : 'Управляет ИИ')).join('') +
        '<p>После старта вход для новых игроков закрыт. Чтобы вернуться, обновите свою игровую вкладку.</p>',
      'globe',
    ),
  react(v) {
    close();
    if (net) return netAction('react', { index: +v });
    toast(profileSeat().name + ' · ' + reactions[+v]);
  },
  quit() {
    if (net) {
      request({ ...net, op: 'leave' }).catch(() => {});
      forgetNet();
    } else saveLocal();
    home();
  },
});
setInterval(sync, 530);
