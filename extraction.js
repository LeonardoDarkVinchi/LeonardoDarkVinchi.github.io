class ExtractionRPG {
    constructor(canvas, ctx, onExit) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.onExit = onExit;

        this.rarities = {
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
        };

        // Базовые архетипы оружия и их 3 слота модулей
        this.weaponArchetypes = new Array({
            subType: 'sword',
            isRanged: false,
            name: 'меч',
            icon: '🗡️',
            titleSlotIndex: 0,
            baseDmg: 9,
            baseCd: 400,
            baseReach: 1.85,
            arc: 1.75,
            baseCrit: 0.06,
            slots: new Array({
                key: 'blade',
                label: 'Клинок',
                names: new Array('Ржавый', 'Стальной', 'Дамасский', 'Рунный'),
                titleAdjs: new Array('Ржавый', 'Стальной', 'Дамасский', 'Рунный'),
                dmg: 6,
                speed: 0,
                crit: 0.01,
                reach: 0.15
            }, {
                key: 'guard',
                label: 'Гарда',
                names: new Array('Простая', 'Кованая', 'Усиленная', 'Золотая'),
                dmg: 2,
                speed: 0.04,
                crit: 0.05,
                reach: 0
            }, {
                key: 'hilt',
                label: 'Рукоять',
                names: new Array('Грубая', 'Кожаная', 'Балансная', 'Драконья'),
                dmg: 1,
                speed: 0.10,
                crit: 0.03,
                reach: 0
            })
        }, {
            subType: 'axe',
            isRanged: false,
            name: 'топор',
            icon: '🪓',
            titleSlotIndex: 0,
            baseDmg: 13,
            baseCd: 540,
            baseReach: 1.6,
            arc: 2.85,
            baseCrit: 0.08,
            slots: new Array({
                key: 'head',
                label: 'Лезвие',
                names: new Array('Щербатое', 'Тяжёлое', 'Секирное', 'Палача'),
                titleAdjs: new Array('Щербатый', 'Тяжёлый', 'Секирный', 'Карающий'),
                dmg: 9,
                speed: -0.04,
                crit: 0.03,
                reach: 0.1
            }, {
                key: 'pommel',
                label: 'Навершие',
                names: new Array('Чугунное', 'Шипастое', 'Резное', 'Яростное'),
                dmg: 3,
                speed: 0.03,
                crit: 0.06,
                reach: 0
            }, {
                key: 'haft',
                label: 'Топорище',
                names: new Array('Короткое', 'Ясеневое', 'Дубовое', 'Рунное'),
                dmg: 1,
                speed: 0.11,
                crit: 0.02,
                reach: 0.15
            })
        }, {
            subType: 'spear',
            isRanged: false,
            name: 'копьё',
            icon: '🔱',
            titleSlotIndex: 0,
            baseDmg: 10,
            baseCd: 430,
            baseReach: 2.65,
            arc: 0.65,
            baseCrit: 0.09,
            slots: new Array({
                key: 'tip',
                label: 'Наконечник',
                names: new Array('Медный', 'Гранёный', 'Бронебойный', 'Звёздный'),
                titleAdjs: new Array('Медное', 'Гранёное', 'Бронебойное', 'Звёздное'),
                dmg: 7,
                speed: 0,
                crit: 0.04,
                reach: 0.2
            }, {
                key: 'binding',
                label: 'Обмотка',
                names: new Array('Тканевая', 'Жильная', 'Кольчужная', 'Мифриловая'),
                dmg: 2,
                speed: 0.06,
                crit: 0.05,
                reach: 0
            }, {
                key: 'shaft',
                label: 'Древко',
                names: new Array('Ивовое', 'Бамбуковое', 'Железное', 'Лёгкое'),
                dmg: 1,
                speed: 0.09,
                crit: 0.02,
                reach: 0.25
            })
        }, {
            subType: 'bow',
            isRanged: true,
            name: 'лук',
            icon: '🏹',
            titleSlotIndex: 0,
            baseDmg: 9,
            baseCd: 440,
            baseReach: 9.0,
            projSpeed: 13.5,
            baseCrit: 0.10,
            slots: new Array({
                key: 'limbs',
                label: 'Плечи',
                names: new Array('Гибкие', 'Тисовые', 'Композитные', 'Драконьи'),
                titleAdjs: new Array('Гибкий', 'Тисовый', 'Композитный', 'Драконий'),
                dmg: 6,
                speed: 0.02,
                crit: 0.02,
                reach: 1.2
            }, {
                key: 'string',
                label: 'Тетива',
                names: new Array('Пеньковая', 'Шёлковая', 'Тугого боя', 'Призрачная'),
                dmg: 2,
                speed: 0.11,
                crit: 0.05,
                reach: 0.8
            }, {
                key: 'riser',
                label: 'Рукоять',
                names: new Array('Простая', 'Удобная', 'Охотничья', 'Снайперская'),
                dmg: 1,
                speed: 0.06,
                crit: 0.06,
                reach: 0.5
            })
        }, {
            subType: 'crossbow',
            isRanged: true,
            name: 'арбалет',
            icon: '🎯',
            titleSlotIndex: 1,
            baseDmg: 15,
            baseCd: 680,
            baseReach: 11.0,
            projSpeed: 18.0,
            baseCrit: 0.12,
            slots: new Array({
                key: 'prod',
                label: 'Дуга',
                names: new Array('Деревянная', 'Стальная', 'Рессорная', 'Титановая'),
                dmg: 10,
                speed: -0.02,
                crit: 0.03,
                reach: 1.5
            }, {
                key: 'trigger',
                label: 'Механизм',
                names: new Array('Тугой', 'Смазанный', 'Шестерёнчатый', 'Самовзводный'),
                titleAdjs: new Array('Тугой', 'Смазанный', 'Шестерёнчатый', 'Самовзводный'),
                dmg: 2,
                speed: 0.14,
                crit: 0.06,
                reach: 0
            }, {
                key: 'stock',
                label: 'Ложе',
                names: new Array('Грубое', 'Ореховое', 'Прицельное', 'Королевское'),
                dmg: 2,
                speed: 0.04,
                crit: 0.07,
                reach: 1.0
            })
        });

        this.armorAndPotions = new Array({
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
        });

        this.state = 'lobby';
        this.isInventoryOpen = false;
        this.isConfirmExitOpen = false;
        this.hoveredItem = null;
        this.mousePos = {
            x: canvas.width / 2 + 50,
            y: canvas.height / 2
        };

        this.loadProfile();

        this.keys = {};
        this.handleKeyUpBound = this.handleKeyUp.bind(this);
        window.addEventListener('keyup', this.handleKeyUpBound);

        this.buttons = new Array();
        this.updateLayout();
    }

    destroy() {
        if (this.handleKeyUpBound) {
            window.removeEventListener('keyup', this.handleKeyUpBound);
        }
    }

    updateLayout() {
        this.tileSize = 42;
        this.viewCols = Math.ceil(this.canvas.width / this.tileSize) + 2;
        this.viewRows = Math.ceil(this.canvas.height / this.tileSize) + 2;
    }

    loadProfile() {
        const raw = localStorage.getItem('extRpgSave');
        if (raw) {
            try {
                this.profile = JSON.parse(raw);
            } catch (e) {
                this.createNewProfile();
            }
        } else {
            this.createNewProfile();
        }

        if (!Array.isArray(this.profile.backpack)) {
            this.profile.backpack = new Array();
        }

        // Если игрок закрыл вкладку во время активного рейда — сгорают экипировка и рюкзак
        if (this.profile.inRaid) {
            this.profile.inRaid = false;
            this.profile.equipped = {
                weapon: null,
                armor: null,
                potion: null
            };
            this.profile.backpack = new Array();
            this.saveProfile();
            this.lostOnDisconnect = true;
        } else {
            this.lostOnDisconnect = false;
        }

        this.backpack = this.profile.backpack;
    }

    createNewProfile() {
        this.profile = {
            gold: 100,
            extractions: 0,
            inRaid: false,
            stash: new Array(
                this.generateItem('weapon', 'common', 0),
                this.generateItem('armor', 'common', 0),
                this.generateItem('potion', 'common', 0)),
            backpack: new Array(),
            equipped: {
                weapon: null,
                armor: null,
                potion: null
            }
        };
        this.backpack = this.profile.backpack;
        this.saveProfile();
    }

    saveProfile() {
        localStorage.setItem('extRpgSave', JSON.stringify(this.profile));
    }

    rollRarity(forcedRarity) {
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
    }
    generateWeapon(forcedRarity, levelBonus) {
        const arch = this.weaponArchetypes[Math.floor(Math.random() * this.weaponArchetypes.length)];
        const modules = new Array();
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

            modules.push({
                label: slot.label,
                name: modName,
                rarity: rKey,
                color: rInfo.color,
                dmg: modDmg,
                speed: modSpeed,
                crit: modCrit
            });
        }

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
            price: Math.max(20, Math.round(totalDmg * 2.8 + finalCrit * 120))
        };
    }

    generateItem(forcedType, forcedRarity, levelBonus) {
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
    }

    recalcPlayerStats() {
        if (!this.player)
            return;
        const bonusHp = this.profile.equipped.armor ? this.profile.equipped.armor.power : 0;
        const oldMax = this.player.maxHp;
        this.player.maxHp = 100 + bonusHp;

        if (this.player.maxHp > oldMax) {
            this.player.hp += (this.player.maxHp - oldMax);
        } else if (this.player.hp > this.player.maxHp) {
            this.player.hp = this.player.maxHp;
        }

        const w = this.profile.equipped.weapon;
        if (w) {
            this.player.dmg = w.power;
            this.player.isRanged = Boolean(w.isRanged);
            this.player.attackArc = w.arc || 1.75;
            this.player.attackReach = w.reach || 1.9;
            this.player.projSpeed = w.projSpeed || 14;
            this.player.attackCdMax = w.cd || 400;
            this.player.critChance = w.crit || 0.05;
        } else {
            this.player.dmg = 5;
            this.player.isRanged = false;
            this.player.attackArc = 1.4;
            this.player.attackReach = 1.35;
            this.player.projSpeed = 0;
            this.player.attackCdMax = 320;
            this.player.critChance = 0.05;
        }
    }

    startRaid() {
        this.profile.inRaid = true;
        this.backpack = this.profile.backpack;
        this.saveProfile();
        this.isInventoryOpen = false;
        this.isConfirmExitOpen = false;
        this.hoveredItem = null;

        this.player = {
            x: 0,
            y: 0,
            hp: 100,
            maxHp: 100,
            dmg: 5,
            critChance: 0.05,
            isRanged: false,
            attackArc: 1.4,
            attackReach: 1.35,
            projSpeed: 0,
            attackCdMax: 320,
            speed: 4.5,
            attackCooldown: 0,
            attackAnim: 0,
            attackAngle: 0,
            aimAngle: 0,
            invulnTimer: 1000
        };

        this.recalcPlayerStats();
        this.player.hp = this.player.maxHp;

        this.enemies = new Array();
        this.projectiles = new Array();
        this.lootDrops = new Array();
        this.floatingTexts = new Array();

        this.portal = null;
        this.portalTimer = 25000;
        this.extractProgress = 0;
        this.raidTime = 0;
        this.kills = 0;

        for (let i = 0; i < 8; i++) {
            this.spawnEnemyAroundPlayer();
        }

        this.state = 'raid';
        if (typeof Sound !== 'undefined')
            Sound.play('win');
    }

    completeExtraction() {
        this.profile.inRaid = false;
        this.profile.extractions++;
        this.profile.backpack = this.backpack;
        this.isInventoryOpen = false;
        this.isConfirmExitOpen = false;

        this.saveProfile();
        this.state = 'extracted';
        if (typeof Sound !== 'undefined')
            Sound.play('win');
    }

    failRaid() {
        this.profile.inRaid = false;
        this.profile.equipped = {
            weapon: null,
            armor: null,
            potion: null
        };
        this.profile.backpack = new Array();
        this.backpack = this.profile.backpack;
        this.isInventoryOpen = false;
        this.isConfirmExitOpen = false;
        this.saveProfile();
        this.state = 'dead';
        if (typeof Sound !== 'undefined')
            Sound.play('boom');
    }

    getObstacleType(gx, gy) {
        if (Math.abs(gx) <= 2 && Math.abs(gy) <= 2)
            return null;
        const hash = Math.sin(gx * 127.1 + gy * 311.7) * 43758.5453;
        const val = hash - Math.floor(hash);
        if (val < 0.065)
            return 'tree';
        if (val < 0.11)
            return 'rock';
        return null;
    }

    getGroundDecor(gx, gy) {
        const hash = Math.sin(gx * 269.5 + gy * 183.3) * 19432.123;
        const val = hash - Math.floor(hash);
        if (val < 0.08)
            return 'grass';
        if (val < 0.11)
            return 'pebble';
        return null;
    }

    isTreeOrRock(gx, gy) {
        return this.getObstacleType(gx, gy) !== null;
    }

    canMoveTo(fx, fy) {
        const r = 0.32;
        const minX = Math.floor(fx + 0.5 - r);
        const maxX = Math.floor(fx + 0.5 + r);
        const minY = Math.floor(fy + 0.5 - r);
        const maxY = Math.floor(fy + 0.5 + r);

        for (let y = minY; y <= maxY; y++) {
            for (let x = minX; x <= maxX; x++) {
                if (this.isTreeOrRock(x, y))
                    return false;
            }
        }
        return true;
    }
    spawnEnemyAroundPlayer() {
        const angle = Math.random() * Math.PI * 2;
        const dist = 9 + Math.random() * 8;
        const ex = Math.round(this.player.x + Math.cos(angle) * dist);
        const ey = Math.round(this.player.y + Math.sin(angle) * dist);

        if (this.isTreeOrRock(ex, ey))
            return;

        const zoneLevel = Math.floor(Math.hypot(ex, ey) / 14);
        const isElite = Math.random() < Math.min(0.45, 0.1 + zoneLevel * 0.06);

        const maxHp = (isElite ? 55 : 24) + zoneLevel * 14;
        const dmg = (isElite ? 16 : 8) + zoneLevel * 4;

        this.enemies.push({
            x: ex,
            y: ey,
            hp: maxHp,
            maxHp: maxHp,
            dmg: dmg,
            speed: isElite ? 2.5 : 3.1,
            isElite: isElite,
            zoneLevel: zoneLevel,
            attackTimer: 0
        });
    }

    spawnPortal() {
        const angle = Math.random() * Math.PI * 2;
        const dist = 10 + Math.random() * 7;
        let px = Math.round(this.player.x + Math.cos(angle) * dist);
        let py = Math.round(this.player.y + Math.sin(angle) * dist);

        for (let r = 0; r <= 3; r++) {
            if (!this.isTreeOrRock(px + r, py)) {
                px += r;
                break;
            }
        }

        this.portal = {
            x: px,
            y: py,
            lifeTimer: 35000
        };
        this.extractProgress = 0;
        if (typeof Sound !== 'undefined')
            Sound.play('win');
    }

    normalizeAngleDiff(a, b) {
        let diff = a - b;
        while (diff > Math.PI)
            diff -= Math.PI * 2;
        while (diff < -Math.PI)
            diff += Math.PI * 2;
        return Math.abs(diff);
    }

    handleEnemyHit(enemyIndex, baseDamage, knockbackDist, hitAngle) {
        const en = this.enemies[enemyIndex];
        const isCrit = Math.random() < this.player.critChance;
        const finalDmg = isCrit ? Math.round(baseDamage * 1.8) : baseDamage;
        en.hp -= finalDmg;

        this.floatingTexts.push({
            x: en.x,
            y: en.y - 0.5,
            text: isCrit ? (finalDmg + '!') : String(finalDmg),
            color: isCrit ? '#facc15' : '#ffffff',
            isCrit: isCrit,
            life: 650
        });

        if (knockbackDist > 0) {
            const pushX = en.x + Math.cos(hitAngle) * knockbackDist;
            const pushY = en.y + Math.sin(hitAngle) * knockbackDist;
            if (this.canMoveTo(pushX, pushY)) {
                en.x = pushX;
                en.y = pushY;
            }
        }

        if (en.hp <= 0) {
            this.kills++;
            if (typeof Sound !== 'undefined')
                Sound.play('eat');

            const goldDrop = (en.isElite ? 25 : 8) + en.zoneLevel * 6;
            this.lootDrops.push({
                x: en.x,
                y: en.y,
                kind: 'gold',
                amount: goldDrop
            });

            if (en.isElite || Math.random() < 0.5) {
                const rarity = en.isElite && Math.random() < 0.4 ? 'rare' : null;
                const item = this.generateItem(null, rarity, en.zoneLevel);
                this.lootDrops.push({
                    x: en.x + (Math.random() - 0.5) * 0.4,
                    y: en.y + (Math.random() - 0.5) * 0.4,
                    kind: 'item',
                    item: item
                });
            }

            this.enemies.splice(enemyIndex, 1);
        }
    }

    playerAttack() {
        if (this.player.attackCooldown > 0 || this.state !== 'raid' || this.isInventoryOpen || this.isConfirmExitOpen)
            return;

        this.player.attackCooldown = this.player.attackCdMax;
        this.player.attackAnim = 180;
        this.player.attackAngle = this.player.aimAngle;

        if (this.player.isRanged) {
            if (typeof Sound !== 'undefined')
                Sound.play('flag');
            const w = this.profile.equipped.weapon;
            const isCrossbow = w && w.subType === 'crossbow';

            this.projectiles.push({
                x: this.player.x + Math.cos(this.player.aimAngle) * 0.45,
                y: this.player.y + Math.sin(this.player.aimAngle) * 0.45,
                vx: Math.cos(this.player.aimAngle) * this.player.projSpeed,
                vy: Math.sin(this.player.aimAngle) * this.player.projSpeed,
                angle: this.player.aimAngle,
                dmg: this.player.dmg,
                lifeDist: this.player.attackReach,
                isCrossbow: isCrossbow
            });
            return;
        }

        if (typeof Sound !== 'undefined')
            Sound.play('open');

        const reach = this.player.attackReach;
        const halfArc = this.player.attackArc / 2;

        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const en = this.enemies[i];
            const dx = en.x - this.player.x;
            const dy = en.y - this.player.y;
            const dist = Math.hypot(dx, dy);

            if (dist <= reach + 0.3) {
                const angleToEnemy = Math.atan2(dy, dx);
                const angleDiff = this.normalizeAngleDiff(angleToEnemy, this.player.attackAngle);

                if (angleDiff <= halfArc || dist < 0.65) {
                    this.handleEnemyHit(i, this.player.dmg, 0.45, angleToEnemy);
                }
            }
        }
    }

    usePotion() {
        if (this.state !== 'raid')
            return;
        const pot = this.profile.equipped.potion;
        if (!pot || this.player.hp >= this.player.maxHp)
            return;

        this.player.hp = Math.min(this.player.maxHp, this.player.hp + pot.power);
        this.profile.equipped.potion = null;
        this.saveProfile();
        if (typeof Sound !== 'undefined')
            Sound.play('win');
    }

    updateRaid(dt) {
        const playerScreenX = this.canvas.width / 2 + this.tileSize / 2;
        const playerScreenY = this.canvas.height / 2 + this.tileSize / 2;
        this.player.aimAngle = Math.atan2(this.mousePos.y - playerScreenY, this.mousePos.x - playerScreenX);

        if (this.isInventoryOpen || this.isConfirmExitOpen)
            return;

        const dtSec = dt / 1000;
        this.raidTime += dt;

        if (this.player.attackCooldown > 0)
            this.player.attackCooldown = Math.max(0, this.player.attackCooldown - dt);
        if (this.player.attackAnim > 0)
            this.player.attackAnim = Math.max(0, this.player.attackAnim - dt);
        if (this.player.invulnTimer > 0)
            this.player.invulnTimer = Math.max(0, this.player.invulnTimer - dt);

        for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
            this.floatingTexts[i].y -= 1.2 * dtSec;
            this.floatingTexts[i].life -= dt;
            if (this.floatingTexts[i].life <= 0)
                this.floatingTexts.splice(i, 1);
        }

        let dx = 0;
        let dy = 0;
        if (this.keys['arrowleft'] || this.keys['a'] || this.keys['ф'])
            dx -= 1;
        if (this.keys['arrowright'] || this.keys['d'] || this.keys['в'])
            dx += 1;
        if (this.keys['arrowup'] || this.keys['w'] || this.keys['ц'])
            dy -= 1;
        if (this.keys['arrowdown'] || this.keys['s'] || this.keys['ы'])
            dy += 1;

        if (dx !== 0 || dy !== 0) {
            const len = Math.hypot(dx, dy);
            dx /= len;
            dy /= len;

            const step = this.player.speed * dtSec;
            if (this.canMoveTo(this.player.x + dx * step, this.player.y))
                this.player.x += dx * step;
            if (this.canMoveTo(this.player.x, this.player.y + dy * step))
                this.player.y += dy * step;
        }

        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const p = this.projectiles[i];
            const stepX = p.vx * dtSec;
            const stepY = p.vy * dtSec;
            p.x += stepX;
            p.y += stepY;
            p.lifeDist -= Math.hypot(stepX, stepY);

            if (p.lifeDist <= 0 || this.isTreeOrRock(Math.round(p.x), Math.round(p.y))) {
                this.projectiles.splice(i, 1);
                continue;
            }

            let hitEnemy = false;
            for (let e = this.enemies.length - 1; e >= 0; e--) {
                const en = this.enemies[e];
                const hitRadius = en.isElite ? 0.55 : 0.45;
                if (Math.hypot(p.x - en.x, p.y - en.y) <= hitRadius) {
                    this.handleEnemyHit(e, p.dmg, p.isCrossbow ? 0.35 : 0.15, p.angle);
                    hitEnemy = true;
                    break;
                }
            }

            if (hitEnemy)
                this.projectiles.splice(i, 1);
        }

        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const en = this.enemies[i];
            const dist = Math.hypot(en.x - this.player.x, en.y - this.player.y);

            if (dist > 26) {
                this.enemies.splice(i, 1);
                continue;
            }

            if (en.attackTimer > 0)
                en.attackTimer = Math.max(0, en.attackTimer - dt);

            if (dist < 8.5 && dist > 0.85) {
                const vx = ((this.player.x - en.x) / dist) * en.speed * dtSec;
                const vy = ((this.player.y - en.y) / dist) * en.speed * dtSec;
                if (this.canMoveTo(en.x + vx, en.y))
                    en.x += vx;
                if (this.canMoveTo(en.x, en.y + vy))
                    en.y += vy;
            } else if (dist <= 0.95 && en.attackTimer <= 0) {
                en.attackTimer = 950;
                if (this.player.invulnTimer <= 0) {
                    this.player.hp -= en.dmg;
                    this.player.invulnTimer = 400;
                    if (typeof Sound !== 'undefined')
                        Sound.play('boom');

                    if (this.player.hp <= 0) {
                        this.failRaid();
                        return;
                    }
                }
            }
        }

        while (this.enemies.length < 11) {
            this.spawnEnemyAroundPlayer();
        }

        for (let i = this.lootDrops.length - 1; i >= 0; i--) {
            const drop = this.lootDrops[i];
            if (Math.hypot(drop.x - this.player.x, drop.y - this.player.y) < 0.85) {
                if (drop.kind === 'gold') {
                    this.profile.gold += drop.amount;
                    if (typeof Sound !== 'undefined')
                        Sound.play('flag');
                    this.lootDrops.splice(i, 1);
                } else if (drop.kind === 'item' && this.backpack.length < 8) {
                    this.backpack.push(drop.item);
                    if (typeof Sound !== 'undefined')
                        Sound.play('eat');
                    this.lootDrops.splice(i, 1);
                }
            }
        }

        if (!this.portal) {
            this.portalTimer -= dt;
            if (this.portalTimer <= 0)
                this.spawnPortal();
        } else {
            this.portal.lifeTimer -= dt;
            const distToPortal = Math.hypot(this.portal.x - this.player.x, this.portal.y - this.player.y);

            if (distToPortal < 1.15) {
                this.extractProgress += dt;
                if (this.extractProgress >= 3000) {
                    this.completeExtraction();
                    return;
                }
            } else {
                this.extractProgress = Math.max(0, this.extractProgress - dt * 1.5);
            }

            if (this.portal.lifeTimer <= 0) {
                this.portal = null;
                this.portalTimer = 30000;
                this.extractProgress = 0;
            }
        }
    }

    initCamp() {
        this.campCols = 15;
        this.campRows = 11;
        this.campPlayer = {
            x: 7,
            y: 6,
            speed: 4.6,
            aimAngle: -Math.PI / 2,
            attackCooldown: 0,
            attackAnim: 0,
            attackAngle: 0
        };

        // Интерактивные объекты лагеря
        this.campStations = new Array({
            id: 'stash',
            x: 3,
            y: 5,
            icon: '📦',
            label: 'Сундук-схрон',
            color: '#f59e0b'
        }, {
            id: 'merchant',
            x: 11,
            y: 5,
            icon: '⚖️',
            label: 'Торговец (60💰)',
            color: '#10b981'
        }, {
            id: 'portal',
            x: 7,
            y: 2,
            icon: '🌀',
            label: 'В вылазку!',
            color: '#38bdf8'
        });

        this.campDummy = {
            x: 7,
            y: 8,
            hitAnim: 0
        };
        this.campFloats = new Array();
        this.campProjectiles = new Array();
        this.campModal = null; // null | 'stash' | 'merchant'
    }

    getCampObstacle(gx, gy) {
        if (gx <= 0 || gx >= this.campCols - 1 || gy <= 0 || gy >= this.campRows - 1)
            return 'fence';
        if (gx === 7 && gy === 5)
            return 'campfire';
        if (gx === 3 && gy === 5)
            return 'station';
        if (gx === 11 && gy === 5)
            return 'station';
        if (gx === 7 && gy === 8)
            return 'dummy';
        return null;
    }

    canMoveInCamp(fx, fy) {
        const r = 0.32;
        const minX = Math.floor(fx + 0.5 - r);
        const maxX = Math.floor(fx + 0.5 + r);
        const minY = Math.floor(fy + 0.5 - r);
        const maxY = Math.floor(fy + 0.5 + r);

        for (let y = minY; y <= maxY; y++) {
            for (let x = minX; x <= maxX; x++) {
                if (this.getCampObstacle(x, y) !== null)
                    return false;
            }
        }
        return true;
    }

    getNearestCampStation() {
        if (!this.campPlayer)
            return null;
        let best = null;
        let minDist = 2.1;
        for (let i = 0; i < this.campStations.length; i++) {
            const st = this.campStations[i];
            const d = Math.hypot(st.x - this.campPlayer.x, st.y - this.campPlayer.y);
            if (d <= minDist) {
                minDist = d;
                best = st;
            }
        }
        return best;
    }

    interactWithStation(station) {
        if (!station)
            return;
        if (typeof Sound !== 'undefined')
            Sound.play('click');
        if (station.id === 'stash') {
            this.campModal = 'stash';
            this.hoveredItem = null;
        } else if (station.id === 'merchant') {
            this.campModal = 'merchant';
            this.hoveredItem = null;
        } else if (station.id === 'portal') {
            this.campModal = null;
            this.startRaid();
        }
    }

    campAttack() {
        const p = this.campPlayer;
        if (!p || p.attackCooldown > 0 || this.campModal)
            return;

        const w = this.profile.equipped.weapon;
        const cd = w ? w.cd : 350;
        const isRanged = w ? Boolean(w.isRanged) : false;
        const reach = w ? w.reach : 1.5;
        const arc = w ? (w.arc || 1.6) : 1.4;
        const dmg = w ? w.power : 5;
        const crit = w ? (w.crit || 0.05) : 0.05;

        p.attackCooldown = cd;
        p.attackAnim = 180;
        p.attackAngle = p.aimAngle;

        if (isRanged) {
            if (typeof Sound !== 'undefined')
                Sound.play('flag');
            this.campProjectiles.push({
                x: p.x + Math.cos(p.aimAngle) * 0.45,
                y: p.y + Math.sin(p.aimAngle) * 0.45,
                vx: Math.cos(p.aimAngle) * (w.projSpeed || 14),
                vy: Math.sin(p.aimAngle) * (w.projSpeed || 14),
                angle: p.aimAngle,
                dmg: dmg,
                crit: crit,
                lifeDist: reach
            });
            return;
        }

        if (typeof Sound !== 'undefined')
            Sound.play('open');
        const dx = this.campDummy.x - p.x;
        const dy = this.campDummy.y - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= reach + 0.4) {
            const diff = this.normalizeAngleDiff(Math.atan2(dy, dx), p.attackAngle);
            if (diff <= arc / 2 || dist < 0.8) {
                const isCrit = Math.random() < crit;
                const val = isCrit ? Math.round(dmg * 1.8) : dmg;
                this.campDummy.hitAnim = 180;
                this.campFloats.push({
                    x: this.campDummy.x,
                    y: this.campDummy.y - 0.5,
                    text: isCrit ? (val + '!') : String(val),
                    color: isCrit ? '#facc15' : '#ffffff',
                    isCrit: isCrit,
                    life: 650
                });
            }
        }
    }

    updateCamp(dt) {
        if (!this.campPlayer)
            this.initCamp();
        const dtSec = dt / 1000;
        const p = this.campPlayer;

        const s = this.tileSize;
        const offX = Math.floor((this.canvas.width - this.campCols * s) / 2);
        const offY = Math.floor((this.canvas.height - this.campRows * s) / 2) + 15;
        const pxScreen = offX + p.x * s + s / 2;
        const pyScreen = offY + p.y * s + s / 2;
        p.aimAngle = Math.atan2(this.mousePos.y - pyScreen, this.mousePos.x - pxScreen);

        if (p.attackCooldown > 0)
            p.attackCooldown = Math.max(0, p.attackCooldown - dt);
        if (p.attackAnim > 0)
            p.attackAnim = Math.max(0, p.attackAnim - dt);
        if (this.campDummy.hitAnim > 0)
            this.campDummy.hitAnim = Math.max(0, this.campDummy.hitAnim - dt);

        for (let i = this.campFloats.length - 1; i >= 0; i--) {
            this.campFloats[i].y -= 1.2 * dtSec;
            this.campFloats[i].life -= dt;
            if (this.campFloats[i].life <= 0)
                this.campFloats.splice(i, 1);
        }

        for (let i = this.campProjectiles.length - 1; i >= 0; i--) {
            const pr = this.campProjectiles[i];
            pr.x += pr.vx * dtSec;
            pr.y += pr.vy * dtSec;
            pr.lifeDist -= Math.hypot(pr.vx * dtSec, pr.vy * dtSec);

            const gx = Math.round(pr.x);
            const gy = Math.round(pr.y);
            if (pr.lifeDist <= 0 || gx <= 0 || gx >= this.campCols - 1 || gy <= 0 || gy >= this.campRows - 1) {
                this.campProjectiles.splice(i, 1);
                continue;
            }

            if (Math.hypot(pr.x - this.campDummy.x, pr.y - this.campDummy.y) < 0.6) {
                const isCrit = Math.random() < pr.crit;
                const val = isCrit ? Math.round(pr.dmg * 1.8) : pr.dmg;
                this.campDummy.hitAnim = 180;
                this.campFloats.push({
                    x: this.campDummy.x,
                    y: this.campDummy.y - 0.5,
                    text: isCrit ? (val + '!') : String(val),
                    color: isCrit ? '#facc15' : '#ffffff',
                    isCrit: isCrit,
                    life: 650
                });
                this.campProjectiles.splice(i, 1);
            }
        }

        if (this.campModal)
            return;

        let dx = 0;
        let dy = 0;
        if (this.keys['arrowleft'] || this.keys['a'] || this.keys['ф'])
            dx -= 1;
        if (this.keys['arrowright'] || this.keys['d'] || this.keys['в'])
            dx += 1;
        if (this.keys['arrowup'] || this.keys['w'] || this.keys['ц'])
            dy -= 1;
        if (this.keys['arrowdown'] || this.keys['s'] || this.keys['ы'])
            dy += 1;

        if (dx !== 0 || dy !== 0) {
            const len = Math.hypot(dx, dy);
            dx /= len;
            dy /= len;
            const step = p.speed * dtSec;
            if (this.canMoveInCamp(p.x + dx * step, p.y))
                p.x += dx * step;
            if (this.canMoveInCamp(p.x, p.y + dy * step))
                p.y += dy * step;
        }
    }

    handleEscape() {
        if (this.state === 'lobby') {
            if (this.campModal) {
                this.campModal = null;
                this.hoveredItem = null;
                if (typeof Sound !== 'undefined')
                    Sound.play('click');
                return true;
            }
            return false;
        }

        if (this.state === 'raid') {
            if (this.isInventoryOpen) {
                this.isInventoryOpen = false;
                this.hoveredItem = null;
                if (typeof Sound !== 'undefined')
                    Sound.play('click');
                return true;
            }
            if (this.isConfirmExitOpen) {
                this.isConfirmExitOpen = false;
                if (typeof Sound !== 'undefined')
                    Sound.play('click');
                return true;
            }
            this.isConfirmExitOpen = true;
            if (typeof Sound !== 'undefined')
                Sound.play('flag');
            return true;
        }
        return false;
    }

    handleMouseMove(mx, my) {
        this.mousePos.x = mx;
        this.mousePos.y = my;
        this.hoveredItem = null;

        for (let i = 0; i < this.buttons.length; i++) {
            const btn = this.buttons[i];
            if (btn.item && mx >= btn.x && mx <= btn.x + btn.w && my >= btn.y && my <= btn.y + btn.h) {
                this.hoveredItem = btn.item;
                break;
            }
        }
    }

    handleKeyDown(key) {
        const k = key.toLowerCase();
        this.keys[k] = true;

        if (this.state === 'lobby') {
            if (k === 'i' || k === 'ш' || k === 'tab') {
                this.campModal = this.campModal === 'stash' ? null : 'stash';
                this.hoveredItem = null;
                if (typeof Sound !== 'undefined')
                    Sound.play('click');
                return;
            }
            if (k === 'e' || k === 'у' || k === 'f' || k === 'а') {
                if (this.campModal) {
                    this.campModal = null;
                    this.hoveredItem = null;
                } else {
                    const st = this.getNearestCampStation();
                    if (st)
                        this.interactWithStation(st);
                }
                return;
            }
            if (k === ' ' && !this.campModal) {
                this.campAttack();
            }
            return;
        }

        if (this.state === 'raid') {
            if (k === 'i' || k === 'ш' || k === 'tab') {
                if (!this.isConfirmExitOpen) {
                    this.isInventoryOpen = !this.isInventoryOpen;
                    this.hoveredItem = null;
                    if (typeof Sound !== 'undefined')
                        Sound.play('click');
                }
                return;
            }
            if (this.isInventoryOpen || this.isConfirmExitOpen)
                return;

            if (k === ' ')
                this.playerAttack();
            else if (k === 'q' || k === 'e' || k === 'й' || k === 'у' || k === '1')
                this.usePotion();
        } else if (this.state === 'dead' || this.state === 'extracted') {
            if (k === ' ' || k === 'enter') {
                this.initCamp();
                this.state = 'lobby';
            }
        }
    }

    handleKeyUp(e) {
        this.keys[e.key.toLowerCase()] = false;
    }

    handleLeftClick(mx, my) {
        this.mousePos.x = mx;
        this.mousePos.y = my;

        for (let i = 0; i < this.buttons.length; i++) {
            const btn = this.buttons[i];
            if (mx >= btn.x && mx <= btn.x + btn.w && my >= btn.y && my <= btn.y + btn.h) {
                if (typeof Sound !== 'undefined')
                    Sound.play('click');
                btn.onClick();
                return;
            }
        }

        if (this.state === 'lobby' && !this.campModal) {
            this.campAttack();
        } else if (this.state === 'raid' && !this.isInventoryOpen && !this.isConfirmExitOpen) {
            this.playerAttack();
        }
    }

    handleRightClick(mx, my) {
        if (this.state === 'lobby' || (this.state === 'raid' && this.isInventoryOpen)) {
            for (let i = 0; i < this.buttons.length; i++) {
                const btn = this.buttons[i];
                if (btn.onRightClick && mx >= btn.x && mx <= btn.x + btn.w && my >= btn.y && my <= btn.y + btn.h) {
                    if (typeof Sound !== 'undefined')
                        Sound.play('flag');
                    btn.onRightClick();
                    return;
                }
            }
        }
    }

    moveStashToBackpack(index) {
        const item = this.profile.stash[index];
        if (!item || this.profile.backpack.length >= 8)
            return;
        this.profile.backpack.push(item);
        this.profile.stash.splice(index, 1);
        this.saveProfile();
    }

    moveBackpackToStash(index) {
        const item = this.profile.backpack[index];
        if (!item || this.profile.stash.length >= 18)
            return;
        this.profile.stash.push(item);
        this.profile.backpack.splice(index, 1);
        this.saveProfile();
    }

    equipFromBackpack(index) {
        const item = this.profile.backpack[index];
        if (!item)
            return;
        const slot = item.type;
        const prev = this.profile.equipped[slot];
        this.profile.equipped[slot] = item;
        this.profile.backpack.splice(index, 1);
        if (prev)
            this.profile.backpack.push(prev);
        this.recalcPlayerStats();
        this.saveProfile();
    }

    unequipSlot(slot) {
        const item = this.profile.equipped[slot];
        if (!item)
            return;

        if (this.profile.backpack.length < 8) {
            this.profile.backpack.push(item);
            this.profile.equipped[slot] = null;
        } else if (this.state === 'lobby' && this.profile.stash.length < 18) {
            this.profile.stash.push(item);
            this.profile.equipped[slot] = null;
        } else {
            return;
        }

        this.recalcPlayerStats();
        this.saveProfile();
    }

    unequipInRaid(slot) {
        this.unequipSlot(slot);
    }

    dropFromBackpack(index) {
        const item = this.backpack[index];
        if (!item)
            return;
        this.backpack.splice(index, 1);
        this.lootDrops.push({
            x: this.player.x + (Math.random() - 0.5) * 0.6,
            y: this.player.y + 0.95,
            kind: 'item',
            item: item
        });
    }

    buyCrate() {
        if (this.profile.gold < 60 || this.profile.stash.length >= 18)
            return;
        this.profile.gold -= 60;
        this.profile.stash.push(this.generateItem(null, null, 1));
        this.saveProfile();
        if (typeof Sound !== 'undefined')
            Sound.play('win');
    }
    drawItemTooltip() {
        const item = this.hoveredItem;
        if (!item)
            return;

        const ctx = this.ctx;
        const hasModules = item.modules && item.modules.length > 0;
        const w = 270;
        const h = hasModules ? 168 : 88;

        let tx = this.mousePos.x + 16;
        let ty = this.mousePos.y + 16;
        if (tx + w > this.canvas.width - 10)
            tx = this.mousePos.x - w - 12;
        if (ty + h > this.canvas.height - 10)
            ty = this.mousePos.y - h - 12;

        ctx.fillStyle = 'rgba(15, 23, 42, 0.96)';
        ctx.fillRect(tx, ty, w, h);
        ctx.strokeStyle = item.color;
        ctx.lineWidth = 2;
        ctx.strokeRect(tx, ty, w, h);

        ctx.fillStyle = item.color;
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(item.icon + ' ' + item.name, tx + 10, ty + 22);

        ctx.fillStyle = '#e2e8f0';
        ctx.font = '12px sans-serif';
        if (item.type === 'weapon') {
            const critPct = Math.round((item.crit || 0) * 100);
            const aps = item.aps || (1000 / (item.cd || 400)).toFixed(2);
            ctx.fillText('Урон: ' + item.power + '  |  Скор: ' + aps + '/с  |  Крит: ' + critPct + '%', tx + 10, ty + 42);
            ctx.fillStyle = '#94a3b8';
            ctx.fillText('Дальность: ' + item.reach + ' м  |  Цена: ' + item.price + '💰', tx + 10, ty + 60);

            if (hasModules) {
                ctx.strokeStyle = '#334155';
                ctx.beginPath();
                ctx.moveTo(tx + 10, ty + 70);
                ctx.lineTo(tx + w - 10, ty + 70);
                ctx.stroke();

                for (let i = 0; i < item.modules.length; i++) {
                    const m = item.modules[i];
                    const my = ty + 88 + i * 24;
                    ctx.fillStyle = m.color;
                    ctx.font = 'bold 11px sans-serif';
                    ctx.fillText('• ' + m.label + ': ' + m.name, tx + 10, my);

                    ctx.fillStyle = '#cbd5e1';
                    ctx.font = '11px sans-serif';
                    const bonusStr = '+' + m.dmg + ' ур. | ' + Math.round(m.crit * 100) + '% крит';
                    ctx.textAlign = 'right';
                    ctx.fillText(bonusStr, tx + w - 10, my);
                    ctx.textAlign = 'left';
                }
            }
        } else {
            const statLabel = item.type === 'armor' ? ('Защита: +' + item.power + ' HP') : ('Лечение: +' + item.power + ' HP');
            ctx.fillText(statLabel + '  |  Цена: ' + item.price + '💰', tx + 10, ty + 46);
        }
    }

    drawCampModal(theme) {
        if (!this.campModal)
            return;
        const ctx = this.ctx;
        const cx = this.canvas.width / 2;
        const cy = this.canvas.height / 2;

        ctx.fillStyle = 'rgba(2, 6, 23, 0.82)';
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        const boxW = Math.min(860, this.canvas.width - 30);
        const boxH = 475;
        const bx = cx - boxW / 2;
        const by = cy - boxH / 2;

        ctx.fillStyle = theme.cardBg;
        ctx.fillRect(bx, by, boxW, boxH);
        ctx.strokeStyle = this.campModal === 'merchant' ? '#10b981' : '#f59e0b';
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, by, boxW, boxH);

        ctx.fillStyle = theme.text;
        ctx.font = 'bold 20px sans-serif';
        ctx.textAlign = 'center';
        const title = this.campModal === 'merchant' ? '⚖️ Лавка торговца, Рюкзак и Схрон' : '📦 Личный сундук-схрон и Сборы в рейд';
        ctx.fillText(title, cx, by + 30);

        ctx.fillStyle = theme.subtext;
        ctx.font = '12px sans-serif';
        ctx.fillText(
            'Рюкзак: ЛКМ надеть / ПКМ в сундук  |  Сундук: ЛКМ в рюкзак / ПКМ продать  |  E / Esc — закрыть',
            cx,
            by + 52);

        const topY = by + 84;
        const col1X = bx + 18;
        const col2X = bx + 252;
        const col3X = bx + 506;

        // --- 1. Левая колонка: Экипировка на герое ---
        ctx.fillStyle = theme.text;
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('🛡️ На герое (риск)', col1X, topY - 10);

        const slots = new Array({
            key: 'weapon',
            label: 'Оружие'
        }, {
            key: 'armor',
            label: 'Броня'
        }, {
            key: 'potion',
            label: 'Зелье (Q)'
        });

        for (let i = 0; i < slots.length; i++) {
            const s = slots[i];
            const sy = topY + i * 64;
            const item = this.profile.equipped[s.key];

            ctx.fillStyle = theme.bg;
            ctx.fillRect(col1X, sy, 216, 54);
            ctx.strokeStyle = item ? item.color : theme.border;
            ctx.lineWidth = 1.5;
            ctx.strokeRect(col1X, sy, 216, 54);

            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            if (item) {
                ctx.fillStyle = item.color;
                ctx.font = 'bold 12px sans-serif';
                ctx.fillText(item.icon + ' ' + item.name, col1X + 8, sy + 18);
                ctx.fillStyle = theme.subtext;
                ctx.font = '11px sans-serif';
                ctx.fillText('Клик — снять в рюкзак', col1X + 8, sy + 37);

                this.buttons.push({
                    x: col1X,
                    y: sy,
                    w: 216,
                    h: 54,
                    item: item,
                    onClick: () => {
                        this.unequipSlot(s.key);
                    }
                });
            } else {
                ctx.fillStyle = theme.subtext;
                ctx.font = '13px sans-serif';
                ctx.fillText(s.label + ': Пусто', col1X + 10, sy + 27);
            }
        }

        const crateY = topY + 204;
        const canBuy = this.profile.gold >= 60 && this.profile.stash.length < 18;
        ctx.fillStyle = canBuy ? '#d97706' : theme.secBtnBg;
        ctx.fillRect(col1X, crateY, 216, 46);
        ctx.fillStyle = canBuy ? '#ffffff' : theme.subtext;
        ctx.font = 'bold 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🎁 Ящик лута (60💰)', col1X + 108, crateY + 23);

        if (canBuy) {
            this.buttons.push({
                x: col1X,
                y: crateY,
                w: 216,
                h: 46,
                onClick: () => {
                    this.buyCrate();
                }
            });
        }

        // --- 2. Центральная колонка: Походный рюкзак (8 ячеек, 2x4) ---
        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.fillText('🎒 Рюкзак в рейд (' + this.profile.backpack.length + '/8)', col2X, topY - 10);

        const bpW = 114;
        const bpH = 54;
        const bpGap = 8;

        for (let i = 0; i < 8; i++) {
            const col = i % 2;
            const row = Math.floor(i / 2);
            const sx = col2X + col * (bpW + bpGap);
            const sy = topY + row * (bpH + bpGap);
            const item = this.profile.backpack[i];

            ctx.fillStyle = theme.bg;
            ctx.fillRect(sx, sy, bpW, bpH);
            ctx.strokeStyle = item ? item.color : theme.border;
            ctx.lineWidth = item ? 1.5 : 1;
            ctx.strokeRect(sx, sy, bpW, bpH);

            if (item) {
                ctx.fillStyle = item.color;
                ctx.font = 'bold 11px sans-serif';
                ctx.textAlign = 'left';
                ctx.textBaseline = 'middle';
                ctx.fillText(item.icon + ' ' + item.name, sx + 6, sy + 17);

                ctx.fillStyle = theme.subtext;
                ctx.font = '10px sans-serif';
                ctx.fillText('+' + item.power + ' (' + item.rarityName + ')', sx + 6, sy + 37);

                const idx = i;
                this.buttons.push({
                    x: sx,
                    y: sy,
                    w: bpW,
                    h: bpH,
                    item: item,
                    onClick: () => {
                        this.equipFromBackpack(idx);
                    },
                    onRightClick: () => {
                        this.moveBackpackToStash(idx);
                    }
                });
            }
        }

        // --- 3. Правая колонка: Безопасный Сундук-схрон (18 ячеек, 3x6) ---
        ctx.fillStyle = '#f59e0b';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.fillText('📦 Сундук-схрон (' + this.profile.stash.length + '/18)', col3X, topY - 10);

        const stW = 108;
        const stH = 46;
        const stGap = 6;

        for (let i = 0; i < 18; i++) {
            const col = i % 3;
            const row = Math.floor(i / 3);
            const sx = col3X + col * (stW + stGap);
            const sy = topY + row * (stH + stGap);
            const item = this.profile.stash[i];

            ctx.fillStyle = theme.bg;
            ctx.fillRect(sx, sy, stW, stH);
            ctx.strokeStyle = item ? item.color : theme.border;
            ctx.lineWidth = item ? 1.5 : 1;
            ctx.strokeRect(sx, sy, stW, stH);

            if (item) {
                ctx.fillStyle = item.color;
                ctx.font = 'bold 10px sans-serif';
                ctx.textAlign = 'left';
                ctx.textBaseline = 'middle';
                ctx.fillText(item.icon + ' ' + item.name, sx + 5, sy + 15);

                ctx.fillStyle = theme.subtext;
                ctx.font = '10px sans-serif';
                ctx.fillText('+' + item.power + ' | ' + item.price + '💰', sx + 5, sy + 32);

                const idx = i;
                this.buttons.push({
                    x: sx,
                    y: sy,
                    w: stW,
                    h: stH,
                    item: item,
                    onClick: () => {
                        this.moveStashToBackpack(idx);
                    },
                    onRightClick: () => {
                        this.profile.gold += item.price;
                        this.profile.stash.splice(idx, 1);
                        this.saveProfile();
                    }
                });
            }
        }

        // Кнопка закрытия строго ниже всех сеток (by + 422, нижний край ячеек ~ by + 390)
        const closeY = by + boxH - 52;
        ctx.fillStyle = '#3b82f6';
        ctx.fillRect(cx - 110, closeY, 220, 36);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Закрыть [E / Esc]', cx, closeY + 18);
        ctx.textBaseline = 'alphabetic';

        this.buttons.push({
            x: cx - 110,
            y: closeY,
            w: 220,
            h: 36,
            onClick: () => {
                this.campModal = null;
                this.hoveredItem = null;
            }
        });

        this.drawItemTooltip();
    }

    drawLobby(theme, timestamp) {
        if (!this.campPlayer)
            this.initCamp();
        const ctx = this.ctx;
        const s = this.tileSize;
        this.buttons = new Array();

        const mapW = this.campCols * s;
        const mapH = this.campRows * s;
        const offX = Math.floor((this.canvas.width - mapW) / 2);
        const offY = Math.floor((this.canvas.height - mapH) / 2) + 15;

        // Фон земли лагеря
        ctx.fillStyle = theme.isDark ? '#13221c' : '#1e352b';
        ctx.fillRect(offX, offY, mapW, mapH);

        // Отрисовка клеток, частокола, костра и чучела
        for (let r = 0; r < this.campRows; r++) {
            for (let c = 0; c < this.campCols; c++) {
                const x = offX + c * s;
                const y = offY + r * s;

                ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
                ctx.lineWidth = 1;
                ctx.strokeRect(x, y, s, s);

                const obs = this.getCampObstacle(c, r);
                if (obs === 'fence') {
                    ctx.fillStyle = '#78350f';
                    ctx.fillRect(x + 3, y + 3, s - 6, s - 6);
                    ctx.fillStyle = '#92400e';
                    ctx.beginPath();
                    ctx.arc(x + s / 2, y + s / 2, s * 0.34, 0, Math.PI * 2);
                    ctx.fill();
                } else if (obs === 'campfire') {
                    // Костёр в центре лагеря
                    const flicker = Math.sin(timestamp * 0.015) * 3;
                    ctx.fillStyle = 'rgba(249, 115, 22, 0.22)';
                    ctx.beginPath();
                    ctx.arc(x + s / 2, y + s / 2, s * 0.85 + flicker, 0, Math.PI * 2);
                    ctx.fill();

                    ctx.fillStyle = '#78350f';
                    ctx.fillRect(x + 8, y + s / 2 - 3, s - 16, 6);
                    ctx.fillRect(x + s / 2 - 3, y + 8, 6, s - 16);

                    ctx.fillStyle = '#f97316';
                    ctx.beginPath();
                    ctx.arc(x + s / 2, y + s / 2, 10 + flicker * 0.4, 0, Math.PI * 2);
                    ctx.fill();

                    ctx.fillStyle = '#fef08a';
                    ctx.beginPath();
                    ctx.arc(x + s / 2, y + s / 2, 5, 0, Math.PI * 2);
                    ctx.fill();
                } else if (obs === 'dummy') {
                    // Тренировочное чучело снизу
                    const shake = this.campDummy.hitAnim > 0 ? Math.sin(timestamp * 0.08) * 4 : 0;
                    ctx.fillStyle = '#b45309';
                    ctx.fillRect(x + s / 2 - 3 + shake, y + 6, 6, s - 10);
                    ctx.fillRect(x + 6 + shake, y + 16, s - 12, 5);
                    ctx.fillStyle = '#fde68a';
                    ctx.beginPath();
                    ctx.arc(x + s / 2 + shake, y + 12, 8, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        }

        // Отрисовка интерактивных станций (Сундук, Торговец, Портал)
        const nearest = this.getNearestCampStation();
        for (let i = 0; i < this.campStations.length; i++) {
            const st = this.campStations[i];
            const sx = offX + st.x * s;
            const sy = offY + st.y * s;
            const isNear = nearest && nearest.id === st.id;

            ctx.fillStyle = isNear ? 'rgba(255, 255, 255, 0.16)' : 'rgba(15, 23, 42, 0.55)';
            ctx.fillRect(sx + 2, sy + 2, s - 4, s - 4);
            ctx.strokeStyle = isNear ? '#ffffff' : st.color;
            ctx.lineWidth = isNear ? 2.5 : 1.5;
            ctx.strokeRect(sx + 2, sy + 2, s - 4, s - 4);

            ctx.font = '22px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(st.icon, sx + s / 2, sy + s / 2);

            // Подпись над объектом
            ctx.fillStyle = isNear ? '#ffffff' : st.color;
            ctx.font = 'bold 11px sans-serif';
            ctx.fillText(st.label, sx + s / 2, sy - 10);

            // Клик по объекту (если герой рядом — сразу открывает)
            const stationRef = st;
            this.buttons.push({
                x: sx,
                y: sy,
                w: s,
                h: s,
                onClick: () => {
                    const dist = Math.hypot(stationRef.x - this.campPlayer.x, stationRef.y - this.campPlayer.y);
                    if (dist <= 2.4)
                        this.interactWithStation(stationRef);
                }
            });
        }

        // Стрелы/болты на тренировочном полигоне лагеря
        for (let i = 0; i < this.campProjectiles.length; i++) {
            const pr = this.campProjectiles[i];
            const bx = offX + pr.x * s + s / 2;
            const by = offY + pr.y * s + s / 2;
            ctx.save();
            ctx.translate(bx, by);
            ctx.rotate(pr.angle);
            ctx.fillStyle = '#e2e8f0';
            ctx.fillRect(-10, -1.5, 20, 3);
            ctx.restore();
        }

        // Отрисовка героя в лагере с надетым оружием
        const p = this.campPlayer;
        const savedPlayer = this.player;
        const w = this.profile.equipped.weapon;
        this.player = {
            aimAngle: p.aimAngle,
            attackAnim: p.attackAnim,
            attackAngle: p.attackAngle,
            attackArc: w ? (w.arc || 1.75) : 1.4,
            isRanged: w ? Boolean(w.isRanged) : false
        };
        this.drawPlayerWithWeapon(offX + p.x * s + s / 2, offY + p.y * s + s / 2);
        this.player = savedPlayer;

        // Вылетающие цифры урона на чучеле
        for (let i = 0; i < this.campFloats.length; i++) {
            const ft = this.campFloats[i];
            const fx = offX + ft.x * s + s / 2;
            const fy = offY + ft.y * s + s / 2;
            ctx.globalAlpha = Math.max(0, ft.life / 650);
            ctx.fillStyle = ft.color;
            ctx.font = ft.isCrit ? 'bold 17px sans-serif' : 'bold 13px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(ft.text, fx, fy);
        }
        ctx.globalAlpha = 1;
        ctx.textBaseline = 'alphabetic';

        // Подсказка взаимодействия [E] при подходе к сундуку/торговцу/порталу
        if (nearest && !this.campModal) {
            const hintY = offY + mapH + 26;
            ctx.fillStyle = '#38bdf8';
            ctx.font = 'bold 15px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('Нажмите [E] или кликните: ' + nearest.label, this.canvas.width / 2, hintY);
        }

        // Верхняя панель статуса лагеря
        ctx.fillStyle = theme.text;
        ctx.font = 'bold 18px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(
            '🏕️ Лагерь  |  💰 ' + this.profile.gold + '  |  🌀 Выходов: ' + this.profile.extractions,
            offX,
            offY - 14);

        // Быстрая кнопка открытия сундука в HUD лагеря
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(offX + mapW - 150, offY - 34, 150, 26);
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('📦 Сундук [I]', offX + mapW - 75, offY - 21);
        ctx.textBaseline = 'alphabetic';

        this.buttons.push({
            x: offX + mapW - 150,
            y: offY - 34,
            w: 150,
            h: 26,
            onClick: () => {
                this.campModal = this.campModal === 'stash' ? null : 'stash';
                this.hoveredItem = null;
            }
        });

        if (this.lostOnDisconnect) {
            ctx.fillStyle = '#ef4444';
            ctx.font = 'bold 13px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('⚠️ Прошлый рейд был прерван без портала — снаряжение утеряно!', this.canvas.width / 2, offY - 42);
        }

        if (this.campModal) {
            this.drawCampModal(theme);
        }
    }

    drawTree(sx, sy, s) {
        const ctx = this.ctx;
        const cx = sx + s / 2;
        const cy = sy + s / 2;

        ctx.fillStyle = 'rgba(2, 6, 23, 0.35)';
        ctx.beginPath();
        ctx.ellipse(cx + 3, cy + s * 0.28, s * 0.42, s * 0.22, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#78350f';
        ctx.fillRect(cx - 4, cy + 2, 8, s * 0.32);

        ctx.fillStyle = '#14532d';
        ctx.beginPath();
        ctx.arc(cx, cy - 2, s * 0.42, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#15803d';
        ctx.beginPath();
        ctx.arc(cx - 3, cy - 6, s * 0.3, 0, Math.PI * 2);
        ctx.fill();
    }

    drawRock(sx, sy, s) {
        const ctx = this.ctx;
        const cx = sx + s / 2;
        const cy = sy + s / 2;

        ctx.fillStyle = 'rgba(2, 6, 23, 0.35)';
        ctx.beginPath();
        ctx.ellipse(cx + 2, cy + s * 0.25, s * 0.4, s * 0.2, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.moveTo(cx - s * 0.36, cy + s * 0.16);
        ctx.lineTo(cx - s * 0.28, cy - s * 0.24);
        ctx.lineTo(cx + s * 0.08, cy - s * 0.34);
        ctx.lineTo(cx + s * 0.38, cy - s * 0.08);
        ctx.lineTo(cx + s * 0.3, cy + s * 0.22);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#64748b';
        ctx.beginPath();
        ctx.moveTo(cx - s * 0.24, cy - s * 0.2);
        ctx.lineTo(cx + s * 0.06, cy - s * 0.3);
        ctx.lineTo(cx + s * 0.16, cy - s * 0.04);
        ctx.lineTo(cx - s * 0.12, cy + s * 0.02);
        ctx.closePath();
        ctx.fill();
    }

    drawPlayerWithWeapon(px, py) {
        const ctx = this.ctx;
        const w = this.profile.equipped.weapon;
        const subType = w ? w.subType : 'fist';

        let renderAngle = this.player.aimAngle;
        if (!this.player.isRanged && this.player.attackAnim > 0) {
            const progress = 1 - this.player.attackAnim / 180;
            renderAngle = this.player.attackAngle + (progress - 0.5) * this.player.attackArc;
        }

        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(renderAngle);

        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#0284c7';
        ctx.beginPath();
        ctx.arc(0, -11, 5, 0, Math.PI * 2);
        ctx.arc(0, 11, 5, 0, Math.PI * 2);
        ctx.fill();

        if (subType === 'sword') {
            ctx.fillStyle = '#e2e8f0';
            ctx.beginPath();
            ctx.moveTo(14, -2.5);
            ctx.lineTo(36, -2);
            ctx.lineTo(42, 0);
            ctx.lineTo(36, 2);
            ctx.lineTo(14, 2.5);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#f59e0b';
            ctx.fillRect(13, -7, 3, 14);
            ctx.fillStyle = '#fde68a';
            ctx.beginPath();
            ctx.arc(12, 2, 4, 0, Math.PI * 2);
            ctx.fill();
        } else if (subType === 'axe') {
            ctx.fillStyle = '#92400e';
            ctx.fillRect(10, -2, 28, 4);
            ctx.fillStyle = '#cbd5e1';
            ctx.beginPath();
            ctx.moveTo(28, -2);
            ctx.quadraticCurveTo(36, -14, 41, -11);
            ctx.lineTo(38, 2);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#fde68a';
            ctx.beginPath();
            ctx.arc(12, 3, 4, 0, Math.PI * 2);
            ctx.arc(20, -3, 4, 0, Math.PI * 2);
            ctx.fill();
        } else if (subType === 'spear') {
            ctx.fillStyle = '#78350f';
            ctx.fillRect(-6, -1.5, 52, 3);
            ctx.fillStyle = '#e2e8f0';
            ctx.beginPath();
            ctx.moveTo(46, -4);
            ctx.lineTo(58, 0);
            ctx.lineTo(46, 4);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#fde68a';
            ctx.beginPath();
            ctx.arc(8, 4, 4, 0, Math.PI * 2);
            ctx.arc(22, -3, 4, 0, Math.PI * 2);
            ctx.fill();
        } else if (subType === 'bow') {
            ctx.strokeStyle = '#b45309';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(12, 0, 16, -Math.PI * 0.45, Math.PI * 0.45);
            ctx.stroke();
            const pullBack = this.player.attackAnim > 0 ? 6 : 12;
            ctx.strokeStyle = '#e2e8f0';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(14, -15);
            ctx.lineTo(pullBack, 0);
            ctx.lineTo(14, 15);
            ctx.stroke();
            ctx.fillStyle = '#fde68a';
            ctx.beginPath();
            ctx.arc(26, 0, 3.8, 0, Math.PI * 2);
            ctx.arc(pullBack, 0, 3.8, 0, Math.PI * 2);
            ctx.fill();
        } else if (subType === 'crossbow') {
            ctx.fillStyle = '#78350f';
            ctx.fillRect(8, -3, 24, 6);
            ctx.strokeStyle = '#94a3b8';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(28, -14);
            ctx.quadraticCurveTo(32, 0, 28, 14);
            ctx.stroke();
            ctx.fillStyle = '#fde68a';
            ctx.beginPath();
            ctx.arc(12, 4, 4, 0, Math.PI * 2);
            ctx.arc(22, -4, 4, 0, Math.PI * 2);
            ctx.fill();
        } else {
            const punch = this.player.attackAnim > 0 ? 8 : 0;
            ctx.fillStyle = '#fde68a';
            ctx.beginPath();
            ctx.arc(14 + punch, -6, 4.5, 0, Math.PI * 2);
            ctx.arc(14, 6, 4.5, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    }

    drawRaidInventory(theme) {
        const ctx = this.ctx;
        const cx = this.canvas.width / 2;
        const cy = this.canvas.height / 2;

        ctx.fillStyle = 'rgba(2, 6, 23, 0.78)';
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        const boxW = 580;
        const boxH = 380;
        const bx = cx - boxW / 2;
        const by = cy - boxH / 2;

        ctx.fillStyle = theme.cardBg;
        ctx.fillRect(bx, by, boxW, boxH);
        ctx.strokeStyle = theme.border;
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, by, boxW, boxH);

        ctx.fillStyle = theme.text;
        ctx.font = 'bold 20px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🎒 Рюкзак и снаряжение (наведите для осмотра модулей)', cx, by + 32);

        ctx.fillStyle = theme.subtext;
        ctx.font = '12px sans-serif';
        ctx.fillText('ЛКМ — надеть / снять  |  ПКМ по рюкзаку — выбросить  |  I / Esc — закрыть', cx, by + 54);

        const leftX = bx + 22;
        const topY = by + 76;
        const slots = new Array({
            key: 'weapon',
            label: 'Оружие'
        }, {
            key: 'armor',
            label: 'Броня'
        }, {
            key: 'potion',
            label: 'Зелье'
        });

        for (let i = 0; i < slots.length; i++) {
            const s = slots[i];
            const sy = topY + i * 64;
            const item = this.profile.equipped[s.key];

            ctx.fillStyle = theme.bg;
            ctx.fillRect(leftX, sy, 230, 54);
            ctx.strokeStyle = item ? item.color : theme.border;
            ctx.lineWidth = 1.5;
            ctx.strokeRect(leftX, sy, 230, 54);

            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            if (item) {
                ctx.fillStyle = item.color;
                ctx.font = 'bold 12px sans-serif';
                ctx.fillText(item.icon + ' ' + item.name, leftX + 10, sy + 19);
                ctx.fillStyle = theme.subtext;
                ctx.font = '11px sans-serif';
                ctx.fillText('Клик — убрать в рюкзак', leftX + 10, sy + 38);

                this.buttons.push({
                    x: leftX,
                    y: sy,
                    w: 230,
                    h: 54,
                    item: item,
                    onClick: () => {
                        this.unequipInRaid(s.key);
                    }
                });
            } else {
                ctx.fillStyle = theme.subtext;
                ctx.font = '13px sans-serif';
                ctx.fillText(s.label + ': Пусто', leftX + 10, sy + 27);
            }
        }

        const rightX = bx + 275;
        const cellW = 135;
        const cellH = 54;
        const gap = 10;

        for (let i = 0; i < 8; i++) {
            const col = i % 2;
            const row = Math.floor(i / 2);
            const cxSlot = rightX + col * (cellW + gap);
            const cySlot = topY + row * (cellH + gap);
            const item = this.backpack[i];

            ctx.fillStyle = theme.bg;
            ctx.fillRect(cxSlot, cySlot, cellW, cellH);
            ctx.strokeStyle = item ? item.color : theme.border;
            ctx.lineWidth = item ? 1.5 : 1;
            ctx.strokeRect(cxSlot, cySlot, cellW, cellH);

            if (item) {
                ctx.fillStyle = item.color;
                ctx.font = 'bold 11px sans-serif';
                ctx.textAlign = 'left';
                ctx.textBaseline = 'middle';
                ctx.fillText(item.icon + ' ' + item.name, cxSlot + 8, cySlot + 18);

                ctx.fillStyle = theme.subtext;
                ctx.font = '11px sans-serif';
                ctx.fillText('+' + item.power + ' (' + item.rarityName + ')', cxSlot + 8, cySlot + 38);

                const idx = i;
                this.buttons.push({
                    x: cxSlot,
                    y: cySlot,
                    w: cellW,
                    h: cellH,
                    item: item,
                    onClick: () => {
                        this.equipFromBackpack(idx);
                    },
                    onRightClick: () => {
                        this.dropFromBackpack(idx);
                    }
                });
            }
        }

        const closeY = by + boxH - 54;
        ctx.fillStyle = '#3b82f6';
        ctx.fillRect(cx - 100, closeY, 200, 38);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Продолжить вылазку', cx, closeY + 19);
        ctx.textBaseline = 'alphabetic';

        this.buttons.push({
            x: cx - 100,
            y: closeY,
            w: 200,
            h: 38,
            onClick: () => {
                this.isInventoryOpen = false;
                this.hoveredItem = null;
            }
        });

        this.drawItemTooltip();
    }

    drawConfirmExitModal(theme) {
        const ctx = this.ctx;
        const cx = this.canvas.width / 2;
        const cy = this.canvas.height / 2;

        ctx.fillStyle = 'rgba(2, 6, 23, 0.82)';
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        const boxW = 460;
        const boxH = 210;
        const bx = cx - boxW / 2;
        const by = cy - boxH / 2;

        ctx.fillStyle = theme.cardBg;
        ctx.fillRect(bx, by, boxW, boxH);
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, by, boxW, boxH);

        ctx.fillStyle = '#f87171';
        ctx.font = 'bold 21px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('⚠️ Прервать вылазку?', cx, by + 42);

        ctx.fillStyle = theme.text;
        ctx.font = '14px sans-serif';
        ctx.fillText('Вы ещё не вышли через портал эвакуации.', cx, by + 78);
        ctx.fillText('Вся экипировка и рюкзак будут потеряны!', cx, by + 100);

        ctx.fillStyle = '#16a34a';
        ctx.fillRect(bx + 25, by + 138, 195, 44);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px sans-serif';
        ctx.textBaseline = 'middle';
        ctx.fillText('Продолжить бой', bx + 122, by + 160);

        this.buttons.push({
            x: bx + 25,
            y: by + 138,
            w: 195,
            h: 44,
            onClick: () => {
                this.isConfirmExitOpen = false;
            }
        });
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(bx + boxW - 220, by + 138, 195, 44);
        ctx.fillStyle = '#ffffff';
        ctx.fillText('Сдаться и выйти', bx + boxW - 122, by + 160);
        ctx.textBaseline = 'alphabetic';
        this.buttons.push({
            x: bx + boxW - 220,
            y: by + 138,
            w: 195,
            h: 44,
            onClick: () => {
                this.isConfirmExitOpen = false;
                this.failRaid();
            }
        });
    }
    drawRaid(theme, timestamp) {
        const ctx = this.ctx;
        const s = this.tileSize;
        const cx = this.canvas.width / 2;
        const cy = this.canvas.height / 2;
        this.buttons = new Array();

        const camX = this.player.x * s - cx;
        const camY = this.player.y * s - cy;

        ctx.fillStyle = theme.isDark ? '#0f1d18' : '#1b2e25';
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        const startCol = Math.floor(camX / s) - 1;
        const endCol = startCol + this.viewCols + 2;
        const startRow = Math.floor(camY / s) - 1;
        const endRow = startRow + this.viewRows + 2;

        for (let r = startRow; r <= endRow; r++) {
            for (let c = startCol; c <= endCol; c++) {
                const sx = Math.floor(c * s - camX);
                const sy = Math.floor(r * s - camY);

                ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
                ctx.lineWidth = 1;
                ctx.strokeRect(sx, sy, s, s);

                const obs = this.getObstacleType(c, r);
                if (obs === 'tree')
                    this.drawTree(sx, sy, s);
                else if (obs === 'rock')
                    this.drawRock(sx, sy, s);
                else {
                    const decor = this.getGroundDecor(c, r);
                    if (decor === 'grass') {
                        ctx.fillStyle = '#22543d';
                        ctx.fillRect(sx + 10, sy + 16, 2, 6);
                        ctx.fillRect(sx + 14, sy + 14, 2, 8);
                    } else if (decor === 'pebble') {
                        ctx.fillStyle = '#475569';
                        ctx.beginPath();
                        ctx.arc(sx + 22, sy + 24, 2.5, 0, Math.PI * 2);
                        ctx.fill();
                    }
                }
            }
        }

        if (this.portal) {
            const px = this.portal.x * s - camX + s / 2;
            const py = this.portal.y * s - camY + s / 2;
            const pulse = 0.42 + Math.sin(timestamp * 0.01) * 0.06;

            ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
            ctx.beginPath();
            ctx.arc(px, py, s * 0.9, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(px, py, s * pulse, 0, Math.PI * 2);
            ctx.stroke();

            if (this.extractProgress > 0) {
                const ratio = Math.min(1, this.extractProgress / 3000);
                ctx.fillStyle = '#0f172a';
                ctx.fillRect(px - 30, py - 34, 60, 8);
                ctx.fillStyle = '#4ade80';
                ctx.fillRect(px - 30, py - 34, Math.floor(60 * ratio), 8);
            }
        }

        for (let i = 0; i < this.lootDrops.length; i++) {
            const drop = this.lootDrops[i];
            const lx = drop.x * s - camX + s / 2;
            const ly = drop.y * s - camY + s / 2;

            if (drop.kind === 'gold') {
                ctx.fillStyle = '#facc15';
                ctx.beginPath();
                ctx.arc(lx, ly, 7, 0, Math.PI * 2);
                ctx.fill();
            } else {
                ctx.fillStyle = drop.item.color;
                ctx.fillRect(lx - 9, ly - 9, 18, 18);
                ctx.fillStyle = '#ffffff';
                ctx.font = '12px sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(drop.item.icon, lx, ly);
            }
        }

        for (let i = 0; i < this.projectiles.length; i++) {
            const p = this.projectiles[i];
            const bx = p.x * s - camX + s / 2;
            const by = p.y * s - camY + s / 2;

            ctx.save();
            ctx.translate(bx, by);
            ctx.rotate(p.angle);
            ctx.fillStyle = p.isCrossbow ? '#f59e0b' : '#e2e8f0';
            ctx.fillRect(-10, -1.5, 20, 3);
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(-11, -2.5, 4, 5);
            ctx.restore();
        }

        for (let i = 0; i < this.enemies.length; i++) {
            const en = this.enemies[i];
            const ex = en.x * s - camX + s / 2;
            const ey = en.y * s - camY + s / 2;

            ctx.fillStyle = en.isElite ? '#a855f7' : '#ef4444';
            ctx.beginPath();
            ctx.arc(ex, ey, en.isElite ? 16 : 13, 0, Math.PI * 2);
            ctx.fill();

            const hpW = 28;
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(ex - hpW / 2, ey - 22, hpW, 4);
            ctx.fillStyle = '#f87171';
            ctx.fillRect(ex - hpW / 2, ey - 22, Math.max(0, Math.floor(hpW * (en.hp / en.maxHp))), 4);
        }

        const px = cx + s / 2;
        const py = cy + s / 2;
        const halfArc = this.player.attackArc / 2;
        const reachPx = this.player.attackReach * s;

        if (this.player.isRanged) {
            ctx.save();
            ctx.setLineDash(new Array(6, 6));
            ctx.strokeStyle = 'rgba(248, 250, 252, 0.25)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(px + Math.cos(this.player.aimAngle) * 24, py + Math.sin(this.player.aimAngle) * 24);
            ctx.lineTo(px + Math.cos(this.player.aimAngle) * reachPx, py + Math.sin(this.player.aimAngle) * reachPx);
            ctx.stroke();
            ctx.restore();
        } else {
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.arc(px, py, reachPx, this.player.aimAngle - halfArc, this.player.aimAngle + halfArc);
            ctx.closePath();
            ctx.stroke();

            if (this.player.attackAnim > 0) {
                ctx.fillStyle = 'rgba(248, 250, 252, 0.32)';
                ctx.strokeStyle = 'rgba(248, 250, 252, 0.85)';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(px, py);
                ctx.arc(px, py, reachPx, this.player.attackAngle - halfArc, this.player.attackAngle + halfArc);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
            }
        }

        this.drawPlayerWithWeapon(px, py);

        for (let i = 0; i < this.floatingTexts.length; i++) {
            const ft = this.floatingTexts[i];
            const fx = ft.x * s - camX + s / 2;
            const fy = ft.y * s - camY + s / 2;
            ctx.globalAlpha = Math.max(0, ft.life / 650);
            ctx.fillStyle = ft.color;
            ctx.font = ft.isCrit ? 'bold 17px sans-serif' : 'bold 13px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(ft.text, fx, fy);
        }
        ctx.globalAlpha = 1;

        if (this.portal) {
            const angle = Math.atan2(this.portal.y - this.player.y, this.portal.x - this.player.x);
            const arrowX = px + Math.cos(angle) * 44;
            const arrowY = py + Math.sin(angle) * 44;
            ctx.fillStyle = '#38bdf8';
            ctx.beginPath();
            ctx.arc(arrowX, arrowY, 6, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.textBaseline = 'alphabetic';

        const zone = Math.floor(Math.hypot(this.player.x, this.player.y) / 14) + 1;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.fillRect(16, 16, 440, 84);

        ctx.fillStyle = '#334155';
        ctx.fillRect(28, 28, 200, 16);
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(28, 28, Math.max(0, Math.floor(200 * (this.player.hp / this.player.maxHp))), 16);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'left';
        const critHud = Math.round(this.player.critChance * 100);
        ctx.fillText('HP: ' + Math.max(0, this.player.hp) + '/' + this.player.maxHp + ' | Ур: ' + this.player.dmg + ' | Крит: ' + critHud + '%', 34, 40);

        ctx.fillStyle = '#3b82f6';
        ctx.fillRect(265, 25, 175, 22);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🎒 Рюкзак [I]: ' + this.backpack.length + '/8', 352, 40);

        this.buttons.push({
            x: 265,
            y: 25,
            w: 175,
            h: 22,
            onClick: () => {
                this.isInventoryOpen = !this.isInventoryOpen;
                this.hoveredItem = null;
            }
        });

        ctx.textAlign = 'left';
        const potText = this.profile.equipped.potion ? ('Зелье [Q]: +' + this.profile.equipped.potion.power) : 'Зелья нет';
        ctx.fillStyle = '#cbd5e1';
        ctx.fillText('Зона: ' + zone + '  |  ' + potText, 28, 64);

        if (this.portal) {
            ctx.fillStyle = '#38bdf8';
            ctx.fillText('🌀 ПОРТАЛ ОТКРЫТ! Идите по маячку (' + Math.ceil(this.portal.lifeTimer / 1000) + 'с)', 28, 84);
        } else {
            ctx.fillStyle = '#94a3b8';
            ctx.fillText('До портала: ' + Math.ceil(this.portalTimer / 1000) + 'с  |  Esc — меню выхода', 28, 84);
        }

        if (this.isInventoryOpen)
            this.drawRaidInventory(theme);
        if (this.isConfirmExitOpen)
            this.drawConfirmExitModal(theme);
    }

    drawEndScreen(title, subtitle, color) {
        const ctx = this.ctx;
        const cx = this.canvas.width / 2;
        const cy = this.canvas.height / 2;
        this.buttons = new Array();

        ctx.fillStyle = color;
        ctx.font = 'bold 34px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(title, cx, cy - 40);

        ctx.fillStyle = '#cbd5e1';
        ctx.font = '17px sans-serif';
        ctx.fillText(subtitle, cx, cy + 5);

        ctx.fillStyle = '#3b82f6';
        ctx.fillRect(cx - 120, cy + 45, 240, 48);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 17px sans-serif';
        ctx.textBaseline = 'middle';
        ctx.fillText('Вернуться в лагерь', cx, cy + 69);
        ctx.textBaseline = 'alphabetic';

        this.buttons.push({
            x: cx - 120,
            y: cy + 45,
            w: 240,
            h: 48,
            onClick: () => {
                this.lostOnDisconnect = false;
                this.initCamp();
                this.state = 'lobby';
            }
        });
    }

    draw(theme, timestamp) {
        timestamp = timestamp || performance.now();
        if (!this.lastTime)
            this.lastTime = timestamp;
        const dt = Math.min(50, timestamp - this.lastTime);
        this.lastTime = timestamp;

        if (this.state === 'lobby') {
            this.updateCamp(dt);
            this.drawLobby(theme, timestamp);
        } else if (this.state === 'raid') {
            this.updateRaid(dt);
            if (this.state === 'raid') {
                this.drawRaid(theme, timestamp);
            }
        } else if (this.state === 'dead') {
            this.drawEndScreen('💀 Вы погибли в вылазке!', 'Всё надетое снаряжение и рюкзак потеряны.', '#f87171');
        } else if (this.state === 'extracted') {
            this.drawEndScreen('🌀 Успешная эвакуация!', 'Добыча перенесена в ваш схрон.', '#4ade80');
        }
    }
}

registerGame({
    id: 'extraction_rpg',
    title: '⚔️ Extraction RPG',
    getRecord: function () {
        const raw = localStorage.getItem('extRpgSave');
        if (!raw)
            return 'Выходов: 0';
        try {
            const data = JSON.parse(raw);
            return 'Выходов: ' + (data.extractions || 0) + ' | 💰 ' + (data.gold || 0);
        } catch (e) {
            return 'Выходов: 0';
        }
    },
    resetRecord: function () {
        localStorage.removeItem('extRpgSave');
    },
    create: function (canvas, ctx, onExit) {
        return new ExtractionRPG(canvas, ctx, onExit);
    }
});
