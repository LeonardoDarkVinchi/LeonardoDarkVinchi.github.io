window.ExtractionRaid = {
    getObstacleType: function (game, gx, gy) {
        if (window.ExtractionCamp.isInsideBounds(gx, gy))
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

    spawnEnemyAroundPlayer: function (game) {
        const angle = Math.random() * Math.PI * 2;
        const dist = 9 + Math.random() * 8;
        const ex = Math.round(game.player.x + Math.cos(angle) * dist);
        const ey = Math.round(game.player.y + Math.sin(angle) * dist);

        if (window.ExtractionCamp.isInsideBounds(ex, ey))
            return;
        if (Math.abs(ex) <= 4 && ey >= -4 && ey <= 1)
            return;
        if (this.getObstacleType(game, ex, ey) !== null)
            return;

        const zoneLevel = Math.floor(Math.hypot(ex, ey) / 14);
        game.enemies.push(window.ExtractionEnemies.createEnemy(ex, ey, zoneLevel));
    },

    spawnBoss: function (game) {
        const angle = game.player.aimAngle;
        const dist = 8.5;
        let bx = Math.round(game.player.x + Math.cos(angle) * dist);
        let by = Math.round(game.player.y + Math.sin(angle) * dist);

        if (window.ExtractionCamp.isInsideBounds(bx, by) || by > -3) {
            by = -10;
        }

        for (let r = 0; r <= 4; r++) {
            if (this.getObstacleType(game, bx + r, by) === null && !window.ExtractionCamp.isInsideBounds(bx + r, by)) {
                bx += r;
                break;
            }
        }

        const zoneLevel = Math.floor(Math.hypot(bx, by) / 14);
        game.enemies.push(window.ExtractionEnemies.createBoss(bx, by, zoneLevel));
        game.bossSpawned = true;

        game.floatingTexts.push({
            x: game.player.x,
            y: game.player.y - 1.2,
            text: '⚠️ ПОЯВИЛСЯ ХРАНИТЕЛЬ ЗОНЫ!',
            color: '#facc15',
            isCrit: true,
            life: 1400
        });
        if (window.ExtractionSound) window.ExtractionSound.playSfx('boss_spawn');

    },

    handleEnemyHit: function (game, enemyIndex, baseDamage, knockbackDist, hitAngle) {
        const en = game.enemies[enemyIndex];
        const isCrit = Math.random() < game.player.critChance;
        const finalDmg = isCrit ? Math.round(baseDamage * 1.8) : baseDamage;
        en.hp -= finalDmg;
		if (window.ExtractionSound) window.ExtractionSound.playSfx(isCrit ? 'crit' : 'hit');
        // Проверка наложения статусных эффектов (кровоток, яд, холод, поджог)
        if (game.player.weaponEffects && game.player.weaponEffects.length > 0) {
            if (!en.statuses)
                en.statuses = {};
            for (let s = 0; s < game.player.weaponEffects.length; s++) {
                const ef = game.player.weaponEffects[s];
                if (Math.random() < ef.chance) {
                    en.statuses[ef.key] = {
                        key: ef.key,
                        icon: ef.icon,
                        color: ef.color,
                        timer: ef.duration,
                        tickTimer: 1000,
                        tickDmg: Math.max(2, Math.round(baseDamage * (ef.dpsMult || 0))),
                        slow: ef.slow || 1
                    };
                    game.floatingTexts.push({
                        x: en.x + (Math.random() - 0.5) * 0.4,
                        y: en.y - 0.85,
                        text: ef.icon + ' ' + ef.name,
                        color: ef.color,
                        isCrit: false,
                        life: 700
                    });
                }
            }
        }
        game.floatingTexts.push({
            x: en.x,
            y: en.y - 0.5,
            text: isCrit ? (finalDmg + '!') : String(finalDmg),
            color: isCrit ? '#facc15' : '#ffffff',
            isCrit: isCrit,
            life: 650
        });

        if (knockbackDist > 0) {
            const effectivePush = knockbackDist * (1 - (en.knockbackResist || 0));
            const pushX = en.x + Math.cos(hitAngle) * effectivePush;
            const pushY = en.y + Math.sin(hitAngle) * effectivePush;
            if (game.canMoveTo(pushX, pushY)) {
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
                // Гарантированный редкий или эпический трофей + открытие портала!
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
                game.killsForBoss = game.kills + 10; // Следующий босс через 10 убийств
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

    attack: function (game) {
        const p = game.player;
        if (p.attackCooldown > 0 || game.state !== 'raid' || game.isInventoryOpen || game.isConfirmExitOpen)
            return;

        p.attackCooldown = p.attackCdMax;
        p.attackAnim = 180;
        p.attackAngle = p.aimAngle;

        if (p.isRanged) {
            
            const w = game.profile.equipped.weapon;
            const sfxType = w ? w.subType : 'fist';
            if (window.ExtractionSound)
                window.ExtractionSound.playSfx(sfxType);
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

        const w = game.profile.equipped.weapon;
        const sfxType = w ? w.subType : 'fist';
        if (window.ExtractionSound)
            window.ExtractionSound.playSfx(sfxType);

        const reach = p.attackReach;
        const halfArc = p.attackArc / 2;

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
    },

    update: function (game, dt) {
        const playerScreenX = game.canvas.width / 2 + game.tileSize / 2;
        const playerScreenY = game.canvas.height / 2 + game.tileSize / 2;
        game.player.aimAngle = Math.atan2(game.mousePos.y - playerScreenY, game.mousePos.x - playerScreenX);

        if (game.isInventoryOpen || game.isConfirmExitOpen)
            return;

        const dtSec = dt / 1000;
        game.raidTime += dt;

        if (game.player.attackCooldown > 0)
            game.player.attackCooldown = Math.max(0, game.player.attackCooldown - dt);
        if (game.player.attackAnim > 0)
            game.player.attackAnim = Math.max(0, game.player.attackAnim - dt);
        if (game.player.invulnTimer > 0)
            game.player.invulnTimer = Math.max(0, game.player.invulnTimer - dt);

        // Всплывающие цифры урона и статусов
        for (let i = game.floatingTexts.length - 1; i >= 0; i--) {
            game.floatingTexts[i].y -= 1.2 * dtSec;
            game.floatingTexts[i].life -= dt;
            if (game.floatingTexts[i].life <= 0)
                game.floatingTexts.splice(i, 1);
        }

        // Передвижение игрока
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

            const step = game.player.speed * dtSec;
            if (game.canMoveTo(game.player.x + dx * step, game.player.y))
                game.player.x += dx * step;
            if (game.canMoveTo(game.player.x, game.player.y + dy * step))
                game.player.y += dy * step;
        }

        // Возврат пешком через северные ворота обратно в лагерь
        if (game.player.y > 0.65 && game.player.x >= -1.4 && game.player.x <= 1.4) {
            game.completeExtraction(true);
            return;
        }

        // Полёт стрел и болтов игрока
        for (let i = game.projectiles.length - 1; i >= 0; i--) {
            const p = game.projectiles[i];
            const stepX = p.vx * dtSec;
            const stepY = p.vy * dtSec;
            p.x += stepX;
            p.y += stepY;
            p.lifeDist -= Math.hypot(stepX, stepY);

            const gx = Math.round(p.x);
            const gy = Math.round(p.y);
            if (p.lifeDist <= 0 || this.getObstacleType(game, gx, gy) !== null || window.ExtractionCamp.getObstacle(gx, gy) !== null) {
                game.projectiles.splice(i, 1);
                continue;
            }

            let hitEnemy = false;
            for (let e = game.enemies.length - 1; e >= 0; e--) {
                const en = game.enemies[e];
                const hitRadius = (en.radius || 13) / game.tileSize + 0.15;
                if (Math.hypot(p.x - en.x, p.y - en.y) <= hitRadius) {
                    this.handleEnemyHit(game, e, p.dmg, p.isCrossbow ? 0.35 : 0.15, p.angle);
                    hitEnemy = true;
                    break;
                }
            }

            if (hitEnemy)
                game.projectiles.splice(i, 1);
        }

        // Обновление врагов, их статусных эффектов и ИИ из ExtractionEnemies
        for (let i = game.enemies.length - 1; i >= 0; i--) {
            const en = game.enemies[i];
            const dist = Math.hypot(en.x - game.player.x, en.y - game.player.y);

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

                    if (st.timer <= 0) {
                        delete en.statuses[keys[k]];
                    }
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

        // Полёт костяных стрел скелетов-лучников
        for (let i = game.enemyProjectiles.length - 1; i >= 0; i--) {
            const ep = game.enemyProjectiles[i];
            const stepX = ep.vx * dtSec;
            const stepY = ep.vy * dtSec;
            ep.x += stepX;
            ep.y += stepY;
            ep.lifeDist -= Math.hypot(stepX, stepY);

            const gx = Math.round(ep.x);
            const gy = Math.round(ep.y);
            if (ep.lifeDist <= 0 || this.getObstacleType(game, gx, gy) !== null || window.ExtractionCamp.getObstacle(gx, gy) !== null) {
                game.enemyProjectiles.splice(i, 1);
                continue;
            }

            if (Math.hypot(ep.x - game.player.x, ep.y - game.player.y) <= 0.45) {
                if (game.player.invulnTimer <= 0) {
                    game.player.hp -= ep.dmg;
                    game.player.invulnTimer = 400;
                    if (typeof Sound !== 'undefined')
                        Sound.play('boom');
                    if (game.player.hp <= 0) {
                        game.failRaid();
                        return;
                    }
                }
                game.enemyProjectiles.splice(i, 1);
            }
        }

        // Поддержание численности монстров вокруг игрока
        while (game.enemies.length < 11) {
            this.spawnEnemyAroundPlayer(game);
        }

        // Подбор золота и предметов с земли
        for (let i = game.lootDrops.length - 1; i >= 0; i--) {
            const drop = game.lootDrops[i];
            if (Math.hypot(drop.x - game.player.x, drop.y - game.player.y) < 0.85) {
                if (drop.kind === 'gold') {
                    game.profile.gold += drop.amount;
                    if (typeof Sound !== 'undefined')
                        Sound.play('flag');
                    game.lootDrops.splice(i, 1);
                } else if (drop.kind === 'item' && game.backpack.length < 8) {
                    game.backpack.push(drop.item);
                    if (typeof Sound !== 'undefined')
                        Sound.play('eat');
                    game.lootDrops.splice(i, 1);
                }
            }
        }

        // Таймер появления и работы портала эвакуации
        if (!game.portal) {
            if (!game.bossSpawned && game.kills >= game.killsForBoss) {
                this.spawnBoss(game);
            }
        } else {
            game.portal.lifeTimer -= dt;
            const distToPortal = Math.hypot(game.portal.x - game.player.x, game.portal.y - game.player.y);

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
    },

    drawTree: function (ctx, sx, sy, s) {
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
    },
    drawRock: function (ctx, sx, sy, s) {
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
    },

    drawCompassArrow: function (ctx, px, py, angle, radius, color, size) {
        const ax = px + Math.cos(angle) * radius;
        const ay = py + Math.sin(angle) * radius;

        ctx.save();
        ctx.translate(ax, ay);
        ctx.rotate(angle);

        ctx.fillStyle = color;
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(size, 0);
        ctx.lineTo(-size * 0.7, -size * 0.65);
        ctx.lineTo(-size * 0.35, 0);
        ctx.lineTo(-size * 0.7, size * 0.65);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.restore();
    },

    draw: function (game, theme, timestamp) {
        const ctx = game.ctx;
        const s = game.tileSize;
        const cx = game.canvas.width / 2;
        const cy = game.canvas.height / 2;
        game.buttons = [];

        const camX = game.player.x * s - cx;
        const camY = game.player.y * s - cy;

        // Фон земли пустоши
        ctx.fillStyle = theme.isDark ? '#0f1d18' : '#1b2e25';
        ctx.fillRect(0, 0, game.canvas.width, game.canvas.height);

        const startCol = Math.floor(camX / s) - 1;
        const endCol = startCol + game.viewCols + 2;
        const startRow = Math.floor(camY / s) - 1;
        const endRow = startRow + game.viewRows + 2;

        // Сетка, деревья, валуны и декор травы
        for (let r = startRow; r <= endRow; r++) {
            for (let c = startCol; c <= endCol; c++) {
                const sx = Math.floor(c * s - camX);
                const sy = Math.floor(r * s - camY);

                ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
                ctx.lineWidth = 1;
                ctx.strokeRect(sx, sy, s, s);

                const obs = this.getObstacleType(game, c, r);
                if (obs === 'tree')
                    this.drawTree(ctx, sx, sy, s);
                else if (obs === 'rock')
                    this.drawRock(ctx, sx, sy, s);
                else {
                    const decor = this.getGroundDecor(game, c, r);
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

        // Постройки и ворота лагеря на карте
        window.ExtractionCamp.drawStructures(game, camX, camY, timestamp);

        // Портал эвакуации
        if (game.portal) {
            const px = game.portal.x * s - camX + s / 2;
            const py = game.portal.y * s - camY + s / 2;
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

            if (game.extractProgress > 0) {
                const ratio = Math.min(1, game.extractProgress / 3000);
                ctx.fillStyle = '#0f172a';
                ctx.fillRect(px - 30, py - 34, 60, 8);
                ctx.fillStyle = '#4ade80';
                ctx.fillRect(px - 30, py - 34, Math.floor(60 * ratio), 8);
            }
        }

        // Золото и предметы на земле
        for (let i = 0; i < game.lootDrops.length; i++) {
            const drop = game.lootDrops[i];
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

        // Летящие стрелы и болты игрока
        for (let i = 0; i < game.projectiles.length; i++) {
            const p = game.projectiles[i];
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

        // Летящие костяные стрелы скелетов-лучников
        for (let i = 0; i < game.enemyProjectiles.length; i++) {
            const ep = game.enemyProjectiles[i];
            const bx = ep.x * s - camX + s / 2;
            const by = ep.y * s - camY + s / 2;

            ctx.save();
            ctx.translate(bx, by);
            ctx.rotate(ep.angle);
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(-9, -1.5, 18, 3);
            ctx.fillStyle = '#94a3b8';
            ctx.fillRect(6, -2.5, 4, 5);
            ctx.restore();
        }

        // Монстры из бестиария ExtractionEnemies
        let activeBoss = null;
        for (let i = 0; i < game.enemies.length; i++) {
            const en = game.enemies[i];
            const ex = en.x * s - camX + s / 2;
            const ey = en.y * s - camY + s / 2;
            if (en.isBoss) {
                activeBoss = en;
                window.ExtractionEnemies.drawBoss(ctx, en, ex, ey);
            } else {
                window.ExtractionEnemies.drawEnemy(ctx, en, ex, ey);
            }
        }

        // Зона атаки / прицел игрока
        const px = cx + s / 2;
        const py = cy + s / 2;
        const halfArc = game.player.attackArc / 2;
        const reachPx = game.player.attackReach * s;

        if (game.player.isRanged) {
            ctx.save();
            ctx.setLineDash([6, 6]);
            ctx.strokeStyle = 'rgba(248, 250, 252, 0.25)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(px + Math.cos(game.player.aimAngle) * 24, py + Math.sin(game.player.aimAngle) * 24);
            ctx.lineTo(px + Math.cos(game.player.aimAngle) * reachPx, py + Math.sin(game.player.aimAngle) * reachPx);
            ctx.stroke();
            ctx.restore();
        } else {
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.arc(px, py, reachPx, game.player.aimAngle - halfArc, game.player.aimAngle + halfArc);
            ctx.closePath();
            ctx.stroke();

            if (game.player.attackAnim > 0) {
                ctx.fillStyle = 'rgba(248, 250, 252, 0.32)';
                ctx.strokeStyle = 'rgba(248, 250, 252, 0.85)';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(px, py);
                ctx.arc(px, py, reachPx, game.player.attackAngle - halfArc, game.player.attackAngle + halfArc);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
            }
        }

        // Герой с оружием в руках
        game.drawPlayerWithWeapon(px, py);

        // Вылетающие цифры урона, критов и статусов
        for (let i = 0; i < game.floatingTexts.length; i++) {
            const ft = game.floatingTexts[i];
            const fx = ft.x * s - camX + s / 2;
            const fy = ft.y * s - camY + s / 2;
            ctx.globalAlpha = Math.max(0, ft.life / 650);
            ctx.fillStyle = ft.color;
            ctx.font = ft.isCrit ? 'bold 17px sans-serif' : 'bold 13px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(ft.text, fx, fy);
        }
        ctx.globalAlpha = 1;

        // Жёлтая стрелка-компас к воротам лагеря (0, 0)
        const campAngle = Math.atan2(0 - game.player.y, 0 - game.player.x);
        this.drawCompassArrow(ctx, px, py, campAngle, 42, '#facc15', 8);

        // Синяя стрелка к открытому порталу эвакуации
        if (game.portal) {
            const portalAngle = Math.atan2(game.portal.y - game.player.y, game.portal.x - game.player.x);
            this.drawCompassArrow(ctx, px, py, portalAngle, 52, '#38bdf8', 10);
        }

        if (activeBoss) {
            const bossAngle = Math.atan2(activeBoss.y - game.player.y, activeBoss.x - game.player.x);
            this.drawCompassArrow(ctx, px, py, bossAngle, 52, '#c084fc', 10);
        }

        ctx.textBaseline = 'alphabetic';

        // Верхний HUD рейда
        const zone = Math.floor(Math.hypot(game.player.x, game.player.y) / 14) + 1;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.fillRect(16, 16, 440, 84);

        ctx.fillStyle = '#334155';
        ctx.fillRect(28, 28, 200, 16);
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(28, 28, Math.max(0, Math.floor(200 * (game.player.hp / game.player.maxHp))), 16);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'left';
        const critHud = Math.round(game.player.critChance * 100);
        ctx.fillText('HP: ' + Math.max(0, game.player.hp) + '/' + game.player.maxHp + ' | Ур: ' + game.player.dmg + ' | Крит: ' + critHud + '%', 34, 40);

        ctx.fillStyle = '#3b82f6';
        ctx.fillRect(265, 25, 175, 22);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🎒 Рюкзак [I]: ' + game.backpack.length + '/8', 352, 40);

        game.buttons.push({
            x: 265,
            y: 25,
            w: 175,
            h: 22,
            onClick: function () {
                game.isInventoryOpen = !game.isInventoryOpen;
                game.hoveredItem = null;
            }
        });

        ctx.textAlign = 'left';
        const potText = game.profile.equipped.potion ? ('Зелье [Q]: +' + game.profile.equipped.potion.power) : 'Зелья нет';
        ctx.fillStyle = '#cbd5e1';
        ctx.fillText('Зона: ' + zone + '  |  ' + potText, 28, 64);

        if (game.portal) {
            ctx.fillStyle = '#38bdf8';
            ctx.fillText('🌀 ПОРТАЛ ОТКРЫТ! Синяя стрелка или ворота лагеря (' + Math.ceil(game.portal.lifeTimer / 1000) + 'с)', 28, 84);
        } else if (activeBoss) {
            ctx.fillStyle = '#c084fc';
            ctx.fillText('⚠️ БОСС РЯДОМ! Победите его, чтобы открыть портал!', 28, 84);
        } else {
            ctx.fillStyle = '#94a3b8';
            ctx.fillText('Охота до Босса: ' + game.kills + ' / ' + game.killsForBoss + '  |  Жёлтая стрелка — ворота', 28, 84);
        }

        if (activeBoss) {
            window.ExtractionEnemies.drawBossBar(ctx, game.canvas.width, activeBoss);
        }

        if (game.isInventoryOpen)
            game.drawRaidInventory(theme);
        if (game.isConfirmExitOpen)
            game.drawConfirmExitModal(theme);
    }

};
