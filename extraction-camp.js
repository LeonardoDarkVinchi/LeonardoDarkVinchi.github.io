window.ExtractionCamp = {
    init: function (game) {
        game.campPlayer = {
            x: 0,
            y: 6,
            speed: 4.6,
            aimAngle: -Math.PI / 2,
            attackCooldown: 0,
            attackAnim: 0,
            attackAngle: 0
        };

        game.campStations = [{
                id: 'stash',
                x: -4,
                y: 5,
                icon: '📦',
                label: 'Сундук-схрон',
                color: '#f59e0b'
            }, {
                id: 'merchant',
                x: 4,
                y: 5,
                icon: '⚖️',
                label: 'Торговец (60💰)',
                color: '#10b981'
            }
        ];

        game.campDummy = {
            x: 0,
            y: 8,
            hitAnim: 0,
            statuses: {}
        };

        game.campFloats = [];
        game.campProjectiles = [];
        game.campModal = null; // null | 'stash' | 'merchant'
    },

    isInsideBounds: function (gx, gy) {
        return gx >= -7 && gx <= 7 && gy >= 0 && gy <= 10;
    },

    getObstacle: function (gx, gy) {
        if (!this.isInsideBounds(gx, gy))
            return null;
        if (gy === 0 && gx >= -1 && gx <= 1)
            return null; // Северные ворота

        if (gx === -7 || gx === 7 || gy === 0 || gy === 10)
            return 'fence';
        if (gx === 0 && gy === 5)
            return 'campfire';
        if (gx === -4 && gy === 5)
            return 'station';
        if (gx === 4 && gy === 5)
            return 'station';
        if (gx === 0 && gy === 8)
            return 'dummy';
        return null;
    },

    getNearestStation: function (game) {
        if (!game.campPlayer)
            return null;
        let best = null;
        let minDist = 2.1;
        for (let i = 0; i < game.campStations.length; i++) {
            const st = game.campStations[i];
            const d = Math.hypot(st.x - game.campPlayer.x, st.y - game.campPlayer.y);
            if (d <= minDist) {
                minDist = d;
                best = st;
            }
        }
        return best;
    },

    interact: function (game, station) {
        if (!station)
            return;
        if (typeof Sound !== 'undefined')
            Sound.play('click');
        game.campModal = station.id;
        game.hoveredItem = null;
    },

    attack: function (game) {
        const p = game.campPlayer;
        if (!p || p.attackCooldown > 0 || game.campModal)
            return;

        const w = game.profile.equipped.weapon;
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
            game.campProjectiles.push({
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
        const dx = game.campDummy.x - p.x;
        const dy = game.campDummy.y - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= reach + 0.4) {
            const diff = game.normalizeAngleDiff(Math.atan2(dy, dx), p.attackAngle);
            if (diff <= arc / 2 || dist < 0.8) {
                this.hitDummy(game, dmg, crit);
            }
        }
    },

    hitDummy: function (game, dmg, crit) {
        const isCrit = Math.random() < crit;
        const val = isCrit ? Math.round(dmg * 1.8) : dmg;
        game.campDummy.hitAnim = 180;
        game.campFloats.push({
            x: game.campDummy.x,
            y: game.campDummy.y - 0.5,
            text: isCrit ? (val + '!') : String(val),
            color: isCrit ? '#facc15' : '#ffffff',
            isCrit: isCrit,
            life: 650
        });

        const w = game.profile.equipped.weapon;
        const effects = w && w.effects ? w.effects : [];
        if (!game.campDummy.statuses)
            game.campDummy.statuses = {};

        for (let i = 0; i < effects.length; i++) {
            const ef = effects[i];
            if (Math.random() < ef.chance) {
                game.campDummy.statuses[ef.key] = {
                    key: ef.key,
                    icon: ef.icon,
                    color: ef.color,
                    timer: ef.duration,
                    tickTimer: 1000,
                    tickDmg: Math.max(2, Math.round(dmg * (ef.dpsMult || 0)))
                };
                game.campFloats.push({
                    x: game.campDummy.x + (Math.random() - 0.5) * 0.4,
                    y: game.campDummy.y - 0.85,
                    text: ef.icon + ' ' + ef.name,
                    color: ef.color,
                    isCrit: false,
                    life: 700
                });
            }
        }
    },

    update: function (game, dt) {
        if (!game.campPlayer)
            this.init(game);
        const dtSec = dt / 1000;
        const p = game.campPlayer;

        const pxScreen = game.canvas.width / 2 + game.tileSize / 2;
        const pyScreen = game.canvas.height / 2 + game.tileSize / 2;
        p.aimAngle = Math.atan2(game.mousePos.y - pyScreen, game.mousePos.x - pxScreen);

        if (p.attackCooldown > 0)
            p.attackCooldown = Math.max(0, p.attackCooldown - dt);
        if (p.attackAnim > 0)
            p.attackAnim = Math.max(0, p.attackAnim - dt);
        if (game.campDummy.hitAnim > 0)
            game.campDummy.hitAnim = Math.max(0, game.campDummy.hitAnim - dt);
        if (game.campDummy.statuses) {
            const sKeys = Object.keys(game.campDummy.statuses);
            for (let k = 0; k < sKeys.length; k++) {
                const st = game.campDummy.statuses[sKeys[k]];
                st.timer -= dt;

                if (st.tickDmg > 0) {
                    st.tickTimer -= dt;
                    if (st.tickTimer <= 0) {
                        st.tickTimer += 1000;
                        game.campFloats.push({
                            x: game.campDummy.x,
                            y: game.campDummy.y - 0.5,
                            text: st.icon + st.tickDmg,
                            color: st.color,
                            isCrit: false,
                            life: 550
                        });
                    }
                }

                if (st.timer <= 0) {
                    delete game.campDummy.statuses[sKeys[k]];
                }
            }
        }

        for (let i = game.campFloats.length - 1; i >= 0; i--) {
            game.campFloats[i].y -= 1.2 * dtSec;
            game.campFloats[i].life -= dt;
            if (game.campFloats[i].life <= 0)
                game.campFloats.splice(i, 1);
        }

        for (let i = game.campProjectiles.length - 1; i >= 0; i--) {
            const pr = game.campProjectiles[i];
            pr.x += pr.vx * dtSec;
            pr.y += pr.vy * dtSec;
            pr.lifeDist -= Math.hypot(pr.vx * dtSec, pr.vy * dtSec);

            const gx = Math.round(pr.x);
            const gy = Math.round(pr.y);
            if (pr.lifeDist <= 0 || this.getObstacle(gx, gy) === 'fence') {
                game.campProjectiles.splice(i, 1);
                continue;
            }

            if (Math.hypot(pr.x - game.campDummy.x, pr.y - game.campDummy.y) < 0.6) {
                this.hitDummy(game, pr.dmg, pr.crit);
                game.campProjectiles.splice(i, 1);
            }
        }

        if (game.campModal)
            return;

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
            const step = p.speed * dtSec;
            if (game.canMoveTo(p.x + dx * step, p.y))
                p.x += dx * step;
            if (game.canMoveTo(p.x, p.y + dy * step))
                p.y += dy * step;
        }

        // Выход через северные ворота (y < -0.2) начинает новый рейд
        if (p.y < -0.2 && p.x >= -1.4 && p.x <= 1.4) {
            game.campModal = null;
            game.startRaid(p.x, p.y, p.aimAngle);
        }
    },

    drawStructures: function (game, camX, camY, timestamp) {
        const ctx = game.ctx;
        const s = game.tileSize;

        const campLeftPx = Math.floor(-7 * s - camX);
        const campTopPx = Math.floor(0 * s - camY);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
        ctx.fillRect(campLeftPx, campTopPx, 15 * s, 11 * s);

        ctx.fillStyle = 'rgba(148, 163, 184, 0.16)';
        for (let pathY = -1; pathY <= 4; pathY++) {
            ctx.fillRect(Math.floor(-1 * s - camX) + 6, Math.floor(pathY * s - camY) + 4, s * 3 - 12, s - 8);
        }

        for (let r = 0; r <= 10; r++) {
            for (let c = -7; c <= 7; c++) {
                const obs = this.getObstacle(c, r);
                if (!obs)
                    continue;
                const x = Math.floor(c * s - camX);
                const y = Math.floor(r * s - camY);

                if (obs === 'fence') {
                    ctx.fillStyle = '#78350f';
                    ctx.fillRect(x + 3, y + 3, s - 6, s - 6);
                    ctx.fillStyle = '#92400e';
                    ctx.beginPath();
                    ctx.arc(x + s / 2, y + s / 2, s * 0.34, 0, Math.PI * 2);
                    ctx.fill();
                } else if (obs === 'campfire') {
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
                    const dummy = game.campDummy;
                    const shake = (dummy && dummy.hitAnim > 0) ? Math.sin(timestamp * 0.08) * 4 : 0;
                    const isFrozen = dummy && dummy.statuses && dummy.statuses.freeze;

                    ctx.fillStyle = '#b45309';
                    ctx.fillRect(x + s / 2 - 3 + shake, y + 6, 6, s - 10);
                    ctx.fillRect(x + 6 + shake, y + 16, s - 12, 5);
                    ctx.fillStyle = isFrozen ? '#38bdf8' : '#fde68a';
                    ctx.beginPath();
                    ctx.arc(x + s / 2 + shake, y + 12, 8, 0, Math.PI * 2);
                    ctx.fill();

                    if (dummy && dummy.statuses) {
                        const dKeys = Object.keys(dummy.statuses);
                        if (dKeys.length > 0) {
                            let icons = '';
                            for (let k = 0; k < dKeys.length; k++) {
                                icons += dummy.statuses[dKeys[k]].icon;
                            }
                            ctx.font = '11px sans-serif';
                            ctx.textAlign = 'center';
                            ctx.fillText(icons, x + s / 2, y - 4);
                        }
                    }
                }
            }
        }

        const gateLeftX = Math.floor(-1 * s - camX);
        const gateRightX = Math.floor(2 * s - camX);
        const gateY = Math.floor(0 * s - camY);

        ctx.fillStyle = '#451a03';
        ctx.fillRect(gateLeftX - 6, gateY - 4, 12, s + 8);
        ctx.fillRect(gateRightX - 6, gateY - 4, 12, s + 8);
        ctx.fillStyle = '#92400e';
        ctx.fillRect(gateLeftX - 2, gateY - 18, 6, 22);
        ctx.fillRect(gateRightX - 4, gateY - 18, 6, 22);

        ctx.fillStyle = game.state === 'raid' ? '#38bdf8' : '#4ade80';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        const gateText = game.state === 'raid' ? '▼ ВОРОТА ЛАГЕРЯ (Эвакуация) ▼' : '▲ В ВЫЛАЗКУ (пройдите в ворота) ▲';
        ctx.fillText(gateText, Math.floor(0.5 * s - camX), gateY - 22);

        const nearest = game.state === 'lobby' ? this.getNearestStation(game) : null;
        for (let i = 0; i < game.campStations.length; i++) {
            const st = game.campStations[i];
            const sx = Math.floor(st.x * s - camX);
            const sy = Math.floor(st.y * s - camY);
            const isNear = nearest && nearest.id === st.id;

            ctx.fillStyle = isNear ? 'rgba(255, 255, 255, 0.16)' : 'rgba(15, 23, 42, 0.65)';
            ctx.fillRect(sx + 2, sy + 2, s - 4, s - 4);
            ctx.strokeStyle = isNear ? '#ffffff' : st.color;
            ctx.lineWidth = isNear ? 2.5 : 1.5;
            ctx.strokeRect(sx + 2, sy + 2, s - 4, s - 4);

            ctx.font = '22px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(st.icon, sx + s / 2, sy + s / 2);

            ctx.fillStyle = isNear ? '#ffffff' : st.color;
            ctx.font = 'bold 11px sans-serif';
            ctx.fillText(st.label, sx + s / 2, sy - 10);

            if (game.state === 'lobby') {
                const stationRef = st;
                game.buttons.push({
                    x: sx,
                    y: sy,
                    w: s,
                    h: s,
                    onClick: function () {
                        const dist = Math.hypot(stationRef.x - game.campPlayer.x, stationRef.y - game.campPlayer.y);
                        if (dist <= 2.4)
                            window.ExtractionCamp.interact(game, stationRef);
                    }
                });
            }
        }
        ctx.textBaseline = 'alphabetic';
    },
    drawModal: function (game, theme) {
        if (!game.campModal)
            return;
        const ctx = game.ctx;
        const cx = game.canvas.width / 2;
        const cy = game.canvas.height / 2;
        ctx.fillStyle = 'rgba(2, 6, 23, 0.82)';
        ctx.fillRect(0, 0, game.canvas.width, game.canvas.height);
        const boxW = Math.min(860, game.canvas.width - 30);
        const boxH = 475;
        const bx = cx - boxW / 2;
        const by = cy - boxH / 2;
        ctx.fillStyle = theme.cardBg;
        ctx.fillRect(bx, by, boxW, boxH);
        ctx.strokeStyle = game.campModal === 'merchant' ? '#10b981' : '#f59e0b';
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, by, boxW, boxH);
        ctx.fillStyle = theme.text;
        ctx.font = 'bold 20px sans-serif';
        ctx.textAlign = 'center';
        const title = game.campModal === 'merchant' ? '⚖️ Лавка торговца, Рюкзак и Схрон' : '📦 Личный сундук-схрон и Сборы в рейд';
        ctx.fillText(title, cx, by + 30);
        ctx.fillStyle = theme.subtext;
        ctx.font = '12px sans-serif';
        ctx.fillText('Рюкзак: ЛКМ надеть / ПКМ в сундук  |  Сундук: ЛКМ в рюкзак / ПКМ продать  |  E / Esc — закрыть', cx, by + 52);
        const topY = by + 84;
        const col1X = bx + 18;
        const col2X = bx + 252;
        const col3X = bx + 506;
        ctx.fillStyle = theme.text;
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('🛡️ На герое (риск)', col1X, topY - 10);
        const slots = [{
                key: 'weapon',
                label: 'Оружие'
            }, {
                key: 'armor',
                label: 'Броня'
            }, {
                key: 'potion',
                label: 'Зелье (Q)'
            }
        ];
        for (let i = 0; i < slots.length; i++) {
            const s = slots[i];
            const sy = topY + i * 64;
            const item = game.profile.equipped[s.key];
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
                game.buttons.push({
                    x: col1X,
                    y: sy,
                    w: 216,
                    h: 54,
                    item: item,
                    onClick: function () {
                        game.unequipSlot(s.key);
                    }
                });
            } else {
                ctx.fillStyle = theme.subtext;
                ctx.font = '13px sans-serif';
                ctx.fillText(s.label + ': Пусто', col1X + 10, sy + 27);
            }
        }
        const crateY = topY + 204;
        const canBuy = game.profile.gold >= 60 && game.profile.stash.length < 18;
        ctx.fillStyle = canBuy ? '#d97706' : theme.secBtnBg;
        ctx.fillRect(col1X, crateY, 216, 46);
        ctx.fillStyle = canBuy ? '#ffffff' : theme.subtext;
        ctx.font = 'bold 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🎁 Ящик лута (60💰)', col1X + 108, crateY + 23);
        if (canBuy) {
            game.buttons.push({
                x: col1X,
                y: crateY,
                w: 216,
                h: 46,
                onClick: function () {
                    game.buyCrate();
                }
            });
        }
        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.fillText('🎒 Рюкзак в рейд (' + game.profile.backpack.length + '/8)', col2X, topY - 10);
        const bpW = 114;
        const bpH = 54;
        const bpGap = 8;
        for (let i = 0; i < 8; i++) {
            const col = i % 2;
            const row = Math.floor(i / 2);
            const sx = col2X + col * (bpW + bpGap);
            const sy = topY + row * (bpH + bpGap);
            const item = game.profile.backpack[i];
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
                game.buttons.push({
                    x: sx,
                    y: sy,
                    w: bpW,
                    h: bpH,
                    item: item,
                    onClick: function () {
                        game.equipFromBackpack(idx);
                    },
                    onRightClick: function () {
                        game.moveBackpackToStash(idx);
                    }
                });
            }
        }
        ctx.fillStyle = '#f59e0b';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.fillText('📦 Сундук-схрон (' + game.profile.stash.length + '/18)', col3X, topY - 10);
        const stW = 108;
        const stH = 46;
        const stGap = 6;
        for (let i = 0; i < 18; i++) {
            const col = i % 3;
            const row = Math.floor(i / 3);
            const sx = col3X + col * (stW + stGap);
            const sy = topY + row * (stH + stGap);
            const item = game.profile.stash[i];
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
                game.buttons.push({
                    x: sx,
                    y: sy,
                    w: stW,
                    h: stH,
                    item: item,
                    onClick: function () {
                        game.moveStashToBackpack(idx);
                    },
                    onRightClick: function () {
                        game.profile.gold += item.price;
                        game.profile.stash.splice(idx, 1);
                        game.saveProfile();
                    }
                });
            }
        }
        const closeY = by + boxH - 52;
        ctx.fillStyle = '#3b82f6';
        ctx.fillRect(cx - 110, closeY, 220, 36);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Закрыть [E / Esc]', cx, closeY + 18);
        ctx.textBaseline = 'alphabetic';
        game.buttons.push({
            x: cx - 110,
            y: closeY,
            w: 220,
            h: 36,
            onClick: function () {
                game.campModal = null;
                game.hoveredItem = null;
            }
        });
        game.drawItemTooltip();
    },
    draw: function (game, theme, timestamp) {
        if (!game.campPlayer)
            this.init(game);
        const ctx = game.ctx;
        const s = game.tileSize;
        const p = game.campPlayer;
        game.buttons = [];
        const camX = p.x * s - game.canvas.width / 2;
        const camY = p.y * s - game.canvas.height / 2;
        ctx.fillStyle = theme.isDark ? '#070b14' : '#0f172a';
        ctx.fillRect(0, 0, game.canvas.width, game.canvas.height);
        const campLeftPx = Math.floor(-7 * s - camX);
        const campTopPx = Math.floor(0 * s - camY);
        ctx.fillStyle = theme.isDark ? '#13221c' : '#1e352b';
        ctx.fillRect(campLeftPx, campTopPx, 15 * s, 11 * s);
        for (let r = 0; r <= 10; r++) {
            for (let c = -7; c <= 7; c++) {
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
                ctx.lineWidth = 1;
                ctx.strokeRect(Math.floor(c * s - camX), Math.floor(r * s - camY), s, s);
            }
        }
        this.drawStructures(game, camX, camY, timestamp);
        const gateFogX = Math.floor(-1 * s - camX);
        const gateFogY = Math.floor(-2 * s - camY);
        const fogGrad = ctx.createLinearGradient(0, gateFogY + s * 2, 0, gateFogY);
        fogGrad.addColorStop(0, 'rgba(15, 23, 42, 0.15)');
        fogGrad.addColorStop(1, theme.isDark ? '#070b14' : '#0f172a');
        ctx.fillStyle = fogGrad;
        ctx.fillRect(gateFogX - s, gateFogY, s * 5, s * 2);
        for (let i = 0; i < game.campProjectiles.length; i++) {
            const pr = game.campProjectiles[i];
            const bx = pr.x * s - camX + s / 2;
            const by = pr.y * s - camY + s / 2;
            ctx.save();
            ctx.translate(bx, by);
            ctx.rotate(pr.angle);
            ctx.fillStyle = '#e2e8f0';
            ctx.fillRect(-10, -1.5, 20, 3);
            ctx.restore();
        }
        const savedPlayer = game.player;
        const w = game.profile.equipped.weapon;
        game.player = {
            aimAngle: p.aimAngle,
            attackAnim: p.attackAnim,
            attackAngle: p.attackAngle,
            attackArc: w ? (w.arc || 1.75) : 1.4,
            isRanged: w ? Boolean(w.isRanged) : false
        };
        game.drawPlayerWithWeapon(game.canvas.width / 2 + s / 2, game.canvas.height / 2 + s / 2);
        game.player = savedPlayer;
        for (let i = 0; i < game.campFloats.length; i++) {
            const ft = game.campFloats[i];
            const fx = ft.x * s - camX + s / 2;
            const fy = ft.y * s - camY + s / 2;
            ctx.globalAlpha = Math.max(0, ft.life / 650);
            ctx.fillStyle = ft.color;
            ctx.font = ft.isCrit ? 'bold 17px sans-serif' : 'bold 13px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(ft.text, fx, fy);
        }
        ctx.globalAlpha = 1;
        ctx.textBaseline = 'alphabetic';
        const nearest = this.getNearestStation(game);
        if (nearest && !game.campModal) {
            ctx.fillStyle = '#38bdf8';
            ctx.font = 'bold 15px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('Нажмите [E] или кликните: ' + nearest.label, game.canvas.width / 2, game.canvas.height - 34);
        }
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.fillRect(16, 16, 450, 44);
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 15px sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText('🏕️ Лагерь  |  💰 ' + game.profile.gold + '  |  🌀 Выходов: ' + game.profile.extractions, 28, 38);
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(325, 24, 130, 28);
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('📦 Сундук [I]', 390, 38);
        ctx.textBaseline = 'alphabetic';
        game.buttons.push({
            x: 325,
            y: 24,
            w: 130,
            h: 28,
            onClick: function () {
                game.campModal = game.campModal === 'stash' ? null : 'stash';
                game.hoveredItem = null;
            }
        });
        if (game.lostOnDisconnect) {
            ctx.fillStyle = '#ef4444';
            ctx.font = 'bold 13px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('⚠️ Прошлый рейд был прерван без выхода — снаряжение и рюкзак утеряны!', game.canvas.width / 2, 82);
        }
        if (game.campModal)
            this.drawModal(game, theme);
    }
};
