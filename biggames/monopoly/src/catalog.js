const RARITY_META = {
  common: { name: 'Обычный', bonusPct: 5, color: '#94a3b8' },
  uncommon: { name: 'Необычный', bonusPct: 10, color: '#38bdf8' },
  rare: { name: 'Редкий', bonusPct: 15, color: '#a855f7' },
  mythical: { name: 'Мифический', bonusPct: 22, color: '#ec4899' },
  legendary: { name: 'Легендарный', bonusPct: 30, color: '#f59e0b' },
};

// 30 уникальных скинов для стандартных клеток фирм
const SKIN_CATALOG = [
  // Фастфуд / Рестораны (26: Burger King, 29: KFC)
  { id: 'sk_tacobell', targetCell: 26, name: 'Taco Bell', rarity: 'uncommon' },
  { id: 'sk_subway', targetCell: 26, name: 'Subway', rarity: 'common' },
  { id: 'sk_pizzahut', targetCell: 29, name: 'Pizza Hut', rarity: 'rare' },
  { id: 'sk_blackbear', targetCell: 29, name: 'BlackBear Grill', rarity: 'mythical' },

  // Напитки (16: Coca-Cola, 18: Pepsi, 19: Fanta)
  { id: 'sk_sprite', targetCell: 16, name: 'Sprite', rarity: 'common' },
  { id: 'sk_mtndew', targetCell: 18, name: 'Mountain Dew', rarity: 'rare' },
  { id: 'sk_mirinda', targetCell: 19, name: 'Mirinda', rarity: 'uncommon' },
  { id: 'sk_drpepper', targetCell: 16, name: 'Dr Pepper', rarity: 'legendary' },

  // Автомобили (5: Mercedes, 15: Audi, 25: Ford, 35: Land Rover)
  { id: 'sk_skoda', targetCell: 5, name: 'Škoda', rarity: 'uncommon' },
  { id: 'sk_mazda', targetCell: 15, name: 'Mazda', rarity: 'common' },
  { id: 'sk_infiniti', targetCell: 25, name: 'Infiniti', rarity: 'mythical' },
  { id: 'sk_benefactor', targetCell: 35, name: 'Benefactor', rarity: 'legendary' },

  // Одежда и Парфюмерия (1: Chanel, 3: Hugo Boss, 6: Adidas, 8: Puma, 9: Lacoste)
  { id: 'sk_hm', targetCell: 6, name: 'H&M', rarity: 'mythical' },
  { id: 'sk_prada', targetCell: 1, name: 'Prada', rarity: 'uncommon' },
  { id: 'sk_mulberry', targetCell: 3, name: 'Mulberry', rarity: 'mythical' },
  { id: 'sk_balenciaga', targetCell: 8, name: 'Balenciaga', rarity: 'rare' },
  { id: 'sk_wella', targetCell: 9, name: 'Wella', rarity: 'common' },

  // Веб-сервисы и Разработчики (11: ВК, 12: Rockstar, 13: YouTube, 14: Twitter, 28: Rovio)
  { id: 'sk_viber', targetCell: 11, name: 'Viber', rarity: 'uncommon' },
  { id: 'sk_yt_gold', targetCell: 13, name: 'YouTube Premium', rarity: 'mythical' },
  { id: 'sk_eyefind', targetCell: 14, name: 'Eyefind.info', rarity: 'rare' },
  { id: 'sk_gameon', targetCell: 12, name: 'Game On Studio', rarity: 'mythical' },
  { id: 'sk_zerodmg', targetCell: 28, name: 'Zero Damage', rarity: 'legendary' },

  // Авиалинии и Отели (21: AA, 23: Lufthansa, 24: BA, 31: Holiday Inn, 32: Radisson, 34: Novotel)
  { id: 'sk_airfrance', targetCell: 21, name: 'Air France', rarity: 'rare' },
  { id: 'sk_airbaltic', targetCell: 23, name: 'airBaltic', rarity: 'uncommon' },
  { id: 'sk_ryanair', targetCell: 24, name: 'Ryanair', rarity: 'common' },
  { id: 'sk_sheraton', targetCell: 31, name: 'Sheraton', rarity: 'uncommon' },
  { id: 'sk_hyatt', targetCell: 32, name: 'Hyatt Regency', rarity: 'common' },
  { id: 'sk_serenity', targetCell: 34, name: 'Serenity Suites', rarity: 'legendary' },

  // Электроника (37: Apple, 39: Nokia)
  { id: 'sk_logitech', targetCell: 37, name: 'Logitech G', rarity: 'mythical' },
  { id: 'sk_meizu', targetCell: 39, name: 'Meizu', rarity: 'uncommon' },
];

const GAME_MODES = {
  classic: {
    id: 'classic',
    name: 'Классика',
    shortDesc: 'Классические правила игры.',
    badge: 'Классика M1',
    currency: 'k',
    fullDesc:
      'Классическая экономическая стратегия для 2–4 игроков. Покупайте фирмы одной отрасли, равномерно стройте филиалы, заключайте договоры и побеждайте соперников.',
    startCash: 15000,
    lapBonus: 2000,
    turnTimer: 75,
    mortgageTurns: 15,
    lapStopMin: 46,
    rentTaxStartMin: 61,
    features: [
      ['Старт капитал', '15,000k'],
      ['Таймер хода', '75 сек'],
      ['Срок залога', '15 раундов'],
      ['Постройка', 'Равномерная'],
    ],
  },
  fast: {
    id: 'fast',
    name: 'Быстрая игра',
    shortDesc: 'Третий кубик и дополнительные правила, ускоряющие матч.',
    badge: 'Динамика + 3-й кубик',
    currency: 'k',
    fullDesc:
      'После 7-го раунда в игру вступает третий «Быстрый кубик» с бонусами «Автобус», «Трипл» и «M1». Разрешена неравномерная постройка филиалов до большой звезды!',
    startCash: 17500,
    lapBonus: 2000,
    turnTimer: 45,
    mortgageTurns: 7,
    lapStopMin: 30,
    rentTaxStartMin: 40,
    features: [
      ['Старт капитал', '17,500k'],
      ['Таймер хода', '45 сек'],
      ['Срок залога', '7 раундов'],
      ['3-й кубик', 'После 7 раунда'],
    ],
  },
  soviet: {
    id: 'soviet',
    name: 'Советская классика',
    shortDesc: 'Госплан, советские предприятия и проверка ОБХСС с мигалками.',
    badge: '★ Особый режим СССР',
    currency: ' руб.',
    fullDesc:
      'Легендарные советские бренды (Красная Москва, Жигули, Пломбир 48 коп., Аэрофлот, Электроника), зарплата по ведомости 2,000 руб., Касса взаимопомощи, Спортлото-82, ОБХСС!',
    startCash: 15000,
    lapBonus: 2000,
    turnTimer: 75,
    mortgageTurns: 15,
    lapStopMin: 50,
    rentTaxStartMin: 65,
    features: [
      ['Оклад старта', '15,000 руб.'],
      ['Зарплата круга', '+2,000 руб.'],
      ['Вместо кредита', 'Касса взаимопомощи'],
      ['Вместо тюрьмы', 'Кабинет ОБХСС'],
    ],
  },
  draft: {
    id: 'draft',
    name: 'Расклад',
    shortDesc: 'Быстрая игра на троих, в которой все поля уже раскуплены.',
    badge: '3 игрока • Готовые активы',
    currency: 'k',
    fullDesc:
      'Все 27 фирм распределяются по 3 корзинам на старте из бюджета 25,000k. Мгновенная постройка без лимита «1 в ход», аукцион по истечении залога, «Апокалипсис» в Шансе и обновлённый Портал.',
    startCash: 25000,
    lapBonus: 2000,
    turnTimer: 45,
    mortgageTurns: 7,
    lapStopMin: 30,
    rentTaxStartMin: 40,
    fixedPlayers: 3,
    features: [
      ['Бюджет старта', '25,000k'],
      ['Раздача полей', 'Все 27 фирм'],
      ['Продажа звёзд', '75% цены'],
      ['Апокалипсис', 'В колоде Шанс'],
    ],
  },
  shuffle: {
    id: 'shuffle',
    name: 'Перестановка',
    shortDesc: 'Поля перемешаны, строить можно сразу, без монополии.',
    badge: 'Хаос и свобода',
    currency: 'k',
    fullDesc:
      'Все фирмы на доске перемешиваются случайным образом перед началом партии. Филиалы можно строить на любой купленной фирме сразу, не собирая полный комплект отрасли!',
    startCash: 15000,
    lapBonus: 2000,
    turnTimer: 60,
    mortgageTurns: 15,
    lapStopMin: 46,
    rentTaxStartMin: 61,
    features: [
      ['Старт капитал', '15,000k'],
      ['Поле', 'Перемешано'],
      ['Монополия', 'Не требуется'],
      ['Таймер хода', '60 сек'],
    ],
  },
  retro: {
    id: 'retro',
    name: 'Ретро',
    shortDesc: 'Играйте на поле и по правилам из лета 2015.',
    badge: 'Лето 2015',
    currency: 'k',
    fullDesc:
      'Ностальгический режим 2015 года: без разработчиков игр и аукционов, бессрочный залог, Парк отдыха вместо Джекпота, клетки «Бонус/Штраф» и Круговой налог вместо налога на аренду.',
    startCash: 15000,
    lapBonus: 2000,
    turnTimer: 75,
    mortgageTurns: 999,
    lapStopMin: 60,
    rentTaxStartMin: 999,
    features: [
      ['Старт капитал', '15,000k'],
      ['Залог и аукцион', 'Бессрочно / Нет'],
      ['Вместо Джекпота', 'Парк отдыха'],
      ['Поздняя игра', 'Круговой налог'],
    ],
  },
};

const DICE_SKINS = [
  { id: 'classic', name: 'Классика', previewBg: '#ffffff', previewFg: '#0f172a' },
  { id: 'neon', name: 'Неон', previewBg: '#0f172a', previewFg: '#38bdf8' },
  { id: 'ice', name: 'Лёд', previewBg: '#bae6fd', previewFg: '#0c4a6e' },
  { id: 'avantgarde', name: 'Авангард', previewBg: '#312e81', previewFg: '#fde047' },
  { id: 'lightning', name: 'Молния', previewBg: '#1d4ed8', previewFg: '#ffffff' },
  { id: 'soviet', name: 'Звезда СССР', cls: 'skin-soviet', previewBg: '#dc2626', previewFg: '#fde047' },
];

const INDUSTRIES = {
  perfume: { name: 'Парфюмерия', sovietName: 'Советская парфюмерия', color: '#ec4899', branchCost: 500 },
  clothing: { name: 'Одежда', sovietName: 'Универмаги СССР', color: '#f59e0b', branchCost: 500 },
  web: { name: 'Веб-сервисы', sovietName: 'Культура и пресса', color: '#14b8a6', branchCost: 750 },
  drinks: { name: 'Напитки', sovietName: 'Напитки и сладости', color: '#3b82f6', branchCost: 1000 },
  airlines: { name: 'Авиалинии', sovietName: 'Транспорт СССР', color: '#38bdf8', branchCost: 1250 },
  restaurants: { name: 'Рестораны', sovietName: 'Общепит СССР', color: '#84cc16', branchCost: 1500 },
  hotels: { name: 'Отели', sovietName: 'Санатории и гостиницы', color: '#8b5cf6', branchCost: 1750 },
  electronics: { name: 'Электроника', sovietName: 'Радиотехника и фото', color: '#ef4444', branchCost: 2000 },
  auto: { name: 'Автомобили', sovietName: 'Советский автопром', color: '#64748b', branchCost: 0 },
  gamedev: { name: 'Разработчики игр', sovietName: 'Госфинансы СССР', color: '#6366f1', branchCost: 0 },
};

const BASE_CELLS_TEMPLATE = [
  { id: 0, type: 'start', name: 'Старт' },
  {
    id: 1,
    type: 'firm',
    industry: 'perfume',
    brand: 'chanel',
    name: 'Chanel',
    price: 600,
    rent: [20, 100, 300, 900, 1600, 2500],
  },
  { id: 2, type: 'chance', name: 'Шанс' },
  {
    id: 3,
    type: 'firm',
    industry: 'perfume',
    brand: 'boss',
    name: 'Hugo Boss',
    price: 600,
    rent: [40, 200, 600, 1800, 3200, 4500],
  },
  { id: 4, type: 'tax', name: 'Налог на доход', amount: 2000 },
  {
    id: 5,
    type: 'firm',
    industry: 'auto',
    brand: 'mercedes',
    name: 'Mercedes-Benz',
    price: 2000,
    rent: [250, 500, 1000, 2000],
  },
  {
    id: 6,
    type: 'firm',
    industry: 'clothing',
    brand: 'adidas',
    name: 'Adidas',
    price: 1000,
    rent: [60, 300, 900, 2700, 4000, 5500],
  },
  { id: 7, type: 'chance', name: 'Шанс' },
  {
    id: 8,
    type: 'firm',
    industry: 'clothing',
    brand: 'puma',
    name: 'Puma',
    price: 1000,
    rent: [60, 300, 900, 2700, 4000, 5500],
  },
  {
    id: 9,
    type: 'firm',
    industry: 'clothing',
    brand: 'lacoste',
    name: 'Lacoste',
    price: 1200,
    rent: [80, 400, 1000, 3000, 4500, 6000],
  },
  { id: 10, type: 'jail', name: 'Тюрьма / Посещение' },
  {
    id: 11,
    type: 'firm',
    industry: 'web',
    brand: 'vk',
    name: 'ВКонтакте',
    price: 1400,
    rent: [100, 500, 1500, 4500, 6250, 7500],
  },
  {
    id: 12,
    type: 'firm',
    industry: 'gamedev',
    brand: 'rockstar',
    name: 'Rockstar Games',
    price: 1500,
    rent: [40, 100],
  },
  {
    id: 13,
    type: 'firm',
    industry: 'web',
    brand: 'youtube',
    name: 'YouTube',
    price: 1400,
    rent: [100, 500, 1500, 4500, 6250, 7500],
  },
  {
    id: 14,
    type: 'firm',
    industry: 'web',
    brand: 'twitter',
    name: 'Twitter',
    price: 1600,
    rent: [120, 600, 1800, 5000, 7000, 9000],
  },
  {
    id: 15,
    type: 'firm',
    industry: 'auto',
    brand: 'audi',
    name: 'Audi',
    price: 2000,
    rent: [250, 500, 1000, 2000],
  },
  {
    id: 16,
    type: 'firm',
    industry: 'drinks',
    brand: 'cocacola',
    name: 'Coca-Cola',
    price: 1800,
    rent: [140, 700, 2000, 5500, 7500, 9500],
  },
  { id: 17, type: 'chance', name: 'Шанс' },
  {
    id: 18,
    type: 'firm',
    industry: 'drinks',
    brand: 'pepsi',
    name: 'Pepsi',
    price: 1800,
    rent: [140, 700, 2000, 5500, 7500, 9500],
  },
  {
    id: 19,
    type: 'firm',
    industry: 'drinks',
    brand: 'fanta',
    name: 'Fanta',
    price: 2000,
    rent: [160, 800, 2200, 6000, 8000, 10000],
  },
  { id: 20, type: 'jackpot', name: 'Джекпот' },
  {
    id: 21,
    type: 'firm',
    industry: 'airlines',
    brand: 'aa',
    name: 'American Airlines',
    price: 2200,
    rent: [180, 900, 2500, 7000, 8750, 10500],
  },
  { id: 22, type: 'chance', name: 'Шанс' },
  {
    id: 23,
    type: 'firm',
    industry: 'airlines',
    brand: 'lufthansa',
    name: 'Lufthansa',
    price: 2200,
    rent: [180, 900, 2500, 7000, 8750, 10500],
  },
  {
    id: 24,
    type: 'firm',
    industry: 'airlines',
    brand: 'ba',
    name: 'British Airways',
    price: 2400,
    rent: [200, 1000, 3000, 7500, 9250, 11000],
  },
  {
    id: 25,
    type: 'firm',
    industry: 'auto',
    brand: 'ford',
    name: 'Ford',
    price: 2000,
    rent: [250, 500, 1000, 2000],
  },
  {
    id: 26,
    type: 'firm',
    industry: 'restaurants',
    brand: 'bk',
    name: 'Burger King',
    price: 2600,
    rent: [220, 1100, 3300, 8000, 9750, 11500],
  },
  { id: 27, type: 'portal', name: 'Портал' },
  { id: 28, type: 'firm', industry: 'gamedev', brand: 'rovio', name: 'Rovio', price: 1500, rent: [40, 100] },
  {
    id: 29,
    type: 'firm',
    industry: 'restaurants',
    brand: 'kfc',
    name: 'KFC',
    price: 2800,
    rent: [240, 1200, 3600, 8500, 10250, 12000],
  },
  { id: 30, type: 'police', name: 'Полиция' },
  {
    id: 31,
    type: 'firm',
    industry: 'hotels',
    brand: 'holiday',
    name: 'Holiday Inn',
    price: 3000,
    rent: [260, 1300, 3900, 9000, 11000, 12750],
  },
  {
    id: 32,
    type: 'firm',
    industry: 'hotels',
    brand: 'radisson',
    name: 'Radisson Blu',
    price: 3000,
    rent: [260, 1300, 3900, 9000, 11000, 12750],
  },
  { id: 33, type: 'chance', name: 'Шанс' },
  {
    id: 34,
    type: 'firm',
    industry: 'hotels',
    brand: 'novotel',
    name: 'Novotel',
    price: 3200,
    rent: [280, 1500, 4500, 10000, 12000, 14000],
  },
  {
    id: 35,
    type: 'firm',
    industry: 'auto',
    brand: 'landrover',
    name: 'Land Rover',
    price: 2000,
    rent: [250, 500, 1000, 2000],
  },
  { id: 36, type: 'tax', name: 'Налог на роскошь', amount: 1000 },
  {
    id: 37,
    type: 'firm',
    industry: 'electronics',
    brand: 'apple',
    name: 'Apple',
    price: 3500,
    rent: [350, 1750, 5000, 11000, 13000, 15000],
  },
  { id: 38, type: 'chance', name: 'Шанс' },
  {
    id: 39,
    type: 'firm',
    industry: 'electronics',
    brand: 'nokia',
    name: 'Nokia',
    price: 4000,
    rent: [500, 2000, 6000, 14000, 17000, 20000],
  },
];

// Карта переименования клеток для режима «Советская классика»
const SOVIET_CELL_OVERRIDES = {
  0: { name: 'Зарплата по ведомости' },
  1: { brand: 'red_moscow', name: 'Красная Москва' },
  2: { name: 'Политбюро / Госплан' },
  3: { brand: 'triple_cologne', name: 'Тройной Одеколон' },
  4: { name: 'Взнос в ДОСААФ' },
  5: { brand: 'moskvich', name: 'Москвич' },
  6: { brand: 'gum', name: 'ГУМ' },
  7: { name: 'Профком' },
  8: { brand: 'tsum', name: 'ЦУМ' },
  9: { brand: 'detsky_mir', name: 'Детский Мир' },
  10: { name: 'Кабинет Товарища Майора (ОБХСС)' },
  11: { brand: 'mosfilm', name: 'Мосфильм' },
  12: { brand: 'sberkassa', name: 'Сберкасса' },
  13: { brand: 'soyuzmult', name: 'Союзмультфильм' },
  14: { brand: 'pravda', name: 'Газета «Правда»' },
  15: { brand: 'zhiguli', name: 'Жигули (ВАЗ)' },
  16: { brand: 'baikal', name: 'Байкал' },
  17: { name: 'Политбюро / Госплан' },
  18: { brand: 'tarhun', name: 'Тархун' },
  19: { brand: 'plombir', name: 'Пломбир 48 коп.' },
  20: { name: 'Спортлото-82' },
  21: { brand: 'aeroflot', name: 'Аэрофлот' },
  22: { name: 'Профком' },
  23: { brand: 'transsib', name: 'Транссиб' },
  24: { brand: 'metro', name: 'Метрополитен' },
  25: { brand: 'volga', name: 'Волга (ГАЗ)' },
  26: { brand: 'pelmennaya', name: 'Пельменная' },
  27: { name: 'Агитпоезд' },
  28: { brand: 'gosstrakh', name: 'Госстрах' },
  29: { brand: 'stolovaya', name: 'Столовая №1' },
  30: { name: 'Сигнал от бдительных соседей' },
  31: { brand: 'sochi_san', name: 'Санаторий «Сочи»' },
  32: { brand: 'cosmos_hotel', name: 'Гостиница «Космос»' },
  33: { name: 'Политбюро / Госплан' },
  34: { brand: 'intourist', name: 'Интурист' },
  35: { brand: 'zil', name: 'ЗИЛ' },
  36: { name: 'Партвзносы' },
  37: { brand: 'electronika', name: 'Электроника' },
  38: { name: 'Профком' },
  39: { brand: 'zenit', name: 'Зенит' },
};

const CHANCE_EVENTS = [
  { text: 'Возврат налога! Банк перечисляет вам 500k.', type: 'money', val: 500 },
  { text: 'Вы выиграли турнир по киберспорту! Получите 1,000k.', type: 'money', val: 1000 },
  { text: 'Штраф за нарушение правил дорожного движения: -300k.', type: 'money', val: -300 },
  { text: 'Оплата услуг адвоката: -500k.', type: 'money', val: -500 },
  { text: 'Отправляйтесь на поле «Старт» и получите бонус круга!', type: 'move', target: 0 },
  {
    text: 'Срочная командировка на клетку 39. Если пройдёте «Старт», получите бонус!',
    type: 'move',
    target: 39,
  },
  { text: 'Встреча на клетке 11. Если пройдёте «Старт», получите бонус!', type: 'move', target: 11 },
  { text: 'Вас арестовала Полиция! Отправляйтесь в тюрьму.', type: 'jail' },
  { text: 'Переместитесь на 3 клетки назад.', type: 'rel', steps: -3 },
  {
    text: 'Реконструкция филиалов: заплатите по 250k за каждую обычную звезду и 1,000k за большую.',
    type: 'repair',
    star: 250,
    bigStar: 1000,
  },
  { text: 'День рождения компании! Каждый соперник дарит вам по 250k.', type: 'collectAll', val: 250 },
];

const SOVIET_CHANCE_EVENTS = [
  { text: 'Премия от Профкома за перевыполнение плана! Получите 1,000 руб.', type: 'money', val: 1000 },
  { text: 'Выигрыш по облигации Государственного займа: +500 руб.', type: 'money', val: 500 },
  { text: 'Штраф от дружинников за нарушение тишины: -300 руб.', type: 'money', val: -300 },
  { text: 'Добровольно-принудительная подписка на журнал «Огонёк»: -400 руб.', type: 'money', val: -400 },
  { text: 'Вызов в Кабинет Товарища Майора (ОБХСС) для дачи объяснений!', type: 'jail' },
  { text: 'Путёвка на ВДНХ (клетка 0 — Зарплата по ведомости)!', type: 'move', target: 0 },
  { text: 'Командировка на завод «Зенит» (клетка 39)!', type: 'move', target: 39 },
  {
    text: 'Субботник на всех комбинатах: 250 руб. за малую звезду и 1,000 руб. за большую.',
    type: 'repair',
    star: 250,
    bigStar: 1000,
  },
  {
    text: 'Товарищеская взаимовыручка! Каждый гражданин скидывается вам по 250 руб.',
    type: 'collectAll',
    val: 250,
  },
];

const BOT_PERSONALITIES = {
  shark: {
    id: 'shark',
    name: 'Акула',
    buyReserve: 600,
    aucMult: 1.28,
    buildReserve: 1200,
    desc: 'Активно скупает фирмы и повышает ставки',
  },
  banker: {
    id: 'banker',
    name: 'Банкир',
    buyReserve: 2200,
    aucMult: 1.05,
    buildReserve: 3000,
    desc: 'Держит кэш-резерв и охотится за монополиями',
  },
  adventurer: {
    id: 'adventurer',
    name: 'Авантюрист',
    buyReserve: 900,
    aucMult: 1.18,
    buildReserve: 1800,
    desc: 'Любит рисковать, дорогие отрасли и сделки',
  },
};

function buildCellsForMode(modeId, equipped = {}) {
  let cells = JSON.parse(JSON.stringify(BASE_CELLS_TEMPLATE));

  // Применяем экипированные скины игрока из инвентаря (кроме Советской Классики и Ретро)
  if (modeId !== 'soviet' && modeId !== 'retro') {
    Object.entries(equipped).forEach(([cellIdStr, skinId]) => {
      const cid = parseInt(cellIdStr, 10);
      const sk = SKIN_CATALOG.find((s) => s.id === skinId);
      if (sk && sk.targetCell === cid && cells[cid] && cells[cid].type === 'firm') {
        cells[cid].name = sk.name;
        cells[cid].skinId = sk.id;
        cells[cid].skinRarity = sk.rarity;
        cells[cid].skinBonusPct = RARITY_META[sk.rarity].bonusPct;
      }
    });
  }

  // Режим «Советская классика»
  if (modeId === 'soviet') {
    cells.forEach((c) => {
      const ov = SOVIET_CELL_OVERRIDES[c.id];
      if (ov) {
        if (ov.name) c.name = ov.name;
        if (ov.brand) c.brand = ov.brand;
      }
    });
  }

  // Режим «Ретро» (лето 2015)
  if (modeId === 'retro') {
    cells.forEach((c) => {
      if (c.industry === 'gamedev') {
        if (c.id === 12) {
          c.type = 'bonus';
          c.name = 'Бонус';
          c.amount = 1000;
          delete c.industry;
          delete c.price;
        }
        if (c.id === 28) {
          c.type = 'tax';
          c.name = 'Штраф';
          c.amount = 1000;
          delete c.industry;
          delete c.price;
        }
      }
      if (c.type === 'chance') {
        if ([2, 17, 33].includes(c.id)) {
          c.type = 'bonus';
          c.name = 'Бонус';
          c.amount = 750;
        } else {
          c.type = 'tax';
          c.name = 'Штраф';
          c.amount = 750;
        }
      }
      if (c.type === 'jackpot') {
        c.type = 'park';
        c.name = 'Парк отдыха';
      }
      if (c.type === 'firm') {
        const uniform = {
          perfume: [600, [30, 150, 450, 1200, 2200, 3500]],
          clothing: [1000, [60, 300, 900, 2700, 4000, 5500]],
          web: [1400, [100, 500, 1500, 4500, 6250, 7500]],
          drinks: [1800, [140, 700, 2000, 5500, 7500, 9500]],
          airlines: [2200, [180, 900, 2500, 7000, 8750, 10500]],
          restaurants: [2600, [220, 1100, 3300, 8000, 9750, 11500]],
          hotels: [3000, [260, 1300, 3900, 9000, 11000, 12750]],
          electronics: [3500, [350, 1750, 5000, 11000, 13000, 15000]],
        };
        if (uniform[c.industry]) {
          c.price = uniform[c.industry][0];
          c.rent = uniform[c.industry][1];
        }
      }
    });
  }

  // Режим «Перестановка»: перемешиваем все фирмы случайным образом
  if (modeId === 'shuffle') {
    const firmIndices = [];
    const firmData = [];
    cells.forEach((c, idx) => {
      if (c.type === 'firm') {
        firmIndices.push(idx);
        firmData.push({ ...c });
      }
    });
    for (let i = firmData.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [firmData[i], firmData[j]] = [firmData[j], firmData[i]];
    }
    firmIndices.forEach((cellIdx, i) => {
      const oldId = cells[cellIdx].id;
      cells[cellIdx] = { ...firmData[i], id: oldId };
    });
  }

  return cells;
}

function distributeDraftProperties(game) {
  const basket1Industries = ['clothing', 'web', 'drinks', 'airlines', 'restaurants', 'hotels'];
  const basket2Industries = ['auto', 'gamedev'];
  const basket3Industries = ['perfume', 'electronics'];
  const shuffleArr = shuffled;

  const b1 = shuffleArr(
    game.cells.filter((c) => c.type === 'firm' && basket1Industries.includes(c.industry)),
  );
  const b2 = shuffleArr(
    game.cells.filter((c) => c.type === 'firm' && basket2Industries.includes(c.industry)),
  );
  const b3 = shuffleArr(
    game.cells.filter((c) => c.type === 'firm' && basket3Industries.includes(c.industry)),
  );

  const assignCell = (playerIdx, cell) => {
    game.props[cell.id].owner = playerIdx;
    game.players[playerIdx].money -= cell.price;
  };

  // 17 обычных, 6 специальных и 4 крайних. Каждый получает 5 + 2 + 1,
  // затем последняя тройка выравнивает стартовый запас денег.
  const extra = [...b1.slice(15), b3[3]].sort((a, b) => b.price - a.price);
  for (let i = 0; i < 3; i++) {
    for (const c of [...b1.slice(i * 5, i * 5 + 5), ...b2.slice(i * 2, i * 2 + 2), b3[i]]) assignCell(i, c);
  }
  [...game.players].sort((a, b) => b.money - a.money).forEach((p, i) => assignCell(p.id, extra[i]));
}

function getEffectiveMinutes(game) {
  return Math.floor((game.matchSeconds * game.timeScale) / 60);
}

function getCurrentRentTaxPercent(game) {
  if (game.mode === 'retro') return 0;
  const mins = getEffectiveMinutes(game);
  const startMin = GAME_MODES[game.mode].rentTaxStartMin;
  if (mins < startMin) return 0;
  const steps = Math.floor((mins - startMin) / 10);
  return Math.min(99, 50 + steps * 15);
}

function getCurrentLapEffect(game) {
  const mins = getEffectiveMinutes(game);
  const cfg = GAME_MODES[game.mode];

  if (game.mode === 'retro') {
    if (mins >= 120) return -50000;
    if (mins >= 90) return -10000;
    if (mins >= 60) return -3500;
    return cfg.lapBonus;
  }

  return mins >= cfg.lapStopMin ? 0 : cfg.lapBonus;
}

function getGridCoords(cellId) {
  if (cellId === 0) return { r: 1, c: 1, side: 'corner' };
  if (cellId >= 1 && cellId <= 9) return { r: 1, c: cellId + 1, side: 'top' };
  if (cellId === 10) return { r: 1, c: 11, side: 'corner' };
  if (cellId >= 11 && cellId <= 19) return { r: cellId - 9, c: 11, side: 'right' };
  if (cellId === 20) return { r: 11, c: 11, side: 'corner' };
  if (cellId >= 21 && cellId <= 29) return { r: 11, c: 31 - cellId, side: 'bottom' };
  if (cellId === 30) return { r: 11, c: 1, side: 'corner' };
  return { r: 41 - cellId, c: 1, side: 'left' };
}

function getBranchCost(game, cell) {
  if (game.mode === 'retro') {
    if (cell.industry === 'web') return 1000;
    if (cell.industry === 'airlines') return 1500;
    if (cell.industry === 'hotels') return 2000;
  }
  return INDUSTRIES[cell.industry]?.branchCost || 0;
}
