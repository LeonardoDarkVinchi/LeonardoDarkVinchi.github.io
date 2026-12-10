window.ExtractionWorld = {
    initCamp: function (game, spawnAtGate) {
        game.state = 'lobby';
        game.campModal = null;
        game.reforgeTarget = null;
        game.isInventoryOpen = false;
        game.isConfirmExitOpen = false;
        game.hoveredItem = null;

        if (!game.merchantStock || game.merchantStock.length === 0) {
            game.merchantStock = window.ExtractionData.generateMerchantStock(game.profile.extractions);
        }

        // Единый объект героя для всего мира
        game.player = {
            x: spawnAtGate ? game.player.x : 0,
            y: spawnAtGate ? 1.2 : 6,
            hp: 100,
            maxHp: 100,
            dmg: 5,
            critChance: 0.05,
            weaponEffects: [],
            isRanged: false,
            attackArc: 1.4,
            attackReach: 1.35,
            projSpeed: 0,
            attackCdMax: 320,
            speed: 4.6,
            attackCooldown: 0,
            attackAnim: 0,
            attackAngle: 0,
            aimAngle: spawnAtGate ? game.player.aimAngle : -Math.PI / 2,
            invulnTimer: 0,
            poisonTimer: 0,
            poisonTick: 0,
            slowTimer: 0,
            poisonDmg: 0
        };
        game.recalcPlayerStats();
        game.player.hp = game.player.maxHp;

        // Интерактивные объекты мира (легко расширяется сундуками в пустоши!)
        game.interactables = [{
                id: 'tent',
                kind: 'camp_station',
                x: -4,
                y: 3,
                icon: '⛺',
                label: 'Палатка (Выход)',
                color: '#a855f7',
                solid: true
            }, {
                id: 'stash',
                kind: 'camp_station',
                x: -4,
                y: 5,
                icon: '📦',
                label: 'Сундук-схрон',
                color: '#f59e0b',
                solid: true
            }, {
                id: 'anvil',
                kind: 'camp_station',
                x: 4,
                y: 3,
                icon: '🔨',
                label: 'Верстак модулей',
                color: '#38bdf8',
                solid: true
            }, {
                id: 'merchant',
                kind: 'camp_station',
                x: 4,
                y: 5,
                icon: '⚖️',
                label: 'Лавка торговца',
                color: '#10b981',
                solid: true
            }
        ];

        game.dummy = {
            x: 0,
            y: 8,
            hitAnim: 0,
            statuses: {}
        };
        game.enemies = [];
        game.projectiles = [];
        game.enemyProjectiles = [];
        game.lootDrops = [];
        game.floatingTexts = [];
        game.portal = null;
    },

    startRaid: function (game, startX, startY, startAim) {
        game.state = 'raid';
        game.raidSeed = Math.random() * 10000;
        game.profile.inRaid = true;
        game.backpack = game.profile.backpack;
        game.saveProfile();

        game.campModal = null;
        game.isInventoryOpen = false;
        game.isConfirmExitOpen = false;
        game.hoveredItem = null;

        game.player.x = startX !== undefined ? startX : 0;
        game.player.y = startY !== undefined ? startY : -0.6;
        game.player.aimAngle = startAim !== undefined ? startAim : -Math.PI / 2;
        game.player.invulnTimer = 1000;
        game.recalcPlayerStats();
        game.player.hp = game.player.maxHp;

        game.enemies = [];
        game.projectiles = [];
        game.enemyProjectiles = [];
        game.lootDrops = [];
        game.floatingTexts = [];

        game.portal = null;
        game.killsForBoss = 8;
        game.bossSpawned = false;
        game.extractProgress = 0;
        game.raidTime = 0;
        game.kills = 0;

        for (let i = 0; i < 8; i++) {
            this.spawnEnemyAroundPlayer(game);
        }

        if (typeof Sound !== 'undefined')
            Sound.play('win');
    },

    isInsideCampBounds: function (gx, gy) {
        return gx >= -7 && gx <= 7 && gy >= 0 && gy <= 10;
    },

    getBiomeAt: function (gx, gy) {
        const dist = Math.hypot(gx, gy);
        if (dist < 56)
            return 'forest';

        if (gy < -Math.abs(gx) * 0.65)
            return 'winter';

        if (gy > Math.abs(gx) * 0.65)
            return 'desert';

        return 'forest';
    },

    // Единая проверка препятствий для всего мира (лагерь + пустошь)
    getObstacle: function (game, gx, gy) {
        if (this.isInsideCampBounds(gx, gy)) {
            if (gy === 0 && gx >= -1 && gx <= 1)
                return null; // Северные ворота
            if (gx === -7 || gx === 7 || gy === 0 || gy === 10)
                return 'fence';
            if (gx === 0 && gy === 5)
                return 'campfire';
            if (gx === 0 && gy === 8)
                return 'dummy';

            if (game.interactables) {
                for (let i = 0; i < game.interactables.length; i++) {
                    const obj = game.interactables[i];
                    if (obj.solid && obj.x === gx && obj.y === gy)
                        return 'station';
                }
            }
            return null;
        }

        if (game.state !== 'raid')
            return null;
        if (Math.abs(gx) <= 3 && gy >= -3 && gy <= 0)
            return null;

        const hash = Math.sin(gx * 127.1 + gy * 311.7 + game.raidSeed) * 43758.5453;
        const val = hash - Math.floor(hash);
        if (val < 0.065)
            return 'tree';
        if (val < 0.11)
            return 'rock';
        return null;
    },

    getGroundDecor: function (game, gx, gy) {
        const hash = Math.sin(gx * 269.5 + gy * 183.3 + game.raidSeed) * 19432.123;
        const val = hash - Math.floor(hash);
        if (val < 0.08)
            return 'grass';
        if (val < 0.11)
            return 'pebble';
        return null;
    },

    canMoveTo: function (game, fx, fy) {
        const r = 0.32;
        const minX = Math.floor(fx + 0.5 - r);
        const maxX = Math.floor(fx + 0.5 + r);
        const minY = Math.floor(fy + 0.5 - r);
        const maxY = Math.floor(fy + 0.5 + r);

        for (let y = minY; y <= maxY; y++) {
            for (let x = minX; x <= maxX; x++) {
                if (this.getObstacle(game, x, y) !== null)
                    return false;
            }
        }
        return true;
    },

    getNearestInteractable: function (game) {
        if (!game.player || !game.interactables)
            return null;
        let best = null;
        let minDist = 2.1;
        for (let i = 0; i < game.interactables.length; i++) {
            const obj = game.interactables[i];
            const d = Math.hypot(obj.x - game.player.x, obj.y - game.player.y);
            if (d <= minDist) {
                minDist = d;
                best = obj;
            }
        }
        return best;
    },

    interact: function (game, obj) {
        if (!obj)
            return;
        if (typeof Sound !== 'undefined')
            Sound.play('click');

        if (obj.id === 'tent') {
            game.saveProfile();
            if (typeof game.onExit === 'function')
                game.onExit();
            return;
        }

        if (obj.kind === 'camp_station') {
            game.campModal = obj.id;
            game.hoveredItem = null;
            if (obj.id === 'anvil') {
                game.reforgeTarget = game.profile.equipped.weapon || null;
            }
        }
    },

    // Единое управление движением и поворотом (2D и 3D от 1-го лица)
    updatePlayerMovement: function (game, dtSec) {
        const p = game.player;
        if (p.slowTimer > 0)
            p.slowTimer = Math.max(0, p.slowTimer - dtSec * 1000);
        const slowMult = p.slowTimer > 0 ? 0.55 : 1.0;

        if (game.isFirstPerson) {
            let turn = 0;
            if (game.keys['arrowleft'])
                turn -= 1;
            if (game.keys['arrowright'])
                turn += 1;

            const offsetX = (game.mousePos.x - game.canvas.width / 2) / (game.canvas.width / 2);
            if (Math.abs(offsetX) > 0.12) {
                turn += offsetX * 1.15;
            }
            p.aimAngle += turn * 2.4 * dtSec;

            let forward = 0;
            let strafe = 0;
            if (game.keys['w'] || game.keys['ц'] || game.keys['arrowup'])
                forward += 1;
            if (game.keys['s'] || game.keys['ы'] || game.keys['arrowdown'])
                forward -= 1;
            if (game.keys['d'] || game.keys['в'])
                strafe += 1;
            if (game.keys['a'] || game.keys['ф'])
                strafe -= 1;

            if (forward !== 0 || strafe !== 0) {
                const cos = Math.cos(p.aimAngle);
                const sin = Math.sin(p.aimAngle);
                let dx = cos * forward - sin * strafe;
                let dy = sin * forward + cos * strafe;
                const len = Math.hypot(dx, dy);
                dx /= len;
                dy /= len;

                const step = p.speed * slowMult * dtSec;
                if (this.canMoveTo(game, p.x + dx * step, p.y))
                    p.x += dx * step;
                if (this.canMoveTo(game, p.x, p.y + dy * step))
                    p.y += dy * step;
            }
        } else {
            const screenX = game.canvas.width / 2 + game.tileSize / 2;
            const screenY = game.canvas.height / 2 + game.tileSize / 2;
            p.aimAngle = Math.atan2(game.mousePos.y - screenY, game.mousePos.x - screenX);

            let dx = 0;
            let dy = 0;
            if (game.keys['arrowleft'] || game.keys['a'] || game.keys['ф'])
                dx -= 1;
            if (game.keys['arrowright'] || game.keys['d'] || game.keys['в'])
                dx += 1;
            if (game.keys['arrowup'] || game.keys['w'] || game.keys['ц'])
                dy -= 1;
            if (game.keys['arrowdown'] || game.keys['s'] || game.keys['ы'])
                dy += 1;

            if (dx !== 0 || dy !== 0) {
                const len = Math.hypot(dx, dy);
                dx /= len;
                dy /= len;
                const step = p.speed * slowMult * dtSec;
                if (this.canMoveTo(game, p.x + dx * step, p.y))
                    p.x += dx * step;
                if (this.canMoveTo(game, p.x, p.y + dy * step))
                    p.y += dy * step;
            }
        }
    },

    // Единая атака героя (в лагере по чучелу и в пустоши по врагам)
    playerAttack: function (game) {
        const p = game.player;
        if (!p || p.attackCooldown > 0 || game.campModal || game.isInventoryOpen || game.isConfirmExitOpen)
            return;

        p.attackCooldown = p.attackCdMax;
        p.attackAnim = 180;
        p.attackAngle = p.aimAngle;

        const w = game.profile.equipped.weapon;
        const sfxType = w ? w.subType : 'fist';
        if (window.ExtractionSound)
            window.ExtractionSound.playSfx(sfxType);

        if (p.isRanged) {
            const isCrossbow = w && w.subType === 'crossbow';
            game.projectiles.push({
                x: p.x + Math.cos(p.aimAngle) * 0.45,
                y: p.y + Math.sin(p.aimAngle) * 0.45,
                vx: Math.cos(p.aimAngle) * p.projSpeed,
                vy: Math.sin(p.aimAngle) * p.projSpeed,
                angle: p.aimAngle,
                dmg: p.dmg,
                lifeDist: p.attackReach,
                isCrossbow: isCrossbow
            });
            return;
        }

        const reach = p.attackReach;
        const halfArc = p.attackArc / 2;

        // Проверка попадания по тренировочному чучелу
        const ddx = game.dummy.x - p.x;
        const ddy = game.dummy.y - p.y;
        const dDist = Math.hypot(ddx, ddy);
        if (dDist <= reach + 0.4) {
            const diff = game.normalizeAngleDiff(Math.atan2(ddy, ddx), p.attackAngle);
            if (diff <= halfArc || dDist < 0.8) {
                this.hitDummy(game, p.dmg);
            }
        }

        // Проверка попадания по монстрам в рейде
        if (game.state === 'raid') {
            for (let i = game.enemies.length - 1; i >= 0; i--) {
                const en = game.enemies[i];
                const dx = en.x - p.x;
                const dy = en.y - p.y;
                const dist = Math.hypot(dx, dy);

                if (dist <= reach + 0.3) {
                    const angleToEnemy = Math.atan2(dy, dx);
                    const angleDiff = game.normalizeAngleDiff(angleToEnemy, p.attackAngle);
                    if (angleDiff <= halfArc || dist < 0.65) {
                        this.handleEnemyHit(game, i, p.dmg, 0.45, angleToEnemy);
                    }
                }
            }
        }
    },

    hitDummy: function (game, baseDamage) {
        const isCrit = Math.random() < game.player.critChance;
        const val = isCrit ? Math.round(baseDamage * 1.8) : baseDamage;
        if (window.ExtractionSound)
            window.ExtractionSound.playSfx(isCrit ? 'crit' : 'hit');
        game.dummy.hitAnim = 180;
        game.floatingTexts.push({
            x: game.dummy.x,
            y: game.dummy.y - 0.5,
            text: isCrit ? (val + '!') : String(val),
            color: isCrit ? '#facc15' : '#ffffff',
            isCrit: isCrit,
            life: 650
        });
        const effects = game.player.weaponEffects || [];
        for (let i = 0; i < effects.length; i++) {
            const ef = effects[i];
            if (Math.random() < ef.chance) {
                game.dummy.statuses[ef.key] = {
                    key: ef.key,
                    icon: ef.icon,
                    color: ef.color,
                    timer: ef.duration,
                    tickTimer: 1000,
                    tickDmg: Math.max(2, Math.round(baseDamage * (ef.dpsMult || 0)))
                };
                game.floatingTexts.push({
                    x: game.dummy.x + (Math.random() - 0.5) * 0.4,
                    y: game.dummy.y - 0.85,
                    text: ef.icon + ' ' + ef.name,
                    color: ef.color,
                    isCrit: false,
                    life: 700
                });
            }
        }
    },
    handleEnemyHit: function (game, enemyIndex, baseDamage, knockbackDist, hitAngle) {
        const en = game.enemies[enemyIndex];
        const isCrit = Math.random() < game.player.critChance;
        const finalDmg = isCrit ? Math.round(baseDamage * 1.8) : baseDamage;
        en.hp -= finalDmg;
        if (baseDamage > 0 && window.ExtractionSound) {
            window.ExtractionSound.playSfx(isCrit ? 'crit' : 'hit');
        }
        if (baseDamage > 0) {
            game.floatingTexts.push({
                x: en.x,
                y: en.y - 0.5,
                text: isCrit ? (finalDmg + '!') : String(finalDmg),
                color: isCrit ? '#facc15' : '#ffffff',
                isCrit: isCrit,
                life: 650
            });
            const effects = game.player.weaponEffects || [];
            if (effects.length > 0) {
                if (!en.statuses)
                    en.statuses = {};
                for (let s = 0; s < effects.length; s++) {
                    const ef = effects[s];
                    if (Math.random() < ef.chance) {
                        const mult = window.ExtractionEnemies.getStatusMultiplier(en, ef.key);

                        // Если у класса существа полный иммунитет (0) — показываем уведомление
                        if (mult <= 0) {
                            game.floatingTexts.push({
                                x: en.x + (Math.random() - 0.5) * 0.4,
                                y: en.y - 0.85,
                                text: '🛡️ Иммунитет (' + ef.name + ')',
                                color: '#94a3b8',
                                isCrit: false,
                                life: 650
                            });
                            continue;
                        }

                        const baseTickDmg = Math.max(2, Math.round(baseDamage * (ef.dpsMult || 0)));
                        const finalTickDmg = ef.dpsMult ? Math.max(1, Math.round(baseTickDmg * mult)) : 0;
                        const finalDuration = ef.key === 'freeze' ? Math.round(ef.duration * mult) : ef.duration;

                        en.statuses[ef.key] = {
                            key: ef.key,
                            icon: ef.icon,
                            color: ef.color,
                            timer: finalDuration,
                            tickTimer: 1000,
                            tickDmg: finalTickDmg,
                            slow: ef.slow || 1
                        };

                        const vulnTag = mult > 1.1 ? ' (Уязв.!)' : (mult < 0.9 ? ' (Сопр.)' : '');
                        game.floatingTexts.push({
                            x: en.x + (Math.random() - 0.5) * 0.4,
                            y: en.y - 0.85,
                            text: ef.icon + ' ' + ef.name + vulnTag,
                            color: ef.color,
                            isCrit: mult > 1.1,
                            life: 700
                        });
                    }
                }
            }
        }
        if (knockbackDist > 0) {
            const effectivePush = knockbackDist * (1 - (en.knockbackResist || 0));
            const pushX = en.x + Math.cos(hitAngle) * effectivePush;
            const pushY = en.y + Math.sin(hitAngle) * effectivePush;
            if (this.canMoveTo(game, pushX, pushY)) {
                en.x = pushX;
                en.y = pushY;
            }
        }
        if (en.hp <= 0) {
            game.kills++;
            if (typeof Sound !== 'undefined')
                Sound.play('eat');
            const goldDrop = (en.goldBase || 8) + en.zoneLevel * 5;
            game.lootDrops.push({
                x: en.x,
                y: en.y,
                kind: 'gold',
                amount: goldDrop
            });
            if (en.isBoss) {
                const bossRarity = Math.random() < 0.35 ? 'epic' : 'rare';
                const bossItem = window.ExtractionData.generateItem(null, bossRarity, en.zoneLevel + 1);
                game.lootDrops.push({
                    x: en.x + 0.4,
                    y: en.y,
                    kind: 'item',
                    item: bossItem
                });
                game.portal = {
                    x: Math.round(en.x),
                    y: Math.round(en.y),
                    lifeTimer: 45000
                };
                game.extractProgress = 0;
                game.bossSpawned = false;
                game.killsForBoss = game.kills + 10;
                if (typeof Sound !== 'undefined')
                    Sound.play('win');
            } else if (Math.random() < (en.dropChance || 0.5)) {
                const rarity = en.typeId === 'golem' && Math.random() < 0.45 ? 'rare' : null;
                const item = window.ExtractionData.generateItem(null, rarity, en.zoneLevel);
                game.lootDrops.push({
                    x: en.x + (Math.random() - 0.5) * 0.4,
                    y: en.y + (Math.random() - 0.5) * 0.4,
                    kind: 'item',
                    item: item
                });
            }
            game.enemies.splice(enemyIndex, 1);
        }
    },
    spawnEnemyAroundPlayer: function (game) {
        const angle = Math.random() * Math.PI * 2;
        const dist = 9 + Math.random() * 8;
        const ex = Math.round(game.player.x + Math.cos(angle) * dist);
        const ey = Math.round(game.player.y + Math.sin(angle) * dist);
        if (this.isInsideCampBounds(ex, ey))
            return;
        if (Math.abs(ex) <= 4 && ey >= -4 && ey <= 1)
            return;
        if (this.getObstacle(game, ex, ey) !== null)
            return;
        const zoneLevel = Math.floor(Math.hypot(ex, ey) / 14);
        const biome = this.getBiomeAt(ex, ey);
        game.enemies.push(window.ExtractionEnemies.createEnemy(ex, ey, zoneLevel, biome));

    },
    spawnBoss: function (game) {
        const angle = game.player.aimAngle;
        const dist = 8.5;
        let bx = Math.round(game.player.x + Math.cos(angle) * dist);
        let by = Math.round(game.player.y + Math.sin(angle) * dist);

        // Если точка по взгляду попала внутрь лагеря — спавним с противоположной стороны от лагеря
        if (this.isInsideCampBounds(bx, by)) {
            bx = Math.round(game.player.x - Math.cos(angle) * dist);
            by = Math.round(game.player.y - Math.sin(angle) * dist);
        }

        // Ищем ближайшую свободную клетку без деревьев/камней и вне лагеря
        let foundSpot = false;
        for (let rad = 0; rad <= 5 && !foundSpot; rad++) {
            for (let dy = -rad; dy <= rad && !foundSpot; dy++) {
                for (let dx = -rad; dx <= rad && !foundSpot; dx++) {
                    const cx = bx + dx;
                    const cy = by + dy;
                    if (!this.isInsideCampBounds(cx, cy) && this.getObstacle(game, cx, cy) === null) {
                        bx = cx;
                        by = cy;
                        foundSpot = true;
                    }
                }
            }
        }

        const zoneLevel = Math.floor(Math.hypot(bx, by) / 14);
        const biome = this.getBiomeAt(bx, by);
        game.enemies.push(window.ExtractionEnemies.createBoss(bx, by, zoneLevel, biome));
        game.bossSpawned = true;
        game.floatingTexts.push({
            x: game.player.x,
            y: game.player.y - 1.2,
            text: '⚠️ ПОЯВИЛСЯ ХРАНИТЕЛЬ ЗОНЫ!',
            color: '#facc15',
            isCrit: true,
            life: 1400
        });
        if (window.ExtractionSound)
            window.ExtractionSound.playSfx('boss_spawn');
    },
    update: function (game, dt) {
        if (!game.player)
            this.initCamp(game, false);
        const dtSec = dt / 1000;
        const p = game.player;
        if (p.attackCooldown > 0)
            p.attackCooldown = Math.max(0, p.attackCooldown - dt);
        if (p.attackAnim > 0)
            p.attackAnim = Math.max(0, p.attackAnim - dt);
        if (p.invulnTimer > 0)
            p.invulnTimer = Math.max(0, p.invulnTimer - dt);
        if (p.poisonTimer > 0) {
            p.poisonTimer -= dt;
            p.poisonTick -= dt;
            if (p.poisonTick <= 0) {
                p.poisonTick += 1000;
                p.hp -= p.poisonDmg;
                game.floatingTexts.push({
                    x: p.x,
                    y: p.y - 0.5,
                    text: '🧪' + p.poisonDmg,
                    color: '#22c55e',
                    isCrit: false,
                    life: 550
                });
                if (p.hp <= 0) {
                    game.failRaid();
                    return;
                }
            }
        }

        if (game.dummy.hitAnim > 0)
            game.dummy.hitAnim = Math.max(0, game.dummy.hitAnim - dt);
        // Обновление статусов на чучеле
        if (game.dummy.statuses) {
            const sKeys = Object.keys(game.dummy.statuses);
            for (let k = 0; k < sKeys.length; k++) {
                const st = game.dummy.statuses[sKeys[k]];
                st.timer -= dt;
                if (st.tickDmg > 0) {
                    st.tickTimer -= dt;
                    if (st.tickTimer <= 0) {
                        st.tickTimer += 1000;
                        game.floatingTexts.push({
                            x: game.dummy.x,
                            y: game.dummy.y - 0.5,
                            text: st.icon + st.tickDmg,
                            color: st.color,
                            isCrit: false,
                            life: 550
                        });
                    }
                }
                if (st.timer <= 0)
                    delete game.dummy.statuses[sKeys[k]];
            }
        }
        // Всплывающий текст
        for (let i = game.floatingTexts.length - 1; i >= 0; i--) {
            game.floatingTexts[i].y -= 1.2 * dtSec;
            game.floatingTexts[i].life -= dt;
            if (game.floatingTexts[i].life <= 0)
                game.floatingTexts.splice(i, 1);
        }
        // Снаряды игрока (работают и в лагере по чучелу, и в рейде по врагам)
        for (let i = game.projectiles.length - 1; i >= 0; i--) {
            const pr = game.projectiles[i];
            const stepX = pr.vx * dtSec;
            const stepY = pr.vy * dtSec;
            pr.x += stepX;
            pr.y += stepY;
            pr.lifeDist -= Math.hypot(stepX, stepY);
            const gx = Math.round(pr.x);
            const gy = Math.round(pr.y);
            const obs = this.getObstacle(game, gx, gy);
            if (pr.lifeDist <= 0 || (obs !== null && obs !== 'dummy')) {
                game.projectiles.splice(i, 1);
                continue;
            }
            if (Math.hypot(pr.x - game.dummy.x, pr.y - game.dummy.y) < 0.6) {
                this.hitDummy(game, pr.dmg);
                game.projectiles.splice(i, 1);
                continue;
            }
            if (game.state === 'raid') {
                let hitEnemy = false;
                for (let e = game.enemies.length - 1; e >= 0; e--) {
                    const en = game.enemies[e];
                    const hitRadius = (en.radius || 13) / game.tileSize + 0.15;
                    if (Math.hypot(pr.x - en.x, pr.y - en.y) <= hitRadius) {
                        this.handleEnemyHit(game, e, pr.dmg, pr.isCrossbow ? 0.35 : 0.15, pr.angle);
                        hitEnemy = true;
                        break;
                    }
                }
                if (hitEnemy)
                    game.projectiles.splice(i, 1);
            }
        }
        // Если открыто модальное окно — ставим перемещение мира на паузу
        if (game.campModal || game.isInventoryOpen || game.isConfirmExitOpen)
            return;
        this.updatePlayerMovement(game, dtSec);
        // Переходы через северные ворота лагеря (x: -1.4..1.4, y: 0)
        if (game.state === 'lobby') {
            if (p.y < -0.2 && p.x >= -1.4 && p.x <= 1.4) {
                this.startRaid(game, p.x, p.y, p.aimAngle);
            }
            return;
        }
        // --- ЛОГИКА РЕЙДА ---
        game.raidTime += dt;
        if (p.y > 0.65 && p.y < 2.2 && p.x >= -1.4 && p.x <= 1.4) {
            game.completeExtraction(true);
            return;
        }
        for (let i = game.enemies.length - 1; i >= 0; i--) {
            const en = game.enemies[i];
            const dist = Math.hypot(en.x - p.x, en.y - p.y);
            if (!en.isBoss && dist > 26) {
                game.enemies.splice(i, 1);
                continue;
            }
            let speedMult = 1;
            let enemyDiedFromDot = false;
            if (en.statuses) {
                const keys = Object.keys(en.statuses);
                for (let k = 0; k < keys.length; k++) {
                    const st = en.statuses[keys[k]];
                    st.timer -= dt;
                    if (st.key === 'freeze')
                        speedMult = st.slow;
                    if (st.tickDmg > 0) {
                        st.tickTimer -= dt;
                        if (st.tickTimer <= 0) {
                            st.tickTimer += 1000;
                            en.hp -= st.tickDmg;
                            game.floatingTexts.push({
                                x: en.x,
                                y: en.y - 0.5,
                                text: st.icon + st.tickDmg,
                                color: st.color,
                                isCrit: false,
                                life: 550
                            });
                            if (en.hp <= 0) {
                                enemyDiedFromDot = true;
                                break;
                            }
                        }
                    }
                    if (st.timer <= 0)
                        delete en.statuses[keys[k]];
                }
            }
            if (enemyDiedFromDot) {
                this.handleEnemyHit(game, i, 0, 0, 0);
                continue;
            }
            const playerDied = en.isBoss
                 ? window.ExtractionEnemies.updateBossAI(game, en, dt, dtSec, speedMult)
                 : window.ExtractionEnemies.updateAI(game, en, dt, dtSec, speedMult);
            if (playerDied)
                return;
        }
        // Вражеские снаряды
        for (let i = game.enemyProjectiles.length - 1; i >= 0; i--) {
            const ep = game.enemyProjectiles[i];
            const stepX = ep.vx * dtSec;
            const stepY = ep.vy * dtSec;
            ep.x += stepX;
            ep.y += stepY;
            ep.lifeDist -= Math.hypot(stepX, stepY);
            const gx = Math.round(ep.x);
            const gy = Math.round(ep.y);
            if (ep.lifeDist <= 0 || this.getObstacle(game, gx, gy) !== null) {
                game.enemyProjectiles.splice(i, 1);
                continue;
            }
            if (Math.hypot(ep.x - p.x, ep.y - p.y) <= 0.45) {
                if (p.invulnTimer <= 0) {
                    p.hp -= ep.dmg;
                    p.invulnTimer = 400;
                    if (typeof Sound !== 'undefined')
                        Sound.play('boom');
                    if (p.hp <= 0) {
                        game.failRaid();
                        return;
                    }
                }
                game.enemyProjectiles.splice(i, 1);
                if (ep.isVenom) {
                    p.poisonTimer = 3000;
                    p.poisonTick = 1000;
                    p.poisonDmg = Math.max(2, Math.round(ep.dmg * 0.35));
                    game.floatingTexts.push({
                        x: p.x,
                        y: p.y - 0.8,
                        text: '🧪 Отравление!',
                        color: '#22c55e',
                        isCrit: false,
                        life: 700
                    });
                }
                if (ep.isFrost) {
                    p.slowTimer = 2500;
                    game.floatingTexts.push({
                        x: p.x,
                        y: p.y - 0.8,
                        text: '❄️ Обморожение!',
                        color: '#38bdf8',
                        isCrit: false,
                        life: 700
                    });
                }
            }

        }
        while (game.enemies.length < 11) {
            this.spawnEnemyAroundPlayer(game);
        }
        for (let i = game.lootDrops.length - 1; i >= 0; i--) {
            const drop = game.lootDrops[i];
            if (Math.hypot(drop.x - p.x, drop.y - p.y) < 0.85) {
                if (drop.kind === 'gold') {
                    game.profile.gold += drop.amount;
                    if (window.ExtractionSound)
                        window.ExtractionSound.playSfx('coin');
                    game.lootDrops.splice(i, 1);
                } else if (drop.kind === 'item' && game.backpack.length < 8) {
                    game.backpack.push(drop.item);
                    if (typeof Sound !== 'undefined')
                        Sound.play('eat');
                    game.lootDrops.splice(i, 1);
                }
            }
        }
        if (!game.portal) {
            if (!game.bossSpawned && game.kills >= game.killsForBoss) {
                this.spawnBoss(game);
            }
        } else {
            game.portal.lifeTimer -= dt;
            const distToPortal = Math.hypot(game.portal.x - p.x, game.portal.y - p.y);
            if (distToPortal < 1.15) {
                game.extractProgress += dt;
                if (game.extractProgress >= 3000) {
                    game.completeExtraction(false);
                    return;
                }
            } else {
                game.extractProgress = Math.max(0, game.extractProgress - dt * 1.5);
            }
            if (game.portal.lifeTimer <= 0) {
                game.portal = null;
                game.extractProgress = 0;
            }
        }
    }
};
