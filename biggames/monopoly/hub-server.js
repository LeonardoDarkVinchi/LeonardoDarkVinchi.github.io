'use strict';
// Один процесс владеет состоянием комнат. Клиенты отправляют только команды.
const http = require('node:http'),
  os = require('node:os'),
  fs = require('node:fs'),
  path = require('node:path');
const { randomBytes, randomInt } = require('node:crypto');
const {
  makeGame,
  taunt,
  act,
  decide,
  actor,
  seconds,
  timeoutAction,
  motionTime,
  cleanName,
  GAME_MODES,
} = require('./engine.cjs');
const port = Number(process.env.PORT || 8787),
  host = process.env.HOST || '0.0.0.0';
const index = fs.readFileSync(path.join(__dirname, 'Monopoly_2.2.html'));
let network = {};
try {
  network = os.networkInterfaces();
} catch {
  console.warn('Укажите адрес ПК вручную, если локальный IP не определён.');
}
const links = Object.values(network)
  .flat()
  .filter(
    (a) =>
      !a.internal && a.family === 'IPv4' && /^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a.address),
  )
  .map((a) => 'http://' + a.address + ':' + port);
const rooms = new Map(),
  alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const online = (m) => Date.now() - m.seen < 12000;
function requireThat(value, msg) {
  if (!value) throw Error(msg);
}
function schedule(r) {
  const g = r.game;
  r.ready = Date.now() + motionTime(g);
  r.due = r.ready + seconds(g) * 1000;
  r.think = r.ready + (g.phase === 'auction' ? 500 : 850);
}
function command(r, id, o) {
  const game = structuredClone(r.game);
  game.matchSeconds = Math.floor((Date.now() - r.start) / 1000);
  act(game, id, o);
  r.game = game;
  schedule(r);
}
function packet(r, m, version, seen) {
  const now = Date.now(),
    g = r.game;
  return {
    code: r.code,
    seat: r.members.indexOf(m),
    mode: r.mode,
    limit: r.limit,
    capacity: r.capacity,
    people: r.members.map((x) => ({ name: x.name, online: online(x) })),
    links: m === r.members[0] ? links : undefined,
    reaction: r.reaction,
    rev: g?.revision,
    game: g && (g.revision !== version || (g.lastMoment || 0) !== (seen || 0)) ? g : undefined,
    left: r.due - now,
    elapsed: g ? Math.floor((now - r.start) / 1000) : 0,
  };
}
function handle(b) {
  const { op, code, token, rev } = b;
  let r = rooms.get(code);
  if (op === 'create' || op === 'join') {
    if (op === 'create') {
      requireThat(rooms.size < 80, 'Слишком много комнат');
      let key;
      do {
        key = Array.from({ length: 6 }, () => alphabet[randomInt(alphabet.length)]).join('');
      } while (rooms.has(key));
      requireThat(
        typeof b.mode === 'string' && Object.hasOwn(GAME_MODES, b.mode) && [2, 3, 4].includes(b.capacity),
        'Ошибка настроек комнаты',
      );
      r = {
        code: key,
        mode: b.mode,
        capacity: GAME_MODES[b.mode].fixedPlayers || b.capacity,
        limit: [20, 40, 60].includes(b.limit) ? b.limit : 0,
        members: [],
      };
      rooms.set(key, r);
    }
    requireThat(r, 'Комната не найдена');
    requireThat(!r.game && r.members.length < r.capacity, 'Матч начался или мест уже нет');
    const m = {
      name: cleanName(b.name, r.members.length),
      token: randomBytes(24).toString('hex'),
      seen: Date.now(),
    };
    r.members.push(m);
    return { ...packet(r, m), token: m.token };
  }
  const m = r?.members.find((x) => x.token === token);
  requireThat(m, 'Сессия закрыта');
  const id = r.members.indexOf(m);
  m.seen = Date.now();
  if (op === 'start') {
    requireThat(!id && !r.game, 'Запускает только создатель');
    requireThat(
      r.members.length >= 2 && r.members.every(online),
      'Дождитесь как минимум двух игроков и проверьте связь',
    );
    const players = r.members.map((x) => ({ name: x.name }));
    while (players.length < r.capacity) {
      const i = players.length;
      players.push({
        name: ['Марк', 'Алиса', 'Лев', 'Вера'][i],
        personality: ['banker', 'shark', 'banker', 'adventurer'][i],
        isAI: true,
      });
    }
    r.game = makeGame(r, players);
    r.start = Date.now();
    schedule(r);
  } else if (op === 'free') {
    requireThat(!id && !r.game, 'Только ведущий до начала партии');
    r.members = r.members.filter(online);
  } else if (op === 'taunt') {
    requireThat(!(m.last + 2500 > Date.now()), 'Попробуйте через пару секунд');
    taunt(r.game, id, b.kind, b.target);
    m.last = Date.now();
  } else if (op === 'react') {
    requireThat(r.game && Number.isInteger(b.index) && b.index >= 0 && b.index < 6, 'Нет такой реакции');
    requireThat(!(m.last + 2500 > Date.now()), 'Попробуйте через пару секунд');
    m.last = Date.now();
    r.reaction = { id, index: b.index, when: m.last };
  } else if (op === 'act') {
    requireThat(r.game && rev === r.game.revision, 'Ход уже изменился');
    requireThat(Date.now() >= r.ready, 'Дождитесь конца движения');
    command(r, id, b.action);
  } else if (op === 'leave') {
    if (!r.game) {
      if (!id) rooms.delete(r.code);
      else r.members.splice(id, 1);
    } else m.seen = Date.now() - 13000;
    return { ok: true };
  } else requireThat(op === 'sync', 'Неизвестный запрос');
  return packet(r, m, rev, b.seen);
}
setInterval(() => {
  const now = Date.now();
  for (const [code, r] of rooms) {
    const g = r.game;
    if (!r.members.some((m) => now - m.seen < (g ? 1800000 : 600000))) {
      rooms.delete(code);
      continue;
    }
    if (!g || g.phase === 'over' || !r.members.some(online) || now < r.think) continue;
    const id = actor(g),
      bot = g.players[id].isAI || !online(r.members[id]);
    if (bot || now >= r.due) {
      try {
        command(r, id, bot ? decide(g) : timeoutAction(g));
      } catch (e) {
        console.error(code, e.message);
        r.think = now + 1000;
      }
    }
  }
}, 150).unref();
const server = http.createServer(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'no-referrer');
  if (req.method === 'GET') {
    const u = new URL(req.url, 'http://localhost');
    if (u.pathname === '/' && u.searchParams.has('room')) {
      res.setHeader('Content-Type', 'text/html; charset=utf-8'); return res.end(index);
    }
    const root = path.resolve(__dirname, '../..');
    const file = path.resolve(root, '.' + (u.pathname === '/' ? '/index.html' : u.pathname));
    const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg','.woff':'font/woff','.woff2':'font/woff2'};
    const type = types[path.extname(file).toLowerCase()];
    if (!file.startsWith(root + path.sep) || !type || /[\\/](src|tests|runtime|results)[\\/]/.test(file) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {res.writeHead(404);return res.end();}
    res.setHeader('Content-Type',type); return fs.createReadStream(file).pipe(res);
  }
  if (req.method !== 'POST' || req.url !== '/api') {
    res.writeHead(404);
    return res.end();
  }
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  try {
    requireThat(
      req.headers['content-type'] === 'application/json' &&
        (!req.headers.origin || new URL(req.headers.origin).host === req.headers.host),
      'Неверный источник',
    );
    let data = '';
    req.setEncoding('utf8');
    for await (const part of req) {
      data += part;
      requireThat(data.length <= 8192, 'Слишком большой запрос');
    }
    const b = JSON.parse(data);
    requireThat(b && typeof b === 'object', 'Некорректная команда');
    res.end(JSON.stringify(handle(b)));
  } catch (e) {
    res.writeHead(400);
    res.end(JSON.stringify({ error: e.message }));
  }
});
server.on('error', (e) => {
  console.error(
    e.code === 'EADDRINUSE' ? 'Порт занят. Закройте второй сервер или измените PORT.' : e.message,
  );
  process.exit(1);
});
server.listen(port, host, () => {
  console.log('Монополия · Золотой век\nНа этом компьютере    http://localhost:' + port);
  if (host === '0.0.0.0') for (const s of links) console.log('Для друзей в сети     ' + s);
  console.log('Не закрывайте это окно во время игры. Для остановки нажмите Ctrl+C.');
  if (process.argv.includes('--open') && process.platform === 'win32') {
    require('node:child_process')
      .spawn('explorer.exe', ['http://localhost:' + port], { detached: true, stdio: 'ignore' })
      .unref();
  }
});
