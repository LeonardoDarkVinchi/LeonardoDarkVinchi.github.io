window.ExtractionEnemies = {
    classes: {
        humanoid: {
            id: 'humanoid',
            name: 'Гуманоид',
            statusMults: {
                bleed: 1.0,
                poison: 1.0,
                freeze: 1.0,
                burn: 1.25
            }
        },
        beast: {
            id: 'beast',
            name: 'Зверь',
            statusMults: {
                bleed: 1.3,
                poison: 1.0,
                freeze: 1.1,
                burn: 1.25
            }
        },
        undead: {
            id: 'undead',
            name: 'Нежить',
            statusMults: {
                bleed: 0,
                poison: 0,
                freeze: 1.0,
                burn: 1.5
            }
        },
        construct: {
            id: 'construct',
            name: 'Конструкт',
            statusMults: {
                bleed: 0,
                poison: 0,
                freeze: 1.4,
                burn: 0.5
            }
        },
        plant: {
            id: 'plant',
            name: 'Древень',
            statusMults: {
                bleed: 0,
                poison: 0.75,
                freeze: 0.5,
                burn: 2.0
            }
        },
        elemental: {
            id: 'elemental',
            name: 'Элементаль',
            statusMults: {
                bleed: 0,
                poison: 0,
                freeze: 0.2,
                burn: 1.8
            }
        }
    },
    types: {
        // --- ЛЕСНОЙ БИОМ (forest) ---
        goblin: {
            id: 'goblin',
            name: 'Гоблин',
            biome: 'forest',
            enemyClass: 'humanoid',
            minZone: 0,
            weight: 55,
            baseHp: 22,
            hpPerZone: 12,
            baseDmg: 7,
            dmgPerZone: 3,
            speed: 3.4,
            radius: 12,
            color: '#ef4444',
            eliteColor: '#dc2626',
            isRanged: false,
            attackRange: 0.95,
            attackCd: 850,
            knockbackResist: 0.0,
            goldBase: 8,
            dropChance: 0.45
        },
        spider: {
            id: 'spider',
            name: 'Ядовитый паук',
            biome: 'forest',
            enemyClass: 'beast',
            minZone: 1,
            weight: 40,
            baseHp: 26,
            hpPerZone: 12,
            baseDmg: 7,
            dmgPerZone: 3,
            speed: 2.8,
            radius: 13,
            color: '#15803d',
            eliteColor: '#a855f7',
            isRanged: true,
            preferredDist: 4.8,
            attackRange: 7.5,
            projSpeed: 9.0,
            attackCd: 1650,
            isVenom: true,
            knockbackResist: 0.15,
            goldBase: 14,
            dropChance: 0.55
        },
        ent: {
            id: 'ent',
            name: 'Лесной Энт',
            biome: 'forest',
            enemyClass: 'plant',
            minZone: 2,
            weight: 30,
            baseHp: 72,
            hpPerZone: 28,
            baseDmg: 15,
            dmgPerZone: 5,
            speed: 1.75,
            radius: 17,
            color: '#166534',
            eliteColor: '#ca8a04',
            isRanged: false,
            attackRange: 1.25,
            attackCd: 1350,
            knockbackResist: 0.75,
            goldBase: 24,
            dropChance: 0.75
        },

        // --- ЗИМНИЙ БИОМ (winter) ---
        wolf: {
            id: 'wolf',
            name: 'Лютоволк',
            biome: 'winter',
            enemyClass: 'beast',
            minZone: 0,
            weight: 45,
            baseHp: 24,
            hpPerZone: 11,
            baseDmg: 9,
            dmgPerZone: 3,
            speed: 4.15,
            radius: 12,
            color: '#64748b',
            eliteColor: '#1e293b',
            isRanged: false,
            attackRange: 1.0,
            attackCd: 750,
            knockbackResist: 0.1,
            goldBase: 12,
            dropChance: 0.5
        },
        skeleton: {
            id: 'skeleton',
            name: 'Скелет-лучник',
            biome: 'winter',
            enemyClass: 'undead',
            minZone: 0,
            weight: 40,
            baseHp: 30,
            hpPerZone: 14,
            baseDmg: 10,
            dmgPerZone: 4,
            speed: 2.35,
            radius: 13,
            color: '#e2e8f0',
            eliteColor: '#38bdf8',
            isRanged: true,
            preferredDist: 5.5,
            attackRange: 8.5,
            projSpeed: 8.8,
            attackCd: 1700,
            knockbackResist: 0.2,
            goldBase: 16,
            dropChance: 0.6
        },
        ice_elemental: {
            id: 'ice_elemental',
            name: 'Ледяной элементаль',
            biome: 'winter',
            enemyClass: 'elemental',
            minZone: 0,
            weight: 35,
            baseHp: 46,
            hpPerZone: 18,
            baseDmg: 11,
            dmgPerZone: 4,
            speed: 2.1,
            radius: 15,
            color: '#38bdf8',
            eliteColor: '#818cf8',
            isRanged: true,
            isFrost: true,
            preferredDist: 5.2,
            attackRange: 8.5,
            projSpeed: 9.2,
            attackCd: 1650,
            knockbackResist: 0.55,
            goldBase: 22,
            dropChance: 0.7
        },

        // --- ПУСТЫННЫЙ БИОМ (desert) ---
        golem: {
            id: 'golem',
            name: 'Каменный голем',
            biome: 'desert',
            enemyClass: 'construct',
            minZone: 0,
            weight: 30,
            baseHp: 85,
            hpPerZone: 32,
            baseDmg: 18,
            dmgPerZone: 6,
            speed: 1.6,
            radius: 18,
            color: '#78716c',
            eliteColor: '#a855f7',
            isRanged: false,
            attackRange: 1.25,
            attackCd: 1450,
            knockbackResist: 0.85,
            goldBase: 30,
            dropChance: 0.85
        },
        scorpion: {
            id: 'scorpion',
            name: 'Гигантский скорпион',
            biome: 'desert',
            enemyClass: 'beast',
            minZone: 0,
            weight: 45,
            baseHp: 34,
            hpPerZone: 14,
            baseDmg: 12,
            dmgPerZone: 4,
            speed: 3.55,
            radius: 14,
            color: '#b45309',
            eliteColor: '#dc2626',
            isRanged: false,
            isVenom: true,
            attackRange: 1.15,
            attackCd: 900,
            knockbackResist: 0.25,
            goldBase: 18,
            dropChance: 0.6
        },
        sandworm: {
            id: 'sandworm',
            name: 'Песчаный червь',
            biome: 'desert',
            enemyClass: 'beast',
            minZone: 0,
            weight: 35,
            baseHp: 56,
            hpPerZone: 22,
            baseDmg: 15,
            dmgPerZone: 5,
            speed: 2.5,
            radius: 16,
            color: '#d97706',
            eliteColor: '#9333ea',
            isRanged: false,
            isBurrower: true,
            attackRange: 1.25,
            attackCd: 1150,
            knockbackResist: 0.6,
            goldBase: 24,
            dropChance: 0.7
        },
        pirate: {
            id: 'pirate',
            name: 'Пустынный пират',
            biome: 'summon_only',
            enemyClass: 'humanoid',
            minZone: 0,
            weight: 0,
            baseHp: 36,
            hpPerZone: 12,
            baseDmg: 13,
            dmgPerZone: 4,
            speed: 3.3,
            radius: 13,
            color: '#e11d48',
            eliteColor: '#be123c',
            isRanged: false,
            attackRange: 1.05,
            attackCd: 850,
            knockbackResist: 0.15,
            goldBase: 12,
            dropChance: 0.45
        }
    },
    bossTypes: {
        goblin_king: {
            id: 'goblin_king',
            name: '👑 Вождь Гоблинов',
            enemyClass: 'humanoid',
            baseHp: 240,
            hpPerZone: 65,
            baseDmg: 16,
            dmgPerZone: 5,
            speed: 2.9,
            radius: 23,
            color: '#b91c1c',
            isRanged: false,
            attackRange: 1.45,
            attackCd: 1100,
            skillCd: 6000,
            knockbackResist: 0.75,
            goldBase: 75
        },
        lich: {
            id: 'lich',
            name: '🧙‍♂️ Древний Лич',
            enemyClass: 'undead',
            baseHp: 320,
            hpPerZone: 80,
            baseDmg: 18,
            dmgPerZone: 6,
            speed: 2.1,
            radius: 22,
            color: '#6d28d9',
            isRanged: true,
            preferredDist: 6.5,
            attackRange: 10.5,
            projSpeed: 9.5,
            attackCd: 1850,
            skillCd: 5500,
            knockbackResist: 0.85,
            goldBase: 110
        },
        pirate_ship: {
            id: 'pirate_ship',
            name: '⛵ Песчаный Галеон',
            enemyClass: 'construct',
            baseHp: 420,
            hpPerZone: 95,
            baseDmg: 22,
            dmgPerZone: 6,
            speed: 1.85,
            radius: 36,
            color: '#92400e',
            isRanged: true,
            preferredDist: 7.2,
            attackRange: 12.0,
            projSpeed: 10.5,
            attackCd: 2100,
            skillCd: 6500,
            knockbackResist: 0.95,
            goldBase: 140
        }
    },
    getStatusMultiplier: function (enemy, effectKey) {
        const cls = this.classes[enemy.enemyClass || 'humanoid'];
        if (!cls || !cls.statusMults)
            return 1.0;
        const mult = cls.statusMults[effectKey];
        return mult !== undefined ? mult : 1.0;
    },
    pickTypeForZone: function (zoneLevel, biome) {
        const targetBiome = biome || 'forest';
        const keys = Object.keys(this.types);
        const available = [];
        let totalWeight = 0;
        for (let i = 0; i < keys.length; i++) {
            const tpl = this.types[keys[i]];
            if (tpl.biome === targetBiome && zoneLevel >= tpl.minZone) {
                available.push(tpl);
                totalWeight += tpl.weight;
            }
        }
        if (available.length === 0)
            return this.types.goblin;

        let roll = Math.random() * totalWeight;
        for (let i = 0; i < available.length; i++) {
            roll -= available[i].weight;
            if (roll <= 0)
                return available[i];
        }
        return available[0];
    },
    createEnemy: function (x, y, zoneLevel, biome) {
        const tpl = this.pickTypeForZone(zoneLevel, biome);

        const isElite = Math.random() < Math.min(0.4, 0.08 + zoneLevel * 0.05);
        const eliteMult = isElite ? 1.55 : 1.0;
        const maxHp = Math.round((tpl.baseHp + zoneLevel * tpl.hpPerZone) * eliteMult);
        const dmg = Math.round((tpl.baseDmg + zoneLevel * tpl.dmgPerZone) * (isElite ? 1.3 : 1.0));
        return {
            typeId: tpl.id,
            enemyClass: tpl.enemyClass || 'humanoid',
            name: (isElite ? 'Матёрый ' : '') + tpl.name,
            x: x,
            y: y,
            hp: maxHp,
            maxHp: maxHp,
            dmg: dmg,
            speed: tpl.speed * (isElite ? 1.08 : 1.0),
            radius: tpl.radius + (isElite ? 2 : 0),
            color: isElite ? tpl.eliteColor : tpl.color,
            isElite: isElite,
            isRanged: tpl.isRanged,
            isVenom: Boolean(tpl.isVenom),
            isFrost: Boolean(tpl.isFrost),
            isBurrower: Boolean(tpl.isBurrower),
            burrowTimer: tpl.isBurrower ? 3500 : 0,
            preferredDist: tpl.preferredDist || 0,
            attackRange: tpl.attackRange,
            projSpeed: tpl.projSpeed || 8,
            attackCd: tpl.attackCd,
            knockbackResist: tpl.knockbackResist,
            goldBase: Math.round(tpl.goldBase * eliteMult),
            dropChance: Math.min(1, tpl.dropChance + (isElite ? 0.25 : 0)),
            zoneLevel: zoneLevel,
            aimAngle: 0,
            attackTimer: 500 + Math.random() * 500,
            statuses: {}
        };
    },
    createCustomEnemy: function (typeId, x, y, zoneLevel) {
        const tpl = this.types[typeId] || this.types.goblin;
        const maxHp = tpl.baseHp + zoneLevel * tpl.hpPerZone;
        const dmg = tpl.baseDmg + zoneLevel * tpl.dmgPerZone;
        return {
            typeId: tpl.id,
            enemyClass: tpl.enemyClass || 'humanoid',
            name: tpl.name,
            x: x,
            y: y,
            hp: maxHp,
            maxHp: maxHp,
            dmg: dmg,
            speed: tpl.speed,
            radius: tpl.radius,
            color: tpl.color,
            isElite: false,
            isRanged: tpl.isRanged,
            isVenom: Boolean(tpl.isVenom),
            isFrost: Boolean(tpl.isFrost),
            preferredDist: tpl.preferredDist || 0,
            attackRange: tpl.attackRange,
            projSpeed: tpl.projSpeed || 8,
            attackCd: tpl.attackCd,
            knockbackResist: tpl.knockbackResist,
            goldBase: tpl.goldBase,
            dropChance: tpl.dropChance,
            zoneLevel: zoneLevel,
            aimAngle: 0,
            attackTimer: 500,
            statuses: {}
        };
    },
    createBoss: function (x, y, zoneLevel, biome) {
        const b = biome || 'forest';
        let tpl = this.bossTypes.goblin_king;
        if (b === 'winter')
            tpl = this.bossTypes.lich;
        else if (b === 'desert')
            tpl = this.bossTypes.pirate_ship;
        const maxHp = tpl.baseHp + zoneLevel * tpl.hpPerZone;
        const dmg = tpl.baseDmg + zoneLevel * tpl.dmgPerZone;
        return {
            isBoss: true,
            typeId: tpl.id,
            name: tpl.name,
            enemyClass: tpl.enemyClass || 'humanoid',
            x: x,
            y: y,
            hp: maxHp,
            maxHp: maxHp,
            dmg: dmg,
            speed: tpl.speed,
            radius: tpl.radius,
            color: tpl.color,
            isElite: true,
            isRanged: tpl.isRanged,
            preferredDist: tpl.preferredDist || 0,
            attackRange: tpl.attackRange,
            projSpeed: tpl.projSpeed || 9,
            attackCd: tpl.attackCd,
            skillCd: tpl.skillCd,
            knockbackResist: tpl.knockbackResist,
            goldBase: tpl.goldBase,
            dropChance: 1.0,
            zoneLevel: zoneLevel,
            aimAngle: 0,
            attackTimer: 800,
            skillTimer: tpl.skillCd,
            statuses: {}
        };
    },
    updateAI: function (game, en, dt, dtSec, speedMult) {
        const dx = game.player.x - en.x;
        const dy = game.player.y - en.y;
        const dist = Math.hypot(dx, dy);
        en.aimAngle = Math.atan2(dy, dx);
        if (en.attackTimer > 0)
            en.attackTimer = Math.max(0, en.attackTimer - dt);
        // Способность Песчаного червя: подныривать под песок и выныривать рядом с жертвой
        if (en.isBurrower && dist > 3.2 && dist < 10.5) {
            en.burrowTimer -= dt;
            if (en.burrowTimer <= 0) {
                en.burrowTimer = 4200;
                const emergeAngle = en.aimAngle + (Math.random() - 0.5) * 0.8;
                const nx = game.player.x - Math.cos(emergeAngle) * 1.6;
                const ny = game.player.y - Math.sin(emergeAngle) * 1.6;
                if (game.canMoveTo(nx, ny) && !window.ExtractionWorld.isInsideCampBounds(Math.round(nx), Math.round(ny))) {
                    en.x = nx;
                    en.y = ny;
                    game.floatingTexts.push({
                        x: en.x,
                        y: en.y - 0.7,
                        text: '🪱 Вынырнул!',
                        color: '#f59e0b',
                        isCrit: false,
                        life: 650
                    });
                }
            }
        }
        if (en.isRanged) {
            if (dist < 10.5) {
                if (dist > en.preferredDist + 0.8) {
                    const vx = (dx / dist) * en.speed * speedMult * dtSec;
                    const vy = (dy / dist) * en.speed * speedMult * dtSec;
                    if (game.canMoveTo(en.x + vx, en.y))
                        en.x += vx;
                    if (game.canMoveTo(en.x, en.y + vy))
                        en.y += vy;
                } else if (dist < en.preferredDist - 1.5 && dist > 0.1) {
                    const vx =  - (dx / dist) * en.speed * 0.75 * speedMult * dtSec;
                    const vy =  - (dy / dist) * en.speed * 0.75 * speedMult * dtSec;
                    if (game.canMoveTo(en.x + vx, en.y))
                        en.x += vx;
                    if (game.canMoveTo(en.x, en.y + vy))
                        en.y += vy;
                }
                if (dist <= en.attackRange && en.attackTimer <= 0) {
                    en.attackTimer = en.attackCd / speedMult;
                    game.enemyProjectiles.push({
                        x: en.x + Math.cos(en.aimAngle) * 0.45,
                        y: en.y + Math.sin(en.aimAngle) * 0.45,
                        vx: Math.cos(en.aimAngle) * en.projSpeed,
                        vy: Math.sin(en.aimAngle) * en.projSpeed,
                        angle: en.aimAngle,
                        dmg: en.dmg,
                        isVenom: Boolean(en.isVenom),
                        isFrost: Boolean(en.isFrost),
                        lifeDist: en.attackRange + 1.5
                    });
                }
            }
        } else {
            if (dist < 8.5 && dist > en.attackRange - 0.1) {
                const vx = (dx / dist) * en.speed * speedMult * dtSec;
                const vy = (dy / dist) * en.speed * speedMult * dtSec;
                if (game.canMoveTo(en.x + vx, en.y))
                    en.x += vx;
                if (game.canMoveTo(en.x, en.y + vy))
                    en.y += vy;
            } else if (dist <= en.attackRange && en.attackTimer <= 0) {
                en.attackTimer = en.attackCd / speedMult;
                if (game.player.invulnTimer <= 0) {
                    game.player.hp -= en.dmg;
                    game.player.invulnTimer = 400;
                    if (en.isVenom) {
                        game.player.poisonTimer = 3000;
                        game.player.poisonTick = 1000;
                        game.player.poisonDmg = Math.max(2, Math.round(en.dmg * 0.35));
                        game.floatingTexts.push({
                            x: game.player.x,
                            y: game.player.y - 0.8,
                            text: '🦂 Яд скорпиона!',
                            color: '#22c55e',
                            isCrit: false,
                            life: 700
                        });
                    }
                    if (typeof Sound !== 'undefined')
                        Sound.play('boom');
                    if (game.player.hp <= 0) {
                        game.failRaid();
                        return true;
                    }
                }
            }
        }
        return false;
    },
    updateBossAI: function (game, boss, dt, dtSec, speedMult) {
        const dx = game.player.x - boss.x;
        const dy = game.player.y - boss.y;
        const dist = Math.hypot(dx, dy);
        boss.aimAngle = Math.atan2(dy, dx);
        if (boss.attackTimer > 0)
            boss.attackTimer = Math.max(0, boss.attackTimer - dt);
        if (boss.skillTimer > 0)
            boss.skillTimer = Math.max(0, boss.skillTimer - dt);
        if (boss.typeId === 'goblin_king') {
            if (dist > boss.attackRange - 0.1) {
                const vx = (dx / dist) * boss.speed * speedMult * dtSec;
                const vy = (dy / dist) * boss.speed * speedMult * dtSec;
                if (game.canMoveTo(boss.x + vx, boss.y))
                    boss.x += vx;
                if (game.canMoveTo(boss.x, boss.y + vy))
                    boss.y += vy;
            } else if (boss.attackTimer <= 0) {
                boss.attackTimer = boss.attackCd / speedMult;
                if (game.player.invulnTimer <= 0) {
                    game.player.hp -= boss.dmg;
                    game.player.invulnTimer = 450;
                    if (typeof Sound !== 'undefined')
                        Sound.play('boom');
                    if (game.player.hp <= 0) {
                        game.failRaid();
                        return true;
                    }
                }
            }
            if (boss.skillTimer <= 0 && dist < 12) {
                boss.skillTimer = boss.skillCd;
                if (typeof Sound !== 'undefined')
                    Sound.play('flag');
                game.floatingTexts.push({
                    x: boss.x,
                    y: boss.y - 0.9,
                    text: '📯 Клич вождя!',
                    color: '#facc15',
                    isCrit: true,
                    life: 900
                });
                for (let k = 0; k < 2; k++) {
                    const a = boss.aimAngle + (k === 0 ? -1.1 : 1.1);
                    const gx = boss.x + Math.cos(a) * 1.4;
                    const gy = boss.y + Math.sin(a) * 1.4;
                    if (game.canMoveTo(gx, gy)) {
                        const guard = this.createCustomEnemy('goblin', gx, gy, boss.zoneLevel);
                        guard.name = 'Телохранитель';
                        game.enemies.push(guard);
                    }
                }
            }
        } else if (boss.typeId === 'lich') {
            if (dist < 13) {
                if (dist > boss.preferredDist + 0.8) {
                    const vx = (dx / dist) * boss.speed * speedMult * dtSec;
                    const vy = (dy / dist) * boss.speed * speedMult * dtSec;
                    if (game.canMoveTo(boss.x + vx, boss.y))
                        boss.x += vx;
                    if (game.canMoveTo(boss.x, boss.y + vy))
                        boss.y += vy;
                } else if (dist < boss.preferredDist - 1.5 && dist > 0.1) {
                    const vx =  - (dx / dist) * boss.speed * 0.85 * speedMult * dtSec;
                    const vy =  - (dy / dist) * boss.speed * 0.85 * speedMult * dtSec;
                    if (game.canMoveTo(boss.x + vx, boss.y))
                        boss.x += vx;
                    if (game.canMoveTo(boss.x, boss.y + vy))
                        boss.y += vy;
                }
                if (dist <= boss.attackRange && boss.attackTimer <= 0) {
                    boss.attackTimer = boss.attackCd / speedMult;
                    const spread = [-0.26, 0, 0.26];
                    for (let s = 0; s < spread.length; s++) {
                        const a = boss.aimAngle + spread[s];
                        game.enemyProjectiles.push({
                            x: boss.x + Math.cos(a) * 0.6,
                            y: boss.y + Math.sin(a) * 0.6,
                            vx: Math.cos(a) * boss.projSpeed,
                            vy: Math.sin(a) * boss.projSpeed,
                            angle: a,
                            dmg: boss.dmg,
                            isFrost: true,
                            lifeDist: boss.attackRange + 1.5
                        });
                    }
                }
                if (boss.skillTimer <= 0) {
                    boss.skillTimer = boss.skillCd;
                    const sideAngle = boss.aimAngle + (Math.random() < 0.5 ? Math.PI / 2 : -Math.PI / 2);
                    const tx = boss.x + Math.cos(sideAngle) * 3.5;
                    const ty = boss.y + Math.sin(sideAngle) * 3.5;
                    if (game.canMoveTo(tx, ty) && !window.ExtractionWorld.isInsideCampBounds(Math.round(tx), Math.round(ty))) {
                        boss.x = tx;
                        boss.y = ty;
                        game.floatingTexts.push({
                            x: boss.x,
                            y: boss.y - 0.8,
                            text: '✨ Ледяной скачок!',
                            color: '#38bdf8',
                            isCrit: false,
                            life: 700
                        });
                    }
                }
            }
        } else if (boss.typeId === 'pirate_ship') {
            // БОСС: ПЕСЧАНЫЙ ГАЛЕОН (барражирует по барханам, даёт пушечный залп и высаживает пиратов)
            const angleToPlayer = Math.atan2(dy, dx);
            // Корабль разворачивается бортом к игроку!
            boss.aimAngle = angleToPlayer + Math.PI / 2;

            if (dist < 16) {
                if (dist > boss.preferredDist + 1.0) {
                    const vx = (dx / dist) * boss.speed * speedMult * dtSec;
                    const vy = (dy / dist) * boss.speed * speedMult * dtSec;
                    if (game.canMoveTo(boss.x + vx, boss.y))
                        boss.x += vx;
                    if (game.canMoveTo(boss.x, boss.y + vy))
                        boss.y += vy;
                } else {
                    // Движение вдоль курса корабля (галсами мимо игрока)
                    const vx = Math.cos(boss.aimAngle) * boss.speed * 0.85 * speedMult * dtSec;
                    const vy = Math.sin(boss.aimAngle) * boss.speed * 0.85 * speedMult * dtSec;
                    if (game.canMoveTo(boss.x + vx, boss.y))
                        boss.x += vx;
                    if (game.canMoveTo(boss.x, boss.y + vy))
                        boss.y += vy;
                }

                // Бортовой залп из 4 пушек вдоль корпуса корабля!
                if (dist <= boss.attackRange && boss.attackTimer <= 0) {
                    boss.attackTimer = boss.attackCd / speedMult;
                    if (typeof Sound !== 'undefined')
                        Sound.play('boom');
                    const broadsideOffsets = [-0.75, -0.25, 0.25, 0.75];
                    for (let c = 0; c < broadsideOffsets.length; c++) {
                        const off = broadsideOffsets[c];
                        const startX = boss.x + Math.cos(boss.aimAngle) * off + Math.cos(angleToPlayer) * 0.55;
                        const startY = boss.y + Math.sin(boss.aimAngle) * off + Math.sin(angleToPlayer) * 0.55;
                        const fireAngle = angleToPlayer + off * 0.14;
                        game.enemyProjectiles.push({
                            x: startX,
                            y: startY,
                            vx: Math.cos(fireAngle) * boss.projSpeed,
                            vy: Math.sin(fireAngle) * boss.projSpeed,
                            angle: fireAngle,
                            dmg: boss.dmg,
                            isCannonball: true,
                            lifeDist: boss.attackRange + 2.0
                        });
                    }
                }
                // Навык: Абордажная команда (призыв 2 пустынных пиратов)
                if (boss.skillTimer <= 0) {
                    boss.skillTimer = boss.skillCd;
                    if (typeof Sound !== 'undefined')
                        Sound.play('flag');
                    game.floatingTexts.push({
                        x: boss.x,
                        y: boss.y - 1.1,
                        text: '🏴‍☠️ На абордаж!',
                        color: '#f43f5e',
                        isCrit: true,
                        life: 950
                    });
                    for (let k = 0; k < 2; k++) {
                        const a = boss.aimAngle + (k === 0 ? -1.2 : 1.2);
                        const px = boss.x + Math.cos(a) * 1.8;
                        const py = boss.y + Math.sin(a) * 1.8;
                        if (game.canMoveTo(px, py)) {
                            game.enemies.push(this.createCustomEnemy('pirate', px, py, boss.zoneLevel));
                        }
                    }
                }
            }
        }
        return false;
    },
    drawEnemy: function (ctx, en, ex, ey) {
        const isFrozen = en.statuses && en.statuses.freeze;
        ctx.save();
        ctx.translate(ex, ey);
        const useTex = window.ExtractionTextures && window.ExtractionTextures.enabled;
        if (useTex) {
            const sprite = window.ExtractionTextures.getEnemySprite(en.typeId, en.isElite, isFrozen);
            ctx.rotate(en.aimAngle);
            const scale = en.isElite ? 1.15 : 1.0;
            const drawSize = 48 * scale;
            ctx.drawImage(sprite, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
            ctx.restore();
        } else {
            ctx.fillStyle = 'rgba(2, 6, 23, 0.35)';
            ctx.beginPath();
            ctx.arc(2, 3, en.radius, 0, Math.PI * 2);
            ctx.fill();

            if (en.typeId === 'ice_elemental') {
                ctx.fillStyle = isFrozen ? '#bae6fd' : en.color;
                ctx.beginPath();
                ctx.moveTo(0, -en.radius - 3);
                ctx.lineTo(en.radius + 3, 0);
                ctx.lineTo(0, en.radius + 3);
                ctx.lineTo(-en.radius - 3, 0);
                ctx.closePath();
                ctx.fill();
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.arc(0, 0, 5, 0, Math.PI * 2);
                ctx.fill();
            } else if (en.typeId === 'scorpion') {
                ctx.rotate(en.aimAngle);
                ctx.fillStyle = isFrozen ? '#38bdf8' : en.color;
                ctx.beginPath();
                ctx.ellipse(0, 0, en.radius + 2, en.radius * 0.75, 0, 0, Math.PI * 2);
                ctx.fill();
                // Клешни и жало
                ctx.beginPath();
                ctx.arc(en.radius + 4, -6, 4, 0, Math.PI * 2);
                ctx.arc(en.radius + 4, 6, 4, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#22c55e';
                ctx.beginPath();
                ctx.arc(-en.radius - 3, 0, 3.5, 0, Math.PI * 2);
                ctx.fill();
            } else if (en.typeId === 'sandworm') {
                ctx.rotate(en.aimAngle);
                ctx.fillStyle = isFrozen ? '#38bdf8' : '#92400e';
                ctx.beginPath();
                ctx.arc(-6, 0, en.radius * 0.7, 0, Math.PI * 2);
                ctx.arc(0, 0, en.radius * 0.85, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = isFrozen ? '#7dd3fc' : en.color;
                ctx.beginPath();
                ctx.arc(6, 0, en.radius * 0.9, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#450a0a';
                ctx.beginPath();
                ctx.arc(10, 0, 5, 0, Math.PI * 2);
                ctx.fill();
            } else if (en.typeId === 'pirate') {
                ctx.rotate(en.aimAngle);
                ctx.fillStyle = isFrozen ? '#38bdf8' : en.color;
                ctx.beginPath();
                ctx.arc(0, 0, en.radius, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#0f172a';
                ctx.fillRect(-5, -8, 10, 16);
                ctx.fillStyle = '#e2e8f0';
                ctx.fillRect(10, 4, 13, 3);
            } else if (en.typeId === 'golem') {
                ctx.fillStyle = isFrozen ? '#38bdf8' : en.color;
                ctx.beginPath();
                ctx.arc(0, 0, en.radius, 0, Math.PI * 2);
                ctx.fill();
            } else {
                ctx.rotate(en.aimAngle);
                ctx.fillStyle = isFrozen ? '#38bdf8' : en.color;
                ctx.beginPath();
                ctx.arc(0, 0, en.radius, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        }

        const hpW = en.radius > 15 ? 38 : 28;
        const offsetTop = en.radius + 9;
        if (en.hp < en.maxHp) {
            const hpW = en.radius > 15 ? 38 : 28;
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(ex - hpW / 2, ey - offsetTop, hpW, 4);
            ctx.fillStyle = '#f87171';
            ctx.fillRect(ex - hpW / 2, ey - offsetTop, Math.max(0, Math.floor(hpW * (en.hp / en.maxHp))), 4);
        }
        if (en.statuses) {
            const sKeys = Object.keys(en.statuses);
            if (sKeys.length > 0) {
                let icons = '';
                for (let k = 0; k < sKeys.length; k++)
                    icons += en.statuses[sKeys[k]].icon;
                ctx.font = '11px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(icons, ex, ey - offsetTop - 5);
            }
        }
    },
    drawBoss: function (ctx, boss, bx, by) {
        const isFrozen = Boolean(boss.statuses && boss.statuses.freeze);
        const useTex = window.ExtractionTextures && window.ExtractionTextures.enabled;
        ctx.save();
        ctx.translate(bx, by);
        ctx.fillStyle = boss.typeId === 'lich' ? 'rgba(168, 85, 247, 0.25)' :
            (boss.typeId === 'pirate_ship' ? 'rgba(245, 158, 11, 0.25)' : 'rgba(239, 68, 68, 0.25)');
        ctx.beginPath();
        ctx.arc(0, 0, boss.radius + 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.rotate(boss.aimAngle);

        if (useTex && window.ExtractionTextures.getBossSprite) {
            const sprite = window.ExtractionTextures.getBossSprite(boss.typeId, isFrozen);
            const bSize = boss.typeId === 'pirate_ship' ? 112 : 76;
            ctx.drawImage(sprite, -bSize / 2, -bSize / 2, bSize, bSize);
        } else if (boss.typeId === 'pirate_ship') {
            // Схематичный Пиратский корабль (вид сверху)
            ctx.fillStyle = isFrozen ? '#0284c7' : '#78350f';
            ctx.strokeStyle = '#facc15';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(32, 0);
            ctx.lineTo(12, -16);
            ctx.lineTo(-26, -14);
            ctx.lineTo(-26, 14);
            ctx.lineTo(12, 16);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Белый парус и чёрный флаг
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(-4, -20, 7, 40);
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(-14, -4, 10, 8);
        } else {
            ctx.fillStyle = isFrozen ? '#38bdf8' : boss.color;
            ctx.strokeStyle = '#facc15';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(0, 0, boss.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }
        ctx.restore();

        if (boss.statuses) {
            const sKeys = Object.keys(boss.statuses);
            if (sKeys.length > 0) {
                let icons = '';
                for (let k = 0; k < sKeys.length; k++)
                    icons += boss.statuses[sKeys[k]].icon;
                ctx.font = '13px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(icons, bx, by - boss.radius - 10);
            }
        }
    },
    drawBossBar: function (ctx, canvasWidth, boss) {
        if (!boss)
            return;
        const barW = Math.min(460, canvasWidth - 40);
        const barH = 18;
        const barX = Math.floor((canvasWidth - barW) / 2);
        const barY = 112;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.fillRect(barX, barY, barW, barH);
        ctx.fillStyle = boss.typeId === 'lich' ? '#9333ea' : (boss.typeId === 'pirate_ship' ? '#d97706' : '#dc2626');
        ctx.fillRect(barX, barY, Math.max(0, Math.floor(barW * (boss.hp / boss.maxHp))), barH);
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(barX, barY, barW, barH);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(boss.name + '  (' + Math.max(0, boss.hp) + ' / ' + boss.maxHp + ')', barX + barW / 2, barY + barH / 2);
        ctx.textBaseline = 'alphabetic';
    }
};
