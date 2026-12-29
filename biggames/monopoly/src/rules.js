// Очередь событий сериализуется целиком, в том числе при долгах и переходах по картам.
function makeGame(opt, players) {
  const mode = opt.mode,
    cfg = GAME_MODES[mode];
  check(
    Object.hasOwn(GAME_MODES, mode) &&
      players.length >= 2 &&
      players.length <= 4 &&
      (!cfg.fixedPlayers || players.length === cfg.fixedPlayers),
    'Проверьте число участников',
  );
  const g = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2),
    mode,
    timeScale: [1, 15, 45].includes(opt.timeScale) ? opt.timeScale : 1,
    limit: [20, 40, 60].includes(opt.limit) ? opt.limit : 0,
    cells: buildCellsForMode(mode, opt.equipped),
    props: {},
    round: 1,
    currentIdx: 0,
    phase: 'roll',
    dice: [3, 5, null],
    doubles: 0,
    built: {},
    offered: [],
    history: [],
    lastMoment: 0,
    serial: 0,
    jackpotPool: 2000,
    queue: [],
    fx: [],
    revision: 0,
    matchSeconds: 0,
    stats: { taxesPaid: 0, firmsBought: 0, branchesBuilt: 0, totalRentTurnover: 0 },
    players: players.map((s, id) => ({
      id,
      name: cleanName(s.name, id),
      isAI: !!s.isAI,
      personality: Object.hasOwn(BOT_PERSONALITIES, s.personality) ? s.personality : 'banker',
      money: cfg.startCash,
      pos: 0,
      inJail: false,
      jailAttempts: 0,
      credit: null,
      creditCooldown: 0,
      bankrupt: false,
      paid: 0,
      earned: 0,
      minMoneySeen: cfg.startCash,
      wentToJailCount: 0,
      lastDeal: 0,
    })),
  };
  for (const c of g.cells) if (c.type === 'firm') g.props[c.id] = newProp();
  if (mode === 'draft') {
    for (let i = 0; i < 100; i++) {
      g.players.forEach((p) => (p.money = cfg.startCash));
      distributeDraftProperties(g);
      if (g.players.every((p) => p.money >= 1000)) break;
    }
  }
  openBooks(g);
  flags(g);
  log(g, null, 'Начало партии · ' + cfg.name);
  return g;
}
function actor(g) {
  if (g.phase === 'auction') return g.auction.seat;
  if (g.phase === 'trade') return g.trade.to;
  if (g.phase === 'debt') return g.debt.id;
  return g.currentIdx;
}
const seconds = (g) =>
  ({ auction: 15, trade: 30, target: 15, portal: 20, debt: 60 })[g.phase] || GAME_MODES[g.mode].turnTimer;
function end(g) {
  const order = live(g).sort((a, b) => wealth(g, b) - wealth(g, a) || b.money - a.money || a.id - b.id);
  g.winner = order[0].id;
  g.phase = 'over';
  traceCapital(g, g.round, true);
  g.queue = [];
  log(g, order[0], 'Победа · капитал ' + money(g, wealth(g, order[0])), 'cup');
}
function advance(g) {
  if (live(g).length < 2) return end(g);
  do {
    g.currentIdx = (g.currentIdx + 1) % g.players.length;
    if (!g.currentIdx) {
      if (g.limit && g.round >= g.limit) return end(g);
      traceCapital(g, g.round);
      g.round++;
      if (g.mode !== 'retro')
        for (const c of g.cells) {
          const a = g.props[c.id];
          if (a?.mortgageTurns > 0 && !--a.mortgageTurns) {
            log(g, g.players[a.owner], 'Истёк залог · ' + c.name, 'bank');
            g.props[c.id] = newProp();
            if (g.mode === 'draft') g.queue.push({ kind: 'auction', id: c.id });
          }
        }
    }
  } while (current(g).bankrupt);
  g.doubles = 0;
  g.built = {};
  g.offered = [];
  g.queue.push({ kind: 'roll' });
}
function prison(g, p) {
  g.mover = p.id;
  p.inJail = true;
  p.jailAttempts = 0;
  p.wentToJailCount++;
  g.doubles = 0;
  g.fx.push({ jump: 10 });
  p.pos = 10;
  if (g.mode === 'soviet') moment(g, 'obkhss', null, p);
  else log(g, p, 'Отправлен в тюрьму', 'jail');
  g.queue = [{ kind: 'done' }];
}
function settle(g, failed) {
  const d = g.debt,
    p = g.players[d.id],
    q = g.players[d.to];
  const collected = failed ? Math.max(0, d.amount + p.money) : d.amount;
  expense(g, p, d.category || (d.rent ? 'rent' : d.taxPayment ? 'tax' : q ? 'deals' : 'fees'), collected);
  if (q) {
    const income = Math.floor((collected * (100 - d.tax)) / 100);
    q.money += income;
    if (d.rent) {
      if (g.books && collected > (g.books.peak?.value || 0))
        g.books.peak = { value: collected, from: p.id, to: q.id, name: g.cells[p.pos].name, round: g.round };
      p.paid += collected;
      q.earned += income;
      g.stats.totalRentTurnover += collected;
      g.stats.taxesPaid += collected - income;
      if (g.mode === 'soviet' && collected >= 1500)
        moment(
          g,
          'party_rent',
          null,
          p,
          'Вклад в фонд «' + g.cells[p.pos].name + '» · ' + money(g, collected),
        );
      else if (collected >= 2000 && q.isAI && Math.random() < 0.5)
        moment(g, 'donate', q, p, money(g, collected));
      log(g, p, 'Аренда · ' + money(g, collected) + ' → ' + q.name, 'bank');
    } else log(g, p, 'Перевод · ' + money(g, collected) + ' → ' + q.name, 'trade');
  } else if (d.taxPayment) g.stats.taxesPaid += collected;
  g.debt = null;
  g.phase = 'resolve';
  if (failed) {
    for (const c of owned(g, p.id)) g.props[c.id] = newProp();
    p.bankrupt = true;
    p.money = 0;
    p.credit = null;
    log(g, p, 'Банкротство', 'bank');
    if (g.mode === 'soviet') moment(g, 'nationalized', null, p);
    if (live(g).length === 1) return end(g);
    if (p.id === g.currentIdx) g.queue = [{ kind: 'advance' }];
  }
}
function pay(g, p, amount, to = null, isRent = false, taxPayment = false, category = null) {
  if (amount <= 0) return;
  const tax = isRent ? getCurrentRentTaxPercent(g) : 0;
  g.debt = { id: p.id, to, amount, tax, rent: isRent, taxPayment, category };
  p.money -= amount;
  p.minMoneySeen = Math.min(p.minMoneySeen, p.money);
  if (p.money >= 0) settle(g, false);
  else {
    g.phase = 'debt';
    log(g, p, 'Не хватает ' + money(g, -p.money), 'bank');
  }
}
function chance(g, p) {
  const sov = g.mode === 'soviet';
  if (g.mode === 'draft' && Math.random() < 0.25) {
    for (let k = -3; k <= 3; k++) {
      const a = g.props[(p.pos + 40 + k) % 40];
      if (a && a.owner !== null) {
        if (a.stars) a.stars--;
        else if (!a.mortgageTurns) a.mortgageTurns = 7;
      }
    }
    log(g, p, 'Апокалипсис · в радиусе трёх клеток снят филиал или наложен залог', 'chance');
    return;
  }
  const ev = sample(sov ? SOVIET_CHANCE_EVENTS : CHANCE_EVENTS);
  log(g, p, ev.text, 'chance');
  switch (ev.type) {
    case 'jail':
      return prison(g, p);
    case 'move':
      return travel(g, p, (ev.target + 40 - p.pos) % 40);
    case 'rel':
      return travel(g, p, ev.steps);
    case 'money':
      if (ev.val < 0) pay(g, p, -ev.val);
      else p.money += ev.val;
      break;
    case 'repair': {
      const value = owned(g, p.id).reduce((s, c) => {
        const n = g.props[c.id].stars;
        return s + (n === 5 ? ev.bigStar : n * ev.star);
      }, 0);
      log(g, p, 'Ремонт · ' + money(g, value));
      pay(g, p, value);
      break;
    }
    case 'collectAll':
      for (const q of live(g)) if (q.id !== p.id) g.queue.unshift({ kind: 'gift', id: q.id, amount: ev.val });
      break;
  }
}
function travel(g, p, steps, jump = false) {
  g.mover = p.id;
  const pos = p.pos;
  p.pos = jump ? steps : (pos + steps + 40) % 40;
  g.fx.push(jump ? { jump: steps } : { steps });
  g.queue.unshift({ kind: 'land' });
  if (!jump && pos + steps >= 40) {
    if (g.books) g.books.accounts[p.id].laps++;
    const effect = getCurrentLapEffect(g);
    log(g, p, 'Круг · ' + money(g, effect), 'start');
    if (effect < 0) pay(g, p, -effect, null, false, true);
    else p.money += effect;
  }
}
function land(g, p) {
  const c = g.cells[p.pos],
    a = g.props[c.id];
  switch (c.type) {
    case 'start':
      if (g.mode !== 'retro' && getCurrentLapEffect(g) > 0) {
        p.money += 1000;
        log(g, p, 'Точно на старте · +' + money(g, 1000), 'start');
      }
      break;
    case 'jail':
    case 'park':
      log(g, p, 'Остановка · ' + c.name);
      break;
    case 'police':
      prison(g, p);
      break;
    case 'jackpot':
      if (Math.random() < 0.45) {
        p.jackpot = true;
        p.money += g.jackpotPool;
        log(g, p, c.name + ' · +' + money(g, g.jackpotPool), 'cup');
        g.jackpotPool = 2000;
      } else {
        g.jackpotPool += 500;
        log(g, p, 'Лотерейный билет · −' + money(g, 500), 'jackpot');
        pay(g, p, 500);
      }
      break;
    case 'tax':
      log(g, p, c.name + ' · −' + money(g, c.amount), 'tax');
      pay(g, p, c.amount, null, false, true);
      break;
    case 'bonus':
      p.money += c.amount;
      log(g, p, c.name + ' · +' + money(g, c.amount), 'bonus');
      break;
    case 'chance':
      chance(g, p);
      break;
    case 'portal':
      g.phase = 'portal';
      g.options = shuffled(g.cells.filter((x) => x.type !== 'portal').map((x) => x.id)).slice(0, 3);
      log(g, p, c.name + ' · выбор станции', 'portal');
      break;
    case 'firm':
      if (a.owner === null) {
        g.phase = 'buy';
        log(g, p, 'Свободная фирма · ' + c.name, 'case');
      } else if (a.owner !== p.id && !a.mortgageTurns) pay(g, p, rent(g, c), a.owner, true);
      else log(g, p, c.name + (a.mortgageTurns ? ' · под залогом' : ' · своя фирма'), 'case');
  }
}
function drain(g) {
  while (g.phase === 'resolve') {
    const p = current(g),
      e = g.queue.shift();
    check(e, 'Нарушена очередь хода');
    switch (e.kind) {
      case 'land':
        land(g, p);
        break;
      case 'gift':
        pay(g, g.players[e.id], e.amount, p.id);
        break;
      case 'advance':
        advance(g);
        break;
      case 'auction':
        auction(g, g.cells[e.id]);
        break;
      case 'walk':
        travel(g, p, e.steps);
        break;
      case 'm1': {
        const ahead = Array.from({ length: 39 }, (_, i) => (p.pos + i + 1) % 40);
        const id =
          ahead.find((i) => g.props[i]?.owner === null) ??
          ahead.find((i) => g.props[i] && g.props[i].owner !== p.id && !g.props[i].mortgageTurns);
        if (id !== undefined) {
          log(g, p, 'Бонус M1 · ' + g.cells[id].name, 'bolt');
          travel(g, p, id, true);
        }
        break;
      }
      case 'done':
      case 'roll':
        g.phase = e.kind;
        break;
    }
  }
}
function roll(g, p) {
  const die = () => 1 + Math.floor(Math.random() * 6),
    a = die(),
    b = die(),
    d = g.round > 7 && ['draft', 'fast'].includes(g.mode) ? sample([1, 2, 3, 'bus', 'bus', 'm1']) : null;
  g.dice = [a, b, d];
  g.fx.push({ roll: true });
  g.phase = 'resolve';
  const triple = a === b && b === d,
    dbl = a === b && !triple;
  if (g.books) {
    const a = g.books.accounts[p.id];
    a.rolls++;
    if (dbl) a.doubles++;
  }
  log(
    g,
    p,
    'Бросок · ' +
      a +
      ' + ' +
      b +
      (d ? ' + ' + ({ bus: 'Автобус', m1: 'M1' }[d] || d) : '') +
      (triple ? ' · трипл' : dbl ? ' · дубль' : ''),
    'dice',
  );
  if (((a === 6 && b === 6) || triple) && Math.random() < 0.65) {
    const observer = live(g).find((q) => q.id !== p.id);
    moment(g, 'lucker', observer, p, triple ? [a, b, d].join(' : ') : '6 : 6');
  }
  if (p.inJail) {
    g.queue = [{ kind: 'done' }];
    if (dbl) {
      p.inJail = false;
      p.jailAttempts = 0;
      travel(g, p, a + b);
    } else if (++p.jailAttempts >= 3) {
      p.inJail = false;
      p.jailAttempts = 0;
      if (g.mode !== 'retro') g.queue.unshift({ kind: 'walk', steps: a + b });
      log(g, p, 'Освобождение · −' + money(g, 500), 'jail');
      pay(g, p, 500);
    } else log(g, p, 'Попытка ' + p.jailAttempts + ' из 3', 'jail');
    return;
  }
  g.doubles = dbl ? g.doubles + 1 : 0;
  if (g.doubles >= 3) return prison(g, p);
  g.queue = [{ kind: dbl ? 'roll' : 'done' }];
  if (d === 'm1') g.queue.unshift({ kind: 'm1' });
  if (triple || d === 'bus') {
    g.options = triple ? g.cells.map((c) => c.id) : [...new Set([a, b, a + b])].map((k) => (p.pos + k) % 40);
    g.phase = 'target';
  } else travel(g, p, a + b + (Number.isInteger(d) ? d : 0));
}
function act(g, id, o) {
  check(g.phase !== 'over' && id === actor(g), 'Сейчас решение другого игрока');
  const p = g.players[id],
    type = o.type,
    c = Number.isInteger(o.cell) ? g.cells[o.cell] : null;
  const manage = ['roll', 'done', 'buy'].includes(g.phase),
    debt = g.phase === 'debt';
  g.fx = [];
  g.mover = id;
  if ((manage || debt) && ['sell', 'mortgage', 'build', 'release'].includes(type)) {
    check(c && (!debt || ['sell', 'mortgage'].includes(type)));
    asset(g, p, type, c);
    if (debt && p.money >= 0) settle(g, false);
  } else if ((manage || debt) && type === 'loan') {
    check(canLoan(g, p));
    p.credit = { roundsLeft: 15, repayAmount: g.mode === 'soviet' ? 5200 : 6000 };
    p.money += 5000;
    log(g, p, 'Кредит · +' + money(g, 5000), 'bank');
    if (debt && p.money >= 0) settle(g, false);
  } else if (manage && type === 'repay') {
    check(p.credit && p.money >= p.credit.repayAmount && g.mode !== 'retro');
    expense(g, p, 'bank', p.credit.repayAmount);
    p.money -= p.credit.repayAmount;
    p.credit = null;
    p.creditCooldown = 3;
    log(g, p, 'Кредит погашен', 'bank');
  } else if (manage && type === 'offer') offer(g, p, o);
  else if (g.phase === 'trade' && ['yes', 'no'].includes(type)) answerTrade(g, type === 'yes');
  else if (debt && type === 'surrender') settle(g, true);
  else if (g.phase === 'roll' && type === 'bail') {
    check(p.inJail && p.money >= 500);
    expense(g, p, 'fees', 500);
    p.money -= 500;
    p.inJail = false;
    p.jailAttempts = 0;
    log(g, p, 'Залог за выход · −' + money(g, 500), 'jail');
  } else if (g.phase === 'roll' && type === 'roll') roll(g, p);
  else if (g.phase === 'buy' && ['buy', 'skip'].includes(type)) {
    const field = g.cells[p.pos];
    if (type === 'buy') {
      purchase(g, p, field, field.price);
      g.phase = 'resolve';
    } else if (g.mode === 'retro') g.phase = 'resolve';
    else auction(g, field);
  } else if (g.phase === 'auction' && ['bid', 'pass'].includes(type)) {
    const a = g.auction;
    if (type === 'bid') {
      const extra = o.extra ?? 0;
      check([0, 200, 500].includes(extra) && p.money >= a.amount + extra);
      a.leader = id;
      log(g, p, 'Ставка · ' + money(g, a.amount + extra), 'hammer');
      a.amount += extra + 100;
    } else a.passed.push(id);
    nextBidder(g);
  } else if (['target', 'portal'].includes(g.phase) && type === 'pick') {
    check(c && g.options.includes(c.id));
    const jump = g.phase === 'portal';
    g.phase = 'resolve';
    g.options = [];
    travel(g, p, jump ? c.id : (c.id + 40 - p.pos) % 40, jump);
  } else if (g.phase === 'portal' && type === 'extra') {
    check(p.money >= 500 && g.options.length < 6);
    expense(g, p, 'fees', 500);
    p.money -= 500;
    g.options.push(sample(g.cells.filter((x) => x.type !== 'portal' && !g.options.includes(x.id))).id);
  } else if (g.phase === 'done' && type === 'end') {
    g.phase = 'resolve';
    g.queue = [{ kind: 'advance' }];
    if (p.luckerBadgeTurns > 0) p.luckerBadgeTurns--;
    if (p.creditCooldown) p.creditCooldown--;
    if (p.credit && !--p.credit.roundsLeft) {
      const amount = p.credit.repayAmount;
      p.credit = null;
      p.creditCooldown = 3;
      log(g, p, 'Погашение кредита · −' + money(g, amount), 'bank');
      pay(g, p, amount, null, false, false, 'bank');
    }
  } else check(false);
  drain(g);
  flags(g);
  g.revision++;
  return g;
}
