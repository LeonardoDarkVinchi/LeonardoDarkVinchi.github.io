// Один компактный снимок на партию. Просмотр архива не входит в движок,
// не выдаёт повторную награду и не требует подключения к комнате.
const REPORT_KEY = 'gold_final_22';
let lastReport = readLocal(REPORT_KEY),
  report = null,
  anthemTimer = 0;
const moneyNames = {
  start: ['Стартовый бюджет', 'Стартовые деньги всех участников до раздачи фирм.'],
  total: ['Капитал стола', 'Деньги и имущество всех участников за вычетом кредитов и выкупа залогов.'],
  winner: ['Капитал победителя', 'Личный капитал победителя с учётом имущества, кредитов и залогов.'],
  spent: [
    'Расходы за партию',
    'Сумма всех платежей. Одни и те же деньги могли переходить из рук в руки несколько раз.',
  ],
  rent: ['Оборот аренды', 'Аренда, фактически уплаченная всеми игроками, включая удержанный налог.'],
};
const labelsCost = {
  firms: 'Покупка фирм',
  build: 'Строительство',
  rent: 'Выплаты аренды',
  tax: 'Прямые налоги',
  bank: 'Кредиты и выкуп залогов',
  deals: 'Обмены и переводы',
  fees: 'События и сборы',
};
function timeLabel(seconds) {
  const t = Math.max(0, Math.floor(seconds));
  return [Math.floor(t / 60), t % 60].map((n) => String(n).padStart(2, '0')).join(':');
}
function leaveReport() {
  sfx.stopAnthem();
  clearInterval(anthemTimer);
  report = null;
}
let ceremony = null;
function captureMatch() {
  if (game?.phase !== 'over') return;
  const id = me().id;
  if (lastReport?.id === game.id && lastReport.me === id) return;
  const r = ledgerReport(game);
  r.me = me().id;
  r.reward = reward();
  ceremony = game.id;
  lastReport = r;
  writeLocal(REPORT_KEY, r);
}
function results() {
  if (game?.phase !== 'over') return;
  captureMatch();
  waitingResults = false;
  const fresh = ceremony === game.id;
  ceremony = null;
  openReport(lastReport, 'final', fresh);
}
function showAnthem() {
  const b = $('[data-do="anthem"]');
  if (!b) return;
  const active = !!sfx.anthemBus && sfx.ctx.state === 'running';
  if (b.dataset.active !== String(active)) {
    b.dataset.active = String(active);
    b.innerHTML = ico(active ? 'stop' : 'play') + '<span>Гимн СССР</span>';
    b.setAttribute('aria-label', (active ? 'Остановить' : 'Включить') + ' гимн СССР');
  }
  const k = active ? Math.min(1, Math.max(0, (sfx.ctx.currentTime - sfx.anthemStart) / sfx.anthemLength)) : 0;
  b.style.setProperty('--pos', k * 100 + '%');
}
function anthemPlay(manual = false) {
  if (!report || report.data.mode !== 'soviet' || report.source === 'live') return;
  if (!manual && (!prefs.sound || !prefs.volume)) return;
  // Ручное прослушивание не меняет установленный в настройках режим звука.
  const { enabled, volume } = sfx;
  try {
    sfx.enabled = true;
    sfx.volume = volume || 0.52;
    sfx.playSovietAnthem();
  } finally {
    sfx.enabled = enabled;
    sfx.volume = volume;
  }
  showAnthem();
}
function openReport(data, source, fresh = false) {
  const sov = data.mode === 'soviet',
    ended = source !== 'live',
    w = data.players[data.winner];
  const anthem = sov && ended;
  const controls = anthem
    ? '<div class="anthemBar">' +
      btn('anthem', 'Гимн СССР', 'play', 'songBtn') +
      square('restartAnthem', 'С начала', 'retro') +
      '</div>'
    : '';
  const mainTitle = ended ? esc(w.name) : 'Бюджет стола';
  const cap = ended ? w.net : data.budgets.total;
  const info = ended ? 'Победитель' : 'Текущий капитал';
  const stats = [
    ['case', 'Капитал стола', money(data, data.budgets.total)],
    ['coins', 'Оборот аренды', money(data, data.stats.totalRentTurnover)],
    ['city', 'Куплено фирм', data.stats.firmsBought],
    ['star', 'Филиалов построено', data.stats.branchesBuilt],
  ];
  const tabs = [
    ['ideas', 'Покупки', 'bag'],
    ['score', 'Статистика', 'chart'],
    ['curve', 'Капитал', 'coins'],
  ];
  if (ended) tabs.push(['prize', 'Награда', 'bonus']);
  const html =
    '<div class="finalBanner"><div class="festival"></div><div class="finalText"><div class="overline">' +
    ico(ended ? 'cup' : 'chart') +
    info +
    ' · ' +
    esc(modeLabels[data.mode]) +
    '</div><div class="finalName" title="' +
    mainTitle +
    '">' +
    mainTitle +
    '</div><div class="finalCap">' +
    money(data, cap) +
    '</div><div class="clockline">' +
    ico('clock') +
    timeLabel(data.time) +
    '<i>·</i>Раунд ' +
    data.round +
    '</div></div></div>' +
    '<div class="quickstats">' +
    stats
      .map(([icon, k, val]) => '<div>' + ico(icon) + '<span>' + k + '</span><b>' + val + '</b></div>')
      .join('') +
    '</div>' +
    '<div class="reportTabs">' +
    tabs.map(([v, k, i]) => btn('reportTab', k, i, '', v)).join('') +
    '</div><div id="reportBody"></div>' +
    '<div class="finalFoot">' +
    (source === 'final'
      ? btn('close', 'К полю', 'expand', 'nav') + btn('quit', 'В главное меню', 'right', 'gold')
      : btn('close', source === 'live' ? 'К игре' : 'Закрыть', 'right', 'gold')) +
    '</div>';
  show(
    'results',
    ended ? (source === 'last' ? 'Последняя партия' : 'Итоги партии') : 'Обзор партии',
    html,
    'cup',
    'finish ' + (sov ? 'scarlet' : 'jade'),
  );
  report = { data, source, tab: 'ideas', budget: ended ? 'total' : 'start', page: 0, seat: data.me ?? 0 };
  if (anthem) {
    $('#modalTitle').insertAdjacentHTML('afterend', controls);
    showAnthem();
    anthemTimer = setInterval(showAnthem, 180);
  }
  reportTab('ideas');
  if (fresh) {
    if (anthem) anthemPlay();
    if (prefs.speed) celebration();
  }
}
function reportTab(tab) {
  report.tab = tab;
  $$('.reportTabs button').forEach((el) =>
    el.setAttribute('aria-pressed', el.dataset.v === tab ? 'true' : 'false'),
  );
  const pane = $('#reportBody');
  pane.innerHTML = { ideas: ideasHTML, score: scoreHTML, curve: curveHTML, prize: prizeHTML }[tab]();
  if (tab === 'ideas') {
    $('#budgetSource').onchange = (e) => {
      report.budget = e.target.value;
      fillIdeas();
    };
    fillIdeas();
  }
  if (tab === 'curve' && $('#roundRead')) {
    $('#roundRead').oninput = (e) => readRound(+e.target.value);
    readRound(report.data.steps.length - 1);
  }
  if (tab === 'score') personalReport(report.seat);
  if (tab === 'prize') revealReward();
  if (prefs.speed)
    pane.animate(
      [
        { opacity: 0.55, transform: 'translateY(4px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 225, easing: 'ease-out' },
    );
}
function ideasHTML() {
  const d = report.data;
  return (
    '<div class="budgetHeadline"><div><h3>На что хватило бы денег</h3><strong id="budgetSum"></strong></div>' +
    '<select aria-label="Какую сумму сравнить" id="budgetSource">' +
    opts(Object.fromEntries(Object.keys(d.budgets).map((k) => [k, moneyNames[k][0]])), report.budget) +
    '</select></div>' +
    '<p id="budgetNote"></p><div id="choices" aria-live="polite"></div>' +
    '<div class="pager"><div class="pages">' +
    [0, 1, 2, 3]
      .map(
        (n) => '<button aria-label="Группа ' + (n + 1) + '" data-do="ideaPage" data-v="' + n + '"></button>',
      )
      .join('') +
    '</div>' +
    btn('ideaPage', 'Другие примеры', 'shuffle', 'nav', 'next') +
    '</div>' +
    '<div class="asideNote">Условные цены игры. Каждый пример рассчитан отдельно на всю сумму.</div>'
  );
}
const variants = {
  автомобилей: ['автомобиль', 'автомобиля'],
  стаканчиков: ['стаканчик', 'стаканчика'],
  путёвок: ['путёвка', 'путёвки'],
  запусков: ['запуск', 'запуска'],
  порций: ['порция', 'порции'],
  фотоаппаратов: ['фотоаппарат', 'фотоаппарата'],
  бутылок: ['бутылка', 'бутылки'],
  комедий: ['комедия', 'комедии'],
  билетов: ['билет', 'билета'],
  салонов: ['салон', 'салона'],
  зданий: ['здание', 'здания'],
  заведений: ['заведение', 'заведения'],
  перелётов: ['перелёт', 'перелёта'],
  седанов: ['седан', 'седана'],
  релизов: ['релиз', 'релиза'],
  чашек: ['чашка', 'чашки'],
  ночей: ['ночь', 'ночи'],
  спутников: ['спутник', 'спутника'],
  пар: ['пара', 'пары'],
  смартфонов: ['смартфон', 'смартфона'],
  роликов: ['ролик', 'ролика'],
};
const plural = new Intl.PluralRules('ru');
function counted(n, unit) {
  const f = plural.select(n);
  return (f === 'one' ? variants[unit]?.[0] : f === 'few' ? variants[unit]?.[1] : null) || unit;
}
function fillIdeas() {
  const { data: d, budget: key, page } = report;
  const amount = d.budgets[key];
  $('#budgetSum').textContent = money(d, amount);
  $('#budgetNote').textContent = moneyNames[key][1];
  $$('.pages button').forEach((el, i) => el.setAttribute('aria-pressed', String(i === page)));
  const source = IDEAS[d.mode === 'soviet' ? 'soviet' : 'standard'];
  $('#choices').innerHTML = source
    .slice(page * 3, page * 3 + 3)
    .map((idea, i) => {
      const [icon, name, unit, cost, units, blurb] = idea,
        n = purchasingPower(amount, idea);
      const rate =
        icon === 'ice' ? '48 коп.' : units === 1 ? money(d, cost) : units + ' за ' + money(d, cost);
      return (
        '<article class="idea" style="--i:' +
        i +
        '"><div class="ideaIcon">' +
        ico(icon) +
        '</div><div class="ideaTitle">' +
        esc(name) +
        '</div><div class="amount"><b data-total="' +
        n +
        '">' +
        num(n) +
        '</b> ' +
        counted(n, unit) +
        '</div><p>' +
        esc(blurb) +
        '</p><small>' +
        rate +
        '</small></article>'
      );
    })
    .join('');
  const start = performance.now();
  const items = $$('.amount b');
  if (prefs.speed) {
    const tick = (t) => {
      if (!items[0]?.isConnected) return;
      const f = Math.min(1, Math.max(0, (t - start) / (560 / prefs.speed)));
      for (const el of items) el.textContent = num(Math.round(+el.dataset.total * (1 - (1 - f) ** 3)));
      if (f < 1) requestAnimationFrame(tick);
    };
    tick(start);
  }
}
function scoreHTML() {
  const d = report.data;
  return (
    '<div class="scoring"><div><h3>Участники</h3><div class="playersRank">' +
    d.order
      .map((id, i) => {
        const p = d.players[id];
        return (
          '<button data-do="scoreSeat" data-v="' +
          id +
          '"><small>' +
          (i + 1) +
          '</small>' +
          token(id) +
          '<span>' +
          esc(p.name) +
          '</span><b>' +
          (p.bankrupt ? 'Банкрот' : money(d, p.net)) +
          '</b></button>'
        );
      })
      .join('') +
    '</div></div><div id="personal"></div></div>' +
    (d.peak
      ? '<div class="highest">' +
        ico('medal') +
        '<span>Крупнейшая аренда · ' +
        esc(d.peak.name) +
        ' · раунд ' +
        d.peak.round +
        '<br>' +
        esc(d.players[d.peak.from].name) +
        ' → ' +
        esc(d.players[d.peak.to].name) +
        '</span><b>' +
        money(d, d.peak.value) +
        '</b></div>'
      : '') +
    '<details class="expenses"><summary>Расходы и налоги за столом</summary>' +
    (d.budgets.spent != null
      ? '<div id="breakdown"></div>'
      : '<p>В этом сохранении нет истории отдельных платежей.</p>') +
    stat('Всего налогов за столом, включая налог с аренды', money(d, d.stats.taxesPaid)) +
    '<p>Налог с аренды уже входит в платёж арендатора. При обмене учитывается разница денежных взносов. В «Раскладе» учтена стартовая покупка фирм.</p></details>'
  );
}
function personalReport(id) {
  const d = report.data,
    p = d.players[id],
    a = p.account;
  report.seat = id;
  $$('.playersRank button').forEach((el) => el.setAttribute('aria-pressed', String(+el.dataset.v === id)));
  const cash = (n) => money(d, n);
  if (a) {
    const sum = SUM_KEYS.reduce((v, k) => v + a[k], 0);
    const item = (label, self, total) =>
      '<tr><th scope="row">' + label + '</th><td>' + cash(self) + '</td><td>' + cash(total) + '</td></tr>';
    $('#breakdown').innerHTML =
      '<table><thead><tr><th>Статья</th><th>' +
      esc(p.name) +
      '</th><th>Весь стол</th></tr></thead><tbody>' +
      SUM_KEYS.map((k) => item(labelsCost[k], a[k], d.totals[k])).join('') +
      '</tbody><tfoot>' +
      item('Итого', sum, d.budgets.spent) +
      '</tfoot></table>';
  }
  $('#personal').innerHTML =
    '<h3>' +
    esc(p.name) +
    (id === d.me ? ' · Вы' : '') +
    '</h3><div class="numbers">' +
    [
      ['Доход от аренды', cash(p.earned)],
      ['Аренда уплачена', cash(p.paid)],
      ['Наличные', cash(p.cash)],
      ['Долг банку', cash(p.debt)],
      ['Фирмы', p.assets],
      ['Аресты', p.jail],
      ...(a
        ? [
            ['Броски / дубли', a.rolls + ' / ' + a.doubles],
            ['Круги / торги выиграны', a.laps + ' / ' + a.auctions],
          ]
        : []),
    ]
      .map(([key, v]) => '<div><small>' + key + '</small><b>' + v + '</b></div>')
      .join('') +
    '</div>';
}
function curveHTML() {
  const d = report.data,
    points = d.steps;
  if (points.length < 2)
    return '<p>График появится после первого раунда новой партии. В старых сохранениях нет истории капитала.</p>';
  const all = points.flatMap((p) => p.slice(1)),
    hi = Math.max(1, ...all),
    lo = Math.min(0, ...all);
  const X = (r) => 12 + (576 * r) / points.at(-1)[0],
    Y = (v) => 10 + (100 * (hi - v)) / (hi - lo);
  return (
    '<div class="lineTitle"><h3>Капитал по раундам</h3><b id="whichRound"></b></div><div class="curve"><span>' +
    money(d, hi) +
    '</span><svg viewBox="0 0 600 120" preserveAspectRatio="none" aria-label="Капитал участников">' +
    [10, 35, 60, 85, 110].map((y) => '<path stroke="#ffffff26" d="M12 ' + y + 'h576"/>').join('') +
    d.players
      .map(
        (p) =>
          '<polyline class="chartLine" stroke="' +
          colors[p.id] +
          '" fill="none" points="' +
          points.map((row) => X(row[0]) + ',' + Y(row[p.id + 1])).join(' ') +
          '"/>',
      )
      .join('') +
    '<path id="cursorLine" stroke="#ffe0a2" d="M0 4v112"/><g id="dots"></g></svg><span>' +
    money(d, lo) +
    '</span></div>' +
    '<input aria-label="Раунд" type="range" id="roundRead" min="0" max="' +
    (points.length - 1) +
    '" value="' +
    (points.length - 1) +
    '">' +
    '<div class="legend"></div><p class="asideNote">Передвигайте ползунок, чтобы сравнить капитал в конце раунда. В расчёт входят деньги и активы за вычетом обязательств.</p>'
  );
}
function readRound(n) {
  const d = report.data,
    pt = d.steps[n];
  const x = 12 + (576 * pt[0]) / d.steps.at(-1)[0];
  $('#cursorLine').setAttribute('transform', 'translate(' + x + ',0)');
  $('#dots').innerHTML = d.players
    .map((p) => {
      const y = $$('.chartLine')[p.id].points[n].y;
      return (
        '<path d="M' +
        x +
        ' ' +
        y +
        'h.01" stroke="' +
        colors[p.id] +
        '" stroke-width="8" stroke-linecap="round" vector-effect="non-scaling-stroke"/>'
      );
    })
    .join('');
  $('#whichRound').textContent = pt[0] ? 'Раунд ' + pt[0] : 'Старт';
  $('.legend').innerHTML = d.players
    .map(
      (p) =>
        '<div style="--pc:' +
        colors[p.id] +
        '"><span>' +
        esc(p.name) +
        '</span><b>' +
        money(d, pt[p.id + 1]) +
        '</b></div>',
    )
    .join('');
}
function prizeHTML() {
  const d = report.data,
    r = d.reward,
    rank = r.rank || getRankInfo(playerProfile);
  const picked = SKIN_CATALOG.find((x) => x.id === r.skinId);
  const cards = Array.from({ length: 21 }, (_, i) =>
    i === 17 && picked ? picked : SKIN_CATALOG[(i * 7 + d.round) % SKIN_CATALOG.length],
  );
  return (
    '<div class="rankLine">' +
    token(d.me) +
    '<div><b>' +
    esc(d.players[d.me].name) +
    '</b><small>' +
    esc(rank.title) +
    '</small></div><strong>' +
    rank.mmr +
    ' MMR <span>' +
    (r.delta >= 0 ? '+' : '') +
    r.delta +
    '</span></strong></div>' +
    '<div class="progressRank"><i style="width:' +
    rank.progressPct +
    '%"></i></div><p>' +
    esc(rank.nextLabel) +
    '</p>' +
    '<h3>Коллекция · награда за партию</h3>' +
    (picked
      ? '<div class="prizeRail"><div class="reelStrip">' +
        cards
          .map(
            (sk) =>
              '<div style="--tier:' +
              RARITY_META[sk.rarity].color +
              '">' +
              ico(brandIcons[sk.id] || 'gem') +
              '<small>' +
              esc(sk.name) +
              '</small></div>',
          )
          .join('') +
        '</div></div>'
      : '') +
    '<div class="prizeLabel"><b>' +
    esc(r.drop) +
    '</b>' +
    (picked
      ? ' · ' + RARITY_META[picked.rarity].name + ' · +' + RARITY_META[picked.rarity].bonusPct + '% к аренде'
      : '') +
    '</div>' +
    (r.badges.length ? '<p>Новые достижения · ' + r.badges.map(esc).join(' · ') + '</p>' : '')
  );
}
function revealReward() {
  const line = $('.reelStrip');
  if (!line) return;
  const dx = line.children[17].offsetLeft + line.children[17].offsetWidth / 2;
  line.style.transform = 'translateX(calc(50% - ' + dx + 'px))';
  if (!prefs.speed || report.opened) return;
  report.opened = true;
  line.animate([{ transform: 'translateX(0)' }, { transform: line.style.transform }], {
    duration: 2450 / prefs.speed,
    easing: 'cubic-bezier(.11,.61,.21,1)',
  });
  $('.prizeLabel').animate([{ opacity: 0 }, { opacity: 0, offset: 0.77 }, { opacity: 1 }], {
    duration: 2560 / prefs.speed,
  });
}
Object.assign(actions, {
  liveReport() {
    const data = ledgerReport(game);
    data.me = profileSeat().id;
    openReport(data, 'live');
  },
  lastReport() {
    if (lastReport) openReport(lastReport, 'last');
  },
  reportTab,
  scoreSeat: (id) => personalReport(+id),
  ideaPage(v) {
    report.page = v === 'next' ? (report.page + 1) % 4 : +v;
    fillIdeas();
  },
  anthem() {
    if (sfx.anthemBus && sfx.ctx?.state === 'running') sfx.stopAnthem();
    else anthemPlay(true);
    showAnthem();
  },
  restartAnthem() {
    anthemPlay(true);
  },
});
function celebration() {
  const canopy = $('.festival');
  if (!canopy) return;
  for (let i = 0; i < 60; i++) {
    const fleck = document.createElement('i');
    const dx = ((i * 47) % 120) - 60;
    fleck.style.cssText =
      'left:' + ((i * 37) % 101) + '%;background:' + ['#ffbf49', '#ffebac', '#ee6747', '#f8c071'][i % 4];
    canopy.appendChild(fleck);
    fleck.animate(
      [
        { transform: 'translate(0,-20px)', opacity: 0 },
        { opacity: 1, offset: 0.12 },
        {
          transform:
            'translate(' + dx + 'px,240px) rotateZ(' + dx * 10 + 'deg) rotateY(' + (510 + i * 5) + 'deg)',
          opacity: 0,
        },
      ],
      {
        duration: (2100 + (i % 7) * 230) / prefs.speed,
        delay: ((i * 111) % 1800) / prefs.speed,
        easing: 'ease-in',
        fill: 'both',
      },
    ).onfinish = () => fleck.remove();
  }
}
function boardEffects(old, g) {
  const table = $('.board');
  if (!table || !prefs.speed || g.phase === 'over') return;
  const speed = prefs.speed;
  function effect(node, what, className) {
    const spark = document.createElement('span');
    spark.className = 'tableFX ' + className;
    spark.innerHTML = ico(what);
    spark.style.left = node.offsetLeft + node.offsetWidth / 2 + 'px';
    spark.style.top = node.offsetTop + node.offsetHeight / 2 + 'px';
    table.appendChild(spark);
    return spark;
  }
  for (const [id, a] of Object.entries(g.props)) {
    const was = old.props[id];
    if (was.owner === a.owner && a.stars <= was.stars) continue;
    if (a.owner == null) continue;
    const node = $('#cell' + id);
    const v = effect(node, a.stars > was.stars ? 'star' : 'check', 'claim');
    v.style.setProperty('--pc', colors[a.owner]);
    const dy = node.offsetTop < table.offsetHeight / 2 ? 1 : -1;
    v.animate(
      [
        { transform: 'translate(-50%,-50%) scale(.2)', opacity: 0 },
        { transform: 'translate(-50%,-50%) scale(1.05)', opacity: 1, offset: 0.3 },
        { opacity: 1, offset: 0.66 },
        { transform: 'translate(-50%,calc(-50% + ' + dy * 3 + 'cqw)) scale(.7)', opacity: 0 },
      ],
      { duration: 840 / speed, easing: 'ease-out' },
    ).onfinish = () => v.remove();
  }
  const payer = g.players.find((p) => p.paid > old.players[p.id].paid);
  const earner = g.players.find((p) => p.earned > old.players[p.id].earned);
  if (payer && earner) {
    const cell = $('#cell' + payer.pos),
      center = $('.center');
    const dest = $('.player[data-v="' + earner.id + '"] .balance');
    if (dest)
      dest.animate(
        [
          { color: '#94ffb6', filter: 'brightness(1.55)' },
          { color: 'var(--gold)', filter: 'none' },
        ],
        { duration: 930 / speed },
      );
    const x = center.offsetLeft + center.offsetWidth / 2 - (cell.offsetLeft + cell.offsetWidth / 2);
    const y = center.offsetTop + center.offsetHeight / 2 - (cell.offsetTop + cell.offsetHeight / 2);
    for (let i = 0; i < 5; i++) {
      const coin = effect(cell, 'coins', 'rentCoin');
      coin.animate(
        [
          { transform: 'translate(-50%,-50%) scale(.5)', opacity: 0 },
          { opacity: 1, offset: 0.18 },
          {
            transform: 'translate(' + (x * 0.23 + i * 2 - 12) + 'px,' + (y * 0.23 - 12) + 'px) scale(1.12)',
            opacity: 1,
            offset: 0.6,
          },
          {
            transform: 'translate(' + (x * 0.35 - 12) + 'px,' + (y * 0.35 - 12) + 'px) scale(.5)',
            opacity: 0,
          },
        ],
        { duration: 715 / speed, delay: (i * 65) / speed, fill: 'both' },
      ).onfinish = () => coin.remove();
    }
  }
}
