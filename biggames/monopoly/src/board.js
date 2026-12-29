const phaseNames = {
  roll: 'Бросок',
  buy: 'Покупка',
  done: 'Конец хода',
  target: 'Выбор клетки',
  portal: 'Портал',
  auction: 'Аукцион',
  trade: 'Переговоры',
  debt: 'Погашение долга',
  over: 'Итоги',
};
const special = {
  start: 'Старт',
  jail: 'Тюрьма',
  police: 'Полиция',
  chance: 'Шанс',
  jackpot: 'Джекпот',
  portal: 'Портал',
  tax: 'Налог',
  bonus: 'Бонус',
  park: 'Парк',
};
const captions = {
  start: 'Оклад',
  jail: 'ОБХСС',
  police: 'Проверка',
  chance: 'Госплан',
  jackpot: 'Лото',
  portal: 'Поезд',
  tax: 'Взнос',
};
const shortBrands = {
  'Mercedes-Benz': 'Mercedes',
  'American Airlines': 'American',
  'British Airways': 'British',
  'Rockstar Games': 'Rockstar',
  'YouTube Premium': 'YT Premium',
  'Жигули (ВАЗ)': 'Жигули',
  'Волга (ГАЗ)': 'Волга',
  'Советская классика': 'СССР',
  'Газета «Правда»': 'Правда',
  'Тройной Одеколон': 'Тройной',
  'Красная Москва': 'Красная М.',
  Союзмультфильм: 'Мультфильм',
  'Столовая №1': 'Столовая',
  'Гостиница «Космос»': 'Космос',
  'Санаторий «Сочи»': 'Сочи',
  Пельменная: 'Пельмени',
  'Пломбир 48 коп.': 'Пломбир',
  Метрополитен: 'Метро',
};
const me = () => game.players[net ? room.seat : 0];
const active = () => game.players[actor(game)];
const controlled = () =>
  !busy && !pending && game && game.phase !== 'over' && !active().isAI && (!net || room.seat === actor(game));
const manage = () => controlled() && ['roll', 'done', 'buy'].includes(game.phase);
const fmt = (n) => money(game, n);
const short = (c) =>
  c.type === 'firm'
    ? shortBrands[c.name] || c.name
    : game.mode === 'soviet'
      ? captions[c.type]
      : special[c.type];
const iconFor = (c) =>
  c.type !== 'firm'
    ? (game?.mode === 'soviet' && sovietIcons[c.type]) || c.type
    : brandIcons[c.skinId] || brandIcons[c.brand] || c.industry;
const colorFor = (c) => INDUSTRIES[c.industry]?.color || '#e3b875';
const isPick = () => ['portal', 'target'].includes(game.phase);
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
function cellsHTML() {
  return game.cells
    .map((c) => {
      const { r, c: col } = getGridCoords(c.id);
      const title = short(c);
      return (
        '<button class="cell ' +
        (c.industry ? 'firm' : 'special ' + c.type) +
        '" data-do="cell" data-v="' +
        c.id +
        '" title="' +
        esc(c.name) +
        '" aria-label="' +
        esc(c.name) +
        '" id="cell' +
        c.id +
        '" style="grid-area:' +
        r +
        ' / ' +
        col +
        ';--stripe:' +
        colorFor(c) +
        '">' +
        ico(iconFor(c)) +
        '<span style="font-size:' +
        Math.min(1.46, 14 / Math.max(1, title.length)) +
        'cqw">' +
        esc(title) +
        '</span><b></b><i></i></button>'
      );
    })
    .join('');
}
function shell() {
  screen = 'game';
  close();
  app.innerHTML =
    '<div class="game ' +
    (game.mode === 'soviet' ? 'soviet' : '') +
    '"><nav>' +
    square('pause', 'Меню партии', 'menu') +
    '<b>' +
    ico('city') +
    '<span>Монополия</span></b><i></i><div class="round"></div><div class="spacer"></div><div id="economy"></div><div class="matchClock">' +
    ico('clock') +
    '<span id="elapsed"></span></div>' +
    (net ? btn('roomInfo', room.code, 'globe', 'nav') : '') +
    square('reactions', 'Насмешки и реакции · R', 'masks') +
    square('sound', 'Звук', prefs.sound ? 'sound' : 'mute') +
    square('focusBoard', 'Размер поля', 'expand') +
    '</nav>' +
    '<div class="table"><div class="frame"><div class="board">' +
    cellsHTML() +
    '<div class="center"><div class="sky"></div><div class="inside"><div class="turn"></div><div class="turnBar"><i></i></div><div class="middle"><div id="dice"></div><div id="sum"></div><div class="showSlot"><div id="spot" aria-live="polite"></div></div></div><div class="decision"></div></div><div id="spray" aria-hidden="true"></div></div>' +
    game.players.map((p) => '<div class="pawn" id="pawn' + p.id + '">' + token(p.id) + '</div>').join('') +
    '</div></div><aside><div class="roster"></div><div class="tools">' +
    btn('assets', 'Активы', 'case') +
    btn('exchange', 'Обмен', 'trade') +
    btn('bank', 'Банк', 'bank') +
    btn('analysis', 'Анализ', 'chart') +
    '</div>' +
    '<div class="ledger"><div class="row"><h3>Ход партии</h3><div class="quips">' +
    square('quickLuck', 'Вручить сертификат активному игроку', 'clover') +
    btn('reactions', 'Насмешки', 'masks', 'nav') +
    '</div>' +
    '</div><div id="feed"></div></div></aside></div></div>';
}
function place(id, pos, players) {
  const { r, c } = getGridCoords(pos);
  const here = players.filter((p) => !p.bankrupt && p.pos === pos),
    n = here.findIndex((p) => p.id === id);
  const x = here.length > 1 && n >= 0 ? (n % 2 ? 0.22 : -0.22) : 0,
    y = here.length > 2 && n >= 0 ? (n > 1 ? 0.22 : -0.22) : 0;
  return (
    'translate(' +
    (c - 1 + x) * 100 +
    '%,' +
    (r - 1 + y) * 100 +
    '%) scale(' +
    (here.length > 1 && n >= 0 ? 0.75 : 1) +
    ')'
  );
}
function paintBoard() {
  for (const c of game.cells) {
    const el = $('#cell' + c.id),
      a = game.props[c.id],
      player = game.players[a?.owner];
    const price = a
      ? a.mortgageTurns
        ? 'Залог'
        : num(player ? rent(game, c) : c.price)
      : c.amount
        ? num(c.amount)
        : c.type === 'jackpot'
          ? num(game.jackpotPool)
          : '';
    const badge = a?.stars ? '★' + a.stars : '';
    el.querySelector('b').textContent = price;
    el.querySelector('i').textContent = badge;
    el.style.setProperty('--owner', colors[a?.owner] || 'transparent');
    el.classList.toggle('owned', !!player);
    el.classList.toggle('pledged', !!a?.mortgageTurns);
    el.classList.toggle('selectable', isPick() && game.options.includes(c.id) && controlled());
    el.classList.toggle('landed', c.id === current(game).pos);
    const fullName = c.name + (player ? ' · ' + player.name : '') + (price ? ' · ' + price : '');
    el.title = fullName;
    el.setAttribute('aria-label', fullName);
  }
  for (const p of game.players) {
    const el = $('#pawn' + p.id);
    el.hidden = p.bankrupt;
    el.classList.toggle('mine', current(game).id === p.id);
    el.style.transform = place(p.id, p.pos, game.players);
  }
}
const faceAngles = [
  '',
  'rotateX(0deg) rotateY(0deg)',
  'rotateY(90deg)',
  'rotateX(90deg)',
  'rotateX(-90deg)',
  'rotateY(-90deg)',
  'rotateY(180deg)',
];
const frontAngles = ['', [0, 0], [0, -90], [-90, 0], [90, 0], [0, 90], [0, 180]];
const dotMap = [[], [5], [1, 9], [1, 5, 9], [1, 3, 7, 9], [1, 3, 5, 7, 9], [1, 3, 4, 6, 7, 9]];
function showDice(values, spin = 0) {
  const style = DICE_SKINS.find((x) => x.id === prefs.skin) || DICE_SKINS[0],
    root = $('#dice');
  root.style.setProperty('--face', style.previewBg);
  root.style.setProperty('--pip', style.previewFg);
  root.innerHTML = values
    .filter((x) => x != null)
    .map((v, i) => {
      const n = v === 'bus' ? 4 : v === 'm1' ? 6 : v,
        [x, y] = frontAngles[n];
      return (
        '<div class="scene"><div class="cube" style="--rx:' +
        x +
        'deg;--ry:' +
        y +
        'deg">' +
        [1, 2, 3, 4, 5, 6]
          .map(
            (k) =>
              '<div class="face" style="transform:' +
              faceAngles[k] +
              ' translateZ(calc(var(--size)/2))">' +
              (i === 2 && k > 3
                ? k === 6
                  ? 'M1'
                  : ico('car')
                : dotMap[k]
                    .map(
                      (pos) =>
                        '<i style="grid-area:' +
                        Math.ceil(pos / 3) +
                        ' / ' +
                        (((pos - 1) % 3) + 1) +
                        '"></i>',
                    )
                    .join('')) +
              '</div>',
          )
          .join('') +
        '</div></div>'
      );
    })
    .join('');
  $('#sum').textContent = spin
    ? ''
    : game.history.some((x) => x.icon === 'dice') || game.round > 1
      ? values
          .filter((x) => x != null)
          .map((x) => ({ bus: 'Автобус', m1: 'M1' })[x] || x)
          .join(' + ') +
        (values[0] === values[1] ? ' · ' + (values[2] === values[1] ? 'Трипл' : 'Дубль') : '')
      : '';
  if (spin)
    $$('.cube').forEach((el, i) => {
      const x = el.style.getPropertyValue('--rx'),
        y = el.style.getPropertyValue('--ry');
      el.animate(
        [
          { transform: 'rotateX(' + (i ? -720 : 720) + 'deg) rotateY(540deg)' },
          { transform: 'rotateX(' + x + ') rotateY(' + y + ')' },
        ],
        { duration: spin, easing: 'cubic-bezier(.16,.55,.3,1)' },
      );
      el.parentNode.animate(
        [
          { transform: 'translate(0,0)' },
          { transform: 'translate(' + (i === 0 ? '-' : '') + '12%,-65%) rotate(-12deg)', offset: 0.38 },
          { transform: 'translate(0,7%)', offset: 0.73 },
          { transform: 'translateY(-13%)', offset: 0.87 },
          { transform: 'translateY(0)' },
        ],
        { duration: spin },
      );
    });
}
function roster(previous) {
  $('.roster').innerHTML = game.players
    .map((p) => {
      const mine = p.id === (net ? room.seat : 0),
        cash = p.money,
        delta = previous ? cash - previous.players[p.id].money : 0;
      const list = owned(game, p.id).sort((a, b) => a.industry.localeCompare(b.industry));
      const subtitle = p.bankrupt
        ? 'Банкрот'
        : p.inJail
          ? 'Под арестом'
          : p.isAI
            ? 'ИИ · ' + BOT_PERSONALITIES[p.personality].name
            : net && !room.people[p.id].online
              ? 'Автопилот'
              : mine
                ? 'Вы'
                : 'Игрок';
      return (
        '<button data-do="owner" data-v="' +
        p.id +
        '" style="--pc:' +
        colors[p.id] +
        '" class="player ' +
        (actor(game) === p.id ? 'active ' : '') +
        (p.bankrupt ? 'out' : '') +
        '">' +
        token(p.id) +
        '<div class="playerName"><b>' +
        esc(p.name) +
        '</b><small>' +
        subtitle +
        (p.credit ? ' · кредит ' + p.credit.roundsLeft : '') +
        '</small></div><div class="balance">' +
        fmt(cash) +
        '<small>' +
        (p.luckerBadgeTurns && !p.bankrupt
          ? '<span class="luckyBadge" title="Лакер на два хода">' +
            ico('clover') +
            '<span>Лакер · </span>' +
            p.luckerBadgeTurns +
            '</span> '
          : '') +
        ico('case') +
        ' ' +
        list.length +
        '</small></div>' +
        '<div class="bars">' +
        list
          .map(
            (c) =>
              '<i style="background:' +
              colorFor(c) +
              ';opacity:' +
              (game.props[c.id].mortgageTurns ? 0.3 : 1) +
              '"></i>',
          )
          .join('') +
        '</div>' +
        (delta
          ? '<em class="delta ' +
            (delta < 0 ? 'negative' : '') +
            '">' +
            (delta > 0 ? '+' : '') +
            fmt(delta) +
            '</em>'
          : '') +
        '</button>'
      );
    })
    .join('');
}
function historyHTML() {
  return game.history
    .slice(0, 60)
    .map(
      (h) =>
        (h.show
          ? '<button class="line replay" title="Повторить у себя" data-do="replay" data-v="' +
            h.seq +
            '" style="--pc:'
          : '<div class="line" style="--pc:') +
        (colors[h.id] || 'var(--gold)') +
        '">' +
        ico(h.icon) +
        '<span>' +
        (h.id != null ? '<b>' + esc(game.players[h.id].name) + '</b> · ' : '') +
        esc(h.text) +
        '</span><small>' +
        (h.show ? ico('play') : h.round) +
        (h.show ? '</small></button>' : '</small></div>'),
    )
    .join('');
}
function decision() {
  const g = game,
    p = active(),
    c = g.cells[p.pos],
    mine = controlled(),
    last = g.history.find((x) => !x.show || x.show.kind === 'obkhss') || g.history[0];
  const act = (type, label, key, primary = true, disabled = false) =>
    btn('act', label, key, primary ? 'gold' : '', type, disabled);
  let hint = last.icon === 'dice' ? 'Клетка · ' + c.name : last.text,
    buttons = '';
  if (g.phase === 'roll')
    hint = p.inJail
      ? 'Дубль или залог · попытка ' + (p.jailAttempts + 1) + '/3'
      : g.doubles
        ? 'Дубль! Бросайте ещё раз'
        : g.mode === 'soviet'
          ? 'Зарплата за круг · ' + fmt(getCurrentLapEffect(g))
          : 'За круг · ' + fmt(getCurrentLapEffect(g));
  if (g.phase === 'done' && p.inJail && last.show?.kind === 'obkhss')
    hint = 'Вызов в кабинет товарища майора';
  if (isPick()) hint = g.phase === 'portal' ? 'Выберите станцию на поле' : 'Выберите подсвеченную клетку';
  if (g.phase === 'auction') {
    const a = g.auction;
    hint =
      'Торги · ' +
      g.cells[a.cell].name +
      ' · ' +
      (a.leader == null ? 'нет ставок' : g.players[a.leader].name + ' ' + fmt(a.amount - 100));
  }
  if (g.phase === 'trade') hint = g.players[g.trade.from].name + ' предлагает обмен';
  if (g.phase === 'debt') hint = 'Не хватает ' + fmt(-p.money);
  if (!mine)
    buttons =
      '<div class="wait">' +
      ico(p.isAI ? 'clock' : 'users') +
      esc(p.name) +
      ' · ' +
      phaseNames[g.phase].toLowerCase() +
      '<i></i></div>';
  else
    switch (g.phase) {
      case 'roll':
        buttons =
          act('roll', 'Бросить кубики', 'dice') +
          (p.inJail ? act('bail', 'Выйти за 500', 'jail', false, p.money < 500) : '');
        break;
      case 'done':
        buttons = act('end', 'Завершить ход', 'right');
        break;
      case 'buy':
        buttons =
          act('buy', 'Купить', 'case', true, p.money < c.price) +
          act('skip', g.mode === 'retro' ? 'Отказ' : 'Аукцион', 'hammer', false);
        break;
      case 'auction':
        buttons =
          act('bid', fmt(g.auction.amount), 'hammer') +
          btn('raise', '+500', '', '', '', p.money < g.auction.amount + 500) +
          act('pass', 'Пас', 'close', false);
        break;
      case 'portal':
      case 'target':
        buttons = btn('destinations', 'Маршруты', 'portal', 'gold');
        break;
      case 'trade':
        buttons = btn('review', 'Посмотреть', 'trade', 'gold');
        break;
      case 'debt':
        buttons = btn('debt', 'Погасить долг', 'bank', 'gold');
        break;
    }
  if (g.phase === 'over') {
    hint = 'Победа · ' + g.players[g.winner].name;
    buttons = btn('results', 'Итоги партии', 'cup', 'gold');
  }
  $('.turn').innerHTML =
    '<b style="--pc:' +
    colors[p.id] +
    '">' +
    (mine ? (net || g.players.filter((x) => !x.isAI).length === 1 ? 'Ваш ход' : esc(p.name)) : esc(p.name)) +
    '</b><span>' +
    ico('clock') +
    '<span id="time"></span></span>';
  $('.decision').innerHTML =
    '<div class="hint">' + decisionText(hint, p, c) + '</div><div class="commands">' + buttons + '</div>';
  $('.round').textContent =
    'Раунд ' + g.round + (g.limit ? ' / ' + g.limit : '') + ' · ' + modeLabels[g.mode];
  $('.tools [data-do=exchange]').disabled = !manage();
  refreshJournal();
  economyBar();
  tickClock();
}
function render(previous) {
  busy = false;
  paintBoard();
  showDice(game.dice);
  roster(previous);
  decision();
  if (previous && prefs.speed) {
    for (const [id, a] of Object.entries(game.props)) {
      const old = previous.props[id];
      if (a.owner !== old.owner || a.stars !== old.stars || !!a.mortgageTurns !== !!old.mortgageTurns) {
        const tile = $('#cell' + id);
        tile.animate(
          [
            { transform: 'scale(.88)', filter: 'brightness(1.55)' },
            { transform: 'scale(1.04)', offset: 0.6 },
            { transform: 'scale(1)' },
          ],
          { duration: 420 / prefs.speed, easing: 'ease-out' },
        );
        if (a.stars > old.stars) sfx.build();
      }
    }
    if (game.history[0].icon === 'chance') sfx.chance();
    boardEffects(previous, game);
  }
  if (game.phase === 'over') {
    if (!runningShow && !showQueue.length) results();
    else waitingResults = true;
  } else if (controlled()) {
    if (game.phase === 'debt') debtDialog();
    else if (game.phase === 'trade') review();
    else if (isPick() && game.options.length < 10) destinations();
  }
}
async function animate(old, g, version) {
  busy = true;
  const pawn = $('#pawn' + g.mover),
    p = old.players[g.mover],
    speed = prefs.speed;
  let pos = p?.pos;
  $('.decision').innerHTML =
    '<div class="hint">' +
    esc(p?.name) +
    '</div><div class="commands"><div class="wait">' +
    ico('dice') +
    'Ход выполняется</div></div>';
  $('.tools [data-do=exchange]').disabled = true;
  if (g.fx.some((e) => e.roll) && runningShow) $('#spot').classList.add('pin-show');
  for (const fx of g.fx) {
    if (!speed || version !== epoch) break;
    if (fx.roll) {
      sfx.diceRoll();
      showDice(g.dice, 730 / speed);
      await pause(730 / speed);
      if (version !== epoch) return;
      showDice(g.dice);
    } else if (fx.jump != null) {
      sfx.chance();
      const from = place(p.id, pos, []),
        to = place(p.id, fx.jump, []);
      pawn.animate(
        [
          { transform: from },
          { transform: from + ' scale(.2)', opacity: 0, offset: 0.46 },
          { transform: to + ' scale(1.5)', opacity: 0, offset: 0.5 },
          { transform: to, opacity: 1 },
        ],
        { duration: 480 / speed },
      );
      pawn.style.transform = to;
      pos = fx.jump;
      await pause(480 / speed);
    } else {
      const n = Math.abs(fx.steps);
      if (!n) continue;
      const duration = Math.min(2450, n * 129) / speed,
        frames = [{ transform: pawn.style.transform }],
        steps = [];
      for (let k = 0; k < n; k++) {
        const next = (pos + 40 + Math.sign(fx.steps)) % 40,
          a = getGridCoords(pos),
          b = getGridCoords(next);
        const x = (a.c + b.c - 2) * 50,
          y = (a.r + b.r - 2) * 50 - 12;
        frames.push(
          { transform: 'translate(' + x + '%,' + y + '%) scale(1.08)' },
          { transform: place(p.id, next, []) },
        );
        pos = next;
        steps.push(pos);
      }
      const animation = pawn.animate(frames, { duration, easing: 'cubic-bezier(.24,.12,.57,1)' });
      pawn.style.transform = frames.at(-1).transform;
      let prev = -1;
      const tick = () => {
        if (version !== epoch || animation.playState !== 'running') return;
        const i = Math.round((animation.effect.getComputedTiming().progress || 0) * n) - 1;
        if (i !== prev && steps[i] != null) {
          prev = i;
          sfx.step();
          $('#cell' + steps[i]).animate([{ filter: 'brightness(1.4)' }, { filter: 'none' }], {
            duration: 260,
          });
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      await pause(duration);
    }
  }
  if (version !== epoch) return;
  const diff = g.players[g.mover]?.money - p?.money;
  if (g.phase === 'trade') sfx.tradeOffer();
  else if (g.history[0].icon === 'hammer') sfx.bid();
  else if (diff > 0) sfx.cashIn();
  else if (diff < 0) sfx.cashOut();
  else if (g.history[0].icon === 'jail') sfx.jail();
}
