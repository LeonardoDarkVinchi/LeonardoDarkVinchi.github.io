const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const app = $('#app'),
  modal = $('#modal');
function esc(x) {
  return String(x ?? '').replace(
    /[&<>"']/g,
    (v) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[v],
  );
}
function readLocal(k, fallback = null) {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? fallback;
  } catch {
    return fallback;
  }
}
function writeLocal(k, x) {
  try {
    localStorage.setItem(k, JSON.stringify(x));
    return true;
  } catch {
    return false;
  }
}
const SAVE = 'gold_match_v2',
  prefs = {
    sound: true,
    inserts: 'all',
    lights: !matchMedia('(prefers-reduced-motion: reduce)').matches,
    volume: 0.52,
    skin: 'classic',
    speed: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1,
    name: 'Crazyiness',
    ...readLocal('gold_prefs', {}),
  };
let game = null,
  net = null,
  room = null,
  busy = false,
  pending = false,
  epoch = 0,
  deadline = 0,
  started = 0,
  botAt = 0,
  screen = '',
  notice,
  modalKey = '',
  locked = false;
let config = {
  mode: 'classic',
  count: 4,
  limit: 0,
  timeScale: 1,
  players: [
    { name: prefs.name, role: 'human' },
    { name: 'Макс', role: 'shark' },
    { name: 'Алиса', role: 'banker' },
    { name: 'Лев', role: 'adventurer' },
  ],
};
const actions = {};
function toast(text) {
  clearTimeout(notice);
  const t = $('#toast');
  t.textContent = text;
  if (t.showPopover) {
    if (t.matches(':popover-open')) t.hidePopover();
    t.showPopover();
  }
  t.classList.add('on');
  notice = setTimeout(() => {
    t.classList.remove('on');
    if (t.hidePopover) t.hidePopover();
  }, 3300);
}
function btn(id, label, icon = '', cls = '', val = '', disabled = false) {
  return (
    '<button type="button" class="' +
    cls +
    '" aria-label="' +
    esc(label) +
    '" data-do="' +
    id +
    '" data-v="' +
    esc(val) +
    '" ' +
    (disabled ? 'disabled' : '') +
    '>' +
    (icon ? ico(icon) : '') +
    '<span>' +
    label +
    '</span></button>'
  );
}
function square(id, label, icon) {
  return (
    '<button class="square" title="' +
    label +
    '" aria-label="' +
    label +
    '" data-do="' +
    id +
    '">' +
    ico(icon) +
    '</button>'
  );
}
function opts(map, cur) {
  return Object.entries(map)
    .map(
      ([v, name]) =>
        '<option value="' +
        esc(v) +
        '" ' +
        (String(cur) === v ? 'selected' : '') +
        '>' +
        esc(name) +
        '</option>',
    )
    .join('');
}
function show(key, title, html, icon = 'city', size = '', lock = false) {
  if (modalKey === 'results') leaveReport();
  modalKey = key;
  locked = lock;
  const top = modal.open && modal.dataset.key === key ? modal.scrollTop : 0;
  modal.dataset.key = key;
  modal.className = size;
  modal.innerHTML =
    '<header>' +
    ico(icon) +
    '<h2 id="modalTitle">' +
    title +
    '</h2>' +
    (lock ? '' : square('close', 'Закрыть', 'close')) +
    '</header><section>' +
    html +
    '</section>';
  if (!modal.open) modal.showModal();
  modal.scrollTop = top;
}
function close() {
  if (modalKey === 'results') leaveReport();
  if (modalKey === 'gallery') sfx.stopCue();
  modal.close();
  modalKey = '';
  locked = false;
  if (game) queueMicrotask(pumpShows);
}
modal.addEventListener('cancel', (e) => {
  e.preventDefault();
  if (!locked) close();
});
modal.addEventListener('click', (e) => {
  if (e.target === modal && !locked) {
    const b = modal.getBoundingClientRect();
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) close();
  }
});
function syncPrefs() {
  sfx.enabled = prefs.sound;
  if (!prefs.sound || !prefs.volume) {
    sfx.stopCue();
    sfx.stopAnthem();
  }
  document.body.classList.toggle('no-lamps', !prefs.lights || !prefs.speed);
  sfx.volume = prefs.volume;
  document.body.classList.toggle('still', !prefs.speed);
  writeLocal('gold_prefs', prefs);
  $$('[data-do="sound"]').forEach((el) => {
    el.innerHTML = ico(prefs.sound ? 'sound' : 'mute');
    el.title = prefs.sound ? 'Выключить звук' : 'Включить звук';
  });
}
function menuLink(action, label, icon, primary = false) {
  return (
    '<button class="heroBtn ' +
    (primary ? 'gold' : '') +
    '" data-do="' +
    action +
    '">' +
    ico(icon) +
    '<span>' +
    label +
    '</span>' +
    ico('right') +
    '</button>'
  );
}
function home() {
  resetShows();
  epoch++;
  game = null;
  busy = false;
  screen = 'home';
  close();
  document.body.classList.remove('focus');
  const save = readLocal(SAVE),
    r = getRankInfo(playerProfile),
    resume = save?.g?.players?.length;
  app.innerHTML =
    '<div class="lobby"><div class="sky"></div><div class="grain"></div><nav><button data-do="profile" class="user">' +
    token(0) +
    '<span><b>' +
    esc(prefs.name) +
    '</b><small>' +
    playerProfile.mmr +
    ' MMR<span> · ' +
    r.title +
    '</span></small></span></button><div class="navlinks">' +
    btn('gallery', 'Вставки', 'film', 'nav') +
    btn('inventory', 'Коллекция', 'case', 'nav') +
    btn('awards', 'Награды', 'cup', 'nav') +
    btn('rules', 'Правила', 'book', 'nav') +
    '<i></i>' +
    square('sound', 'Звук', prefs.sound ? 'sound' : 'mute') +
    square('settings', 'Настройки', 'settings') +
    '</div></nav>' +
    '<div class="hero"><div class="word">' +
    crest() +
    '<h1>Монополия</h1><div class="tag"><i></i>Золотой век<i></i></div></div>' +
    '<div class="startButtons">' +
    (resume ? menuLink('resume', 'Продолжить · раунд ' + save.g.round, 'play', true) : '') +
    menuLink('newGame', 'Новая партия', 'dice', !resume) +
    menuLink('network', 'Сетевая игра', 'globe') +
    '</div></div>' +
    '<footer><span>Crazyiness</span>' +
    (lastReport ? btn('lastReport', 'Итоги партии', 'chart', 'last-report') : '<i></i>') +
    '<span>Версия 2.2</span></footer></div>';
}
const modeIcons = {
  classic: 'bank',
  fast: 'bolt',
  soviet: 'star',
  draft: 'case',
  shuffle: 'shuffle',
  retro: 'retro',
};
const modeLabels = {
  classic: 'Классика',
  fast: 'Быстрая',
  soviet: 'СССР',
  draft: 'Расклад',
  shuffle: 'Перестановка',
  retro: 'Ретро',
};
function modes() {
  const m = GAME_MODES[config.mode];
  return (
    '<div class="modes">' +
    Object.values(GAME_MODES)
      .map((x) => btn('mode', modeLabels[x.id], modeIcons[x.id], config.mode === x.id ? 'chosen' : '', x.id))
      .join('') +
    '</div>' +
    '<p class="desc">' +
    m.fullDesc +
    '</p><div class="stats"><div>Бюджет<b>' +
    money(config, m.startCash) +
    '</b></div><div>На решение<b>' +
    m.turnTimer +
    ' с</b></div><div>Залог<b>' +
    (m.id === 'retro' ? 'Бессрочно' : m.mortgageTurns + ' раундов') +
    '</b></div></div>'
  );
}
function setup(network = false) {
  const fixed = config.mode === 'draft',
    count = fixed ? 3 : config.count;
  show(
    network ? 'create' : 'setup',
    network ? 'Создать комнату' : 'Новая партия',
    (network ? nameField() : '') +
      modes() +
      '<div class="row"><h3>' +
      (network ? 'Мест за столом' : 'Игроки') +
      '</h3><div class="segments">' +
      [2, 3, 4].map((n) => btn('count', n, '', count === n ? 'chosen' : '', n, fixed && n !== 3)).join('') +
      '</div></div>' +
      (network
        ? '<p>Нужно хотя бы два человека. При запуске оставшиеся места займут боты. Все играют на базовом поле без бонусов коллекции.</p>'
        : config.players
            .slice(0, count)
            .map(
              (p, i) =>
                '<div class="seat">' +
                token(i) +
                '<input aria-label="Имя ' +
                (i + 1) +
                '" maxlength="20" data-name="' +
                i +
                '" value="' +
                esc(p.name) +
                '">' +
                '<select aria-label="Кто играет ' +
                (i + 1) +
                '" data-role="' +
                i +
                '" ' +
                (!i ? 'disabled' : '') +
                '>' +
                opts(
                  i
                    ? {
                        human: 'Человек',
                        shark: 'ИИ · Акула',
                        banker: 'ИИ · Банкир',
                        adventurer: 'ИИ · Авантюрист',
                      }
                    : { human: 'Вы' },
                  p.role,
                ) +
                '</select></div>',
            )
            .join('')) +
      '<div class="cols"><label>Конец партии<select id="limit">' +
      opts({ 0: 'До банкротства', 20: '20 раундов', 40: '40 раундов', 60: '60 раундов' }, config.limit) +
      '</select></label>' +
      (network
        ? ''
        : '<label>Время экономики<select id="timeScale">' +
          opts({ 1: 'Обычное', 15: 'Быстрее в 15 раз', 45: 'Быстрее в 45 раз' }, config.timeScale) +
          '</select></label>') +
      '</div>' +
      btn(
        network ? 'host' : 'begin',
        network ? 'Создать комнату' : 'Начать игру',
        network ? 'globe' : 'dice',
        'gold wide',
      ),
    network ? 'globe' : 'dice',
    'large',
  );
}
function prefsPanel() {
  show(
    'settings',
    'Настройки',
    '<div class="row"><b>Звуковые эффекты</b>' +
      square('sound', 'Звук', prefs.sound ? 'sound' : 'mute') +
      '</div><input id="volume" aria-label="Громкость" type="range" min="0" max="1" step=".05" value="' +
      prefs.volume +
      '">' +
      '<label>Анимации<select id="speed">' +
      opts({ 0: 'Минимальные', 1: 'Плавные', 2: 'Ускоренные' }, prefs.speed) +
      '</select></label>' +
      '<div class="cols"><label>Вставки в партии<select id="inserts">' +
      opts({ all: 'Все', auto: 'Только события', off: 'Только журнал' }, prefs.inserts) +
      '</select></label><label>Мигалки ОБХСС<select id="lights">' +
      opts({ yes: 'Включены', no: 'Выключены' }, prefs.lights ? 'yes' : 'no') +
      '</select></label></div>' +
      '<h3>Оформление кубиков</h3><div class="modes">' +
      DICE_SKINS.map(
        (d) =>
          '<button data-do="skin" data-v="' +
          d.id +
          '" class="' +
          (prefs.skin === d.id ? 'chosen' : '') +
          '"><i class="swatch" style="background:' +
          d.previewBg +
          ';color:' +
          d.previewFg +
          '">' +
          ico('dice') +
          '</i>' +
          d.name +
          '</button>',
      ).join('') +
      '</div>' +
      '<p>Скорость анимаций меняет только показ хода. В сетевой игре время решений задаёт сервер.</p>' +
      btn('close', 'Готово', 'check', 'gold wide'),
    'settings',
  );
}
function profile() {
  const p = playerProfile,
    r = getRankInfo(p);
  show(
    'profile',
    'Мой профиль',
    '<label>Имя игрока<input maxlength="20" id="nickname" value="' +
      esc(prefs.name) +
      '"></label><div class="row"><b>' +
      r.title +
      '</b><strong>' +
      p.mmr +
      ' MMR</strong></div><progress max="100" value="' +
      r.progressPct +
      '"></progress><p>' +
      r.nextLabel +
      '</p>' +
      '<div class="stats"><div>Партий<b>' +
      p.matchesPlayed +
      '</b></div><div>Побед<b>' +
      p.wins +
      '</b></div><div>Наград<b>' +
      p.achievements.length +
      ' / 8</b></div></div>' +
      btn('saveName', 'Сохранить', 'check', 'gold wide'),
    'medal',
  );
}
function collection() {
  const p = playerProfile;
  show(
    'inventory',
    'Коллекция · ' + p.ownedSkins.length + ' / ' + SKIN_CATALOG.length,
    '<p>Нажмите на открытое оформление, чтобы поставить его или снять. Доплата к аренде действует для любого владельца фирмы в локальной игре, кроме СССР и ретро.</p>' +
      '<div class="collection">' +
      [...SKIN_CATALOG]
        .sort((a, b) => +p.ownedSkins.includes(b.id) - p.ownedSkins.includes(a.id))
        .map((s) => {
          const c = BASE_CELLS_TEMPLATE[s.targetCell],
            meta = RARITY_META[s.rarity],
            have = p.ownedSkins.includes(s.id),
            on = p.equippedByCell[c.id] === s.id;
          return (
            '<button class="' +
            (on ? 'chosen' : '') +
            '" data-do="equip" data-v="' +
            s.id +
            '" ' +
            (have ? '' : 'disabled') +
            '><span style="color:' +
            meta.color +
            '">' +
            ico(have ? (on ? 'check' : brandIcons[s.id] || iconFor(c)) : 'jail') +
            ' +' +
            meta.bonusPct +
            '%</span>' +
            esc(s.name) +
            '<small>' +
            esc(c.name) +
            '</small></button>'
          );
        })
        .join('') +
      '</div>',
    'case',
    'large',
  );
}
function awards() {
  const icons = ['crown', 'hammer', 'gem', 'star', 'bolt', 'jackpot', 'police', 'case'];
  show(
    'awards',
    'Награды · ' + playerProfile.achievements.length + ' / 8',
    ACHIEVEMENTS_CATALOG.map(
      (x, i) =>
        '<div class="entry">' +
        ico(icons[i]) +
        '<div><b>' +
        x.title +
        '</b><small>' +
        x.desc +
        '</small></div><strong>' +
        (playerProfile.achievements.includes(x.id) ? ico('check') : '+' + x.mmrBonus) +
        '</strong></div>',
    ).join(''),
    'cup',
  );
}
function rules() {
  show(
    'rules',
    'Как играть',
    '<p>Останьтесь последним платёжеспособным игроком. В партии с лимитом побеждает лидер по капиталу в конце последнего раунда. При равенстве решают наличные, затем порядок хода.</p>' +
      '<h3>Покупка и аренда</h3><p>Бросьте кубики. Свободную фирму можно купить или выставить на торги. Ставки начинаются с половины цены. Пас выводит вас из текущих торгов. На чужой фирме платите аренду. Дубль даёт повторный бросок, третий подряд ведёт в тюрьму.</p>' +
      '<h3>Филиалы и залог</h3><p>Откройте карточку фирмы на поле. Полный незаложенный комплект удваивает базовую аренду обычных фирм. В классике стройте равномерно, по одному филиалу в отрасли за ход. Чтобы заложить фирму, продайте филиалы отрасли. Банк выдаёт 50% цены, выкуп стоит 55%. Заложенные фирмы не приносят аренду.</p>' +
      '<h3>Деньги и обмен</h3><p>Можно взять 5 000 на 15 ходов. Если не хватает денег, продайте филиалы или заложите фирмы. Предложение обмена требует согласия партнёра. За ход можно обратиться к каждому один раз. В локальной игре передавайте устройство игроку, чьё имя выделено.</p>' +
      '<h3>Поле</h3><p>На свободных клетках указана цена покупки, на занятых — текущая аренда. Цвет фона показывает владельца, полоска сверху обозначает отрасль. На телефоне нажмите на значок, чтобы увидеть название и подробности.</p><h3>Правила режимов</h3>' +
      Object.values(GAME_MODES)
        .map(
          (m) =>
            '<details><summary>' +
            m.name +
            '</summary><p>' +
            m.fullDesc +
            ' Выплаты за круг до ' +
            m.lapStopMin +
            '-й минуты. ' +
            (m.id !== 'retro'
              ? 'С ' +
                m.rentTaxStartMin +
                '-й минуты налог на доход от аренды начинается с 50% и растёт каждые 10 минут.'
              : 'После 60 минут начинается круговой налог.') +
            '</p></details>',
        )
        .join('') +
      '<h3>Соперники</h3><p>Акула активнее торгуется за фирмы. Банкир оставляет больше наличных на обязательные платежи. Авантюрист держит меньший запас и охотнее принимает выгодные обеим сторонам сделки.</p><h3>Вставки и насмешки</h3><p>Значок киноплёнки в главном меню открывает галерею. За столом нажмите на маски и выберите адресата. Клевер вручает сертификат активному игроку. Нажмите на запись со значком воспроизведения в журнале, чтобы увидеть сцену ещё раз. Мигалки ОБХСС отключаются в настройках.</p><h3>Быстрые клавиши</h3><p>Пробел — бросить или закончить ход. B — купить, A — отказаться, T — обмен, C — банк, P — аналитика, R — насмешки, Esc — закрыть окно или скрыть вставку.</p>',
    'book',
    'large',
  );
}
function launchLocal() {
  const roster = config.players
    .slice(0, config.mode === 'draft' ? 3 : config.count)
    .map((p) => ({ name: p.name, isAI: p.role !== 'human', personality: p.role }));
  prefs.name = cleanName(roster[0].name, 0);
  syncPrefs();
  startBoard(makeGame({ ...config, equipped: playerProfile.equippedByCell }, roster));
}
Object.assign(actions, {
  close,
  profile,
  awards,
  rules,
  settings: prefsPanel,
  inventory: collection,
  sound() {
    prefs.sound = !prefs.sound;
    syncPrefs();
    if (prefs.sound) {
      if (modalKey === 'results') leaveReport();
      if (modalKey === 'gallery') sfx.cue($('#galleryScreen .poster').dataset.show);
      else sfx.bid();
    }
  },
  skin(id) {
    prefs.skin = id;
    syncPrefs();
    prefsPanel();
    if (game && !busy) showDice(game.dice);
  },
  equip(id) {
    const s = SKIN_CATALOG.find((x) => x.id === id);
    if (!s || !playerProfile.ownedSkins.includes(id)) return;
    const dict = playerProfile.equippedByCell;
    if (dict[s.targetCell] === id) delete dict[s.targetCell];
    else dict[s.targetCell] = id;
    savePlayerProfile();
    collection();
  },
  saveName() {
    prefs.name = cleanName($('#nickname').value, 0);
    config.players[0].name = prefs.name;
    syncPrefs();
    home();
  },
  mode(v) {
    config.mode = v;
    setup(modalKey === 'create');
  },
  count(v) {
    config.count = Number(v);
    setup(modalKey === 'create');
  },
  newGame() {
    setup();
  },
  begin() {
    if (readLocal(SAVE)?.g)
      show(
        'replace',
        'Начать заново?',
        '<p>Локальное сохранение будет заменено после запуска новой партии.</p>' +
          btn('launch', 'Начать заново', 'dice', 'gold wide') +
          btn('resume', 'Вернуться к партии', 'play', 'wide'),
        'retro',
      );
    else launchLocal();
  },
  launch: launchLocal,
  resume() {
    const s = readLocal(SAVE);
    if (s?.g) startBoard(s.g, s.left);
    else toast('Сохранение не найдено');
  },
});
document.addEventListener('input', (e) => {
  const el = e.target;
  if (el.dataset.name != null) config.players[+el.dataset.name].name = el.value;
  if (el.dataset.role != null) config.players[+el.dataset.role].role = el.value;
  if (el.id === 'limit' || el.id === 'timeScale') config[el.id] = +el.value;
  if (el.id === 'speed' || el.id === 'volume') {
    prefs[el.id] = +el.value;
    syncPrefs();
  }
  if (el.id === 'inserts' || el.id === 'lights') {
    if (el.id === 'inserts') prefs.inserts = el.value;
    else prefs.lights = el.value === 'yes';
    syncPrefs();
    clearShowQueue();
  }
  if (el.id === 'netName') config.players[0].name = el.value;
});
