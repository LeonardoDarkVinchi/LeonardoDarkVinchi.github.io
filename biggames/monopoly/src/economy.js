// Правила общие для сервера и локального стола. Все цены целочисленные.
function check(ok, msg = 'Действие сейчас недоступно') {
  if (!ok) throw Error(msg);
}
function shuffled(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const sample = (a) => a[Math.floor(Math.random() * a.length)];
const num = (n) => n.toLocaleString('ru-RU');
const money = (g, n) => num(n) + (g.mode === 'soviet' ? ' ₽' : 'k');
const current = (g) => g.players[g.currentIdx];
const live = (g) => g.players.filter((p) => !p.bankrupt);
const group = (g, c) => g.cells.filter((x) => x.industry === c.industry);
const owned = (g, id) => g.cells.filter((c) => g.props[c.id]?.owner === id);
const full = (g, c, id) =>
  group(g, c).every((x) => g.props[x.id].owner === id && !g.props[x.id].mortgageTurns);
const freeBuilding = (g) =>
  ['fast', 'shuffle'].includes(g.mode) || (g.mode === 'draft' && !g.draftSoldAnyBranch);
const releaseCost = (c) => Math.ceil((c.price * 55) / 100);
const refund = (g, c) => Math.floor(getBranchCost(g, c) * (g.mode === 'draft' ? 0.75 : 0.5));
const cleanName = (s, i) =>
  String(s || '')
    .replace(/[<>\u0000-\u001F\u202A-\u202E]/g, '')
    .trim()
    .slice(0, 20) || 'Игрок ' + (i + 1);
const newProp = () => ({ owner: null, stars: 0, mortgageTurns: 0 });
function log(g, p, text, icon = 'city') {
  g.history.unshift({ id: p?.id ?? null, round: g.round, text, icon, seq: ++g.serial });
  if (g.history.length > 85) g.history.pop();
}
function flags(g) {
  for (const p of live(g)) {
    if (owned(g, p.id).some((c) => full(g, c, p.id))) p.monopoly = true;
    if (wealth(g, p) >= 50000) p.rich = true;
  }
}
function rent(g, c, stars = g.props[c.id]?.stars, sum = g.dice[0] + g.dice[1]) {
  const a = g.props[c.id];
  if (!a || a.owner === null || a.mortgageTurns) return 0;
  let r;
  if (['auto', 'gamedev'].includes(c.industry)) {
    const n = group(g, c).filter(
      (x) => g.props[x.id].owner === a.owner && !g.props[x.id].mortgageTurns,
    ).length;
    r = c.rent[n - 1] * (c.industry === 'gamedev' ? sum : 1);
  } else r = stars ? c.rent[stars] : c.rent[0] * (full(g, c, a.owner) ? 2 : 1);
  return Math.round((r * (100 + (c.skinBonusPct || 0))) / 100);
}
function wealth(g, p) {
  return (
    p.money -
    (p.credit?.repayAmount || 0) +
    owned(g, p.id).reduce((s, c) => {
      const a = g.props[c.id];
      return s + c.price - (a.mortgageTurns ? releaseCost(c) : 0) + a.stars * getBranchCost(g, c);
    }, 0)
  );
}
function canBuild(g, p, c) {
  const a = g.props[c.id],
    cost = getBranchCost(g, c);
  if (!a || a.owner !== p.id || a.mortgageTurns || !cost || a.stars >= 5 || p.money < cost) return false;
  if (g.mode !== 'shuffle' && !full(g, c, p.id)) return false;
  return (
    freeBuilding(g) || (!g.built[c.industry] && group(g, c).every((x) => g.props[x.id].stars >= a.stars))
  );
}
function canSell(g, p, c) {
  const a = g.props[c.id];
  return (
    a?.owner === p.id &&
    a.stars > 0 &&
    (freeBuilding(g) || group(g, c).every((x) => g.props[x.id].stars <= a.stars))
  );
}
function canMortgage(g, p, c) {
  const a = g.props[c.id];
  return (
    a?.owner === p.id &&
    !a.stars &&
    !a.mortgageTurns &&
    (g.mode === 'shuffle' || group(g, c).every((x) => !g.props[x.id].stars))
  );
}
function canLoan(g, p) {
  return !p.credit && !p.creditCooldown && (!['fast', 'draft'].includes(g.mode) || g.round >= 10);
}
function asset(g, p, type, c) {
  const a = g.props[c.id];
  check(a?.owner === p.id);
  let delta, desc;
  if (type === 'build') {
    check(canBuild(g, p, c), 'Проверьте комплект, баланс и лимит строительства');
    a.stars++;
    if (g.mode === 'soviet' && a.stars === 5) moment(g, 'five_year_plan', null, p, c.name + ' · 5 филиалов');
    g.built[c.industry] = true;
    g.stats.branchesBuilt++;
    delta = -getBranchCost(g, c);
    desc = 'Филиал';
  } else if (type === 'sell') {
    check(canSell(g, p, c));
    a.stars--;
    g.draftSoldAnyBranch = true;
    delta = refund(g, c);
    desc = 'Продажа филиала';
  } else if (type === 'mortgage') {
    check(canMortgage(g, p, c));
    a.mortgageTurns = GAME_MODES[g.mode].mortgageTurns;
    delta = c.price / 2;
    desc = 'Залог';
  } else {
    check(type === 'release' && a.mortgageTurns && p.money >= releaseCost(c));
    a.mortgageTurns = 0;
    delta = -releaseCost(c);
    desc = 'Выкуп';
  }
  if (delta < 0) expense(g, p, type === 'build' ? 'build' : 'bank', -delta);
  p.money += delta;
  log(
    g,
    p,
    desc + ' · ' + c.name + '  ' + (delta > 0 ? '+' : '') + money(g, delta),
    type === 'build' ? 'city' : 'bank',
  );
}
function transferable(g, p) {
  return owned(g, p.id).filter(
    (c) =>
      !group(g, c).some((x) => g.props[x.id].stars) && !(g.mode === 'retro' && g.props[c.id].mortgageTurns),
  );
}
function tradeValue(g, ids, cash) {
  return ids.reduce((s, i) => s + g.cells[i].price / (g.props[i].mortgageTurns ? 2 : 1), cash);
}
function offer(g, p, o) {
  const { to, give, take, pay, ask } = o;
  const q = g.players[to];
  check(
    Number.isInteger(to) && q && !q.bankrupt && p.id !== to && !g.offered.includes(to),
    'Этому игроку уже предлагали сделку в этом ходу',
  );
  for (const [who, ids, cash] of [
    [p, give, pay],
    [q, take, ask],
  ]) {
    check(Number.isSafeInteger(cash) && cash >= 0 && cash <= who.money, 'Недостаточно денег');
    const options = transferable(g, who);
    check(
      Array.isArray(ids) &&
        ids.length <= 28 &&
        new Set(ids).size === ids.length &&
        ids.every((i) => options.some((c) => c.id === i)),
      'Фирма недоступна для обмена',
    );
  }
  const a = tradeValue(g, give, pay),
    b = tradeValue(g, take, ask);
  check(
    (give.length || take.length) && a && b && Math.max(a, b) <= 2 * Math.min(a, b),
    'Обе стороны должны что-то получить. Разница стоимости не более 50%.',
  );
  if (p.isAI) p.lastDeal = g.round;
  g.offered.push(to);
  g.trade = { from: p.id, to, give, take, pay, ask, back: g.phase };
  g.phase = 'trade';
  log(g, p, 'Предложение для ' + q.name, 'trade');
}
function answerTrade(g, accept) {
  const t = g.trade,
    p = g.players[t.from],
    q = g.players[t.to];
  if (accept) {
    expense(g, t.pay > t.ask ? p : q, 'deals', Math.abs(t.pay - t.ask));
    p.money += t.ask - t.pay;
    q.money += t.pay - t.ask;
    for (const i of t.give) g.props[i].owner = q.id;
    for (const i of t.take) g.props[i].owner = p.id;
    const desc = (ids, n) => [...ids.map((i) => g.cells[i].name), ...(n ? [money(g, n)] : [])].join(', ');
    log(g, q, 'Сделка с ' + p.name + ' · ' + desc(t.give, t.pay) + ' ⇄ ' + desc(t.take, t.ask), 'trade');
  } else log(g, q, 'Сделка отклонена', 'trade');
  g.phase = t.back;
  g.trade = null;
}
function auction(g, c) {
  g.auction = { cell: c.id, amount: c.price / 2, leader: null, passed: [], seat: g.currentIdx };
  g.phase = 'auction';
  log(g, null, 'Торги · ' + c.name, 'hammer');
  nextBidder(g);
}
function nextBidder(g) {
  const a = g.auction,
    n = g.players.length,
    c = g.cells[a.cell];
  for (let k = 1; k <= n; k++) {
    const i = (a.seat + k) % n,
      p = g.players[i];
    if (!p.bankrupt && p.money >= a.amount && i !== a.leader && !a.passed.includes(i)) {
      a.seat = i;
      return;
    }
  }
  if (a.leader !== null) {
    const p = g.players[a.leader];
    p.wonAuction = true;
    if (g.books) g.books.accounts[p.id].auctions++;
    purchase(g, p, c, a.amount - 100);
  } else log(g, null, c.name + ' · без ставок', 'hammer');
  g.auction = null;
  g.phase = 'resolve';
}
function purchase(g, p, c, cost) {
  check(g.props[c.id].owner === null && p.money >= cost);
  expense(g, p, 'firms', cost);
  p.money -= cost;
  g.props[c.id].owner = p.id;
  g.stats.firmsBought++;
  if (g.mode === 'soviet' && full(g, c, p.id))
    moment(g, 'five_year_plan', null, p, INDUSTRIES[c.industry].sovietName + ' · полный комплект');
  log(g, p, 'Покупка · ' + c.name + ' за ' + money(g, cost), 'case');
}
