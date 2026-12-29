const fieldRows = (p, filter = () => true) =>
  owned(game, p.id)
    .filter(filter)
    .map((c) => {
      const a = game.props[c.id];
      return (
        '<button class="fieldrow" data-do="cell" data-v="' +
        c.id +
        '"><i style="color:' +
        colorFor(c) +
        '">' +
        ico(iconFor(c)) +
        '</i><span>' +
        esc(c.name) +
        '</span><small>' +
        (a.mortgageTurns ? 'Залог' : (a.stars ? '★ ' + a.stars + ' · ' : '') + fmt(rent(game, c))) +
        '</small>' +
        ico('right') +
        '</button>'
      );
    })
    .join('');
const stat = (key, v) => '<div class="row datum"><span>' + key + '</span><b>' + v + '</b></div>';
const profileSeat = () => (net ? me() : !active().isAI ? active() : me());
function assets(id) {
  const p = game.players[id],
    mine = owned(game, p.id);
  show(
    'assets',
    esc(p.name),
    stat('На счёте', fmt(p.money)) +
      stat('Капитал за вычетом кредита', fmt(wealth(game, p))) +
      stat('Получено от аренды', fmt(p.earned)) +
      stat('Выплачено за аренду', fmt(p.paid)) +
      '<h3>Фирмы · ' +
      mine.length +
      '</h3>' +
      (fieldRows(p) || '<p>Пока нет фирм.</p>'),
    'case',
  );
}
function card(id) {
  const g = game,
    c = g.cells[id],
    a = g.props[id],
    p = active();
  if (isPick() && controlled() && g.options.includes(id)) return send({ type: 'pick', cell: id });
  if (!a) {
    const note = {
      start:
        'За круг вы получаете ' +
        fmt(getCurrentLapEffect(g)) +
        (g.mode !== 'retro' && getCurrentLapEffect(g) > 0 ? '. За точную остановку ещё ' + fmt(1000) : ''),
      police: 'Перейдите на клетку 10. Для выхода бросьте дубль или внесите залог.',
      jail:
        'Обычное посещение бесплатно. После ареста есть три попытки выбросить дубль, затем банк спишет ' +
        fmt(500) +
        '.',
      tax: 'Уплатите ' + fmt(c.amount || 0),
      bonus: 'Получите ' + fmt(c.amount || 0),
      jackpot:
        'Фонд ' +
        fmt(g.jackpotPool) +
        '. Шанс выигрыша 45%. В случае проигрыша в фонд уходит ' +
        fmt(500) +
        '.',
      chance: 'Случайная карта может принести деньги, расходы или перемещение.',
      portal:
        'Выберите одну из трёх станций. Дополнительный вариант стоит ' +
        fmt(500) +
        '. Зарплата за переход не начисляется.',
      park: 'Здесь можно отдохнуть. Платить не нужно.',
    };
    return show('cell', esc(c.name), '<p>' + note[c.type] + '</p>', iconFor(c));
  }
  const ind = INDUSTRIES[c.industry],
    branch = getBranchCost(g, c),
    owner = g.players[a.owner];
  let html =
    '<div class="category" style="border-color:' +
    ind.color +
    '">' +
    (g.mode === 'soviet' ? ind.sovietName : ind.name) +
    ' · № ' +
    id +
    '</div>' +
    stat('Владелец', owner ? esc(owner.name) : 'Банк') +
    stat('Стоимость', fmt(c.price)) +
    (owner ? stat('Аренда сейчас', fmt(rent(g, c))) : '') +
    (c.skinId ? stat('Бонус коллекции', '+' + c.skinBonusPct + '%') : '') +
    (a.mortgageTurns
      ? stat('В залоге', g.mode === 'retro' ? 'Бессрочно' : a.mortgageTurns + ' раундов')
      : '') +
    '<h3>Аренда</h3>';
  c.rent.forEach((v, i) => {
    const special = !branch,
      step = special ? i + 1 + ' в отрасли' : i ? i + ' ★' : 'Базовая';
    const val = Math.round((v * (100 + (c.skinBonusPct || 0))) / 100);
    html += stat(step, c.industry === 'gamedev' ? val + ' × сумма кубиков' : fmt(val));
  });
  if (branch)
    html +=
      '<p>Филиал стоит ' +
      fmt(branch) +
      '. ' +
      (g.mode === 'shuffle' ? 'Можно строить без комплекта.' : 'Соберите всю отрасль для строительства.') +
      '</p>';
  if (owner === p && manage()) {
    const b = (type, label, icon, off = false) => btn('property', label, icon, 'wide', type + ':' + id, off);
    if (branch && !a.mortgageTurns) {
      html += b('build', 'Построить · ' + fmt(branch), 'city', !canBuild(g, p, c));
      if (a.stars) html += b('sell', 'Продать филиал · +' + fmt(refund(g, c)), 'case', !canSell(g, p, c));
    }
    html += a.mortgageTurns
      ? b('release', 'Выкупить · ' + fmt(releaseCost(c)), 'bank', p.money < releaseCost(c))
      : b('mortgage', 'Заложить · +' + fmt(c.price / 2), 'bank', !canMortgage(g, p, c));
  }
  if (!owner && g.phase === 'buy' && p.pos === id && controlled())
    html += btn('act', 'Купить · ' + fmt(c.price), 'case', 'gold wide', 'buy', p.money < c.price);
  show('cell', esc(c.name), html, iconFor(c));
}
function bank() {
  const g = game,
    p = profileSeat(),
    amount = g.mode === 'soviet' ? 5200 : 6000;
  let html = stat(esc(p.name), fmt(p.money));
  if (p.credit) {
    html +=
      stat('К погашению', fmt(p.credit.repayAmount)) +
      stat('До списания', p.credit.roundsLeft + ' ходов') +
      (g.mode === 'retro'
        ? '<p>Досрочное погашение отключено.</p>'
        : btn(
            'act',
            'Погасить сейчас',
            'bank',
            'gold wide',
            'repay',
            !manage() || p.money < p.credit.repayAmount,
          ));
  } else {
    html +=
      '<p>Получите ' +
      fmt(5000) +
      '. Через 15 ваших ходов банк спишет ' +
      fmt(amount) +
      '. Новый заём доступен через три хода после погашения.</p>' +
      (p.creditCooldown
        ? stat('Осталось ждать', p.creditCooldown + ' ходов')
        : !canLoan(g, p)
          ? '<p>В этом режиме кредит доступен с 10-го раунда.</p>'
          : '') +
      btn('act', 'Взять кредит', 'bank', 'gold wide', 'loan', !manage() || !canLoan(g, p));
  }
  show('bank', g.mode === 'soviet' ? 'Касса взаимопомощи' : 'Банк', html, 'bank');
}
function debtDialog() {
  const p = active(),
    g = game;
  let html = stat('Не хватает', fmt(-p.money));
  if (g.debt.to != null) html += stat('Получатель', esc(g.players[g.debt.to].name));
  if (canLoan(g, p)) html += btn('act', 'Кредит · +' + fmt(5000), 'bank', 'wide', 'loan');
  for (const c of owned(g, p.id)) {
    if (canSell(g, p, c))
      html += btn(
        'property',
        'Продать филиал · ' + esc(c.name) + ' +' + fmt(refund(g, c)),
        'city',
        'wide',
        'sell:' + c.id,
      );
    else if (canMortgage(g, p, c))
      html += btn(
        'property',
        'Заложить · ' + esc(c.name) + ' +' + fmt(c.price / 2),
        'case',
        'wide',
        'mortgage:' + c.id,
      );
  }
  show(
    'debt',
    'Долг · ' + esc(p.name),
    html +
      btn('rescue', 'Погасить автоматически', 'bolt', 'gold wide') +
      btn('surrender', 'Объявить банкротство', '', 'danger wide'),
    'bank',
  );
}
function destinations() {
  const g = game;
  show(
    'pick',
    'Выбор маршрута',
    g.options
      .map((i) => {
        const c = g.cells[i],
          a = g.props[i];
        const price =
          a?.owner === null
            ? 'Покупка ' + fmt(c.price)
            : a && a.owner !== active().id
              ? 'Аренда ' + fmt(rent(g, c))
              : c.amount
                ? fmt(c.amount)
                : '';
        return (
          '<button class="fieldrow" data-do="pick" data-v="' +
          i +
          '">' +
          ico(iconFor(c)) +
          '<span>' +
          esc(c.name) +
          '</span><small>' +
          price +
          '</small>' +
          ico('right') +
          '</button>'
        );
      })
      .join('') +
      (g.phase === 'portal' && g.options.length < 6
        ? btn('act', 'Ещё вариант · ' + fmt(500), 'plus', 'wide', 'extra', active().money < 500)
        : ''),
    'portal',
  );
}
function exchange(to) {
  if (!manage()) return;
  const g = game,
    p = active(),
    targets = live(g).filter((q) => q.id !== p.id && !g.offered.includes(q.id));
  if (!targets.length) return toast('Все соперники уже получили предложение в этом ходу');
  const q = targets.find((x) => x.id === to) || targets[0];
  const side = (who, key, cash) =>
    '<div><h3>' +
    esc(who.name) +
    ' отдаёт</h3>' +
    (transferable(g, who)
      .map(
        (c) =>
          '<label class="choice"><input type="checkbox" name="' +
          key +
          '" value="' +
          c.id +
          '">' +
          esc(c.name) +
          ' · ' +
          fmt(tradeValue(g, [c.id], 0)) +
          (g.props[c.id].mortgageTurns ? ' (залог)' : '') +
          '</label>',
      )
      .join('') || '<p>Нет доступных фирм</p>') +
    '<label>Деньги до ' +
    fmt(who.money) +
    '<input type="number" id="' +
    cash +
    '" min="0" max="' +
    who.money +
    '" value="0"></label></div>';
  show(
    'trade',
    'Предложить обмен',
    '<label>Соперник<select id="partner">' +
      opts(Object.fromEntries(targets.map((x) => [x.id, x.name])), q.id) +
      '</select></label>' +
      '<div class="cols">' +
      side(p, 'give', 'pay') +
      side(q, 'take', 'ask') +
      '</div><p>Выберите хотя бы одну фирму. Стоимость каждой стороны должна составлять не менее половины другой. Отрасли с филиалами недоступны.</p><div id="totals"></div>' +
      btn('offer', 'Отправить предложение', 'trade', 'gold wide'),
    'trade',
    'large',
  );
  $('#partner').onchange = (e) => exchange(+e.target.value);
  const refresh = () => {
    const o = tradeForm(),
      a = tradeValue(g, o.give, o.pay),
      b = tradeValue(g, o.take, o.ask);
    $('#totals').textContent = fmt(a) + ' ⇄ ' + fmt(b);
  };
  $$('#modal input').forEach((el) => (el.oninput = refresh));
  refresh();
}
function tradeForm() {
  const ids = (k) => $$('input[name="' + k + '"]:checked').map((el) => +el.value);
  return {
    type: 'offer',
    to: +$('#partner').value,
    give: ids('give'),
    take: ids('take'),
    pay: +$('#pay').value,
    ask: +$('#ask').value,
  };
}
function review() {
  const t = game.trade;
  const side = (ids, cash) =>
    [
      ...ids.map((i) => esc(game.cells[i].name) + (game.props[i].mortgageTurns ? ' (залог)' : '')),
      ...(cash ? [fmt(cash)] : []),
    ].join(', ');
  show(
    'review',
    'Сделка для ' + esc(active().name),
    '<p>Предлагает ' +
      esc(game.players[t.from].name) +
      '</p><h3>Вы получите</h3>' +
      side(t.give, t.pay) +
      '<h3>Вы отдадите</h3>' +
      side(t.take, t.ask) +
      btn('act', 'Принять', 'check', 'gold wide', 'yes') +
      btn('act', 'Отклонить', 'close', 'wide', 'no'),
    'trade',
  );
}
function analysis() {
  const g = game,
    p = profileSeat(),
    e = exposure(g, p);
  show(
    'analysis',
    'Аналитика',
    btn('liveReport', 'Бюджет и статистика стола', 'chart', 'gold wide') +
      stat('Игрок', esc(p.name)) +
      stat('Риск расхода', Math.round(e.probability * 100) + '%') +
      stat('Средний расход', fmt(e.expected)) +
      stat('Максимальный платёж', fmt(e.worst)) +
      '<p>По 36 сочетаниям первых двух кубиков. Учитываются прямые налоги и аренда. Для быстрого кубика моделируется наименее затратный выбор автобуса. Карты, бонусные переносы и повторные броски не входят в прогноз.</p>' +
      Object.entries(e.risks)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([i, v]) => stat(esc(g.cells[i].name), Math.round(v * 100) + '%'))
        .join('') +
      '<h3>Экономика</h3>' +
      stat('Режим', GAME_MODES[g.mode].name) +
      stat('Выплата за круг', fmt(getCurrentLapEffect(g))) +
      stat('Налог с аренды', getCurrentRentTaxPercent(g) + '%') +
      stat('Джекпот', fmt(g.jackpotPool)) +
      stat('Оборот аренды', fmt(g.stats.totalRentTurnover)) +
      stat('Построено филиалов', g.stats.branchesBuilt) +
      '<h3>Капитал</h3>' +
      [...g.players]
        .sort((a, b) => wealth(g, b) - wealth(g, a))
        .map((x) => stat(esc(x.name), fmt(wealth(g, x))))
        .join(''),
    'chart',
  );
}
function reward() {
  const g = game,
    p = me(),
    r = playerProfile,
    key = g.id + '-' + p.id,
    win = g.winner === p.id;
  if (r.recent?.[key]) return r.recent[key];
  const before = r.mmr,
    skin = rollLootSkin(win),
    dup = r.ownedSkins.includes(skin.id);
  if (!dup) r.ownedSkins.push(skin.id);
  r.matchesPlayed++;
  if (win) r.wins++;
  r.mmr = Math.max(500, r.mmr + (win ? 32 + Math.floor(Math.random() * 14) : -18) + (dup ? 15 : 0));
  const earned = [
    p.monopoly,
    p.wonAuction,
    p.rich,
    win && g.mode === 'soviet',
    win && p.minMoneySeen <= -1500,
    p.jackpot,
    win && !p.wentToJailCount,
    r.ownedSkins.length >= 8,
  ];
  const badges = [];
  ACHIEVEMENTS_CATALOG.forEach((a, i) => {
    if (earned[i] && !r.achievements.includes(a.id)) {
      badges.push(a.title);
      r.achievements.push(a.id);
      r.mmr += a.mmrBonus;
    }
  });
  const result = {
    skinId: skin.id,
    dup,
    rank: getRankInfo(r),
    delta: r.mmr - before,
    drop: skin.name + (dup ? ' · повтор +15 MMR' : ''),
    badges,
  };
  r.recent = Object.fromEntries([...Object.entries(r.recent || {}).slice(-49), [key, result]]);
  savePlayerProfile();
  return result;
}
function pauseMenu() {
  show(
    'pause',
    'Меню партии',
    stat('Режим', GAME_MODES[game.mode].name) +
      stat('Раунды', game.limit || 'До банкротства') +
      '<p>' +
      (net
        ? 'Партия продолжается на сервере. После выхода вашим местом управляет бот.'
        : 'На время этого меню игра приостановлена. Текущее решение сохраняется автоматически.') +
      '</p>' +
      btn('close', 'Продолжить', 'play', 'gold wide') +
      btn('reactions', 'Насмешки и реакции', 'masks', 'wide') +
      btn('settings', 'Настройки', 'settings', 'wide') +
      btn('rules', 'Правила', 'book', 'wide') +
      btn(net ? 'confirmQuit' : 'quit', net ? 'Покинуть стол' : 'В главное меню', 'right', 'wide'),
    'menu',
  );
}
const reactions = ['Хороший ход!', 'Везёт же!', 'Предлагаю обмен', 'Риск оправдан', 'Забираю!', 'Удачи!'];
Object.assign(actions, {
  cell: (v) => card(+v),
  owner: (v) => assets(+v),
  assets: () => assets(profileSeat().id),
  bank,
  analysis,
  exchange: () => exchange(),
  review,
  results,
  debt: debtDialog,
  destinations,
  pause: pauseMenu,
  focusBoard: () => document.body.classList.toggle('focus'),
  offer: () => send(tradeForm()),
  act: (v) => send({ type: v }),
  pick: (v) => send({ type: 'pick', cell: +v }),
  property: (v) => {
    const [type, id] = v.split(':');
    return send({ type, cell: +id });
  },
  raise: () => send({ type: 'bid', extra: 500 }),
  rescue: async () => {
    if (!controlled() || game.phase !== 'debt') return;
    const id = actor(game);
    while (controlled() && game.phase === 'debt' && actor(game) === id) {
      const step = rescue(game, active());
      if (step.type === 'surrender') {
        actions.surrender();
        return;
      }
      await send(step);
    }
  },
  surrender: () =>
    show(
      'surrender',
      'Завершить участие?',
      '<p>Все ваши фирмы вернутся в банк.</p>' +
        btn('act', 'Подтвердить банкротство', '', 'danger wide', 'surrender') +
        btn('debt', 'Вернуться', 'right', 'wide'),
      'bank',
    ),
  confirmQuit: () =>
    show(
      'quit',
      'Покинуть стол?',
      '<p>Ваше место займёт бот. Восстановление из меню станет недоступно.</p>' +
        btn('quit', 'Выйти', '', 'danger wide') +
        btn('close', 'Остаться', 'check', 'wide'),
      'globe',
    ),
  reactions: () => reactionsPanel(),
});
