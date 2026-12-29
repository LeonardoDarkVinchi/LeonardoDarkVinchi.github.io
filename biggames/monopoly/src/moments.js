// В журнале у каждой вставки свой порядковый номер. Решение о случайном
// событии принимается один раз, в движке стола. Копии на клиентах его не повторяют.
const PLAYS = {
  lucker: ['Лакерный хуесос', 'clover'],
  major: ['Алло, ОБХСС?', 'siren'],
  clown: ['Шапито', 'circus'],
  stonks: ['Мамкин бизнесмен', 'down'],
  salt: ['Солевой завод', 'salt'],
  iq200: ['Гений 200 IQ', 'bulb'],
  eralash: ['Всё!', 'film'],
  fatality: ['Fatality', 'bolt'],
  pressf: ['Помянем', 'candle'],
  curb: ['Титры', 'video'],
  donate: ['Спасибо за донат!', 'bonus'],
  obkhss: ['Проверка ОБХСС', 'siren'],
  five_year_plan: ['Пятилетку в три года!', 'factory'],
  party_rent: ['Партия вас не забудет', 'medal'],
  nationalized: ['Национализация', 'bank'],
};
const TAUNTS = [
  'lucker',
  'major',
  'clown',
  'stonks',
  'salt',
  'iq200',
  'eralash',
  'fatality',
  'pressf',
  'curb',
  'donate',
];
function moment(g, kind, from, to, detail = '', manual = false) {
  const [label, icon] = PLAYS[kind];
  if (kind === 'lucker') to.luckerBadgeTurns = 2;
  const headline = kind === 'lucker' ? 'Сертифицированный лакерный хуесос!' : label;
  log(g, from, headline + ' · ' + to.name, icon);
  const event = g.history[0];
  event.show = { kind, from: from?.id ?? null, to: to.id, detail, manual };
  g.lastMoment = event.seq;
}
function taunt(g, id, kind, target) {
  check(
    g && g.phase !== 'over' && Number.isInteger(id) && g.players[id] && !g.players[id].bankrupt,
    'Вы не участвуете в матче',
  );
  check(TAUNTS.includes(kind), 'Нет такой насмешки');
  check(
    Number.isInteger(target) && g.players[target] && !g.players[target].bankrupt,
    'Выберите участника за столом',
  );
  moment(g, kind, g.players[id], g.players[target], '', true);
}
