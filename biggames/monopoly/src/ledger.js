// Итоговая ведомость живёт в движке стола. Расход учитывается при оплате,
// а не при возникновении долга. История для экрана игры ограничена 128 строками.
const SUM_KEYS = ['firms', 'build', 'rent', 'tax', 'bank', 'deals', 'fees'];
function expense(g, p, category, value) {
  if (g.books && value > 0) g.books.accounts[p.id][category] += value;
}
function openBooks(g) {
  g.books = {
    accounts: g.players.map(() => ({
      ...Object.fromEntries(SUM_KEYS.map((k) => [k, 0])),
      rolls: 0,
      doubles: 0,
      laps: 0,
      auctions: 0,
    })),
    peak: null,
    steps: [],
    interval: 1,
  };
  if (g.mode === 'draft')
    for (const p of g.players) expense(g, p, 'firms', GAME_MODES[g.mode].startCash - p.money);
  traceCapital(g, 0);
}
function traceCapital(g, round, last = false) {
  const b = g.books;
  if (!b || (!last && round % b.interval)) return;
  if (b.steps.length >= 128) {
    b.steps = b.steps.filter((_, idx) => !(idx % 2));
    b.interval *= 2;
  }
  b.steps.push([round, ...g.players.map((p) => wealth(g, p))]);
}
function ledgerReport(g) {
  const amount = (p) => wealth(g, p);
  const caps = g.players.map(amount);
  const totals = Object.fromEntries(
    SUM_KEYS.map((k) => [k, g.books?.accounts.reduce((v, a) => v + a[k], 0) ?? 0]),
  );
  const spent = Object.values(totals).reduce((a, b) => a + b, 0);
  const budgets = {
    start: GAME_MODES[g.mode].startCash * g.players.length,
    total: caps.reduce((a, b) => a + b, 0),
    ...(g.winner == null ? {} : { winner: caps[g.winner] }),
    ...(g.books ? { spent } : {}),
    rent: g.stats.totalRentTurnover,
  };
  const players = g.players.map((p, id) => ({
    id,
    name: p.name,
    net: caps[id],
    cash: p.money,
    debt: p.credit?.repayAmount || 0,
    assets: owned(g, id).length,
    paid: p.paid,
    earned: p.earned,
    bankrupt: p.bankrupt,
    jail: p.wentToJailCount,
    account: g.books?.accounts[id] || null,
  }));
  const order = players
    .slice()
    .sort(
      (a, b) => Number(a.bankrupt) - Number(b.bankrupt) || b.net - a.net || b.cash - a.cash || a.id - b.id,
    );
  return {
    id: g.id,
    mode: g.mode,
    winner: g.winner,
    round: g.round,
    time: g.matchSeconds,
    limit: g.limit,
    players,
    order: order.map((p) => p.id),
    totals,
    budgets,
    stats: { ...g.stats },
    peak: g.books?.peak,
    steps: g.books?.steps || [],
  };
}
// Условные игровые расценки из первой версии. Для дробных цен храним отношение
// целых чисел. В частности, рубль содержит ровно 100 копеек.
const IDEAS = {
  soviet: [
    ['volga', '«Волга» ГАЗ-24', 'автомобилей', 2000, 1, 'Новенькие седаны без очереди в парткоме'],
    ['ice', 'Пломбир', 'стаканчиков', 48, 100, 'По 48 копеек за вафельный стаканчик'],
    ['palm', 'Санаторий «Сочи»', 'путёвок', 350, 1, 'Бархатный сезон на Чёрном море'],
    ['rocket', 'Байконур', 'запусков', 4500, 1, 'Метеоспутники для прогноза погоды'],
    ['dumpling', '«Пельменная»', 'порций', 2, 3, 'Горячие пельмени со сметаной'],
    ['camera', '«Зенит-Е»', 'фотоаппаратов', 180, 1, 'Новые зеркалки для фотокружка'],
    ['metro', 'Метрополитен', 'км путей', 900, 1, 'Скоростная ветка до проходной'],
    ['soda', '«Тархун» и «Байкал»', 'бутылок', 5, 6, 'Газировки на весь район'],
    ['filmstrip', '«Мосфильм»', 'комедий', 3000, 1, 'Полнометражное кино для всей страны'],
    ['ticket', '«Спортлото-82»', 'билетов', 1, 3, 'Проверить удачу в следующем тираже'],
    ['perfume', '«Красная Москва»', 'салонов', 600, 1, 'Открыть сеть фирменных магазинов'],
    ['palace', 'Дворцы культуры', 'зданий', 2500, 1, 'В каждом — кружок авиамоделирования'],
  ],
  standard: [
    ['burger', 'Ресторан', 'заведений', 2800, 1, 'Флагманские рестораны на проспекте'],
    ['flight', 'Первый класс', 'перелётов', 650, 1, 'Через Атлантику с комфортом'],
    ['sports', 'Автопарк', 'седанов', 2200, 1, 'Бизнес-класс последнего поколения'],
    ['gamedev', 'Игровая студия', 'релизов', 3500, 1, 'От прототипа до мирового запуска'],
    ['coffee', 'Эспрессо', 'чашек', 5, 9, 'Для всех гостей бизнес-зала аэропорта'],
    ['bed', 'Люкс в отеле', 'ночей', 1200, 1, 'Президентский номер с видом на город'],
    ['satellite', 'Орбитальная связь', 'спутников', 5000, 1, 'Своя спутниковая сеть'],
    ['burger', 'Банкет на стадионе', 'комбо', 5, 7, 'Бургер и кола каждому зрителю'],
    ['shoe', 'Коллекция обуви', 'пар', 220, 1, 'Лимитированные кроссовки'],
    ['city', 'Пентхаус', 'м²', 450, 1, 'Панорамный вид на клетку «Старт»'],
    ['phone', 'Флагманские модели', 'смартфонов', 850, 1, 'Подарки участникам турнира'],
    ['filmstrip', 'Большая реклама', 'роликов', 4000, 1, 'Съёмки к финалу чемпионата'],
  ],
};
function purchasingPower(amount, idea) {
  const [, , , cost, units] = idea;
  return Math.floor((Math.max(0, amount) * units) / cost);
}
