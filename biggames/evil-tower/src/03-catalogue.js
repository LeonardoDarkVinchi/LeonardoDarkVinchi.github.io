    /* ==================== [MODULE 3: GAME CONTENT & CATALOGS (v4.3)] ==================== */
    EvilTowerModules.Data = (() => {
      const ROMAN_LEVELS = ['0', 'I', 'II', 'III', 'IV', 'V'];
      const STAR_LABELS = ['', '★', '★★', '★★★'];

      const RARITY_CONFIG = {
        common:    { name: 'Обычный',     color: '#9aa7bf', weight: 55,  badge: '○' },
        uncommon:  { name: 'Необычный',   color: '#4cd97b', weight: 25,  badge: '◇' },
        rare:      { name: 'Редкий',      color: '#4da6ff', weight: 13,  badge: '◆' },
        epic:      { name: 'Эпический',   color: '#b86bff', weight: 5,   badge: '★' },
        legendary: { name: 'Легендарный', color: '#f4a836', weight: 1.8, badge: '♛' },
        mythic:    { name: 'Мифический',  color: '#ff4d6d', weight: 0.2, badge: '❖' }
      };

      // 44 Orbiting Constructs (Combat & Support)
      const BASE_MODULES = [
        { id: 'ballista', name: 'Орбитальная баллиста', icon: '🏹', orbitRing: 'outer', rarity: 'common', element: 'physical', baseDmg: 18, rate: 0.68, range: 165, pierce: 2, color: '#d4a359', desc: 'Парящий самострел с пробивными болтами (до 2 целей).' },
        { id: 'rapid_crossbow', name: 'Сфера арбалетов', icon: '🎯', orbitRing: 'outer', rarity: 'common', element: 'physical', baseDmg: 8, rate: 1.85, range: 135, color: '#8ab4f8', desc: 'Скорострельный парящий конструкт одиночного огня.' },
        { id: 'twin_cannon', name: 'Двуствольный дрон', icon: '💣', orbitRing: 'outer', rarity: 'uncommon', element: 'physical', baseDmg: 15, rate: 1.05, range: 145, burst: 2, color: '#b0bec5', desc: 'Выпускает парные ядра по врагам.' },
        { id: 'mortar', name: 'Парящая мортира', icon: '💥', orbitRing: 'outer', rarity: 'uncommon', element: 'fire', baseDmg: 25, rate: 0.44, range: 185, aoe: 32, color: '#ff8a65', desc: 'Навесной огненный обстрел по площади.' },
        { id: 'flamethrower', name: 'Драконья жаровня', icon: '🔥', orbitRing: 'outer', rarity: 'uncommon', element: 'fire', baseDmg: 6, rate: 3.2, range: 95, burn: 4, color: '#ff5722', desc: 'Непрерывный поток пламени и поджог.' },
        { id: 'heavy_cannon', name: 'Обсидиановая пушка', icon: '⚫', orbitRing: 'outer', rarity: 'rare', element: 'physical', baseDmg: 38, rate: 0.36, range: 175, pen: 18, color: '#78909c', desc: 'Тяжёлые ядра, пробивающие латы рыцарей.' },
        { id: 'rocket_pod', name: 'Рой тёмных ракет', icon: '🚀', orbitRing: 'outer', rarity: 'rare', element: 'fire', baseDmg: 20, rate: 0.62, range: 195, aoe: 24, color: '#ff7043', desc: 'Управляемые алхимические снаряды.' },
        { id: 'gatling_turret', name: 'Вихревой пулемёт', icon: '⚙️', orbitRing: 'outer', rarity: 'rare', element: 'physical', baseDmg: 5.5, rate: 3.8, range: 135, color: '#cfd8dc', desc: 'Шквальный град металлических игл.' },
        { id: 'scatter_gun', name: 'Осколочная сфера', icon: '🧨', orbitRing: 'outer', rarity: 'common', element: 'physical', baseDmg: 7, rate: 0.85, range: 105, pellets: 4, color: '#bcaaa4', desc: 'Веер из 4 осколков вблизи башни.' },
        { id: 'disc_launcher', name: 'Метатель дисков', icon: '💿', orbitRing: 'outer', rarity: 'uncommon', element: 'physical', baseDmg: 14, rate: 0.78, range: 150, bounce: 3, color: '#90caf9', desc: 'Лезвия рикошетят между 3 целями.' },
        { id: 'fire_crystal', name: 'Кристалл инферно', icon: '🔺', orbitRing: 'outer', rarity: 'common', element: 'fire', baseDmg: 12, rate: 0.92, range: 145, burn: 6, color: '#ff5252', desc: 'Огненные разряды, поджигающие врагов.' },
        { id: 'ice_obelisk', name: 'Ледяной осколок', icon: '❄️', orbitRing: 'outer', rarity: 'common', element: 'frost', baseDmg: 8, rate: 0.95, range: 145, chill: 0.25, color: '#4dd0e1', desc: 'Замедляет врагов на 25% и готовит к термошоку.' },
        { id: 'lightning_totem', name: 'Сфера грозы', icon: '⚡', orbitRing: 'outer', rarity: 'uncommon', element: 'lightning', baseDmg: 13, rate: 0.84, range: 145, chain: 3, color: '#ffd54f', desc: 'Цепная молния поражает до 3 врагов.' },
        { id: 'void_obelisk', name: 'Обелиск пустоты', icon: '🟣', orbitRing: 'outer', rarity: 'rare', element: 'void', baseDmg: 22, rate: 0.56, range: 155, aoe: 34, color: '#ce93d8', desc: 'Пространственный импульс урона по области.' },
        { id: 'solar_prism', name: 'Призма затмения', icon: '🔆', orbitRing: 'outer', rarity: 'rare', element: 'arcane', baseDmg: 16, rate: 1.15, range: 170, color: '#fff176', desc: 'Фокусированный луч арканной энергии.' },
        { id: 'blood_crystal', name: 'Багровый кристалл', icon: '🩸', orbitRing: 'outer', rarity: 'uncommon', element: 'void', baseDmg: 13, rate: 0.85, range: 140, leech: 0.35, color: '#ef5350', desc: 'Восстанавливает HP цитадели при попаданиях.' },
        { id: 'astral_skull', name: 'Череп-прорицатель', icon: '💀', orbitRing: 'outer', rarity: 'uncommon', element: 'void', baseDmg: 15, rate: 0.82, range: 160, color: '#ba68c8', desc: 'Выпускает самонаводящиеся сгустки скверны.' },
        { id: 'storm_orb', name: 'Шаровая молния', icon: '🌩️', orbitRing: 'outer', rarity: 'rare', element: 'lightning', baseDmg: 19, rate: 0.65, range: 155, chain: 4, color: '#4fc3f7', desc: 'Медленно плывущий разряд с 4 цепями.' },
        { id: 'frost_prism', name: 'Крио-призма', icon: '🧊', orbitRing: 'outer', rarity: 'rare', element: 'frost', baseDmg: 14, rate: 1.05, range: 155, chill: 0.35, color: '#80deea', desc: 'Глубокое обледенение целей.' },
        { id: 'arcane_grimoire', name: 'Парящий гримуар', icon: '📖', orbitRing: 'outer', rarity: 'uncommon', element: 'arcane', baseDmg: 14, rate: 0.96, range: 160, color: '#b39ddb', desc: 'Стреляет руническими страницами.' },
        { id: 'ember_phoenix', name: 'Пепельный феникс', icon: '🦅', orbitRing: 'outer', rarity: 'epic', element: 'fire', baseDmg: 24, rate: 0.75, range: 180, burn: 9, aoe: 26, color: '#ff7043', desc: 'Огненный фамильяр, сжигающий отряды.' },
        { id: 'shadow_blade', name: 'Теневой клинок', icon: '🗡️', orbitRing: 'outer', rarity: 'uncommon', element: 'void', baseDmg: 19, rate: 1.10, range: 115, color: '#9575cd', desc: 'Стремительно рубит прорвавшихся врагов.' },

        // Inner Orbit Support & Defense Constructs
        { id: 'rune_altar', name: 'Рунный спутник', icon: '🔮', orbitRing: 'inner', rarity: 'uncommon', element: 'arcane', buffMagic: 0.14, color: '#ab47bc', desc: '+14% магического урона всем орбитальным сферам.' },
        { id: 'gravity_gen', name: 'Сфера гравитации', icon: '🌀', orbitRing: 'inner', rarity: 'rare', element: 'void', baseDmg: 8, rate: 0.50, range: 150, pull: 24, color: '#7e57c2', desc: 'Периодически стягивает врагов к центру.' },
        { id: 'necro_altar', name: 'Филактерия некроманта', icon: '⚰️', orbitRing: 'inner', rarity: 'rare', element: 'void', summonRate: 7.5, color: '#66bb6a', desc: 'Призывает костяных стражей у подножия.' },
        { id: 'chrono_gen', name: 'Хроно-сфера', icon: '⏳', orbitRing: 'inner', rarity: 'epic', element: 'arcane', buffRate: 0.14, color: '#26c6da', desc: '+14% скорости атаки всех парящих модулей.' },
        { id: 'stone_wall', name: 'Обсидиановый бастион', icon: '🧱', orbitRing: 'inner', rarity: 'common', element: 'physical', bonusHp: 55, bonusArmor: 4, color: '#8d6e63', desc: '+55 макс. HP и +4 брони Цитадели.' },
        { id: 'steel_armor', name: 'Тёмные латы стен', icon: '🛡️', orbitRing: 'inner', rarity: 'uncommon', element: 'physical', bonusArmor: 9, color: '#78909c', desc: '+9 физической брони Цитадели.' },
        { id: 'energy_shield', name: 'Сфера барьера', icon: '💠', orbitRing: 'inner', rarity: 'uncommon', element: 'arcane', bonusShield: 35, color: '#29b6f6', desc: '+35 энергетического щита башни.' },
        { id: 'spiked_walls', name: 'Костяные шипы', icon: '🌵', orbitRing: 'inner', rarity: 'common', element: 'physical', thorns: 8, color: '#a1887f', desc: 'Наносит 8 ответного урона атакующим стены.' },
        { id: 'dmg_reflector', name: 'Зеркало боли', icon: '🪞', orbitRing: 'inner', rarity: 'rare', element: 'arcane', reflectPct: 0.22, color: '#80cbc4', desc: 'Возвращает 22% полученного урона врагам.' },
        { id: 'pulse_gen', name: 'Отталкивающий импульс', icon: '📡', orbitRing: 'inner', rarity: 'uncommon', element: 'lightning', baseDmg: 7, rate: 0.45, range: 95, knockback: 26, color: '#4dd0e1', desc: 'Отбрасывает врагов от стен цитадели.' },
        { id: 'barricades', name: 'Рунные баррикады', icon: '🚧', orbitRing: 'inner', rarity: 'common', element: 'physical', bonusHp: 40, thorns: 4, color: '#9e9d24', desc: '+40 HP и +4 шипов.' },
        { id: 'antimagic_ward', name: 'Печать антимагии', icon: '🧿', orbitRing: 'inner', rarity: 'uncommon', element: 'arcane', magicResist: 18, color: '#5c6bc0', desc: '+18% сопротивления магии Инквизиции.' },
        { id: 'repair_workshop', name: 'Дрон-ремонтник', icon: '🔧', orbitRing: 'inner', rarity: 'common', element: 'physical', regenHp: 0.65, color: '#81c784', desc: 'Восстанавливает 0.65 HP башни в секунду.' },
        { id: 'power_core', name: 'Ядро Первородной Тьмы', icon: '🔋', orbitRing: 'inner', rarity: 'rare', element: 'lightning', buffDmg: 0.14, color: '#ffee58', desc: '+14% ко всему урону башни и модулей.' },
        { id: 'cooling_sys', name: 'Эфирный охладитель', icon: '❄️', orbitRing: 'inner', rarity: 'uncommon', element: 'frost', buffRate: 0.11, color: '#4fc3f7', desc: '+11% скорости атаки модулей.' },
        { id: 'watchtower', name: 'Око Наблюдателя', icon: '👁️', orbitRing: 'inner', rarity: 'common', element: 'arcane', buffRange: 0.14, color: '#aed581', desc: '+14% дальности атаки всех модулей.' },
        { id: 'alchemy_lab', name: 'Алхимический тигель', icon: '⚗️', orbitRing: 'inner', rarity: 'rare', element: 'fire', buffReaction: 0.25, color: '#ba68c8', desc: '+25% урона стихийных реакций и горения.' },
        { id: 'gold_vault', name: 'Алчный сундук', icon: '🪙', orbitRing: 'inner', rarity: 'uncommon', element: 'physical', bonusGold: 0.04, color: '#ffd54f', desc: '+4% шанса выпадения золота из врагов.' },
        { id: 'ammo_depot', name: 'Арканный колчан', icon: '📦', orbitRing: 'inner', rarity: 'common', element: 'physical', buffRate: 0.10, color: '#ffb74d', desc: '+10% скорости атаки модулей.' },
        { id: 'crit_amp', name: 'Линза беспощадности', icon: '🎯', orbitRing: 'inner', rarity: 'rare', element: 'arcane', bonusCrit: 0.08, color: '#ff8a80', desc: '+8% шанса критического удара.' },
        { id: 'mech_defender', name: 'Голем-страж', icon: '🤖', orbitRing: 'inner', rarity: 'uncommon', element: 'physical', baseDmg: 15, rate: 1.0, range: 75, color: '#90a4ae', desc: 'Ближний защитник, бьющий врагов у стен.' },
        { id: 'combat_drone', name: 'Штурмовой беспилотник', icon: '🛸', orbitRing: 'outer', rarity: 'uncommon', element: 'lightning', baseDmg: 11, rate: 1.35, range: 165, color: '#4db6ac', desc: 'Манёвренный дрон с плазменным импульсом.' }
      ];

      // 45 Evolution Recipes unlocked at Rank III+ (with unique ★★★ Star Passives)
      const FUSION_RECIPES = [
        { id: 'thunder_ballista', a: 'ballista', b: 'lightning_totem', name: 'Громовая баллиста', icon: '⚡🏹', rarity: 'epic', element: 'lightning', baseDmg: 42, rate: 0.90, range: 190, pierce: 3, chain: 3, color: '#ffe066', desc: 'Пробивающие стрелы, порождающие цепные молнии.', star3Passive: 'ball_lightning_crit', star3Desc: '★★★: Каждый 3-й крит призывает шаровую молнию по области!' },
        { id: 'napalm_destroyer', a: 'mortar', b: 'flamethrower', name: 'Напалмовый разрушитель', icon: '🔥💣', rarity: 'epic', element: 'fire', baseDmg: 52, rate: 0.65, range: 195, aoe: 42, burn: 10, color: '#ff6d00', desc: 'Огненные залпы по площади с мощным горением.', star3Passive: 'napalm_pools', star3Desc: '★★★: Взрывы оставляют лужи напалма и удваивают урон горения!' },
        { id: 'cryo_artillery', a: 'ice_obelisk', b: 'heavy_cannon', name: 'Криоартиллерия', icon: '❄️⚫', rarity: 'epic', element: 'frost', baseDmg: 68, rate: 0.52, range: 190, aoe: 34, chill: 0.45, color: '#40c4ff', desc: 'Тяжёлые ледяные снаряды с глубокой заморозкой.', star3Passive: 'glacial_shatter', star3Desc: '★★★: Раскалывает замороженных врагов (+40% урона по целям в холоде)!' },
        { id: 'iron_porcupine', a: 'steel_armor', b: 'spiked_walls', name: 'Железный дикобраз', icon: '🦔🛡️', rarity: 'rare', element: 'physical', bonusArmor: 16, thorns: 24, bonusHp: 60, color: '#b0bec5', desc: 'Мощная броня и смертоносные шипы на стенах.', star3Passive: 'quill_volley', star3Desc: '★★★: При ударе по стенам выпускает веер стальных игл во все стороны!' },
        { id: 'living_heart', a: 'repair_workshop', b: 'blood_crystal', name: 'Живое сердце цитадели', icon: '💓🩸', rarity: 'epic', element: 'void', baseDmg: 24, rate: 1.0, range: 155, regenHp: 1.5, leech: 0.6, color: '#ff5252', desc: 'Ремонт и вампиризм объединены в единый пульс.', star3Passive: 'crimson_overheal', star3Desc: '★★★: Избыточный вампиризм заряжает энергетический щит башни!' },
        { id: 'singularity_cannon', a: 'gravity_gen', b: 'mortar', name: 'Пушка сингулярности', icon: '🌌💣', rarity: 'legendary', element: 'void', baseDmg: 58, rate: 0.55, range: 195, aoe: 48, pull: 36, color: '#d500f9', desc: 'Стягивает отряды в точку взрыва.', star3Passive: 'event_horizon', star3Desc: '★★★: Каждые 4 выстрела создают чёрную дыру с 2.5x уроном!' },
        { id: 'thunder_reactor', a: 'power_core', b: 'lightning_totem', name: 'Реактор грома', icon: '🔋⚡', rarity: 'epic', element: 'lightning', baseDmg: 34, rate: 1.15, range: 175, chain: 5, buffDmg: 0.22, color: '#ffd740', desc: 'Усиливает урон башни и бьёт 5 цепями молний.', star3Passive: 'static_overload', star3Desc: '★★★: Аура урона удваивается, а цепи молний бьют до 8 целей!' },
        { id: 'eternal_gatling', a: 'cooling_sys', b: 'gatling_turret', name: 'Вечный пулемёт', icon: '❄️⚙️', rarity: 'epic', element: 'physical', baseDmg: 13, rate: 5.5, range: 160, color: '#80deea', desc: 'Непрерывный шквал снарядов без перегрева.', star3Passive: 'hyper_barrage', star3Desc: '★★★: Каждая 10-я пуля пробивает насквозь и наносит 300% крит!' },
        { id: 'gates_of_dead', a: 'necro_altar', b: 'astral_skull', name: 'Врата мёртвых', icon: '💀⚰️', rarity: 'epic', element: 'void', baseDmg: 28, rate: 1.0, range: 170, summonRate: 4.5, color: '#69f0ae', desc: 'Призывает армию скелетов и бьёт черепами.', star3Passive: 'lich_commander', star3Desc: '★★★: Призывает удвоенное число костяных стражей с взрывом при гибели!' },
        { id: 'solar_spear', a: 'solar_prism', b: 'fire_crystal', name: 'Солнечное копьё', icon: '☀️🔺', rarity: 'epic', element: 'fire', baseDmg: 44, rate: 1.35, range: 195, burn: 9, color: '#ffab40', desc: 'Испепеляющий луч тёмного солнца.', star3Passive: 'sun_pierce', star3Desc: '★★★: Лучи пробивают до 3 врагов насквозь с мгновенным поджогом!' },
        { id: 'time_rift', a: 'chrono_gen', b: 'rapid_crossbow', name: 'Разрыв времени', icon: '⏳🎯', rarity: 'legendary', element: 'arcane', baseDmg: 22, rate: 3.4, range: 175, buffRate: 0.22, color: '#18ffff', desc: 'Ускоряет время вокруг башни и осыпает стрелами.', star3Passive: 'temporal_echo', star3Desc: '★★★: Каждый выстрел с шансом 35% выпускает второй снаряд!' },
        { id: 'mirror_bastion', a: 'energy_shield', b: 'dmg_reflector', name: 'Зеркальный бастион', icon: '💠🪞', rarity: 'epic', element: 'arcane', bonusShield: 75, reflectPct: 0.45, color: '#64ffda', desc: 'Мощный щит, отражающий 45% урона.', star3Passive: 'prism_nova', star3Desc: '★★★: При попадании по щиту выпускает отражающий арканный импульс!' },
        { id: 'sky_arsenal', a: 'combat_drone', b: 'rocket_pod', name: 'Воздушный арсенал', icon: '🛸🚀', rarity: 'epic', element: 'fire', baseDmg: 38, rate: 1.05, range: 205, aoe: 32, color: '#ff6e40', desc: 'Эскадрилья ракетных дронов.', star3Passive: 'micro_swarm', star3Desc: '★★★: Выпускает залп из 3 самонаводящихся микроракет за выстрел!' },
        { id: 'abyss_heart', a: 'void_obelisk', b: 'gravity_gen', name: 'Сердце бездны', icon: '🟣🌀', rarity: 'legendary', element: 'void', baseDmg: 48, rate: 0.72, range: 185, aoe: 46, pull: 34, color: '#ea80fc', desc: 'Чёрная дыра, разрывающая врагов в пустоте.', star3Passive: 'void_annihilation', star3Desc: '★★★: Мгновенно казнит обычных врагов ниже 15% HP!' },
        { id: 'farsight_ballista', a: 'ballista', b: 'watchtower', name: 'Око Дальнозора', icon: '👁️🏹', rarity: 'rare', element: 'physical', baseDmg: 40, rate: 0.85, range: 235, pierce: 3, buffRange: 0.20, color: '#c5e1a5', desc: 'Сверхдальние выстрелы по магам и лучникам.', star3Passive: 'sniper_mark', star3Desc: '★★★: Урон возрастает до +60% в зависимости от дистанции до цели!' },
        { id: 'ice_fan', a: 'scatter_gun', b: 'ice_obelisk', name: 'Ледяной веер', icon: '❄️🧨', rarity: 'rare', element: 'frost', baseDmg: 17, rate: 1.15, range: 130, pellets: 5, chill: 0.40, color: '#84ffff', desc: 'Залп из 5 ледяных игл по толпе.', star3Passive: 'blizzard_fan', star3Desc: '★★★: Выпускает 8 ледяных игл с шансом 20% заморозить на 0,85 с!' },
        { id: 'thunder_salvo', a: 'twin_cannon', b: 'ammo_depot', name: 'Громовой залп', icon: '📦💣', rarity: 'rare', element: 'physical', baseDmg: 32, rate: 1.55, range: 165, burst: 2, color: '#ffd180', desc: 'Скорострельные двойные залпы тяжёлых ядер.', star3Passive: 'quad_cannon', star3Desc: '★★★: Залп увеличивается до 4 тяжёлых ядер!' },
        { id: 'titan_breaker', a: 'heavy_cannon', b: 'crit_amp', name: 'Крушитель титанов', icon: '🎯⚫', rarity: 'legendary', element: 'physical', baseDmg: 82, rate: 0.50, range: 190, pen: 30, bonusCrit: 0.14, color: '#ff8a80', desc: 'Сокрушительные криты против боссов и танков.', star3Passive: 'boss_slayer', star3Desc: '★★★: Наносит +75% бонусного урона боссам и элитным командирам!' },
        { id: 'alchemical_flame', a: 'flamethrower', b: 'alchemy_lab', name: 'Алхимическое пламя', icon: '⚗️🔥', rarity: 'epic', element: 'fire', baseDmg: 16, rate: 3.8, range: 125, burn: 12, buffReaction: 0.35, color: '#e040fb', desc: 'Греческий огонь, усиливающий все реакции.', star3Passive: 'wildfire_spread', star3Desc: '★★★: Горение перекидывается на соседних врагов!' },
        { id: 'fortress_ring', a: 'stone_wall', b: 'barricades', name: 'Кольцо цитадели', icon: '🧱🚧', rarity: 'rare', element: 'physical', bonusHp: 135, bonusArmor: 8, thorns: 10, color: '#bcaaa4', desc: 'Неприступная внешняя оборона башни.', star3Passive: 'bastion_regen', star3Desc: '★★★: Восстанавливает 1.5% HP цитадели каждые 3 секунды!' },
        { id: 'seal_of_silence', a: 'antimagic_ward', b: 'rune_altar', name: 'Печать тишины', icon: '🧿🔮', rarity: 'epic', element: 'arcane', magicResist: 35, buffMagic: 0.24, color: '#7c4dff', desc: 'Подавляет магию Ордена и усиливает Тьму.', star3Passive: 'null_field', star3Desc: '★★★: Каждые 5с посылает волну безмолвия, оглушающую магов и клириков!' },
        { id: 'citadel_guardian', a: 'mech_defender', b: 'repair_workshop', name: 'Хранитель цитадели', icon: '🤖🔧', rarity: 'rare', element: 'physical', baseDmg: 32, rate: 1.35, range: 95, regenHp: 1.1, color: '#a5d6a7', desc: 'Боевой голем, чинящий стены в бою.', star3Passive: 'seismic_slam', star3Desc: '★★★: Удары голема сотрясают землю по площади и отбрасывают врагов!' },
        { id: 'aegis_sphere', a: 'energy_shield', b: 'power_core', name: 'Сфера Эгиды', icon: '💠🔋', rarity: 'epic', element: 'arcane', bonusShield: 85, buffDmg: 0.20, color: '#40c4ff', desc: 'Энергетический купол с усилением атаки.', star3Passive: 'shield_surge', star3Desc: '★★★: Пока щит активен, урон всех сфер увеличен ещё на +20%!' },
        { id: 'blood_vortex', a: 'disc_launcher', b: 'crit_amp', name: 'Кровавый вихрь', icon: '💿🎯', rarity: 'epic', element: 'physical', baseDmg: 32, rate: 1.15, range: 175, bounce: 5, bonusCrit: 0.12, color: '#ff5252', desc: 'Критические рикошеты по 5 целям.', star3Passive: 'crimson_blades', star3Desc: '★★★: Диски совершают до 8 рикошетов и вызывают кровотечение на 3 с!' },
        { id: 'watch_treasury', a: 'gold_vault', b: 'watchtower', name: 'Сокровищница дозора', icon: '🪙👁️', rarity: 'rare', element: 'physical', bonusGold: 0.08, buffRange: 0.18, color: '#ffd740', desc: '+8% шанса золота и +18% дальности.', star3Passive: 'golden_rain', star3Desc: '★★★: Убийства дают +2 дополнительного металлолома и удвоенный шанс монет!' },
        { id: 'crimson_legion', a: 'blood_crystal', b: 'necro_altar', name: 'Багровый легион', icon: '🩸⚰️', rarity: 'epic', element: 'void', baseDmg: 26, rate: 0.95, range: 160, leech: 0.5, summonRate: 5.0, color: '#ff1744', desc: 'Кровавые скелеты, исцеляющие башню.', star3Passive: 'vampire_lords', star3Desc: '★★★: Призванные стражи исцеляют башню при каждом ударе!' },
        { id: 'beacon_light', a: 'solar_prism', b: 'rune_altar', name: 'Светоч Бездны', icon: '🔆🔮', rarity: 'epic', element: 'arcane', baseDmg: 36, rate: 1.35, range: 190, buffMagic: 0.22, color: '#ea80fc', desc: 'Арканный луч и аура магии.', star3Passive: 'astral_convergence', star3Desc: '★★★: Каждые 4 выстрела вызывают арканный взрыв по площади!' },
        { id: 'permafrost', a: 'cooling_sys', b: 'ice_obelisk', name: 'Вечная мерзлота', icon: '❄️🧊', rarity: 'epic', element: 'frost', baseDmg: 24, rate: 1.45, range: 175, chill: 0.48, buffRate: 0.16, color: '#80d8ff', desc: 'Ледяной шторм, замедляющий врагов почти вдвое.', star3Passive: 'deep_freeze', star3Desc: '★★★: Замораживает цели на 1.2с при каждом 4-м попадании!' },
        { id: 'astral_hydra', a: 'arcane_grimoire', b: 'storm_orb', name: 'Астральная Гидра', icon: '📖🌩️', rarity: 'legendary', element: 'lightning', baseDmg: 34, rate: 1.30, range: 185, chain: 5, color: '#82b1ff', desc: 'Трёхглавый гримуар молний.', star3Passive: 'hydra_heads', star3Desc: '★★★: Выпускает сразу 3 грозовые сферы за залп!' },
        { id: 'immortal_phoenix', a: 'ember_phoenix', b: 'blood_crystal', name: 'Гримуар Феникса', icon: '🦅🩸', rarity: 'legendary', element: 'fire', baseDmg: 46, rate: 0.95, range: 195, burn: 14, aoe: 36, leech: 0.5, color: '#ff9100', desc: 'Возрождающее пламя, сжигающее врагов и лечащее башню.', star3Passive: 'phoenix_rebirth', star3Desc: '★★★: Огненные взрывы исцеляют цитадель на 4 HP за каждого задетого врага!' },
        { id: 'plasma_maelstrom', a: 'fire_crystal', b: 'lightning_totem', name: 'Плазменный водоворот', icon: '🔺⚡', rarity: 'epic', element: 'lightning', baseDmg: 32, rate: 1.15, range: 170, chain: 4, burn: 8, color: '#ff80ab', desc: 'Мгновенно запускает плазменные реакции.', star3Passive: 'plasma_storm', star3Desc: '★★★: Вызывает плазменный вихрь при каждом попадании!' },
        { id: 'time_glacier', a: 'chrono_gen', b: 'frost_prism', name: 'Ледник Времени', icon: '⏳🧊', rarity: 'legendary', element: 'frost', baseDmg: 32, rate: 1.45, range: 185, chill: 0.52, buffRate: 0.22, color: '#84ffff', desc: 'Замораживает врагов и ускоряет союзников.', star3Passive: 'stasis_nova', star3Desc: '★★★: Замедляет врагов на 65% и ускоряет орбиту ещё на +15%!' },
        { id: 'phantom_reaper', a: 'shadow_blade', b: 'disc_launcher', name: 'Призрачный жнец', icon: '🗡️💿', rarity: 'epic', element: 'void', baseDmg: 38, rate: 1.35, range: 165, bounce: 4, color: '#b388ff', desc: 'Теневые клинки с рикошетом.', star3Passive: 'shadow_clone', star3Desc: '★★★: Выпускает парные теневые клинки с 6 рикошетами!' },
        { id: 'void_monolith', a: 'void_obelisk', b: 'astral_skull', name: 'Монолит Бездны', icon: '🟣💀', rarity: 'epic', element: 'void', baseDmg: 44, rate: 0.85, range: 185, aoe: 38, color: '#ce93d8', desc: 'Залпы черепов с взрывами пустоты.', star3Passive: 'abyss_eruption', star3Desc: '★★★: Увеличивает радиус взрыва пустоты на +50%!' },
        { id: 'storm_bastion', a: 'pulse_gen', b: 'storm_orb', name: 'Грозовой бастион', icon: '📡🌩️', rarity: 'epic', element: 'lightning', baseDmg: 30, rate: 0.95, range: 165, chain: 4, knockback: 32, color: '#4fc3f7', desc: 'Отбрасывает врагов электрическими волнами.', star3Passive: 'thunder_repulse', star3Desc: '★★★: Отбрасывает врагов вдвое дальше и оглушает на 0.8с!' },
        { id: 'arcane_nexus', a: 'arcane_grimoire', b: 'rune_altar', name: 'Арканный Нексус', icon: '📖🔮', rarity: 'epic', element: 'arcane', baseDmg: 32, rate: 1.30, range: 185, buffMagic: 0.25, color: '#d1c4e9', desc: 'Вершина рунической магии Цитадели.', star3Passive: 'nexus_harmony', star3Desc: '★★★: Повышает магический урон всех сфер ещё на +20% и приток маны на +3/с!' },
        { id: 'storm_crossbow', a: 'rapid_crossbow', b: 'lightning_totem', name: 'Штормовой самострел', icon: '🎯⚡', rarity: 'rare', element: 'lightning', baseDmg: 18, rate: 2.35, range: 165, chain: 2, color: '#80d8ff', desc: 'Скорострельные болты с цепным разрядом.', star3Passive: 'arc_stream', star3Desc: '★★★: Каждые 3 болта запускают 4-звенную цепную молнию!' },
        { id: 'frost_mortar', a: 'mortar', b: 'ice_obelisk', name: 'Ледяная мортира', icon: '💣❄️', rarity: 'epic', element: 'frost', baseDmg: 42, rate: 0.56, range: 195, aoe: 38, chill: 0.42, color: '#84ffff', desc: 'Накрывает отряды градом ледяных осколков.', star3Passive: 'hail_storm', star3Desc: '★★★: Создаёт ледяную зону на 4 с. Внутри враги замедлены на 50%!' },
        { id: 'void_barrage', a: 'rocket_pod', b: 'void_obelisk', name: 'Залп Пустоты', icon: '🚀🟣', rarity: 'epic', element: 'void', baseDmg: 36, rate: 0.78, range: 205, aoe: 34, color: '#ea80fc', desc: 'Ракеты тёмной материи с пространственным взрывом.', star3Passive: 'rift_missiles', star3Desc: '★★★: Выпускает 2 ракеты пустоты за выстрел!' },
        { id: 'hellfire_gatling', a: 'gatling_turret', b: 'fire_crystal', name: 'Адский пулемёт', icon: '⚙️🔺', rarity: 'epic', element: 'fire', baseDmg: 12, rate: 4.4, range: 155, burn: 7, color: '#ff6e40', desc: 'Раскалённый шквал пуль, поджигающий цели.', star3Passive: 'incinerator', star3Desc: '★★★: Каждая 6-я пуля взрывается огненным шаром!' },
        { id: 'dragons_breath', a: 'scatter_gun', b: 'flamethrower', name: 'Дыхание Дракона', icon: '🧨🔥', rarity: 'rare', element: 'fire', baseDmg: 15, rate: 1.25, range: 125, pellets: 5, burn: 8, color: '#ff5252', desc: 'Широкий огненный веер на ближней дистанции.', star3Passive: 'wyrm_roar', star3Desc: '★★★: 8 огненных снарядов с отбрасыванием!' },
        { id: 'arc_sawblade', a: 'disc_launcher', b: 'lightning_totem', name: 'Дуговой дискомет', icon: '💿⚡', rarity: 'epic', element: 'lightning', baseDmg: 28, rate: 1.05, range: 170, bounce: 4, chain: 2, color: '#ffd740', desc: 'Наэлектризованные лезвия с рикошетом и молнией.', star3Passive: 'tesla_discs', star3Desc: '★★★: Каждый рикошет бьёт молнией по соседним врагам!' },
        { id: 'sunfire_avatar', a: 'ember_phoenix', b: 'solar_prism', name: 'Аватар Затмения', icon: '🦅🔆', rarity: 'legendary', element: 'fire', baseDmg: 52, rate: 1.15, range: 205, aoe: 34, burn: 14, color: '#ffab40', desc: 'Испепеляющий феникс солнечного пламени.', star3Passive: 'eclipse_flare', star3Desc: '★★★: Поражает врагов двойным солнечным лучом с взрывом!' },
        { id: 'vampire_fang', a: 'shadow_blade', b: 'blood_crystal', name: 'Клык Вампира', icon: '🗡️🩸', rarity: 'epic', element: 'void', baseDmg: 34, rate: 1.45, range: 135, leech: 0.75, color: '#ff1744', desc: 'Стремительные удары, вытягивающие жизнь для башни.', star3Passive: 'blood_frenzy', star3Desc: '★★★: Удваивает вампиризм и скорость атаки вблизи стен!' },
        { id: 'chronos_swarm', a: 'combat_drone', b: 'chrono_gen', name: 'Рой Хроноса', icon: '🛸⏳', rarity: 'legendary', element: 'arcane', baseDmg: 24, rate: 2.20, range: 185, buffRate: 0.18, color: '#18ffff', desc: 'Сверхбыстрые дроны, ускоряющие всю орбиту.', star3Passive: 'swarm_hive', star3Desc: '★★★: Запускает парные дроны и даёт +25% скорости орбиты!' }
      ];

      // 9 Mythic Rank IV Cataclysm Fusions (Rank III+ Evolution + Rank III Base Module -> Orbital Colossus!)
      const MYTHIC_FUSIONS = [
        { id: 'eye_of_doomsday', evo: 'solar_spear', base: 'watchtower', name: 'Око Судного Дня', icon: '👁️☀️', rarity: 'mythic', element: 'fire', baseDmg: 115, rate: 1.45, range: 240, pierce: 4, aoe: 42, burn: 18, buffRange: 0.25, color: '#ff4d6d', desc: 'КОЛОСС IV РАНГА: Испепеляющий солнечный луч всевидящего ока, прожигающий строй насквозь.' },
        { id: 'heart_of_supernova', evo: 'singularity_cannon', base: 'fire_crystal', name: 'Сердце Сверхновой', icon: '🌟🌌', rarity: 'mythic', element: 'void', baseDmg: 135, rate: 0.72, range: 215, aoe: 64, pull: 48, burn: 16, color: '#ff80ab', desc: 'КОЛОСС IV РАНГА: Стягивает целые легионы в сингулярность и взрывает сверхновой звездой.' },
        { id: 'sovereign_of_tempests', evo: 'thunder_ballista', base: 'storm_orb', name: 'Владыка Бури и Небес', icon: '⛈️🏹', rarity: 'mythic', element: 'lightning', baseDmg: 96, rate: 1.25, range: 215, pierce: 4, chain: 7, color: '#4fc3f7', desc: 'КОЛОСС IV РАНГА: Грозовые копья с 7 цепными молниями и небесными разрядами.' },
        { id: 'absolute_zero_colossus', evo: 'cryo_artillery', base: 'frost_prism', name: 'Абсолютный Ноль', icon: '💠❄️', rarity: 'mythic', element: 'frost', baseDmg: 128, rate: 0.78, range: 210, aoe: 52, chill: 0.65, color: '#84ffff', desc: 'КОЛОСС IV РАНГА: Снаряды вечного холода, замораживающие и раскалывающие орды Ордена.' },
        { id: 'throne_of_necropolis', evo: 'gates_of_dead', base: 'necro_altar', name: 'Трон Некрополиса', icon: '👑💀', rarity: 'mythic', element: 'void', baseDmg: 74, rate: 1.35, range: 195, summonRate: 2.8, aoe: 34, color: '#69f0ae', desc: 'КОЛОСС IV РАНГА: Непрерывно призывает легион рыцарей смерти и залпы черепов Бездны.' },
        { id: 'abyss_unbreakable', evo: 'mirror_bastion', base: 'stone_wall', name: 'Несокрушимый Бастион Бездны', icon: '🏰🪞', rarity: 'mythic', element: 'arcane', bonusHp: 260, bonusArmor: 24, bonusShield: 160, reflectPct: 0.65, color: '#64ffda', desc: 'КОЛОСС IV РАНГА: Титанический барьер Цитадели, отражающий 65% вражеского урона.' },
        { id: 'chrono_singularity', evo: 'time_rift', base: 'chrono_gen', name: 'Хроно-Сингулярность', icon: '⏳🌀', rarity: 'mythic', element: 'arcane', baseDmg: 54, rate: 4.5, range: 205, buffRate: 0.38, color: '#18ffff', desc: 'КОЛОСС IV РАНГА: Искривляет время вокруг шпиля (+38% скорости всей орбиты) и осыпает арканой.' },
        { id: 'soul_devourer', evo: 'living_heart', base: 'blood_crystal', name: 'Пожиратель Душ', icon: '🩸❤️‍🔥', rarity: 'mythic', element: 'void', baseDmg: 68, rate: 1.45, range: 185, regenHp: 3.5, leech: 1.6, color: '#ff1744', desc: 'КОЛОСС IV РАНГА: Вытягивает жизненную силу из каждого врага для исцеления Цитадели.' },
        { id: 'primordial_archon', evo: 'arcane_nexus', base: 'power_core', name: 'Первородный Архонт', icon: '🔮⚡', rarity: 'mythic', element: 'arcane', baseDmg: 82, rate: 1.55, range: 210, buffMagic: 0.42, buffDmg: 0.30, chain: 4, color: '#ea80fc', desc: 'КОЛОСС IV РАНГА: Воплощение Первородного Кристалла, многократно усиливающее всю армию сфер.' }
      ];

      // 3 Archmage Relic Slots (Мантия Шпиля, Фолиант Бездны, Перстень Орбиты)
      const RELIC_SLOTS = {
        mantle: { id: 'mantle', name: 'Мантия Шпиля', icon: '🧥', desc: 'Усиливает энергетический щит, сопротивление магии Инквизиции и регенерацию стен.' },
        tome:   { id: 'tome',   name: 'Фолиант Бездны', icon: '📕', desc: 'Модифицирует активные заклинания Мурдольфа и усиливает магию.' },
        ring:   { id: 'ring',   name: 'Перстень Орбиты', icon: '💍', desc: 'Ускоряет вращение сфер, повышает шанс крита и усиливает ауры внутренних модулей.' }
      };

      const RELIC_BASE_TEMPLATES = [
        { templateId: 'mantle_obsidian', slot: 'mantle', name: 'Мантия Обсидианового Стража', icon: '🧥', baseStats: { bonusShield: 45, magicResist: 12, regenHp: 0.8 }, effectDesc: '+45 Энергощит, +12% Сопр. магии, +0.8 HP/с' },
        { templateId: 'mantle_aegis', slot: 'mantle', name: 'Покров Арканной Эгиды', icon: '🛡️', baseStats: { bonusShield: 75, magicResist: 18, regenHp: 0.4 }, effectDesc: '+75 Энергощит, +18% Сопр. магии, +0.4 HP/с' },
        { templateId: 'mantle_immortal', slot: 'mantle', name: 'Риза Бессмертного Шпиля', icon: '👑', baseStats: { bonusShield: 55, magicResist: 15, regenHp: 1.6 }, effectDesc: '+55 Энергощит, +15% Сопр. магии, +1.6 HP/с' },
        { templateId: 'tome_meteors', slot: 'tome', name: 'Гримуар Падающих Звёзд', icon: '☄️', baseStats: { extraMeteors: 2, magicDmg: 0.14 }, effectDesc: '+2 метеора к Метеоритному дождю, +14% урона магии' },
        { templateId: 'tome_darkness', slot: 'tome', name: 'Кодекс Расширения Тьмы', icon: '🌑', baseStats: { novaRadiusMult: 1.35, magicDmg: 0.16 }, effectDesc: '+35% радиуса Кольца Тьмы, +16% урона магии' },
        { templateId: 'tome_tempest', slot: 'tome', name: 'Скрижаль Грозового Разлома', icon: '⚡', baseStats: { chainTargetsBonus: 4, stasisBonusSec: 1.5, magicDmg: 0.12 }, effectDesc: '+4 цели Цепного катаклизма, +1.5с Стазиса, +12% магии' },
        { templateId: 'ring_vortex', slot: 'ring', name: 'Кольцо Вихревого Потока', icon: '💍', baseStats: { orbitSpinMult: 0.25, bonusCrit: 0.06, innerAuraMult: 0.15 }, effectDesc: '+25% скорость вращения сфер, +6% крит, +15% ауры внутр. сфер' },
        { templateId: 'ring_precision', slot: 'ring', name: 'Перстень Астральной Точности', icon: '🎯', baseStats: { orbitSpinMult: 0.15, bonusCrit: 0.11, innerAuraMult: 0.20 }, effectDesc: '+15% вращение сфер, +11% крит, +20% ауры внутр. сфер' },
        { templateId: 'ring_resonance', slot: 'ring', name: 'Печатка Внутреннего Резонанса', icon: '🔮', baseStats: { orbitSpinMult: 0.18, bonusCrit: 0.07, innerAuraMult: 0.35 }, effectDesc: '+18% вращение сфер, +7% крит, +35% ауры внутр. сфер' }
      ];

      const RELIC_AFFIX_POOL = [
        { id: 'aff_crit_dmg', label: '+25% крит. урона', stat: 'critMult', val: 0.25 },
        { id: 'aff_att_rate', label: '+10% скорости атаки сфер', stat: 'attRate', val: 0.10 },
        { id: 'aff_rx_dmg', label: '+20% урона стихийных реакций', stat: 'reactionDmg', val: 0.20 },
        { id: 'aff_mana_regen', label: '+22% регенерации маны', stat: 'manaRegen', val: 0.22 },
        { id: 'aff_gold', label: '+5% шанса золота', stat: 'goldChance', val: 0.05 },
        { id: 'aff_armor', label: '+8 брони Цитадели', stat: 'bonusArmor', val: 8 },
        { id: 'aff_hp', label: '+65 макс. HP башни', stat: 'bonusHp', val: 65 },
        { id: 'aff_crystal', label: '+20% скорости заряда Кристалла', stat: 'crystalChargeBonus', val: 0.20 }
      ];

      // 4 Specialized Familiars
      const FAMILIARS = [
        { id: 'chaos', name: 'Хаос (Универсал)', icon: '👺', color: '#9575cd', desc: 'Автоматический сбор тактических сфер и аномалий, ближний бой и ремонт кладки стены.' },
        { id: 'alchemist', name: 'Имп-Алхимик', icon: '🧪', color: '#69f0ae', desc: 'Бросает склянки с кислотой, разъедающие броню и сопротивление магии (−45%) рыцарей, паладинов и таранов.' },
        { id: 'gargoyle', name: 'Горгулья-Страж', icon: '🗿', color: '#90a4ae', desc: 'Патрулирует у стен, перехватывает вражеские стрелы в полёте и оглушает прорвавшихся врагов!' },
        { id: 'seer', name: 'Теневой Прорицатель', icon: '👁️‍🗨️', color: '#ea80fc', desc: 'Накладывает на элитных командиров и боссов Метку Уязвимости (+20% входящего урона из всех источников).' }
      ];

      // 4 Dark Hearth Kitchen Meals
      const MEAL_RECIPES = [
        { id: 'pumpkin_pie', name: 'Тыквенный пирог с мятой', icon: '🥧', req: { pumpkin: 3, mint: 2, eggs: 1 }, desc: '+20% макс. HP Цитадели и +20% скорости/силы прислужника на всю вылазку.' },
        { id: 'dark_omelet', name: 'Омлет Тёмного Очага', icon: '🍳', req: { eggs: 3, milk: 2 }, desc: '+15% шанса крита и +0.35x крит. урона Мурдольфа и конструктов.' },
        { id: 'moon_milk', name: 'Лунное молоко с мятой', icon: '🥛', req: { milk: 3, mint: 2 }, desc: '+35% регенерации маны и +25% скорости заряда Первородного Кристалла.' },
        { id: 'overlord_feast', name: 'Пир Властелина Цитадели', icon: '🍖', req: { pumpkin: 2, eggs: 2, milk: 2, mint: 2 }, desc: '+15% к физическому и магическому урону, +45 щита, +5 п. п. к шансу монет, +20% к добыче золота и лома.' }
      ];

      // 3 Configurable Battle Doctrines
      const BATTLE_DOCTRINES = [
        { id: 'autoVortex', name: 'Доктрина Вихря', icon: '🌀', desc: 'Автоматически переключает орбиту в «Вихрь клинков», когда 3+ врагов прорвались к стенам, и возвращает в «Кольцо обороны» после зачистки.' },
        { id: 'autoShieldCrystal', name: 'Доктрина Эгиды', icon: '🛡️', desc: 'Переводит Первородный Кристалл в «Защитный режим», когда прочность стен падает ниже 40%, и обратно в «Атакующий» выше 65%.' },
        { id: 'autoOverloadBoss', name: 'Доктрина Катаклизма', icon: '💎', desc: 'Автоматически активирует «Гнев Первородного Кристалла» при 100% заряда, если на поле есть Босс или Элитный Командир.' }
      ];

      // 6 Story Scenarios
      const STORY_SCENARIOS = [
        { id: 'lone_spire', name: 'Одинокий Шпиль', icon: '🗼', targetWave: 25, biomeId: 2, rewardShards: 15, rewardSeals: 3, desc: 'Без орбитальных сфер (0 слотов), но посох Мурдольфа и Первородный Кристалл наносят 300% урона! Продержитесь 25 волн.' },
        { id: 'unstable_alchemy', name: 'Нестабильная Алхимия', icon: '⚗️', targetWave: 25, biomeId: 3, rewardShards: 18, rewardSeals: 3, desc: 'Стихийные реакции наносят удвоенный урон (200%), но броня и сопротивление магии врагов повышены вдвое! Продержитесь 25 волн.' },
        { id: 'glass_citadel', name: 'Хрупкая Цитадель', icon: '💠', targetWave: 20, biomeId: 5, rewardShards: 20, rewardSeals: 4, desc: 'У башни всего 1 HP! Оборона держится только на Энергетическом Щите (+120 щита и ускоренная регенерация). Продержитесь 20 волн.' },
        { id: 'eternal_vortex', name: 'Вечный Вихрь Клинков', icon: '🌀', targetWave: 25, biomeId: 4, rewardShards: 18, rewardSeals: 4, desc: 'Формация зафиксирована в «Вихре клинков» с удвоенной скоростью вращения и +150% контактного урона! Продержитесь 25 волн.' },
        { id: 'inquisition_siege', name: 'Великая Осада Инквизиции', icon: '🎈', targetWave: 25, biomeId: 7, rewardShards: 22, rewardSeals: 5, desc: 'Удвоенное число осадных машин, дирижаблей и магов Ордена, но +60% металлолома из врагов! Продержитесь 25 волн.' },
        { id: 'twilight_ascension', name: 'Сумерки Вознесения', icon: '👑', targetWave: 20, biomeId: 9, rewardShards: 25, rewardSeals: 6, desc: 'Боссы наступают каждые 5 волн в сопровождении Элитных Командиров с аффиксами! Продержитесь 20 волн.' }
      ];

      // Elemental Synergy Counters (2 / 4 / 6 tiers)
      const SIEGE_SKILLS = [
        {id:'rush', name:'Натиск', color:'#ff9672', desc:'Все враги на поле ускорятся на 50% на 4 с.'},
        {id:'ward', name:'Эгида', color:'#79cfff', desc:'Босс получит на 35% меньше прямого урона в течение 6 с.'},
        {id:'breach', name:'Таран', color:'#ffcb70', desc:'Удар по стенам с силой 80% обычной атаки.'},
        {id:'drain', name:'Опустошение', color:'#c497ff', desc:'Вы потеряете до 20 маны и 25% заряда кристалла.'},
        {id:'eclipse', name:'Затмение', color:'#ff799a', desc:'Магический удар с силой 85% атаки и Эгида на 4 с.'}
      ];

      const SYNERGY_DEFS = [
        { element: 'fire', name: 'Пиромантия', icon: '🔥', req: 2, desc: '+18% урона огня и горения.', tier4Desc: '4+ сфер: Кольцо Пламени каждые 6 сек сжигает врагов вокруг стен.', tier6Desc: '6+ сфер: Инфернальный Катаклизм (+45% огня и двойной урон горения).' },
        { element: 'frost', name: 'Криомантия', icon: '❄️', req: 2, desc: '+18% урона льда и замедления.', tier4Desc: '4+ сфер: Ледяной Шпиль каждые 7 сек замораживает всех врагов на 1.5с.', tier6Desc: '6+ сфер: Вечная Зима (+45% льда и постоянное замедление на 25%).' },
        { element: 'lightning', name: 'Повелитель Грозы', icon: '⚡', req: 2, desc: '+18% урона молний и скорости атак.', tier4Desc: '4+ сфер: Грозовой Сверхзаряд — каждый 5-й выстрел гарантированно критический!', tier6Desc: '6+ сфер: Небесная Кара (+45% молний и разряд по области каждые 4 с).' },
        { element: 'void', name: 'Зов Бездны', icon: '🟣', req: 2, desc: '+20% урона пустоты и вампиризма.', tier4Desc: '4+ сфер: Пожиратель Душ — убийства восстанавливают 2% щита и HP башни.', tier6Desc: '6+ сфер: Власть Пустоты (+45% урона пустоты и нежити).' },
        { element: 'arcane', name: 'Тайная Магия', icon: '🔮', req: 2, desc: '+18% магического урона и маны.', tier4Desc: '4+ сфер: Арканное Эхо — посох Мурдольфа выпускает дополнительный снаряд.', tier6Desc: '6+ сфер: Источник Бесконечности (+45% магии и +40% регенерации маны).' }
      ];

      // 4 Elemental Reactions
      const ELEMENTAL_REACTIONS = [
        { id: 'thermal_shock', name: 'Термошок', combo: 'Огонь + Лёд', icon: '💥', desc: 'Взрыв пара наносит урон от % HP и оглушает.' },
        { id: 'superconduct', name: 'Сверхпроводник', combo: 'Лёд + Молния', icon: '⚡', desc: 'Снижает броню и сопротивление магии цели на 40%.' },
        { id: 'plasma_vortex', name: 'Плазменный вихрь', combo: 'Огонь + Молния', icon: '🌪️', desc: 'Поджигает и отбрасывает отряд.' },
        { id: 'gravity_collapse', name: 'Гравитационный коллапс', combo: 'Пустота + Аркана', icon: '🕳️', desc: 'Стягивает врагов в точку разрыва.' }
      ];

      // 3 Orbit Formations
      const ORBIT_FORMATIONS = [
        { id: 'defense', name: 'Кольцо обороны', icon: '🛡️', innerR: 48, outerR: 76, speedMult: 1.0, contactDmg: 0, dmgBonus: 0, desc: 'Сбалансированная защита вокруг башни.' },
        { id: 'vanguard', name: 'Авангард', icon: '⚔️', innerR: 62, outerR: 98, speedMult: 0.85, contactDmg: 0, dmgBonus: 0.14, desc: 'Сферы выдвигаются вперёд (+14% урона, +дальность).' },
        { id: 'vortex', name: 'Вихрь клинков', icon: '🌀', innerR: 44, outerR: 68, speedMult: 2.35, contactDmg: 14, dmgBonus: 0, desc: 'Бешеное вращение, наносящее контактный урон вблизи!' }
      ];

      // 3 Crystal Energy Modes
      const CRYSTAL_MODES = [
        { id: 'attack', name: 'Атакующий', icon: '⚡', color: '#ff4081', desc: 'Кристалл каждые 2.2с бьёт разрядом в прорвавшегося врага.' },
        { id: 'defense', name: 'Защитный', icon: '🛡️', color: '#45b8e6', desc: '+100% регенерации энергетического щита и +5 брони.' },
        { id: 'ether', name: 'Эфирный', icon: '💧', color: '#4da6ff', desc: '+35% скорости притока Первородной Маны.' }
      ];

      // 4 Astral Constellations
      const ASCENSION_CONSTELLATIONS = [
        { id: 'const_double_orbit', name: 'Созвездие Двойной Орбиты', icon: '🛸', cost: 2, desc: '+2 максимальных слота для парящих модулей навсегда.' },
        { id: 'const_eternal_catalyst', name: 'Вечный Катализатор', icon: '💥', cost: 3, desc: '+30% урона всех стихийных реакций и высших резонансов.' },
        { id: 'const_crystal_legacy', name: 'Наследие Кристалла', icon: '💎', cost: 4, desc: 'При ритуале Вознесения сохраняет 50% уровней улучшений за золото!' },
        { id: 'const_astral_wealth', name: 'Звёздное Изобилие', icon: '👑', cost: 3, desc: '+25% золота и +20% Осколков во всех вылазках.' }
      ];

      // 3 Citadel Spire Specializations
      const SPIRE_SPECIALIZATIONS = [
        { id: 'necropolis', name: 'Некрополь Бездны', icon: '💀', accent: '#69f0ae', desc: 'Каждые 11с призывает костяного стража; +25% урона Пустоты и нежити.' },
        { id: 'magoforge', name: 'Маго-кузница Тьмы', icon: '⚒️', accent: '#ff9100', desc: '−25% стоимости улучшений и ремонта за металлолом; +15% физ. урона.' },
        { id: 'observatory', name: 'Астральная Обсерватория', icon: '🔭', accent: '#ffd740', desc: '+25% урона и дальности посоха Мурдольфа; +20% заряда Кристалла.' }
      ];

      // 3 Alchemical Potions from Settlement Farm
      const POTION_RECIPES = [
        { id: 'berserk', name: 'Эликсир Берсерка', icon: '🧪', brewGold: 12, reqHerbs: 1, reqFood: 2, desc: '+35% скорости орбиты и атаки на 20 секунд в бою.' },
        { id: 'stoneskin', name: 'Зелье Каменной Кожи', icon: '🏺', brewGold: 12, reqHerbs: 1, reqFood: 3, desc: '+110 энергетического щита и +15 брони на 20 секунд.' },
        { id: 'mana_elixir', name: 'Нектар Лунного Лотоса', icon: '🪷', brewGold: 18, reqLotus: 1, reqFood: 2, desc: 'Мгновенно даёт +100 маны и +50% заряда Кристалла.' }
      ];

      // 5 Daily Seeded Run Mutators
      const DAILY_MUTATORS = [
        { id: 'mut_arcane_only', name: 'Магический пакт', icon: '🔮', desc: '+35% магического урона, −15% физического урона.' },
        { id: 'mut_hyper_orbit', name: 'Ускоренная орбита', icon: '🌀', desc: '+25% скорости атаки всех парящих сфер.' },
        { id: 'mut_gold_rush', name: 'Золотая лихорадка', icon: '🪙', desc: '+8 п. п. к шансу монет, +45% к добыче золота и +25% к добыче лома.' },
        { id: 'mut_iron_march', name: 'Тяжёлый натиск', icon: '🛡️', desc: 'Враги на 18% прочнее, но дают +30% опыта.' },
        { id: 'mut_glass_cannon', name: 'Хрупкая мощь', icon: '⚡', desc: '−20% HP башни, но +30% урона всех конструктов.' }
      ];

      // 9 Murdolf Talents (3 branches)
      const MURDOLF_TALENTS = [
        { id: 'abyss_1', branch: 'Повелитель Бездны', tier: 1, name: 'Жатва душ', cost: 4, icon: '💀', desc: '+1 мана за каждого убитого врага.' },
        { id: 'abyss_2', branch: 'Повелитель Бездны', tier: 2, name: 'Тёмный пакт', cost: 8, icon: '🩸', desc: '+25% урона Пустоты и +2% вампиризма от атак посоха.' },
        { id: 'abyss_3', branch: 'Повелитель Бездны', tier: 3, name: 'Владыка Нежити', cost: 14, icon: '👑', desc: 'Усиливает призванных скелетов и урон от Коллапса на 40%.' },

        { id: 'cata_1', branch: 'Архимаг Катаклизмов', tier: 1, name: 'Двойной заряд посоха', cost: 4, icon: '🪄', desc: '+1 дополнительный снаряд к залпу посоха Мурдольфа.' },
        { id: 'cata_2', branch: 'Архимаг Катаклизмов', tier: 2, name: 'Цепной резонанс', cost: 8, icon: '💥', desc: '+35% урона всех стихийных реакций.' },
        { id: 'cata_3', branch: 'Архимаг Катаклизмов', tier: 3, name: 'Гнев Первородного', cost: 14, icon: '☄️', desc: 'Заряд Кристалла копится на 40% быстрее, а перезарядка заклинаний −20%.' },

        { id: 'mech_1', branch: 'Магомеханик Цитадели', tier: 1, name: 'Расширенная орбита', cost: 4, icon: '🛸', desc: '+2 максимальных слота для парящих конструктов.' },
        { id: 'mech_2', branch: 'Магомеханик Цитадели', tier: 2, name: 'Ускорение сферы', cost: 8, icon: '⚙️', desc: '+15% скорости атаки всех парящих модулей и Хаоса.' },
        { id: 'mech_3', branch: 'Магомеханик Цитадели', tier: 3, name: 'Авантюрист эволюций', cost: 14, icon: '✨', desc: 'Новые модули призываются сразу II ранга!' }
      ];

      // 4 Dark Rituals (Risk/Reward modifiers)
      const DARK_RITUALS = [
        { id: 'blood_moon', name: 'Кровавая Луна', icon: '🌑', goldBonus: 0.35, shardBonus: 0.30, desc: 'Враги на 22% быстрее и на 20% сильнее, но +35% золота и +30% осколков.' },
        { id: 'fragile_stone', name: 'Хрупкие стены', icon: '🏚️', goldBonus: 0.30, shardBonus: 0.25, desc: '−30% HP цитадели, но все модули призываются сразу II ранга и +30% золота.' },
        { id: 'swarm_tide', name: 'Нашествие Ордена', icon: '⚔️', goldBonus: 0.40, shardBonus: 0.35, desc: '+30% численности волн, но +40% золота и +35% осколков.' },
        { id: 'abyss_pact', name: 'Печать Бездны', icon: '🔮', goldBonus: 0.50, shardBonus: 0.50, desc: 'Боссы на 35% прочнее, но награда за боссов увеличена на +50%!' }
      ];

      // 5 Dynamic Weather Types
      const WEATHER_TYPES = [
        { id: 'clear', name: 'Тёмное безветрие', icon: '🌌', desc: 'Обычные условия.' },
        { id: 'storm', name: 'Арканная гроза', icon: '⛈️', desc: 'Молнии бьют в случайных врагов каждые 3 сек (+15% урона молний).' },
        { id: 'blizzard', name: 'Ледяная метель', icon: '🌨️', desc: 'Замедляет врагов на 12% (+15% урона льда).' },
        { id: 'ashfall', name: 'Пепельный дождь', icon: '🌋', desc: 'Усиливает горение и огненный урон на 20%.' },
        { id: 'fog', name: 'Мёртвый туман', icon: '🌫️', desc: 'Дальность лучников Ордена снижена на 20%.' }
      ];

      // 4 Murdolf Staffs
      const HERO_WEAPONS = [
        { id: 'staff_exile', name: 'Посох Изгнанника', icon: '🪄', cost: 0, element: 'arcane', staffDmg: 16, rate: 1.35, range: 175, bolts: 1, color: '#b86bff', desc: 'Верный посох Мурдольфа с арканными стрелами.' },
        { id: 'staff_crimson', name: 'Посох Багрового Пламени', icon: '🔥', cost: 140, element: 'fire', staffDmg: 24, rate: 1.25, range: 185, bolts: 1, aoe: 26, burn: 6, color: '#ff5722', desc: 'Метает взрывные огненные шары с поджогом.' },
        { id: 'staff_storm', name: 'Скипетр Грозового Шпиля', icon: '⚡', cost: 240, element: 'lightning', staffDmg: 20, rate: 1.65, range: 195, bolts: 2, chain: 3, color: '#4fc3f7', desc: 'Выпускает парные цепные молнии.' },
        { id: 'staff_abyss', name: 'Посох Первородной Бездны', icon: '🟣', cost: 420, element: 'void', staffDmg: 34, rate: 1.45, range: 210, bolts: 2, aoe: 34, leech: 0.04, color: '#e040fb', desc: 'Разрывает пространство, исцеляя цитадель от урона.' }
      ];

      // 5 Active Spells (Loadout Constructor 3 of 5)
      const HERO_ABILITIES = [
        { id: 'dark_nova', name: 'Кольцо Тьмы', icon: '🌑', cd: 22, unlocked: true, desc: 'Волна тёмной энергии отбрасывает и ранит всех врагов вокруг.' },
        { id: 'meteor_rain', name: 'Метеоритный дождь', icon: '☄️', cd: 30, unlocked: true, desc: 'Обрушивает 6 пылающих метеоров на отряды Ордена.' },
        { id: 'chain_cataclysm', name: 'Цепной катаклизм', icon: '⚡', cd: 28, unlocked: false, unlockHint: 'Победить 1-го босса', desc: 'Поражает до 12 врагов сокрушительной молнией.' },
        { id: 'stasis_seal', name: 'Печать Стазиса', icon: '❄️', cd: 32, unlocked: false, unlockHint: 'Достичь 20-й волны', desc: 'Замораживает всех врагов на поле на 4.5 секунды.' },
        { id: 'soul_harvest', name: 'Жатва Душ', icon: '🩸', cd: 35, unlocked: false, unlockHint: 'Выполнить первое слияние', desc: 'Похищает жизненную силу врагов и восстанавливает 25% HP башни.' }
      ];

      // Enemy Archetypes (Normal + Siege)
      const ENEMY_TYPES = [
        { id: 'peasant', name: 'Ополченец Ордена', icon: '🗡️', cost: 1, hp: 11, dmg: 3, speed: 32, xp: 3, armor: 0, color: '#90a4ae', mat: 'flesh' },
        { id: 'knight', name: 'Рыцарь-мечник', icon: '⚔️', cost: 2, hp: 20, dmg: 5, speed: 25, xp: 5, armor: 4, color: '#b0bec5', mat: 'armor' },
        { id: 'hound', name: 'Боевой пёс', icon: '🐕', cost: 2, hp: 13, dmg: 4, speed: 46, xp: 4, armor: 0, color: '#a1887f', mat: 'flesh' },
        { id: 'archer', name: 'Королевский лучник', icon: '🏹', cost: 3, hp: 17, dmg: 4, speed: 24, xp: 6, armor: 1, range: 130, ranged: true, color: '#81c784', mat: 'wood' },
        { id: 'shieldbearer', name: 'Паладин со щитом', icon: '🛡️', cost: 5, hp: 34, dmg: 6, speed: 19, xp: 9, armor: 12, color: '#ffd54f', mat: 'armor' },
        { id: 'cleric', name: 'Клирик Света', icon: '✨', cost: 6, hp: 24, dmg: 4, speed: 21, xp: 11, armor: 2, healer: true, range: 115, color: '#fff59d', mat: 'flesh' },
        { id: 'battlemage', name: 'Боевой маг Ордена', icon: '🔮', cost: 7, hp: 26, dmg: 8, speed: 22, xp: 13, armor: 3, magicResist: 25, range: 135, ranged: true, dmgType: 'magic', color: '#4fc3f7', mat: 'flesh' },
        { id: 'ram', name: 'Осадный таран', icon: '🪵', cost: 10, hp: 62, dmg: 14, speed: 14, xp: 18, armor: 16, color: '#8d6e63', mat: 'wood' }
      ];

      const SIEGE_ENEMY_TYPES = [
        { id: 'banner_angel', name: 'Ангел-знаменосец', icon: '👼', cost: 9, hp: 44, dmg: 7, speed: 20, xp: 16, armor: 8, auraShield: true, color: '#fff176', mat: 'armor' },
        { id: 'siege_tower', name: 'Осадная башня', icon: '🗼', cost: 13, hp: 95, dmg: 18, speed: 11, xp: 24, armor: 22, color: '#795548', mat: 'wood' },
        { id: 'inquisition_airship', name: 'Дирижабль Инквизиции', icon: '🎈', cost: 14, hp: 78, dmg: 12, speed: 17, xp: 26, armor: 10, flying: true, range: 145, ranged: true, color: '#ff8a65', mat: 'wood' }
      ];

      // 10 Biomes with 5 Unique Bosses each (50 Bosses total + thematic Trophy Bust bonuses)
      const BIOMES = [
        { id: 1, name: 'Зелёная Долина', icon: '🌿', ground: '#1a281d', accent: '#4cd97b', weather: 'clear', mech: 'Передовые отряды Ордена Света', bosses: ['Вожак гончих', 'Капитан стражи', 'Осадный великан', 'Чёрный паладин', 'Король Крестоносцев'], trophyBonus: { stat: 'physDmg', val: 0.015, label: '+1.5% физ. урона' } },
        { id: 2, name: 'Мёртвый Лес', icon: '🌲', ground: '#161f21', accent: '#69f0ae', weather: 'fog', mech: 'Густой туман снижает дальность лучников', bosses: ['Костяной рыцарь', 'Лесная ведьма', 'Могильный червь', 'Верховный инквизитор', 'Древний хранитель'], trophyBonus: { stat: 'voidDmg', val: 0.02, label: '+2% урона Пустоты' } },
        { id: 3, name: 'Проклятые Болота', icon: '🧪', ground: '#1b2416', accent: '#aeea00', weather: 'fog', mech: 'Ядовитые испарения и клирики', bosses: ['Королева роя', 'Гигантский слизень', 'Болотный охотник', 'Чумная гидра', 'Болотный колосс'], trophyBonus: { stat: 'reactionDmg', val: 0.02, label: '+2% урона реакций' } },
        { id: 4, name: 'Пепельная Пустыня', icon: '🏜️', ground: '#292018', accent: '#ffb74d', weather: 'ashfall', mech: 'Пыльные бури усиливают огонь', bosses: ['Царь скорпионов', 'Проклятый фараон', 'Песчаный червь', 'Страж пирамид', 'Император Солнца'], trophyBonus: { stat: 'fireDmg', val: 0.02, label: '+2% урона огня' } },
        { id: 5, name: 'Ледяные Земли', icon: '❄️', ground: '#162330', accent: '#4dd0e1', weather: 'blizzard', mech: 'Метель замедляет продвижение войск', bosses: ['Белый вожак', 'Ледяная валькирия', 'Морозный голем', 'Снежный дракон', 'Ледяной титан'], trophyBonus: { stat: 'frostDmg', val: 0.02, label: '+2% урона льда' } },
        { id: 6, name: 'Вулканические Земли', icon: '🌋', ground: '#2b1614', accent: '#ff5722', weather: 'ashfall', mech: 'Жар магмы усиливает горение на 20%', bosses: ['Огненный зверь', 'Владыка пепла', 'Лавовый червь', 'Вулканический дракон', 'Сердце вулкана'], trophyBonus: { stat: 'critMult', val: 0.03, label: '+3% крит. урона' } },
        { id: 7, name: 'Разрушенный Мегаполис', icon: '🏙️', ground: '#1c2029', accent: '#90caf9', weather: 'storm', mech: 'Осадные машины и дирижабли', bosses: ['Бронекрушитель', 'Рой дронов', 'Осадный дредноут', 'Железный маршал', 'Левиафан Ордена'], trophyBonus: { stat: 'attRate', val: 0.015, label: '+1.5% скорости орбиты' } },
        { id: 8, name: 'Кровавые Земли', icon: '🩸', ground: '#29131a', accent: '#ff4d6d', weather: 'ashfall', mech: 'Багровый туман усиливает атаки', bosses: ['Кровавый охотник', 'Верховный жрец', 'Мясной голем', 'Багровый колосс', 'Аватар Света'], trophyBonus: { stat: 'maxHp', val: 0.02, label: '+2% макс. HP башни' } },
        { id: 9, name: 'Измерение Пустоты', icon: '🌌', ground: '#1a142b', accent: '#ce93d8', weather: 'storm', mech: 'Арканные бури бьют молниями', bosses: ['Фантом', 'Хранитель разлома', 'Пожиратель времени', 'Повелитель иллюзий', 'Архонт Пустоты'], trophyBonus: { stat: 'lightningDmg', val: 0.02, label: '+2% урона молний' } },
        { id: 10, name: 'Последний Рубеж', icon: '👑', ground: '#211626', accent: '#ffd740', weather: 'storm', mech: 'Финальный штурм всех сил Света', bosses: ['Вестник рассвета', 'Коллекционер душ', 'Архитектор порядка', 'Владыка Небес', 'Верховный Серафим'], trophyBonus: { stat: 'magicDmg', val: 0.02, label: '+2% урона магии' } }
      ];

      // Permanent Meta Upgrades (Gold)
      const META_UPGRADES = [
        { id: 'physDmg', name: 'Мощь конструктов', icon: '⚔️', basePrice: 20, perLevel: 0.04, format: (v) => `+${Math.round(v * 100)}%` },
        { id: 'attRate', name: 'Скорость орбиты', icon: '⚡', basePrice: 25, perLevel: 0.03, format: (v) => `+${Math.round(v * 100)}%` },
        { id: 'maxHp', name: 'Прочность кладки', icon: '🧱', basePrice: 20, perLevel: 0.05, format: (v) => `+${Math.round(v * 100)}%` },
        { id: 'range', name: 'Дальность обзора', icon: '👁️', basePrice: 30, perLevel: 0.025, format: (v) => `+${(v * 100).toFixed(1)}%` },
        { id: 'regen', name: 'Ремонт прислужника', icon: '🔧', basePrice: 35, perLevel: 0.14, format: (v) => `+${v.toFixed(2)} HP/с` },
        { id: 'magicDmg', name: 'Сила посоха и магии', icon: '🔮', basePrice: 30, perLevel: 0.04, format: (v) => `+${Math.round(v * 100)}%` },
        { id: 'critChance', name: 'Критический удар', icon: '🎯', basePrice: 40, perLevel: 0.004, format: (v) => `+${(v * 100).toFixed(1)}%` },
        { id: 'xpGain', name: 'Мудрость Гримуара', icon: '📖', basePrice: 35, perLevel: 0.02, format: (v) => `+${Math.round(v * 100)}%` },
        { id: 'goldChance', name: 'Алчность Цитадели', icon: '🪙', basePrice: 50, perLevel: 0.0015, format: (v) => `+${(v * 100).toFixed(2)}%` }
      ];

      // Primordial Crystal Research (Shards)
      const CRYSTAL_RESEARCH = [
        { id: 'manaFlow', name: 'Поток Первородной Маны', icon: '💧', baseCost: 3, maxLvl: 10, desc: '+15% скорости накопления маны в бою за уровень.' },
        { id: 'crystalPower', name: 'Ярость Первородного Кристалла', icon: '💎', baseCost: 4, maxLvl: 10, desc: '+25% урона ручных разрядов и Перегрузки Кристалла.' },
        { id: 'chaosSpeed', name: 'Проворство прислужников', icon: '👺', baseCost: 3, maxLvl: 8, desc: '+20% скорости бега, ремонта и способностей отряда прислужников.' },
        { id: 'orbLuck', name: 'Резонанс тактических сфер', icon: '🌟', baseCost: 5, maxLvl: 6, desc: '+25% шанса выпадения сфер усиления с врагов.' }
      ];

      // Crops, Animals & Settlement Buildings
      const CROPS = [
        { id: 'wheat', name: 'Тёмная пшеница', icon: '🌾', growSec: 45, yieldQty: 3, seedCost: 1, sellPrice: 1, isFeed: true },
        { id: 'carrot', name: 'Пепельная морковь', icon: '🥕', growSec: 75, yieldQty: 4, seedCost: 2, sellPrice: 1 },
        { id: 'potato', name: 'Клубни подземелья', icon: '🥔', growSec: 110, yieldQty: 6, seedCost: 3, sellPrice: 1 },
        { id: 'pumpkin', name: 'Кровавая тыква', icon: '🎃', growSec: 150, yieldQty: 4, seedCost: 4, sellPrice: 2, isPumpkin: true },
        { id: 'mint', name: 'Лунная мята', icon: '🌱', growSec: 90, yieldQty: 3, seedCost: 2, sellPrice: 2, isMint: true },
        { id: 'herb', name: 'Сон-трава', icon: '🌿', growSec: 120, yieldQty: 2, seedCost: 3, sellPrice: 2, isHerb: true },
        { id: 'mana_flower', name: 'Лунный лотос', icon: '🪷', growSec: 180, yieldQty: 2, seedCost: 5, sellPrice: 5, isLotus: true }
      ];

      const ANIMALS = [
        { id: 'chicken', name: 'Ворон-несушка', icon: '🐓', buyCost: 8, cycleSec: 90, product: 'eggs', productName: 'Яйца', sellPrice: 2 },
        { id: 'goat', name: 'Горная коза', icon: '🐐', buyCost: 20, cycleSec: 140, product: 'milk', productName: 'Молоко', sellPrice: 2 },
        { id: 'sheep', name: 'Чёрная овца', icon: '🐑', buyCost: 25, cycleSec: 180, product: 'wool', productName: 'Шерсть', sellPrice: 3 },
        { id: 'cow', name: 'Обсидиановый бык', icon: '🐄', buyCost: 32, cycleSec: 210, product: 'milk', productName: 'Молоко', sellPrice: 3 }
      ];

      const BUILDINGS = [
        { id: 'farm', name: 'Тёмная ферма', icon: '🌾', basePrice: 25, maxLvl: 5, desc: 'Открывает грядки и ускоряет созревание культур.' },
        { id: 'pen', name: 'Загон прислужников', icon: '🐑', basePrice: 35, maxLvl: 5, desc: 'Увеличивает вместимость животных (+2 за уровень).' },
        { id: 'sawmill', name: 'Лесопилка', icon: '🪵', basePrice: 45, maxLvl: 5, desc: 'Добывает древесину в реальном времени.' },
        { id: 'quarry', name: 'Каменоломня', icon: '⛏️', basePrice: 60, maxLvl: 5, desc: 'Добывает камень для улучшения поселения.' },
        { id: 'barn', name: 'Амбар', icon: '🏚️', basePrice: 40, maxLvl: 5, desc: 'Увеличивает лимит хранения ресурсов (+40 за уровень).' },
        { id: 'trade_post', name: 'Торговая площадка', icon: '🎪', basePrice: 50, maxLvl: 5, desc: 'Повышает часовую квоту продажи товаров (+15 золота/ч).' },
        { id: 'workshop', name: 'Мастерская', icon: '⚙️', basePrice: 110, maxLvl: 5, desc: 'Повышает стартовый металлолом в вылазках (+10 за уровень).' },
        { id: 'magic_lab', name: 'Магическая лаборатория', icon: '🔮', basePrice: 160, maxLvl: 5, desc: 'Даёт +4% магического урона за уровень и открывает алхимию.' }
      ];

      // Caravan Lottery Pools
      const LOTTERY_SCROLLS = [
        { id: 'scr_ash_spiral', name: 'Свиток «Пепельная спираль»', rarity: 'uncommon', desc: '+12% урона всех огненных атак и реакций.' },
        { id: 'scr_backlash', name: 'Свиток «Закон обратного удара»', rarity: 'rare', desc: '+8% отражения урона стенами Цитадели.' },
        { id: 'scr_eternal_harvest', name: 'Свиток «Вечная жатва»', rarity: 'epic', desc: '+10% получаемого опыта в вылазках.' },
        { id: 'scr_gravity_seal', name: 'Свиток «Печать гравитации»', rarity: 'legendary', desc: '+15% урона стихийных реакций и пустоты.' },
        { id: 'scr_void_whispers', name: 'Свиток «Шёпот Бездны»', rarity: 'mythic', desc: '+15% скорости атаки посоха Мурдольфа и конструктов.' }
      ];

      const LOTTERY_TARP_ITEMS = [
        { id: 'itm_bone_bow', name: 'Костяной реликварий', rarity: 'uncommon', desc: '+15 стартового металлолома в каждой вылазке.' },
        { id: 'itm_lunar_gear', name: 'Лунный механизм', rarity: 'rare', desc: '+6% скорости атаки всех орбитальных модулей.' },
        { id: 'itm_pulsar', name: 'Арканный Пульсар', rarity: 'epic', desc: '+12% шанса критического удара конструктов.' },
        { id: 'itm_traveler_mirror', name: 'Зеркало путника', rarity: 'legendary', desc: '+30 стартового энергетического щита башни.' },
        { id: 'itm_ancient_heart', name: 'Сердце Древней Машины', rarity: 'mythic', desc: '+20% ко всем характеристикам Первородного Кристалла.' }
      ];

      // Achievements
      const ACHIEVEMENTS = [
        { id: 'first_blood', name: 'Первая кровь', desc: 'Уничтожить первого врага Ордена.', rewardGold: 15, check: (s) => s.totalKills >= 1 },
        { id: 'wave_10', name: 'Первый рубеж', desc: 'Победить первого босса (10 волна).', rewardGold: 35, check: (s) => s.bossesDefeated >= 1 },
        { id: 'rank_3_mod', name: 'Мастер эволюции', desc: 'Улучшить любой модуль до III ранга.', rewardShards: 3, check: (s) => s.maxModuleRank >= 3 },
        { id: 'first_fusion', name: 'Искра слияния', desc: 'Объединить два модуля в уникальную установку.', rewardShards: 5, check: (s) => s.fusionsCreated >= 1 },
        { id: 'first_mythic', name: 'Архитектор Катаклизма', desc: 'Создать колосса Мифического IV ранга.', rewardShards: 10, check: (s) => (s.mythicCreated || 0) >= 1 },
        { id: 'wave_20', name: 'Хранитель Шпиля', desc: 'Дойти до 20-й волны.', rewardGold: 60, check: (s) => s.bestWave >= 20 },
        { id: 'first_harvest', name: 'Тёмный садовник', desc: 'Собрать первый урожай на ферме.', rewardGold: 20, check: (s) => s.harvests >= 1 },
        { id: 'reaction_10', name: 'Повелитель стихий', desc: 'Вызвать 10 стихийных реакций.', rewardShards: 4, check: (s) => s.reactionsTriggered >= 10 },
        { id: 'biome_clear', name: 'Покоритель Долины', desc: 'Пройти 50-ю волну первого биома.', rewardShards: 10, check: (s) => s.unlockedBiome >= 2 },
        { id: 'first_ascension', name: 'Эпоха Вознесения', desc: 'Совершить свой первый Ритуал Вознесения.', rewardShards: 12, check: (s) => (s.ascensionLevel || 0) >= 1 }
      ];

      return {
        ROMAN_LEVELS, STAR_LABELS, RARITY_CONFIG, BASE_MODULES, FUSION_RECIPES, MYTHIC_FUSIONS,
        RELIC_SLOTS, RELIC_BASE_TEMPLATES, RELIC_AFFIX_POOL, FAMILIARS, MEAL_RECIPES,
        BATTLE_DOCTRINES, STORY_SCENARIOS, SYNERGY_DEFS, SIEGE_SKILLS,
        ELEMENTAL_REACTIONS, ORBIT_FORMATIONS, CRYSTAL_MODES, ASCENSION_CONSTELLATIONS,
        SPIRE_SPECIALIZATIONS, POTION_RECIPES, DAILY_MUTATORS, MURDOLF_TALENTS, DARK_RITUALS,
        WEATHER_TYPES, HERO_WEAPONS, HERO_ABILITIES, ENEMY_TYPES, SIEGE_ENEMY_TYPES,
        BIOMES, META_UPGRADES, CRYSTAL_RESEARCH,
        CROPS, ANIMALS, BUILDINGS, LOTTERY_SCROLLS, LOTTERY_TARP_ITEMS, ACHIEVEMENTS
      };
    })();

