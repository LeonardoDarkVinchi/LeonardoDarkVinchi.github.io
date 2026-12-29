// Графика остаётся на клиенте. Просмотр и повтор не отправляют игровые команды.
Object.assign(paths, {
  film: 'M3 3h18v18H3zM7 3v18M17 3v18M7 12h10M3 8h4m-4 8h4M17 8h4m-4 8h4',
  masks:
    'M3 4q6 2 12 0v5q0 7-6 10-6-3-6-10zM6 9h1m4 0h1m-5 4q2 2 4 0M16 8l5-1v6q0 5-6 8l-3-2m6-7h.1m-3 5q1-2 3-1',
  clover:
    'M12 12C-2 1 11-2 12 4c1-6 14-3 0 8C23-2 26 11 20 12c6 1 3 14-8 0 14 11 1 14 0 8-1 6-14 3 0-8C1 26-2 13 4 12c-6-1-3-14 8 0ZM15 15q2 6 6 7',
  siren: 'M3 20v-3h18v3zM6 17l1-7a5 5 0 0 1 10 0l1 7M10 10l-.5 3M12 1v1M3 4l2 2m14 0 2-2M2 11h1m18 0h1',
  salt: 'M9 3h6v4H9zM8 7h8l3 13q-7 3-14 0zM9 16h.1m3-2h.1m2 4h.1M7 2l-1-1m11 1 1-1',
  circus: 'M12 7V2l6 1-6 2M2 12q6-1 10-5 4 4 10 5l-1 2H3zM4 14v7h16v-7M8 21l4-7 4 7',
  down: 'M3 6l6 6 4-4 8 10m0-7v7h-7M3 21h18',
  bulb: 'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM9 20h6m-5 2h4M9 9l3 3 3-3m-3 3v5',
  candle: 'M12 1Q6 9 12 9q6 0 0-8zm-4 11h8v9H8zM4 22h16M8 15l4 2 4-3',
  factory: 'M3 21V10l7-4v5l6-3V3h4l1 18zM7 16h1m3 0h1m3 0h1',
});
const captionsFX = {
  lucker: 'Сертификат за 6:6 или трипл с вероятностью 65%. Отметка остаётся на два хода получателя.',
  obkhss: 'В СССР при аресте, включая три дубля подряд и арест по карточке.',
  major: 'Ручной вызов майора. На деньги и положение фишки не влияет.',
  five_year_plan: 'В СССР при покупке последней фирмы отрасли или постройке пятого филиала.',
  party_rent: 'В СССР при выплате аренды от 1 500 ₽.',
  nationalized: 'В СССР при банкротстве.',
  donate: 'При выплате боту от 2 000 в обычных режимах с вероятностью 50%.',
};
const namesFX = {
  eralash: ['ВСЁ!', 'Парам-парам-пам! Фьить-ха!'],
  fatality: ['FATALITY', 'Экономический нокаут'],
  salt: ['Солевой завод открыт!', 'Добыча соли превысила годовую норму на 400%!'],
  stonks: ['Мамкин бизнесмен', 'Инвестиционная стратегия успешно ушла в отрицательный рост!'],
  clown: ['Цирк уехал,', 'а главный артист остался на этом поле!'],
  iq200: ['Гений 200 IQ', 'Шах и мат, атеисты! Гениальный мув.'],
  donate: ['Спасибо за донат!', 'Касса пополнена за ваш счёт!'],
  pressf: ['Press F to pay respects', 'Помянем баланс игрока…'],
  party_rent: ['Партия вас не забудет!', 'Вы верно служили Родине, товарищ!'],
  nationalized: ['Национализация', 'Активы гражданина национализированы в фонд пятилетки!'],
  five_year_plan: ['Пятилетку — в три года!', 'Ударный труд на благо Республики!'],
};
function design(e, preview = false) {
  const k = e.kind,
    to = esc(preview ? prefs.name : game.players[e.to].name),
    from = esc(preview ? 'Макс' : game.players[e.from]?.name);
  const target = '<b class="person">' + to + '</b>',
    detail = esc(e.detail);
  const tag = '<div class="byline">' + (from ? from + ' <span>→</span> ' : '') + target + '</div>';
  if (k === 'lucker') {
    const reels = [0, 1, 2]
      .map(
        (n) =>
          '<div class="slot"><div style="--spin:' +
          (860 + n * 285) +
          'ms">' +
          ['3', '5', '1', '7', '4', '2', '8', '7', '9', '6', '4', '7']
            .map((x) => '<span>' + x + '</span>')
            .join('') +
          '</div></div>',
      )
      .join('');
    return (
      '<div class="certificate"><div class="leaf">' +
      ico('clover') +
      '</div><div class="slotMachine">' +
      reels +
      '</div><div class="leaf">' +
      ico('clover') +
      '</div></div>' +
      '<div class="certLine">Сертификат вручён ' +
      target +
      '</div><div class="certTitle">СЕРТИФИЦИРОВАННЫЙ<br><strong>ЛАКЕРНЫЙ ХУЕСОС!</strong></div>' +
      '<div class="fineprint">Зафиксирована критическая подкрутка кубиков<br>и аномальное везение!</div>' +
      '<div class="stamp">' +
      (detail || '777') +
      '<small>ПРОВЕРЕНО</small></div>'
    );
  }
  if (k === 'obkhss' || k === 'major') {
    const call = k === 'major';
    return (
      '<div class="patrol"></div><div class="lightbar"><i></i><i></i></div><div class="ray"></div><div class="inspector"><div class="secret">СОВЕРШЕННО СЕКРЕТНО</div><div class="caseTitle">' +
      (call ? 'АЛЛО,<br>ОБХСС?' : 'ПРОВЕРКА<br>ОБХСС') +
      '</div><div class="caseText">' +
      (call
        ? 'Товарищ майор уже выехал проверять доходы гражданина ' + target + '!'
        : 'Товарищу майору будет интересно знать, откуда у гражданина ' + target + ' столько денег!') +
      '</div></div>'
    );
  }
  if (k === 'curb')
    return (
      '<div class="credits">Directed by<strong>Robert B. Weide</strong><small>В главных ролях</small>' +
      from +
      ' и ' +
      to +
      '</div>'
    );
  const [big, small] = namesFX[k];
  const emblem =
    k === 'pressf'
      ? '<kbd>F</kbd>'
      : k === 'stonks'
        ? '<svg class="stocks" viewBox="0 0 160 60"><path d="M4 6L34 24 61 12 91 41 114 28 150 54M150 31V54H119" fill="none" stroke="currentColor" stroke-width="6"/></svg>'
        : ico(PLAYS[k][1]);
  return (
    '<div class="headline">' +
    emblem +
    '</div><div class="bigGag">' +
    big +
    '</div><div class="subtitle">' +
    small +
    '</div>' +
    tag +
    (detail ? '<div class="detail">' + detail + '</div>' : '')
  );
}
function panel(e, preview = false) {
  return (
    '<div class="poster ' +
    e.kind +
    '" data-show="' +
    e.kind +
    '">' +
    design(e, preview) +
    (preview
      ? ''
      : '<button class="dismiss" data-do="skipShow" aria-label="Скрыть вставку">' +
        ico('close') +
        '</button>') +
    '</div>'
  );
}
let runningShow = null,
  showQueue = [],
  showTimer = 0,
  waitingResults = false,
  lastLocalTaunt = 0;
function clearShowQueue() {
  showQueue = [];
  clearTimeout(showTimer);
  runningShow = null;
  sfx.stopCue();
  if ($('#spot')) $('#spot').replaceChildren();
  if ($('#spray')) $('#spray').replaceChildren();
}
function resetShows() {
  waitingResults = false;
  lastLocalTaunt = 0;
  clearShowQueue();
}
function finishShow() {
  clearTimeout(showTimer);
  runningShow = null;
  sfx.stopCue();
  $('#spot')?.replaceChildren();
  $('#spray')?.replaceChildren();
  pumpShows();
}
function receiveShows(after) {
  const notices = game.history.filter((h) => h.show && h.seq > after).reverse();
  for (const h of notices) {
    if (prefs.inserts === 'off' || (prefs.inserts === 'auto' && h.show.manual)) continue;
    if (h.show.manual && showQueue.length >= 3) continue;
    showQueue.push(h.show);
  }
  if (game.phase === 'over') showQueue = showQueue.filter((e) => e.kind === 'nationalized');
}
function pumpShows() {
  if (!game || busy || runningShow || modal.open || !$('#spot')) return;
  if (!showQueue.length) {
    if (waitingResults && game.phase === 'over') {
      waitingResults = false;
      results();
    }
    return;
  }
  const e = (runningShow = showQueue.shift());
  const slot = $('#spot');
  slot.classList.remove('pin-show');
  slot.innerHTML = panel(e);
  sfx.cue(e.kind);
  if (prefs.speed) {
    if (e.kind === 'fatality')
      $('.frame').animate(
        [0, -6, 5, -4, 4, -2, 0].map((x) => ({
          transform: 'translateX(' + x + 'px) rotate(' + x / 8 + 'deg)',
        })),
        { duration: 480 },
      );
    const particles = {
      lucker: ['clover', 'dice', 'clover', 'star'],
      clown: ['circus', 'star'],
      donate: ['gem', 'case'],
      party_rent: ['star', 'medal'],
      five_year_plan: ['star'],
      iq200: ['bolt', 'bulb'],
      salt: ['gem'],
      stonks: ['down', 'case'],
      pressf: ['candle'],
    };
    const motifs = particles[e.kind];
    if (motifs) {
      const area = $('#spray');
      for (let i = 0; i < 32; i++) {
        const el = document.createElement('span');
        el.innerHTML = ico(motifs[i % motifs.length]);
        el.style.cssText =
          'left:' +
          ((i * 37) % 101) +
          '%;color:' +
          ['#ffd77b', '#7be8aa', '#fff4ba', '#ffc07e'][i % 4] +
          ';font-size:' +
          (1.15 + ((i * 17) % 11) / 9) +
          'cqw';
        area.appendChild(el);
        el.animate(
          [
            { transform: 'translate(0,-120%) rotate(0deg)', opacity: 0 },
            { opacity: 0.9, offset: 0.12 },
            {
              transform:
                'translate(' + (i % 2 ? 7 : -7) + 'cqw,63cqw) rotate(' + (i % 2 ? 300 : -360) + 'deg)',
              opacity: 0,
            },
          ],
          { duration: 1850 + ((i * 179) % 1050), delay: i * 40, easing: 'ease-in', fill: 'both' },
        );
      }
    }
  }
  showTimer = setTimeout(
    () => {
      if (runningShow === e) finishShow();
    },
    e.kind === 'obkhss' ? 4200 : 4300,
  );
}
function refreshJournal() {
  const feed = $('#feed');
  if (!feed) return;
  const last = feed.scrollTop;
  feed.innerHTML = historyHTML();
  if (last > 60) feed.scrollTop = last;
}
function decisionText(hint, p, c) {
  if (game.phase !== 'buy') return esc(hint);
  const a = group(game, c),
    mine = a.filter((x) => game.props[x.id].owner === p.id).length;
  return (
    '<div class="purchase" style="--band:' +
    colorFor(c) +
    '">' +
    ico(iconFor(c)) +
    '<span><b>' +
    esc(c.name) +
    '</b><small>' +
    esc(INDUSTRIES[c.industry][game.mode === 'soviet' ? 'sovietName' : 'name']) +
    ' · ' +
    mine +
    '/' +
    a.length +
    '</small></span><span><b>' +
    fmt(c.price) +
    '</b><small>' +
    (p.money >= c.price ? 'Останется ' + fmt(p.money - c.price) : 'Нужно ещё ' + fmt(c.price - p.money)) +
    '</small></span></div>'
  );
}
function economyBar() {
  const e = $('#economy');
  if (!e) return;
  const data = [
    ['start', 'За круг', fmt(getCurrentLapEffect(game))],
    ['tax', 'Налог', getCurrentRentTaxPercent(game) + '%'],
  ];
  if (game.mode !== 'retro')
    data.push(['jackpot', game.mode === 'soviet' ? 'Спортлото' : 'Джекпот', fmt(game.jackpotPool)]);
  e.innerHTML = data
    .map(([icon, k, v]) => '<span>' + ico(icon) + k + ' <strong>' + v + '</strong></span>')
    .join('');
}
function reactionsPanel() {
  if (!game || game.phase === 'over') return;
  const who = profileSeat(),
    target = active().id;
  const ids = Object.fromEntries(live(game).map((p) => [p.id, p.name]));
  show(
    'reactions',
    'Насмешки и реакции',
    '<div class="address"><label>Кому отправить<select id="recipient">' +
      opts(ids, target) +
      '</select></label>' +
      token(target) +
      '</div>' +
      '<div class="gags">' +
      TAUNTS.map((k) => btn('taunt', PLAYS[k][0], PLAYS[k][1], 'gagBtn ' + k, k, who.bankrupt)).join('') +
      '</div>' +
      '<h3>Быстрые реплики</h3><div class="replies">' +
      reactions.map((x, i) => btn('react', x, '', '', i)).join('') +
      '</div>',
    'masks',
    'large',
  );
  $('#recipient').onchange = (e) => ($('.address .token').outerHTML = token(+e.target.value));
}
async function sendTaunt(kind, target) {
  const p = profileSeat();
  if (p.bankrupt || game.phase === 'over') return toast('Вы не участвуете в матче');
  if (net) {
    await netAction('taunt', { kind, target });
    if (modalKey === 'reactions') close();
  } else {
    if (Date.now() - lastLocalTaunt < 1200) return toast('Дайте закончить реплику');
    const before = game.lastMoment || 0;
    taunt(game, p.id, kind, target);
    lastLocalTaunt = Date.now();
    close();
    roster();
    refreshJournal();
    saveLocal();
    receiveShows(before);
    pumpShows();
  }
}
function samplePoster(kind) {
  const detail =
    {
      lucker: '6 : 6',
      party_rent: 'Вклад в фонд «Зенит» · 2 000 ₽',
      five_year_plan: 'Электроника · 5 филиалов',
      donate: '2 000k',
    }[kind] || '';
  const event = { kind, detail };
  $('#galleryScreen').innerHTML = panel(event, true);
  $('#condition').textContent = captionsFX[kind] || 'Нажмите «Насмешки» во время партии и выберите адресата.';
  $$('.galleryList button').forEach((b) => b.classList.toggle('chosen', b.dataset.v === kind));
  sfx.cue(kind);
}
function gallery() {
  const keys = [
    'lucker',
    'obkhss',
    'major',
    'five_year_plan',
    'party_rent',
    'nationalized',
    ...TAUNTS.filter((k) => !['lucker', 'major'].includes(k)),
  ];
  show(
    'gallery',
    'Вставки',
    '<div id="galleryScreen"></div><div class="row"><p id="condition"></p>' +
      square('sound', 'Звук', prefs.sound ? 'sound' : 'mute') +
      '</div>' +
      '<div class="galleryList">' +
      keys.map((k) => btn('samplePoster', PLAYS[k][0], PLAYS[k][1], '', k)).join('') +
      '</div>',
    'film',
    'large',
  );
  samplePoster('lucker');
}
Object.assign(actions, {
  gallery,
  samplePoster,
  skipShow: finishShow,
  taunt: (k) => sendTaunt(k, +$('#recipient').value),
  quickLuck: () => sendTaunt('lucker', active().id),
  replay(v) {
    const e = game.history.find((h) => h.seq === +v)?.show;
    if (!e) return;
    showQueue.unshift(e);
    finishShow();
  },
});
