const RANK_TIERS = [
  { name: 'Новичок', minMmr: 0, color: '#94a3b8' },
  { name: 'Бронза I', minMmr: 850, color: '#cd7f32' },
  { name: 'Бронза II', minMmr: 950, color: '#cd7f32' },
  { name: 'Бронза III', minMmr: 1050, color: '#cd7f32' },
  { name: 'Серебро I', minMmr: 1150, color: '#cbd5e1' },
  { name: 'Серебро II', minMmr: 1250, color: '#cbd5e1' },
  { name: 'Серебро III', minMmr: 1350, color: '#cbd5e1' },
  { name: 'Золото I', minMmr: 1450, color: '#f5b041' },
  { name: 'Золото II', minMmr: 1550, color: '#f5b041' },
  { name: 'Золото III', minMmr: 1650, color: '#f5b041' },
  { name: 'Платина I', minMmr: 1750, color: '#38bdf8' },
  { name: 'Платина II', minMmr: 1850, color: '#38bdf8' },
  { name: 'Платина III', minMmr: 1950, color: '#38bdf8' },
  { name: 'Алмаз', minMmr: 2100, color: '#a855f7' },
  { name: 'Мастер монополий', minMmr: 2300, color: '#ec4899' },
  { name: 'Легенда M1', minMmr: 2550, color: '#f43f5e' },
];

function getRankInfo(profile) {
  if (profile.matchesPlayed < 3) {
    return {
      isCalibrating: true,
      title: `Калибровка (${profile.matchesPlayed}/3)`,
      color: '#94a3b8',
      mmr: profile.mmr,
      progressPct: Math.round((profile.matchesPlayed / 3) * 100),
      nextLabel: `Осталось ${3 - profile.matchesPlayed} матчей до ранга`,
    };
  }
  let tierIdx = 0;
  for (let i = 0; i < RANK_TIERS.length; i++) {
    if (profile.mmr >= RANK_TIERS[i].minMmr) tierIdx = i;
  }
  const cur = RANK_TIERS[tierIdx];
  const next = RANK_TIERS[tierIdx + 1];
  let progressPct = 100;
  let nextLabel = 'Максимальный ранг!';
  if (next) {
    const span = next.minMmr - cur.minMmr;
    progressPct = Math.max(0, Math.min(100, Math.round(((profile.mmr - cur.minMmr) / span) * 100)));
    nextLabel = `До «${next.name}»: ${next.minMmr - profile.mmr} MMR`;
  }
  return {
    isCalibrating: false,
    title: cur.name,
    color: cur.color,
    mmr: profile.mmr,
    progressPct,
    nextLabel,
  };
}

const PROFILE_STORAGE_KEY = 'm1_player_profile_v5';

const ACHIEVEMENTS_CATALOG = [
  {
    id: 'first_monopoly',
    title: 'Монополист',
    desc: 'Соберите полный комплект фирм одной отрасли',
    mmrBonus: 20,
  },
  {
    id: 'auction_shark',
    title: 'Акула аукциона',
    desc: 'Выиграйте торги за предприятие на аукционе',
    mmrBonus: 15,
  },
  { id: 'tycoon_50k', title: 'Олигарх M1', desc: 'Достигните общего капитала 50,000+ в матче', mmrBonus: 30 },
  {
    id: 'soviet_hero',
    title: 'Герой пятилетки',
    desc: 'Одержите победу в режиме «Советская Классика»',
    mmrBonus: 25,
  },
  {
    id: 'debt_survivor',
    title: 'Из пепла',
    desc: 'Выйдите из долга ниже -1,500 и выиграйте партию',
    mmrBonus: 35,
  },
  {
    id: 'jackpot_king',
    title: 'Счастливчик',
    desc: 'Сорвите Джекпот или выиграйте в Спортлото-82',
    mmrBonus: 20,
  },
  {
    id: 'clean_record',
    title: 'Неприкасаемый',
    desc: 'Выиграйте партию ни разу не попав в тюрьму / ОБХСС',
    mmrBonus: 25,
  },
  {
    id: 'skin_collector',
    title: 'Коллекционер брендов',
    desc: 'Соберите 8 или более скинов фирм в инвентаре',
    mmrBonus: 20,
  },
];

function loadPlayerProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.ownedSkins)) {
        if (!Array.isArray(parsed.achievements)) parsed.achievements = [];
        return parsed;
      }
    }
  } catch (e) {}
  // Стартовый профиль: 3 начальных скина в инвентаре
  return {
    mmr: 1000,
    matchesPlayed: 0,
    wins: 0,
    achievements: [],
    ownedSkins: ['sk_skoda', 'sk_viber', 'sk_pizzahut'],
    equippedByCell: {
      5: 'sk_skoda',
      11: 'sk_viber',
      29: 'sk_pizzahut',
    },
  };
}

function savePlayerProfile() {
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(playerProfile));
  } catch (e) {}
}

let playerProfile = loadPlayerProfile();

function rollLootSkin(didWin) {
  // Веса редкости (при победе шанс редких и легендарных значительно выше)
  const weights = didWin
    ? { common: 25, uncommon: 32, rare: 23, mythical: 13, legendary: 7 }
    : { common: 45, uncommon: 30, rare: 15, mythical: 7, legendary: 3 };

  const r = Math.random() * 100;
  let acc = 0;
  let chosenRarity = 'common';
  for (const [rar, w] of Object.entries(weights)) {
    acc += w;
    if (r <= acc) {
      chosenRarity = rar;
      break;
    }
  }

  const unownedOfRarity = SKIN_CATALOG.filter(
    (s) => s.rarity === chosenRarity && !playerProfile.ownedSkins.includes(s.id),
  );
  const allUnowned = SKIN_CATALOG.filter((s) => !playerProfile.ownedSkins.includes(s.id));
  const pool =
    unownedOfRarity.length > 0 ? unownedOfRarity : allUnowned.length > 0 ? allUnowned : SKIN_CATALOG;
  return pool[Math.floor(Math.random() * pool.length)];
}
