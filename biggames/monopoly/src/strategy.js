// Оценка риска на один бросок без доступа к будущим случайным числам.
const best = (a, score) => a.map((x) => [x, score(x)]).sort((a, b) => b[1] - a[1])[0]?.[0];
function exposure(g, p) {
  let expected = 0,
    probability = 0,
    worst = 0;
  const risks = {};
  const fast = g.round > 7 && ['fast', 'draft'].includes(g.mode) && !p.inJail;
  for (let a = 1; a <= 6; a++)
    for (let b = 1; b <= 6; b++) {
      if (p.inJail && p.jailAttempts < 2 && a !== b) continue;
      const sum = a + b;
      const loss = (k) => {
        const c = g.cells[(p.pos + k) % 40];
        return c.type === 'tax'
          ? c.amount
          : c.type === 'firm' && g.props[c.id].owner !== p.id
            ? rent(g, c, undefined, sum)
            : 0;
      };
      for (const d of fast ? [1, 2, 3, 4, 4, 5] : [0]) {
        if (a === b && b === d) continue;
        const step = d === 4 ? best([a, b, sum], (k) => -loss(k)) : sum + (d < 4 ? d : 0);
        const cost = loss(step),
          weight = 1 / (fast ? 216 : 36);
        if (cost) {
          expected += cost * weight;
          probability += weight;
          worst = Math.max(worst, cost);
          const i = (p.pos + step) % 40;
          risks[i] = (risks[i] || 0) + weight;
        }
      }
    }
  return { expected: Math.round(expected), probability, worst, risks };
}
function reserve(g, p) {
  const t = BOT_PERSONALITIES[p.personality],
    risk = exposure(g, p);
  const loan =
    p.credit && p.credit.roundsLeft <= 4 ? (p.credit.repayAmount * (5 - p.credit.roundsLeft)) / 5 : 0;
  return Math.round(
    loan +
      Math.max(
        t.buyReserve,
        Math.min(8000, risk.expected * 2.2 + risk.worst * (p.personality === 'banker' ? 0.32 : 0.14)),
      ),
  );
}
function interest(g, p, c) {
  const set = group(g, c),
    n = set.length;
  const count = (id) => set.filter((x) => g.props[x.id].owner === id).length;
  const mine = count(p.id),
    complete = mine === n - 1;
  const block = live(g).some((q) => q !== p && count(q.id) === n - 1);
  const synergy = complete ? 0.72 : mine * 0.16;
  return {
    complete,
    block,
    value: Math.round(
      c.price *
        (1 + synergy + (block ? 0.32 : 0) + (c.skinBonusPct || 0) / 120 + (c.industry === 'auto' ? 0.1 : 0)),
    ),
  };
}
function destination(g, p, i) {
  const c = g.cells[i],
    a = g.props[i];
  let score = g.phase === 'target' && i < p.pos ? getCurrentLapEffect(g) : 0;
  if (c.type === 'firm') {
    if (a.owner === null && p.money + score >= c.price) {
      const v = interest(g, p, c);
      score += v.value - c.price + c.price * 0.32 + (v.complete ? 1200 : 0);
    } else if (a.owner !== p.id) score -= rent(g, c);
  } else
    score +=
      {
        start: getCurrentLapEffect(g) > 0 && g.mode !== 'retro' ? 1000 : 0,
        police: -1000,
        bonus: c.amount,
        tax: -c.amount,
        jackpot: g.jackpotPool * 0.45 - 275,
        chance: 100,
      }[c.type] || 0;
  return score;
}
// Сравниваем целые портфели до и после сделки. Учитываем готовые комплекты обеих сторон.
function strategicValue(g, p, add = [], remove = []) {
  const ids = new Set([
    ...owned(g, p.id)
      .map((c) => c.id)
      .filter((i) => !remove.includes(i)),
    ...add,
  ]);
  let v = 0;
  for (const i of ids) {
    const c = g.cells[i],
      set = group(g, c),
      n = set.filter((x) => ids.has(x.id) && !g.props[x.id].mortgageTurns).length;
    v += g.props[i].mortgageTurns
      ? c.price - releaseCost(c)
      : c.price * (1 + (n === set.length ? 0.46 : n > 1 ? 0.1 : 0) + (c.skinBonusPct || 0) / 100);
  }
  return v;
}
function accepts(g, p) {
  const t = g.trade,
    q = g.players[t.from];
  const net = strategicValue(g, p, t.give, t.take) - strategicValue(g, p) + t.pay - t.ask;
  const rival = strategicValue(g, q, t.take, t.give) - strategicValue(g, q) + t.ask - t.pay;
  return (
    net >= Math.max(0, rival * (p.personality === 'adventurer' ? 0.18 : 0.36)) &&
    (t.pay >= t.ask || p.money + t.pay - t.ask >= reserve(g, p) * 0.7)
  );
}
function botOffer(g, p, cash) {
  if (g.round < 3 || g.round - p.lastDeal < 4 || g.offered.length) return;
  const candidates = [];
  for (const q of live(g)) {
    if (q.id === p.id) continue;
    for (const c of transferable(g, q)) {
      if (g.props[c.id].mortgageTurns || !interest(g, p, c).complete || full(g, c, q.id)) continue;
      const price = Math.round((c.price * 1.35) / 50) * 50;
      if (cash >= price)
        candidates.push({ type: 'offer', to: q.id, give: [], take: [c.id], pay: price, ask: 0 });
      for (const x of transferable(g, p)) {
        if (
          g.props[x.id].mortgageTurns ||
          full(g, x, p.id) ||
          !interest(g, q, x).complete ||
          x.industry === c.industry
        )
          continue;
        const diff = c.price - x.price;
        if (diff <= cash && -diff <= q.money)
          candidates.push({
            type: 'offer',
            to: q.id,
            give: [x.id],
            take: [c.id],
            pay: Math.max(0, diff),
            ask: Math.max(0, -diff),
          });
      }
    }
  }
  return best(candidates, (x) => g.cells[x.take[0]].price + (x.give.length ? 1500 : 0));
}
function rescue(g, p) {
  if (canLoan(g, p) && (-p.money >= 650 || owned(g, p.id).some((c) => g.props[c.id].stars)))
    return { type: 'loan' };
  const choices = [];
  for (const c of owned(g, p.id)) {
    const a = g.props[c.id];
    if (canSell(g, p, c))
      choices.push({ type: 'sell', cell: c.id, loss: (rent(g, c) - rent(g, c, a.stars - 1)) / refund(g, c) });
    if (canMortgage(g, p, c))
      choices.push({
        type: 'mortgage',
        cell: c.id,
        loss: rent(g, c) / (c.price / 2) + (full(g, c, p.id) ? 1 : 0),
      });
  }
  return best(choices, (x) => -x.loss) || { type: canLoan(g, p) ? 'loan' : 'surrender' };
}
function decide(g) {
  const p = g.players[actor(g)],
    t = BOT_PERSONALITIES[p.personality];
  const keep = reserve(g, p);
  switch (g.phase) {
    case 'debt':
      return rescue(g, p);
    case 'trade':
      return { type: accepts(g, p) ? 'yes' : 'no' };
    case 'portal':
    case 'target': {
      const cell = best(g.options, (i) => destination(g, p, i));
      if (
        g.phase === 'portal' &&
        destination(g, p, cell) < -600 &&
        p.money > keep + 500 &&
        g.options.length < 6
      )
        return { type: 'extra' };
      return { type: 'pick', cell };
    }
    case 'roll':
      return {
        type:
          p.inJail && p.money > keep + 500 && exposure(g, { ...p, inJail: false }).expected < 450
            ? 'bail'
            : 'roll',
      };
    case 'auction': {
      const c = g.cells[g.auction.cell],
        v = interest(g, p, c);
      const limit = Math.min(p.money - keep * (v.complete ? 0.38 : 0.88), v.value * t.aucMult);
      return {
        type: g.auction.amount <= limit ? 'bid' : 'pass',
        extra: limit - g.auction.amount > 850 ? 500 : limit - g.auction.amount > 450 ? 200 : 0,
      };
    }
    case 'buy': {
      const c = g.cells[p.pos],
        v = interest(g, p, c);
      if (v.complete && p.money < c.price && canLoan(g, p) && p.money + 5000 > c.price + keep * 0.6)
        return { type: 'loan' };
      return { type: p.money >= c.price + keep * (v.complete ? 0.22 : v.block ? 0.6 : 1) ? 'buy' : 'skip' };
    }
    case 'done': {
      const mine = owned(g, p.id);
      const back = mine.filter((c) => g.props[c.id].mortgageTurns && p.money >= releaseCost(c) + keep);
      if (back.length)
        return {
          type: 'release',
          cell: best(
            back,
            (c) =>
              1 / g.props[c.id].mortgageTurns +
              (group(g, c).every((x) => g.props[x.id].owner === p.id) ? 2 : 0),
          ).id,
        };
      const list = mine.filter(
        (c) => canBuild(g, p, c) && p.money >= getBranchCost(g, c) + Math.max(t.buildReserve, keep),
      );
      if (list.length) {
        const c = best(list, (x) => {
          const gain = rent(g, x, g.props[x.id].stars + 1) - rent(g, x);
          const traffic = live(g)
            .filter((q) => q.id !== p.id)
            .reduce((s, q) => s + Math.max(0, 6 - Math.abs(7 - ((x.id + 40 - q.pos) % 40))) / 36, 0);
          return ((gain + 100) * (0.08 + traffic)) / getBranchCost(g, x);
        });
        return { type: 'build', cell: c.id };
      }
      return botOffer(g, p, p.money - keep) || { type: 'end' };
    }
  }
}
function timeoutAction(g) {
  if (g.phase === 'debt') return rescue(g, g.players[actor(g)]);
  if (g.phase === 'target' || g.phase === 'portal') return { type: 'pick', cell: g.options[0] };
  return { type: { roll: 'roll', buy: 'skip', auction: 'pass', trade: 'no', done: 'end' }[g.phase] };
}
function motionTime(g) {
  return g.fx.reduce(
    (n, x) => n + (x.roll ? 730 : x.jump != null ? 480 : Math.min(2450, Math.abs(x.steps) * 129)),
    0,
  );
}
