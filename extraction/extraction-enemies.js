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
        }
    },
    types: {
        goblin: {
            id: 'goblin',
            name: 'Гоблин',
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
        skeleton: {
            id: 'skeleton',
            name: 'Скелет-лучник',
            enemyClass: 'undead',
            minZone: 2,
            weight: 35,
            baseHp: 28,
            hpPerZone: 14,
            baseDmg: 9,
            dmgPerZone: 4,
            speed: 2.3,
            radius: 13,
            color: '#e2e8f0',
            eliteColor: '#38bdf8',
            isRanged: true,
            preferredDist: 5.5,
            attackRange: 8.5,
            projSpeed: 8.5,
            attackCd: 1750,
            knockbackResist: 0.2,
            goldBase: 14,
            dropChance: 0.55
        },
        wolf: {
            id: 'wolf',
            enemyClass: 'beast',
            name: 'Лютоволк',
            minZone: 0,
            weight: 45,
            baseHp: 20,
            hpPerZone: 10,
            baseDmg: 8,
            dmgPerZone: 3,
            speed: 4.1,
            radius: 12,
            color: '#64748b',
            eliteColor: '#1e293b',
            isRanged: false,
            attackRange: 1.0,
            attackCd: 750,
            knockbackResist: 0.1,
            goldBase: 9,
            dropChance: 0.45
        },
        spider: {
            id: 'spider',
            enemyClass: 'beast',
            name: 'Ядовитый паук',
            minZone: 1,
            weight: 35,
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
            enemyClass: 'plant',
            name: 'Лесной Энт',
            minZone: 2,
            weight: 28,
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
        golem: {
            id: 'golem',
            name: 'Каменный голем',
            enemyClass: 'construct',
            minZone: 3,
            weight: 20,
            baseHp: 85,
            hpPerZone: 32,
            baseDmg: 18,
            dmgPerZone: 6,
            speed: 1.55,
            radius: 18,
            color: '#78716c',
            eliteColor: '#a855f7',
            isRanged: false,
            attackRange: 1.25,
            attackCd: 1450,
            knockbackResist: 0.85,
            goldBase: 30,
            dropChance: 0.85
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
            baseHp: 310,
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
        }
    },
    getStatusMultiplier: function (enemy, effectKey) {
        const cls = this.classes[enemy.enemyClass || 'humanoid'];
        if (!cls || !cls.statusMults)
            return 1.0;
        const mult = cls.statusMults[effectKey];
        return mult !== undefined ? mult : 1.0;
    },
    pickTypeForZone: function (zoneLevel) {
        const keys = Object.keys(this.types);
        const available = [];
        let totalWeight = 0;
        for (let i = 0; i < keys.length; i++) {
            const tpl = this.types[keys[i]];
            if (zoneLevel >= tpl.minZone) {
                available.push(tpl);
                totalWeight += tpl.weight;
            }
        }
        let roll = Math.random() * totalWeight;
        for (let i = 0; i < available.length; i++) {
            roll -= available[i].weight;
            if (roll <= 0)
                return available[i];
        }
        return this.types.goblin;
    },
    createEnemy: function (x, y, zoneLevel) {
        const tpl = this.pickTypeForZone(zoneLevel);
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
            isVenom: Boolean(tpl.isVenom), // <-- Передаём флаг ядовитости из шаблона паука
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
    createBoss: function (x, y, zoneLevel) {
        const tpl = zoneLevel >= 2 ? this.bossTypes.lich : this.bossTypes.goblin_king;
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
                        const guard = this.createEnemy(gx, gy, boss.zoneLevel);
                        guard.typeId = 'goblin';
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
                            isMagic: true,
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
                            text: '✨ Скачок!',
                            color: '#c084fc',
                            isCrit: false,
                            life: 700
                        });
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
            if (en.typeId !== 'golem')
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
            if (en.typeId === 'golem') {
                ctx.fillStyle = isFrozen ? '#38bdf8' : en.color;
                ctx.strokeStyle = '#1c1917';
                ctx.lineWidth = 2;
                ctx.beginPath();
                for (let i = 0; i < 8; i++) {
                    const a = (Math.PI * 2 * i) / 8;
                    const rx = Math.cos(a) * en.radius;
                    const ry = Math.sin(a) * en.radius;
                    if (i === 0)
                        ctx.moveTo(rx, ry);
                    else
                        ctx.lineTo(rx, ry);
                }
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                ctx.fillStyle = isFrozen ? '#e0f2fe' : (en.isElite ? '#f0abfc' : '#f59e0b');
                ctx.beginPath();
                ctx.arc(0, 0, 5, 0, Math.PI * 2);
                ctx.fill();
            } else if (en.typeId === 'skeleton') {
                ctx.rotate(en.aimAngle);
                ctx.fillStyle = isFrozen ? '#38bdf8' : en.color;
                ctx.beginPath();
                ctx.arc(0, 0, en.radius, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#a8a29e';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(8, 0, 11, -Math.PI * 0.45, Math.PI * 0.45);
                ctx.stroke();
            } else if (en.typeId === 'wolf') {
                ctx.rotate(en.aimAngle);
                ctx.fillStyle = isFrozen ? '#38bdf8' : en.color;
                ctx.beginPath();
                ctx.ellipse(0, 0, en.radius + 3, en.radius * 0.72, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.beginPath();
                ctx.moveTo(en.radius + 3, -4);
                ctx.lineTo(en.radius + 10, 0);
                ctx.lineTo(en.radius + 3, 4);
                ctx.fill();
            } else if (en.typeId === 'spider') {
                ctx.rotate(en.aimAngle);
                ctx.strokeStyle = isFrozen ? '#38bdf8' : '#14532d';
                ctx.lineWidth = 2;
                for (let l = -1; l <= 1; l += 2) {
                    for (let k = -1; k <= 1; k++) {
                        ctx.beginPath();
                        ctx.moveTo(k * 3, 0);
                        ctx.lineTo(k * 7, l * (en.radius + 5));
                        ctx.stroke();
                    }
                }
                ctx.fillStyle = isFrozen ? '#38bdf8' : en.color;
                ctx.beginPath();
                ctx.arc(-3, 0, en.radius * 0.85, 0, Math.PI * 2);
                ctx.arc(6, 0, en.radius * 0.55, 0, Math.PI * 2);
                ctx.fill();
            } else if (en.typeId === 'ent') {
                ctx.fillStyle = isFrozen ? '#38bdf8' : '#5c280a';
                ctx.beginPath();
                ctx.arc(0, 0, en.radius, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = isFrozen ? '#bae6fd' : en.color;
                ctx.beginPath();
                ctx.arc(-3, -4, en.radius * 0.65, 0, Math.PI * 2);
                ctx.arc(4, 3, en.radius * 0.6, 0, Math.PI * 2);
                ctx.fill();
            } else {
                ctx.rotate(en.aimAngle);
                ctx.fillStyle = isFrozen ? '#38bdf8' : en.color;
                ctx.beginPath();
                ctx.arc(0, 0, en.radius, 0, Math.PI * 2);
                ctx.fill();
                ctx.beginPath();
                ctx.moveTo(0, -en.radius);
                ctx.lineTo(-4, -en.radius - 5);
                ctx.lineTo(4, -en.radius + 1);
                ctx.moveTo(0, en.radius);
                ctx.lineTo(-4, en.radius + 5);
                ctx.lineTo(4, en.radius - 1);
                ctx.fill();
                ctx.fillStyle = '#cbd5e1';
                ctx.fillRect(10, 3, 10, 2.5);
            }
        }
        ctx.restore();
        const hpW = en.typeId === 'golem' ? 38 : 28;
        const offsetTop = en.radius + 9;
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(ex - hpW / 2, ey - offsetTop, hpW, 4);
        ctx.fillStyle = '#f87171';
        ctx.fillRect(ex - hpW / 2, ey - offsetTop, Math.max(0, Math.floor(hpW * (en.hp / en.maxHp))), 4);
        if (en.statuses) {
            const sKeys = Object.keys(en.statuses);
            if (sKeys.length > 0) {
                let icons = '';
                for (let k = 0; k < sKeys.length; k++) {
                    icons += en.statuses[sKeys[k]].icon;
                }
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
        ctx.fillStyle = boss.typeId === 'lich' ? 'rgba(168, 85, 247, 0.25)' : 'rgba(239, 68, 68, 0.25)';
        ctx.beginPath();
        ctx.arc(0, 0, boss.radius + 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.rotate(boss.aimAngle);
        if (useTex && window.ExtractionTextures.getBossSprite) {
            const sprite = window.ExtractionTextures.getBossSprite(boss.typeId, isFrozen);
            ctx.drawImage(sprite, -36, -36, 72, 72);
        } else {
            ctx.fillStyle = isFrozen ? '#38bdf8' : boss.color;
            ctx.strokeStyle = '#facc15';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(0, 0, boss.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            if (boss.typeId === 'goblin_king') {
                ctx.fillStyle = '#facc15';
                ctx.beginPath();
                ctx.moveTo(-6, -10);
                ctx.lineTo(2, -16);
                ctx.lineTo(8, -8);
                ctx.lineTo(2, 0);
                ctx.lineTo(8, 8);
                ctx.lineTo(2, 16);
                ctx.lineTo(-6, 10);
                ctx.closePath();
                ctx.fill();
                ctx.fillStyle = '#e2e8f0';
                ctx.fillRect(16, 4, 22, 5);
            } else {
                ctx.fillStyle = '#78350f';
                ctx.fillRect(-10, 12, 34, 3);
                ctx.fillStyle = '#c084fc';
                ctx.beginPath();
                ctx.arc(26, 13.5, 5, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        ctx.restore();
        if (boss.statuses) {
            const sKeys = Object.keys(boss.statuses);
            if (sKeys.length > 0) {
                let icons = '';
                for (let k = 0; k < sKeys.length; k++) {
                    icons += boss.statuses[sKeys[k]].icon;
                }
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
        ctx.fillStyle = boss.typeId === 'lich' ? '#9333ea' : '#dc2626';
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
