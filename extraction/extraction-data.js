window.ExtractionData = {
    rarities: {
        common: {
            name: 'Обычн.',
            color: '#94a3b8',
            mult: 1.0,
            rank: 1
        },
        rare: {
            name: 'Редк.',
            color: '#38bdf8',
            mult: 1.45,
            rank: 2
        },
        epic: {
            name: 'Эпик',
            color: '#a855f7',
            mult: 2.0,
            rank: 3
        },
        legendary: {
            name: 'Легенд.',
            color: '#f59e0b',
            mult: 2.8,
            rank: 4
        }
    },

    statusEffects: {
        bleed: {
            key: 'bleed',
            name: 'Кровоток',
            icon: '🩸',
            color: '#f43f5e',
            duration: 4000,
            dpsMult: 0.35
        },
        poison: {
            key: 'poison',
            name: 'Яд',
            icon: '🧪',
            color: '#22c55e',
            duration: 5000,
            dpsMult: 0.30
        },
        freeze: {
            key: 'freeze',
            name: 'Холод',
            icon: '❄️',
            color: '#38bdf8',
            duration: 3500,
            slow: 0.45
        },
        burn: {
            key: 'burn',
            name: 'Поджог',
            icon: '🔥',
            color: '#f97316',
            duration: 3000,
            dpsMult: 0.45
        }
    },

    weaponArchetypes: [{
            subType: 'sword',
            name: 'меч',
			weaponClass: 'one_handed',
            isRanged: false,
            icon: '🗡️',
            titleSlotIndex: 0,
            baseDmg: 9,
            baseCd: 400,
            baseReach: 1.85,
            arc: 1.75,
            baseCrit: 0.06,
            slots: [{
                    key: 'blade',
                    label: 'Клинок',
                    names: ['Ржавый', 'Стальной', 'Дамасский', 'Рунный'],
                    titleAdjs: ['Ржавый', 'Стальной', 'Дамасский', 'Рунный'],
                    dmg: 6,
                    speed: 0,
                    crit: 0.01,
                    reach: 0.15
                }, {
                    key: 'guard',
                    label: 'Гарда',
                    names: ['Простая', 'Кованая', 'Усиленная', 'Золотая'],
                    dmg: 2,
                    speed: 0.04,
                    crit: 0.05,
                    reach: 0
                }, {
                    key: 'hilt',
                    label: 'Рукоять',
                    names: ['Грубая', 'Кожаная', 'Балансная', 'Драконья'],
                    dmg: 1,
                    speed: 0.10,
                    crit: 0.03,
                    reach: 0
                }
            ]
        }, {
            subType: 'axe',
            isRanged: false,
            name: 'топор',
			weaponClass: 'two_handed',
            icon: '🪓',
            titleSlotIndex: 0,
            baseDmg: 13,
            baseCd: 540,
            baseReach: 1.6,
            arc: 2.85,
            baseCrit: 0.08,
            slots: [{
                    key: 'head',
                    label: 'Лезвие',
                    names: ['Щербатое', 'Тяжёлое', 'Секирное', 'Палача'],
                    titleAdjs: ['Щербатый', 'Тяжёлый', 'Секирный', 'Карающий'],
                    dmg: 9,
                    speed: -0.04,
                    crit: 0.03,
                    reach: 0.1
                }, {
                    key: 'pommel',
                    label: 'Навершие',
                    names: ['Чугунное', 'Шипастое', 'Резное', 'Яростное'],
                    dmg: 3,
                    speed: 0.03,
                    crit: 0.06,
                    reach: 0
                }, {
                    key: 'haft',
                    label: 'Топорище',
                    names: ['Короткое', 'Ясеневое', 'Дубовое', 'Рунное'],
                    dmg: 1,
                    speed: 0.11,
                    crit: 0.02,
                    reach: 0.15
                }
            ]
        }, {
            subType: 'spear',
            isRanged: false,
            name: 'копьё',
			weaponClass: 'two_handed',
            icon: '🔱',
            titleSlotIndex: 0,
            baseDmg: 10,
            baseCd: 430,
            baseReach: 2.65,
            arc: 0.65,
            baseCrit: 0.09,
            slots: [{
                    key: 'tip',
                    label: 'Наконечник',
                    names: ['Медный', 'Гранёный', 'Бронебойный', 'Звёздный'],
                    titleAdjs: ['Медное', 'Гранёное', 'Бронебойное', 'Звёздное'],
                    dmg: 7,
                    speed: 0,
                    crit: 0.04,
                    reach: 0.2
                }, {
                    key: 'binding',
                    label: 'Обмотка',
                    names: ['Тканевая', 'Жильная', 'Кольчужная', 'Мифриловая'],
                    dmg: 2,
                    speed: 0.06,
                    crit: 0.05,
                    reach: 0
                }, {
                    key: 'shaft',
                    label: 'Древко',
                    names: ['Ивовое', 'Бамбуковое', 'Железное', 'Лёгкое'],
                    dmg: 1,
                    speed: 0.09,
                    crit: 0.02,
                    reach: 0.25
                }
            ]
        }, {
            subType: 'bow',
            isRanged: true,
            name: 'лук',
			weaponClass: 'ranged',
            icon: '🏹',
            titleSlotIndex: 0,
            baseDmg: 9,
            baseCd: 440,
            baseReach: 9.0,
            projSpeed: 13.5,
            baseCrit: 0.10,
            slots: [{
                    key: 'limbs',
                    label: 'Плечи',
                    names: ['Гибкие', 'Тисовые', 'Композитные', 'Драконьи'],
                    titleAdjs: ['Гибкий', 'Тисовый', 'Композитный', 'Драконий'],
                    dmg: 6,
                    speed: 0.02,
                    crit: 0.02,
                    reach: 1.2
                }, {
                    key: 'string',
                    label: 'Тетива',
                    names: ['Пеньковая', 'Шёлковая', 'Тугого боя', 'Призрачная'],
                    dmg: 2,
                    speed: 0.11,
                    crit: 0.05,
                    reach: 0.8
                }, {
                    key: 'riser',
                    label: 'Рукоять',
                    names: ['Простая', 'Удобная', 'Охотничья', 'Снайперская'],
                    dmg: 1,
                    speed: 0.06,
                    crit: 0.06,
                    reach: 0.5
                }
            ]
        }, {
            subType: 'crossbow',
            isRanged: true,
            name: 'арбалет',
			weaponClass: 'ranged',
            icon: '🎯',
            titleSlotIndex: 1,
            baseDmg: 15,
            baseCd: 680,
            baseReach: 11.0,
            projSpeed: 18.0,
            baseCrit: 0.12,
            slots: [{
                    key: 'prod',
                    label: 'Дуга',
                    names: ['Деревянная', 'Стальная', 'Рессорная', 'Титановая'],
                    dmg: 10,
                    speed: -0.02,
                    crit: 0.03,
                    reach: 1.5
                }, {
                    key: 'trigger',
                    label: 'Механизм',
                    names: ['Тугой', 'Смазанный', 'Шестерёнчатый', 'Самовзводный'],
                    titleAdjs: ['Тугой', 'Смазанный', 'Шестерёнчатый', 'Самовзводный'],
                    dmg: 2,
                    speed: 0.14,
                    crit: 0.06,
                    reach: 0
                }, {
                    key: 'stock',
                    label: 'Ложе',
                    names: ['Грубое', 'Ореховое', 'Прицельное', 'Королевское'],
                    dmg: 2,
                    speed: 0.04,
                    crit: 0.07,
                    reach: 1.0
                }
            ]
        }
    ],

    armorAndPotions: [{
            type: 'armor',
            name: 'Кожанка',
            baseVal: 22,
            icon: '🧥'
        }, {
            type: 'armor',
            name: 'Кольчуга',
            baseVal: 38,
            icon: '🛡️'
        }, {
            type: 'armor',
            name: 'Латы титана',
            baseVal: 58,
            icon: '🦾'
        }, {
            type: 'potion',
            name: 'Зелье здоровья',
            baseVal: 50,
            icon: '🧪'
        }
    ],

    rollRarity: function (forcedRarity) {
        if (forcedRarity && this.rarities[forcedRarity])
            return forcedRarity;
        const roll = Math.random();
        if (roll < 0.55)
            return 'common';
        if (roll < 0.83)
            return 'rare';
        if (roll < 0.96)
            return 'epic';
        return 'legendary';
    },

    generateWeapon: function (forcedRarity, levelBonus) {
        const arch = this.weaponArchetypes[Math.floor(Math.random() * this.weaponArchetypes.length)];
        const modules = [];
        let totalDmg = arch.baseDmg + (levelBonus || 0) * 3;
        let speedBonus = 0;
        let totalCrit = arch.baseCrit;
        let totalReach = arch.baseReach;
        let rankSum = 0;
        let weaponPrefix = '';

        for (let i = 0; i < arch.slots.length; i++) {
            const slot = arch.slots[i];
            const rKey = this.rollRarity(forcedRarity);
            const rInfo = this.rarities[rKey];
            const modName = slot.names[rInfo.rank - 1];

            if (i === arch.titleSlotIndex) {
                weaponPrefix = slot.titleAdjs ? slot.titleAdjs[rInfo.rank - 1] : modName;
            }

            const modDmg = Math.round(slot.dmg * rInfo.mult);
            const modSpeed = Number((slot.speed * rInfo.mult).toFixed(2));
            const modCrit = Number((slot.crit * rInfo.mult).toFixed(3));
            const modReach = Number((slot.reach * (0.8 + rInfo.rank * 0.15)).toFixed(2));

            totalDmg += modDmg;
            speedBonus += modSpeed;
            totalCrit += modCrit;
            totalReach += modReach;
            rankSum += rInfo.rank;

            let modEffect = null;
            if (rInfo.rank >= 2 && Math.random() < 0.75) {
                const effKeys = Object.keys(this.statusEffects);
                const chosenKey = effKeys[Math.floor(Math.random() * effKeys.length)];
                const effInfo = this.statusEffects[chosenKey];
                modEffect = {
                    key: effInfo.key,
                    name: effInfo.name,
                    icon: effInfo.icon,
                    color: effInfo.color,
                    chance: Number((0.15 + rInfo.rank * 0.1).toFixed(2)),
                    duration: effInfo.duration,
                    dpsMult: effInfo.dpsMult || 0,
                    slow: effInfo.slow || 1
                };
            }

            modules.push({
                label: slot.label,
                name: modName,
                rarity: rKey,
                color: rInfo.color,
                dmg: modDmg,
                speed: modSpeed,
                crit: modCrit,
                effect: modEffect
            });
        }

        const effectsMap = {};
        for (let i = 0; i < modules.length; i++) {
            const ef = modules[i].effect;
            if (!ef)
                continue;
            if (!effectsMap[ef.key]) {
                effectsMap[ef.key] = Object.assign({}, ef);
            } else {
                effectsMap[ef.key].chance = Math.min(0.95, Number((effectsMap[ef.key].chance + ef.chance).toFixed(2)));
            }
        }
        const weaponEffects = Object.values(effectsMap);

        const avgRank = Math.round(rankSum / arch.slots.length);
        const overallKey = avgRank >= 4 ? 'legendary' : (avgRank === 3 ? 'epic' : (avgRank === 2 ? 'rare' : 'common'));
        const overallRarity = this.rarities[overallKey];

        const speedMult = Math.max(0.5, 1 + speedBonus);
        const finalCd = Math.max(180, Math.round(arch.baseCd / speedMult));
        const finalCrit = Math.min(0.75, Number(totalCrit.toFixed(2)));
        const finalReach = Number(totalReach.toFixed(2));

        return {
            id: Date.now() + '_' + Math.random().toString(36).substr(2, 5),
            type: 'weapon',
            subType: arch.subType,
			weaponClass: arch.weaponClass || 'one_handed',
            isRanged: Boolean(arch.isRanged),
            name: weaponPrefix + ' ' + arch.name,
            icon: arch.icon,
            rarity: overallKey,
            rarityName: overallRarity.name,
            color: overallRarity.color,
            power: totalDmg,
            cd: finalCd,
            aps: Number((1000 / finalCd).toFixed(2)),
            crit: finalCrit,
            reach: finalReach,
            arc: arch.arc || 0,
            projSpeed: arch.projSpeed || 14,
            modules: modules,
            effects: weaponEffects,
            price: Math.max(20, Math.round(totalDmg * 2.8 + finalCrit * 120))
        };
    },

    generateItem: function (forcedType, forcedRarity, levelBonus) {
        if (forcedType === 'weapon' || (!forcedType && Math.random() < 0.6)) {
            return this.generateWeapon(forcedRarity, levelBonus);
        }

        const pool = forcedType
             ? this.armorAndPotions.filter(function (t) {
                return t.type === forcedType;
            })
             : this.armorAndPotions;

        const tpl = pool[Math.floor(Math.random() * pool.length)];
        const rKey = this.rollRarity(forcedRarity);
        const rInfo = this.rarities[rKey];
        const power = Math.round((tpl.baseVal + (levelBonus || 0) * 4) * rInfo.mult);

        return {
            id: Date.now() + '_' + Math.random().toString(36).substr(2, 5),
            type: tpl.type,
            name: tpl.name,
            icon: tpl.icon,
            rarity: rKey,
            rarityName: rInfo.name,
            color: rInfo.color,
            power: power,
            price: Math.max(15, Math.round(power * 2.4))
        };
    },

    loadProfile: function () {
        const raw = localStorage.getItem('extRpgSave');
        let profile = null;
        if (raw) {
            try {
                profile = JSON.parse(raw);
            } catch (e) {
                profile = null;
            }
        }

        if (!profile) {
            profile = {
                gold: 100,
                extractions: 0,
                inRaid: false,
                stash: [
                    this.generateItem('weapon', 'common', 0),
                    this.generateItem('armor', 'common', 0),
                    this.generateItem('potion', 'common', 0)
                ],
                backpack: [],
                equipped: {
                    weapon: null,
                    armor: null,
                    potion: null
                }
            };
            this.saveProfile(profile);
            return {
                profile: profile,
                lostOnDisconnect: false
            };
        }

        if (!Array.isArray(profile.backpack))
            profile.backpack = [];

        let lost = false;
        if (profile.inRaid) {
            profile.inRaid = false;
            profile.equipped = {
                weapon: null,
                armor: null,
                potion: null
            };
            profile.backpack = [];
            this.saveProfile(profile);
            lost = true;
        }

        return {
            profile: profile,
            lostOnDisconnect: lost
        };
    },

    saveProfile: function (profile) {
        localStorage.setItem('extRpgSave', JSON.stringify(profile));
    },

    // Перековка отдельного модуля оружия с пересчётом имени и всех характеристик
    reforgeWeaponModule: function (weapon, moduleIndex) {
        if (!weapon || !weapon.modules || !weapon.modules[moduleIndex])
            return false;

        const arch = this.weaponArchetypes.find(function (a) {
            return a.subType === weapon.subType;
        });
        if (!arch)
            return false;

        const slot = arch.slots[moduleIndex];
        const oldMod = weapon.modules[moduleIndex];

        // При перековке гарантированно выпадает редкость не ниже Редкой (или повышается)
        const roll = Math.random();
        let rKey = 'rare';
        if (roll < 0.18 || oldMod.rarity === 'epic')
            rKey = 'legendary';
        else if (roll < 0.55 || oldMod.rarity === 'rare')
            rKey = 'epic';

        const rInfo = this.rarities[rKey];
        const modName = slot.names[rInfo.rank - 1];

        const modDmg = Math.round(slot.dmg * rInfo.mult);
        const modSpeed = Number((slot.speed * rInfo.mult).toFixed(2));
        const modCrit = Number((slot.crit * rInfo.mult).toFixed(3));
        const modReach = Number((slot.reach * (0.8 + rInfo.rank * 0.15)).toFixed(2));

        let modEffect = null;
        if (rInfo.rank >= 2 && Math.random() < 0.85) {
            const effKeys = Object.keys(this.statusEffects);
            const chosenKey = effKeys[Math.floor(Math.random() * effKeys.length)];
            const effInfo = this.statusEffects[chosenKey];
            modEffect = {
                key: effInfo.key,
                name: effInfo.name,
                icon: effInfo.icon,
                color: effInfo.color,
                chance: Number((0.15 + rInfo.rank * 0.1).toFixed(2)),
                duration: effInfo.duration,
                dpsMult: effInfo.dpsMult || 0,
                slow: effInfo.slow || 1
            };
        }

        weapon.modules[moduleIndex] = {
            label: slot.label,
            name: modName,
            rarity: rKey,
            color: rInfo.color,
            dmg: modDmg,
            speed: modSpeed,
            crit: modCrit,
            reach: modReach,
            effect: modEffect
        };

        // Полный пересчёт статов оружия по всем 3 модулям
        let totalDmg = arch.baseDmg;
        let speedBonus = 0;
        let totalCrit = arch.baseCrit;
        let totalReach = arch.baseReach;
        let rankSum = 0;
        const effectsMap = {};

        for (let i = 0; i < weapon.modules.length; i++) {
            const m = weapon.modules[i];
            const mRank = this.rarities[m.rarity].rank;
            totalDmg += m.dmg;
            speedBonus += m.speed;
            totalCrit += m.crit;
            totalReach += (m.reach || 0);
            rankSum += mRank;

            if (i === arch.titleSlotIndex) {
                const prefix = arch.slots[i].titleAdjs ? arch.slots[i].titleAdjs[mRank - 1] : m.name;
                weapon.name = prefix + ' ' + arch.name;
            }

            if (m.effect) {
                if (!effectsMap[m.effect.key]) {
                    effectsMap[m.effect.key] = Object.assign({}, m.effect);
                } else {
                    effectsMap[m.effect.key].chance = Math.min(0.95, Number((effectsMap[m.effect.key].chance + m.effect.chance).toFixed(2)));
                }
            }
        }

        const avgRank = Math.round(rankSum / weapon.modules.length);
        const overallKey = avgRank >= 4 ? 'legendary' : (avgRank === 3 ? 'epic' : (avgRank === 2 ? 'rare' : 'common'));
        const overallRarity = this.rarities[overallKey];

        const speedMult = Math.max(0.5, 1 + speedBonus);
        weapon.cd = Math.max(180, Math.round(arch.baseCd / speedMult));
        weapon.aps = Number((1000 / weapon.cd).toFixed(2));
        weapon.crit = Math.min(0.75, Number(totalCrit.toFixed(2)));
        weapon.reach = Number(totalReach.toFixed(2));
        weapon.power = totalDmg;
        weapon.rarity = overallKey;
        weapon.rarityName = overallRarity.name;
        weapon.color = overallRarity.color;
        weapon.effects = Object.values(effectsMap);
        weapon.price = Math.max(25, Math.round(totalDmg * 2.8 + weapon.crit * 120));

        return true;
    },

    // Генерация 4 товаров для витрины торговца
    generateMerchantStock: function (extractionsCount) {
        const levelBonus = Math.min(4, Math.floor((extractionsCount || 0) / 2));
        const stock = [];

        // 1. Оружие (редкое или эпическое)
        const wRarity = Math.random() < 0.3 ? 'epic' : 'rare';
        const weapon = this.generateWeapon(wRarity, levelBonus);
        stock.push({
            kind: 'item',
            item: weapon,
            cost: Math.round(weapon.price * 1.45)
        });

        // 2. Броня
        const aRarity = Math.random() < 0.25 ? 'epic' : 'rare';
        const armor = this.generateItem('armor', aRarity, levelBonus);
        stock.push({
            kind: 'item',
            item: armor,
            cost: Math.round(armor.price * 1.4)
        });

        // 3. Зелье лечения
        const potion = this.generateItem('potion', Math.random() < 0.4 ? 'rare' : 'common', levelBonus);
        stock.push({
            kind: 'item',
            item: potion,
            cost: Math.round(potion.price * 1.3)
        });

        // 4. Запечатанный ящик контрабандиста
        stock.push({
            kind: 'crate',
            name: 'Ящик контрабандиста',
            icon: '🎁',
            color: '#f59e0b',
            desc: 'Случайный предмет с повышенным шансом редкости',
            cost: 65
        });

        return stock;
    }

};
