window.ExtractionRender2D = {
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

    drawPlayerWithWeapon: function (game, px, py) {
        const ctx = game.ctx;
        const w = game.profile.equipped.weapon;
        const armor = game.profile.equipped.armor;
        const subType = w ? w.subType : 'fist';
        const wClass = w ? (w.weaponClass || (w.isRanged ? 'ranged' : (subType === 'sword' ? 'one_handed' : 'two_handed'))) : 'fist';

        let renderAngle = game.player.aimAngle;
        if (!game.player.isRanged && game.player.attackAnim > 0) {
            const progress = 1 - game.player.attackAnim / 180;
            renderAngle = game.player.attackAngle + (progress - 0.5) * game.player.attackArc;
        }

        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(renderAngle);

        // 1. Тень под персонажем
        ctx.fillStyle = 'rgba(2, 6, 23, 0.35)';
        ctx.beginPath();
        ctx.arc(1, 2, 14, 0, Math.PI * 2);
        ctx.fill();

        // 2. ДВУРУЧНОЕ ОРУЖИЕ РИСУЕТСЯ ДО ТЕЛА И ГОЛОВЫ (чтобы древко не перекрывало голову)
        if (wClass === 'two_handed') {
            ctx.save();
            // Поперечно-диагональный двуручный хват перед корпусом (остриё/лезвие вперёд-влево, пятка древка у правого бедра)
            ctx.translate(12, 2);
            ctx.rotate(-0.55);

            if (subType === 'axe') {
                // Длинное деревянное древко двуручной секиры
                ctx.fillStyle = '#78350f';
                ctx.fillRect(-16, -2, 38, 4);

                // Металлическая втулка крепления на древке
                ctx.fillStyle = '#475569';
                ctx.fillRect(11, -3.5, 7, 7);

                // Двусторонние полумесяцы лезвий секиры
                ctx.fillStyle = '#94a3b8';
                ctx.beginPath();
                // Верхнее (левое) лезвие
                ctx.moveTo(12, -3);
                ctx.lineTo(8, -12);
                ctx.quadraticCurveTo(15, -15, 22, -11);
                ctx.lineTo(17, -3);
                // Нижнее (правое) лезвие
                ctx.lineTo(17, 3);
                ctx.lineTo(22, 11);
                ctx.quadraticCurveTo(15, 15, 8, 12);
                ctx.lineTo(12, 3);
                ctx.closePath();
                ctx.fill();

                // Светлая стальная кромка заточки по краям полумесяцев
                ctx.strokeStyle = '#f8fafc';
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                ctx.moveTo(8, -12);
                ctx.quadraticCurveTo(15, -15, 22, -11);
                ctx.moveTo(8, 12);
                ctx.quadraticCurveTo(15, 15, 22, 11);
                ctx.stroke();
            } else if (subType === 'spear') {
                // Длинное древко копья
                ctx.fillStyle = '#78350f';
                ctx.fillRect(-18, -1.5, 54, 3);
                // Стальной наконечник копья
                ctx.fillStyle = '#e2e8f0';
                ctx.beginPath();
                ctx.moveTo(36, -4);
                ctx.lineTo(48, 0);
                ctx.lineTo(36, 4);
                ctx.closePath();
                ctx.fill();
            }
            ctx.restore();
        }

        // 3. Плечи / торс (цвет зависит от надетой брони)
        ctx.fillStyle = armor ? armor.color : '#1e3a8a';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(-1, 0, 10, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // 4. Голова героя (теперь всегда поверх древка двуручного оружия)
        ctx.fillStyle = '#755C48';
        ctx.beginPath();
        ctx.arc(2, 0, 9.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // 5. Кисти рук (и одноручное / стрелковое оружие) поверх плеч
        if (wClass === 'one_handed') {
            ctx.save();
            ctx.translate(6, 10);
            ctx.rotate(-0.18);

            // Левая свободная рука
            ctx.fillStyle = '#fde68a';
            ctx.beginPath();
            ctx.arc(2, -19, 4, 0, Math.PI * 2);
            ctx.fill();

            if (subType === 'sword') {
                ctx.fillStyle = '#e2e8f0';
                ctx.beginPath();
                ctx.moveTo(6, -2.5);
                ctx.lineTo(28, -2);
                ctx.lineTo(34, 0);
                ctx.lineTo(28, 2);
                ctx.lineTo(6, 2.5);
                ctx.closePath();
                ctx.fill();
                ctx.fillStyle = '#f59e0b';
                ctx.fillRect(5, -7, 3, 14);
            }

            // Правая рука на рукояти
            ctx.fillStyle = '#fde68a';
            ctx.beginPath();
            ctx.arc(4, 0, 4.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

        } else if (wClass === 'two_handed') {
            // Две кисти рук, сжимающие древко перед корпусом
            ctx.save();
            ctx.translate(12, 2);
            ctx.rotate(-0.55);
            ctx.fillStyle = '#fde68a';
            ctx.beginPath();
            ctx.arc(-5, 1, 4, 0, Math.PI * 2);
            ctx.arc(7, -1, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

        } else if (wClass === 'ranged') {
            if (subType === 'bow') {
                ctx.strokeStyle = '#b45309';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(12, 0, 16, -Math.PI * 0.45, Math.PI * 0.45);
                ctx.stroke();
                const pullBack = game.player.attackAnim > 0 ? 6 : 12;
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
            }
        } else {
            const punch = game.player.attackAnim > 0 ? 8 : 0;
            ctx.fillStyle = '#fde68a';
            ctx.beginPath();
            ctx.arc(14 + punch, 6, 4.5, 0, Math.PI * 2);
            ctx.arc(12, -7, 4.5, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    },

    drawCampStructures: function (game, camX, camY, timestamp, useTex, isDark) {
        const ctx = game.ctx;
        const s = game.tileSize;
        const campFloorTile = useTex ? window.ExtractionTextures.getCampFloorTile(s, isDark) : null;
        const pathTile = useTex ? window.ExtractionTextures.getPathTile(s) : null;
        const fenceSprite = useTex ? window.ExtractionTextures.getFenceSprite(s) : null;
        const tentSprite = useTex ? window.ExtractionTextures.getTentSprite(s) : null;

        if (useTex && campFloorTile) {
            for (let r = 0; r <= 10; r++) {
                for (let c = -7; c <= 7; c++) {
                    ctx.drawImage(campFloorTile, Math.floor(c * s - camX), Math.floor(r * s - camY));
                }
            }
        } else {
            ctx.fillStyle = isDark ? '#13221c' : '#1e352b';
            ctx.fillRect(Math.floor(-7 * s - camX), Math.floor(0 * s - camY), 15 * s, 11 * s);

            for (let r = 0; r <= 10; r++) {
                for (let c = -7; c <= 7; c++) {
                    ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
                    ctx.lineWidth = 1;
                    ctx.strokeRect(Math.floor(c * s - camX), Math.floor(r * s - camY), s, s);
                }
            }
        }

        for (let pathY = -1; pathY <= 4; pathY++) {
            if (useTex && pathTile) {
                for (let pathX = -1; pathX <= 1; pathX++) {
                    ctx.drawImage(pathTile, Math.floor(pathX * s - camX), Math.floor(pathY * s - camY));
                }
            } else {
                ctx.fillStyle = 'rgba(148, 163, 184, 0.16)';
                ctx.fillRect(Math.floor(-1 * s - camX) + 6, Math.floor(pathY * s - camY) + 4, s * 3 - 12, s - 8);
            }
        }

        for (let r = 0; r <= 10; r++) {
            for (let c = -7; c <= 7; c++) {
                const obs = window.ExtractionWorld.getObstacle(game, c, r);
                if (!obs)
                    continue;
                const x = Math.floor(c * s - camX);
                const y = Math.floor(r * s - camY);

                if (obs === 'fence') {
                    if (useTex && fenceSprite) {
                        ctx.drawImage(fenceSprite, x, y);
                    } else {
                        ctx.fillStyle = '#78350f';
                        ctx.fillRect(x + 3, y + 3, s - 6, s - 6);
                        ctx.fillStyle = '#92400e';
                        ctx.beginPath();
                        ctx.arc(x + s / 2, y + s / 2, s * 0.34, 0, Math.PI * 2);
                        ctx.fill();
                    }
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
                    const dummy = game.dummy;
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
                            for (let k = 0; k < dKeys.length; k++)
                                icons += dummy.statuses[dKeys[k]].icon;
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
        const nearest = game.state === 'lobby' ? window.ExtractionWorld.getNearestInteractable(game) : null;
        for (let i = 0; i < game.interactables.length; i++) {
            const st = game.interactables[i];
            const sx = Math.floor(st.x * s - camX);
            const sy = Math.floor(st.y * s - camY);
            const isNear = nearest && nearest.id === st.id;
            if (useTex && st.id === 'tent' && tentSprite) {
                ctx.drawImage(tentSprite, sx, sy);
                if (isNear) {
                    ctx.strokeStyle = '#ffffff';
                    ctx.lineWidth = 2;
                    ctx.strokeRect(sx + 2, sy + 2, s - 4, s - 4);
                }
            } else {
                ctx.fillStyle = isNear ? 'rgba(255, 255, 255, 0.16)' : 'rgba(15, 23, 42, 0.72)';
                ctx.fillRect(sx + 2, sy + 2, s - 4, s - 4);
                ctx.strokeStyle = isNear ? '#ffffff' : st.color;
                ctx.lineWidth = isNear ? 2.5 : 1.5;
                ctx.strokeRect(sx + 2, sy + 2, s - 4, s - 4);
                ctx.font = '22px sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(st.icon, sx + s / 2, sy + s / 2);
            }
            ctx.fillStyle = isNear ? '#ffffff' : st.color;
            ctx.font = 'bold 11px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(st.label, sx + s / 2, sy - 10);
            if (game.state === 'lobby') {
                const stationRef = st;
                game.buttons.push({
                    x: sx,
                    y: sy,
                    w: s,
                    h: s,
                    onClick: function () {
                        window.ExtractionWorld.interact(game, stationRef);
                    }
                });
            }
        }
        ctx.textBaseline = 'alphabetic';
    },
    render: function (game, theme, timestamp) {
        const ctx = game.ctx;
        const s = game.tileSize;
        const cx = game.canvas.width / 2;
        const cy = game.canvas.height / 2;
        const p = game.player;
        const camX = p.x * s - cx;
        const camY = p.y * s - cy;
        const useTex = window.ExtractionTextures && window.ExtractionTextures.enabled;

        if (game.state === 'lobby') {
            ctx.fillStyle = theme.isDark ? '#070b14' : '#0f172a';
            ctx.fillRect(0, 0, game.canvas.width, game.canvas.height);
            this.drawCampStructures(game, camX, camY, timestamp, useTex, theme.isDark);
            const gateFogX = Math.floor(-1 * s - camX);
            const gateFogY = Math.floor(-2 * s - camY);
            const fogGrad = ctx.createLinearGradient(0, gateFogY + s * 2, 0, gateFogY);
            fogGrad.addColorStop(0, 'rgba(15, 23, 42, 0.15)');
            fogGrad.addColorStop(1, theme.isDark ? '#070b14' : '#0f172a');
            ctx.fillStyle = fogGrad;
            ctx.fillRect(gateFogX - s, gateFogY, s * 5, s * 2);
        } else {
            ctx.fillStyle = theme.isDark ? '#0f1d18' : '#1b2e25';
            ctx.fillRect(0, 0, game.canvas.width, game.canvas.height);
            const startCol = Math.floor(camX / s) - 1;
            const endCol = startCol + game.viewCols + 2;
            const startRow = Math.floor(camY / s) - 1;
            const endRow = startRow + game.viewRows + 2;

            for (let r = startRow; r <= endRow; r++) {
                for (let c = startCol; c <= endCol; c++) {
                    const sx = Math.floor(c * s - camX);
                    const sy = Math.floor(r * s - camY);
                    const biome = window.ExtractionWorld.getBiomeAt(c, r);

                    if (useTex) {
                        const gTile = window.ExtractionTextures.getGroundTile(s, theme.isDark, biome);
                        ctx.drawImage(gTile, sx, sy);
                    } else {
                        if (biome === 'winter') {
                            ctx.fillStyle = theme.isDark ? '#cbd5e1' : '#e2e8f0';
                            ctx.fillRect(sx, sy, s, s);
                        } else if (biome === 'desert') {
                            ctx.fillStyle = theme.isDark ? '#ca8a04' : '#eab308';
                            ctx.fillRect(sx, sy, s, s);
                        }
                        ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
                        ctx.lineWidth = 1;
                        ctx.strokeRect(sx, sy, s, s);
                    }

                    const obs = window.ExtractionWorld.getObstacle(game, c, r);
                    if (obs === 'tree') {
                        if (useTex) {
                            ctx.drawImage(window.ExtractionTextures.getTreeSprite(s, biome), sx, sy);
                        } else if (biome === 'desert') {
                            ctx.fillStyle = '#15803d';
                            ctx.beginPath();
                            ctx.arc(sx + s / 2, sy + s / 2, s * 0.26, 0, Math.PI * 2);
                            ctx.fill();
                        } else {
                            this.drawTree(ctx, sx, sy, s);
                            if (biome === 'winter') {
                                ctx.fillStyle = '#ffffff';
                                ctx.beginPath();
                                ctx.arc(sx + s / 2 - 2, sy + s / 2 - 5, s * 0.24, 0, Math.PI * 2);
                                ctx.fill();
                            }
                        }
                    } else if (obs === 'rock') {
                        if (useTex) {
                            ctx.drawImage(window.ExtractionTextures.getRockSprite(s, biome), sx, sy);
                        } else {
                            this.drawRock(ctx, sx, sy, s);
                        }
                    } else if (!useTex && biome === 'forest') {
                        const decor = window.ExtractionWorld.getGroundDecor(game, c, r);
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
            this.drawCampStructures(game, camX, camY, timestamp, useTex, theme.isDark);
        }

        // Портал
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

        // Лут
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

        // Снаряды игрока и врагов
        for (let i = 0; i < game.projectiles.length; i++) {
            const pr = game.projectiles[i];
            const bx = pr.x * s - camX + s / 2;
            const by = pr.y * s - camY + s / 2;
            ctx.save();
            ctx.translate(bx, by);
            ctx.rotate(pr.angle);
            ctx.fillStyle = pr.isCrossbow ? '#f59e0b' : '#e2e8f0';
            ctx.fillRect(-10, -1.5, 20, 3);
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(-11, -2.5, 4, 5);
            ctx.restore();
        }

        for (let i = 0; i < game.enemyProjectiles.length; i++) {
            const ep = game.enemyProjectiles[i];
            const bx = ep.x * s - camX + s / 2;
            const by = ep.y * s - camY + s / 2;
            if (ep.isCannonball) {
                // Дымно-огненный след и круглое чугунное ядро с металлическим бликом
                ctx.fillStyle = 'rgba(249, 115, 22, 0.35)';
                ctx.beginPath();
                ctx.arc(bx - Math.cos(ep.angle) * 6, by - Math.sin(ep.angle) * 6, 6, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = '#0f172a';
                ctx.strokeStyle = '#475569';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.arc(bx, by, 6.5, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();

                ctx.fillStyle = '#94a3b8';
                ctx.beginPath();
                ctx.arc(bx - 2, by - 2, 2, 0, Math.PI * 2);
                ctx.fill();
            } else {
                ctx.save();
                ctx.translate(bx, by);
                ctx.rotate(ep.angle);
                ctx.fillStyle = ep.isFrost ? '#38bdf8' : (ep.isVenom ? '#4ade80' : '#f8fafc');
                ctx.fillRect(-9, -1.5, 18, 3);
                ctx.fillStyle = '#94a3b8';
                ctx.fillRect(6, -2.5, 4, 5);
                ctx.restore();
            }
        }

        // Враги и боссы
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

        // Зона атаки игрока
        const px = cx + s / 2;
        const py = cy + s / 2;
        const halfArc = p.attackArc / 2;
        const reachPx = p.attackReach * s;
        if (p.isRanged) {
            ctx.save();
            ctx.setLineDash([6, 6]);
            ctx.strokeStyle = 'rgba(248, 250, 252, 0.25)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(px + Math.cos(p.aimAngle) * 24, py + Math.sin(p.aimAngle) * 24);
            ctx.lineTo(px + Math.cos(p.aimAngle) * reachPx, py + Math.sin(p.aimAngle) * reachPx);
            ctx.stroke();
            ctx.restore();
        } else {
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.arc(px, py, reachPx, p.aimAngle - halfArc, p.aimAngle + halfArc);
            ctx.closePath();
            ctx.stroke();
            if (p.attackAnim > 0) {
                ctx.fillStyle = 'rgba(248, 250, 252, 0.32)';
                ctx.strokeStyle = 'rgba(248, 250, 252, 0.85)';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(px, py);
                ctx.arc(px, py, reachPx, p.attackAngle - halfArc, p.attackAngle + halfArc);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
            }
        }

        this.drawPlayerWithWeapon(game, px, py);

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

        if (game.state === 'raid') {
            const campAngle = Math.atan2(0 - p.y, 0 - p.x);
            this.drawCompassArrow(ctx, px, py, campAngle, 42, '#facc15', 8);
            if (game.portal) {
                const portalAngle = Math.atan2(game.portal.y - p.y, game.portal.x - p.x);
                this.drawCompassArrow(ctx, px, py, portalAngle, 52, '#38bdf8', 10);
            } else if (activeBoss) {
                const bossAngle = Math.atan2(activeBoss.y - p.y, activeBoss.x - p.x);
                this.drawCompassArrow(ctx, px, py, bossAngle, 52, '#c084fc', 10);
            }
        }
        ctx.textBaseline = 'alphabetic';
        return activeBoss;
    }
};
