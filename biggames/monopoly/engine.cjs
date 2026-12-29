'use strict';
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

module.exports={makeGame,taunt,TAUNTS,act,decide,actor,seconds,timeoutAction,motionTime,cleanName,GAME_MODES,owned,wealth,rent,canBuild,exposure,interest,full,live,travel,drain,ledgerReport,IDEAS,purchasingPower};