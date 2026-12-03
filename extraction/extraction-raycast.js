window.ExtractionRaycast = {
    fov: Math.PI / 2.6,

    // В рейкастере сплошной стеной является только частокол лагеря
    getCellWall: function (game, gx, gy) {
        const obs = window.ExtractionWorld.getObstacle(game, gx, gy);
        if (obs === 'fence')
            return 'fence';
        return null;
    },

    collectSprites: function (game, px, py, maxDist, timestamp) {
        const sprites = [];

        // 1. Интерактивные станции лагеря
        if (game.interactables) {
            for (let i = 0; i < game.interactables.length; i++) {
                const st = game.interactables[i];
                sprites.push({
                    x: st.x,
                    y: st.y,
                    scale: 0.78,
                    yOffset: 0.12,
                    kind: 'station',
                    icon: st.icon,
                    label: st.label,
                    color: st.color
                });
            }
        }

        // Костёр и чучело
        sprites.push({
            x: 0,
            y: 5,
            scale: 0.65,
            yOffset: 0.25,
            kind: 'campfire',
            flicker: Math.sin(timestamp * 0.015) * 0.08
        });
        sprites.push({
            x: 0,
            y: 8,
            scale: 0.8,
            yOffset: 0.1,
            kind: 'dummy',
            isFrozen: Boolean(game.dummy && game.dummy.statuses && game.dummy.statuses.freeze)
        });

        if (game.state === 'raid') {
            // 2. Объёмные деревья и валуны вокруг игрока (как полноценные 3D-объекты)
            const rad = Math.ceil(maxDist);
            const minGx = Math.floor(px) - rad;
            const maxGx = Math.floor(px) + rad;
            const minGy = Math.floor(py) - rad;
            const maxGy = Math.floor(py) + rad;
            for (let gy = minGy; gy <= maxGy; gy++) {
                for (let gx = minGx; gx <= maxGx; gx++) {
                    const obs = window.ExtractionWorld.getObstacle(game, gx, gy);
                    if (obs === 'tree' || obs === 'rock') {
                        const biome = window.ExtractionWorld.getBiomeAt(gx, gy);
                        sprites.push({
                            x: gx,
                            y: gy,
                            scale: obs === 'tree' ? 1.55 : 0.92,
                            yOffset: obs === 'tree' ? -0.22 : 0.14,
                            kind: obs,
                            biome: biome
                        });
                    }
                }
            }

            // 3. Монстры и боссы
            for (let i = 0; i < game.enemies.length; i++) {
                const en = game.enemies[i];
                let spScale = 0.85;
                if (en.isBoss) {
                    spScale = en.typeId === 'pirate_ship' ? 1.85 : 1.35;
                } else if (en.typeId === 'golem' || en.typeId === 'sandworm') {
                    spScale = 1.05;
                }

                sprites.push({
                    x: en.x,
                    y: en.y,
                    scale: spScale,
                    yOffset: en.isBoss ? (en.typeId === 'pirate_ship' ? -0.32 : -0.1) : 0.08,
                    kind: 'enemy',
                    enemy: en
                });
            }

            // 4. Лут на земле
            for (let i = 0; i < game.lootDrops.length; i++) {
                const d = game.lootDrops[i];
                sprites.push({
                    x: d.x,
                    y: d.y,
                    scale: 0.38,
                    yOffset: 0.45,
                    kind: 'loot',
                    drop: d
                });
            }

            // 5. Снаряды
            for (let i = 0; i < game.projectiles.length; i++) {
                const p = game.projectiles[i];
                sprites.push({
                    x: p.x,
                    y: p.y,
                    scale: 0.28,
                    yOffset: 0.05,
                    kind: 'proj',
                    color: '#facc15'
                });
            }
            for (let i = 0; i < game.enemyProjectiles.length; i++) {
                const ep = game.enemyProjectiles[i];
                sprites.push({
                    x: ep.x,
                    y: ep.y,
                    scale: ep.isCannonball ? 0.55 : 0.32,
                    yOffset: 0.05,
                    kind: 'proj',
                    isCannonball: Boolean(ep.isCannonball),
                    color: ep.isFrost ? '#38bdf8' : (ep.isVenom ? '#4ade80' : '#ef4444')
                });
            }

            // 6. Портал эвакуации
            if (game.portal) {
                sprites.push({
                    x: game.portal.x,
                    y: game.portal.y,
                    scale: 1.15,
                    yOffset: 0.0,
                    kind: 'portal',
                    pulse: Math.sin(timestamp * 0.01) * 0.08
                });
            }
        }

        // Сортировка всех объектов от дальних к ближним (художественный Z-буфер)
        for (let i = 0; i < sprites.length; i++) {
            const sp = sprites[i];
            sp.distSq = (sp.x - px) * (sp.x - px) + (sp.y - py) * (sp.y - py);
        }
        sprites.sort(function (a, b) {
            return b.distSq - a.distSq;
        });
        return sprites;
    },

    render: function (game, theme, timestamp, activeBoss) {
        const ctx = game.ctx;
        const W = game.canvas.width;
        const H = game.canvas.height;
        const halfH = Math.floor(H / 2);
        const isLobby = game.state === 'lobby';
        const actor = game.player;
        if (!actor)
            return;

        const px = actor.x + 0.5;
        const py = actor.y + 0.5;
        const dirAngle = actor.aimAngle;

        const dirX = Math.cos(dirAngle);
        const dirY = Math.sin(dirAngle);
        const fovScale = Math.tan(this.fov / 2);
        const planeX = -dirY * fovScale;
        const planeY = dirX * fovScale;

        // 1. Небо и луна
        const playerBiome = isLobby ? 'forest' : window.ExtractionWorld.getBiomeAt(actor.x, actor.y);
        const skyGrad = ctx.createLinearGradient(0, 0, 0, halfH);
        if (isLobby) {
            skyGrad.addColorStop(0, '#050811');
            skyGrad.addColorStop(0.65, '#0f172a');
            skyGrad.addColorStop(1, '#1e293b');
        } else if (playerBiome === 'winter') {
            skyGrad.addColorStop(0, '#0c4a6e');
            skyGrad.addColorStop(0.6, '#38bdf8');
            skyGrad.addColorStop(1, '#bae6fd');
        } else if (playerBiome === 'desert') {
            skyGrad.addColorStop(0, '#78350f');
            skyGrad.addColorStop(0.6, '#d97706');
            skyGrad.addColorStop(1, '#fde68a');
        } else {
            skyGrad.addColorStop(0, '#040d0a');
            skyGrad.addColorStop(0.6, '#0b221a');
            skyGrad.addColorStop(1, '#1a3a2e');
        }
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, W, halfH);

        const moonAngle = -Math.PI * 0.65;
        let relMoon = moonAngle - dirAngle;
        while (relMoon > Math.PI)
            relMoon -= Math.PI * 2;
        while (relMoon < -Math.PI)
            relMoon += Math.PI * 2;
        if (Math.abs(relMoon) < this.fov) {
            const moonX = W / 2 + (relMoon / (this.fov / 2)) * (W / 2);
            const moonY = halfH * 0.28;
            ctx.fillStyle = isLobby ? 'rgba(254, 240, 138, 0.14)' : 'rgba(167, 243, 208, 0.12)';
            ctx.beginPath();
            ctx.arc(moonX, moonY, 34, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = isLobby ? '#fef9c3' : '#d1fae5';
            ctx.beginPath();
            ctx.arc(moonX, moonY, 16, 0, Math.PI * 2);
            ctx.fill();
        }

        // 2. Перспективный пол (Floor Casting)
        const rayDirX0 = dirX - planeX;
        const rayDirY0 = dirY - planeY;
        const rayDirX1 = dirX + planeX;
        const rayDirY1 = dirY + planeY;
        const posZ = 0.5 * H;
        const floorStepY = 4;
        const floorStepX = 8;

        for (let y = halfH + 2; y < H; y += floorStepY) {
            const p = y - halfH;
            const rowDistance = posZ / p;
            const floorStepWorldX = rowDistance * (rayDirX1 - rayDirX0) / W;
            const floorStepWorldY = rowDistance * (rayDirY1 - rayDirY0) / W;

            let floorX = px + rowDistance * rayDirX0;
            let floorY = py + rowDistance * rayDirY0;
            const shade = Math.max(0.22, Math.min(1.0, 1.15 - rowDistance / 20));

            for (let x = 0; x < W; x += floorStepX) {
                const cellX = Math.floor(floorX);
                const cellY = Math.floor(floorY);
                const fracX = floorX - cellX;
                const fracY = floorY - cellY;
                const checker = ((Math.floor(fracX * 2) + Math.floor(fracY * 2)) % 2) === 0;

                let r = 24,
                g = 48,
                b = 38;
                if (cellX >= -7 && cellX <= 7 && cellY >= 0 && cellY <= 10) {
                    if (cellX >= -1 && cellX <= 1 && cellY <= 4) {
                        if (cellY === 0) {
                            r = 56;
                            g = 189;
                            b = 248;
                        } else {
                            r = checker ? 82 : 64;
                            g = checker ? 94 : 76;
                            b = checker ? 110 : 92;
                        }
                    } else {
                        r = checker ? 48 : 38;
                        g = checker ? 42 : 34;
                        b = checker ? 38 : 31;
                    }
                } else {
                    const cellBiome = window.ExtractionWorld.getBiomeAt(cellX, cellY);
                    if (cellBiome === 'winter') {
                        r = checker ? 226 : 203;
                        g = checker ? 232 : 213;
                        b = checker ? 240 : 225;
                    } else if (cellBiome === 'desert') {
                        r = checker ? 234 : 202;
                        g = checker ? 179 : 138;
                        b = checker ? 8 : 4;
                    } else {
                        const patch = Math.sin(cellX * 0.7 + cellY * 0.5 + game.raidSeed);
                        if (patch > 0.65) {
                            r = 22;
                            g = 68;
                            b = 48;
                        } else {
                            r = checker ? 26 : 20;
                            g = checker ? 54 : 44;
                            b = checker ? 42 : 34;
                        }
                    }
                }

                ctx.fillStyle = 'rgb(' + Math.round(r * shade) + ',' + Math.round(g * shade) + ',' + Math.round(b * shade) + ')';
                ctx.fillRect(x, y, floorStepX + 1, floorStepY + 1);

                floorX += floorStepWorldX * floorStepX;
                floorY += floorStepWorldY * floorStepX;
            }
        }

        // 3. Рейкастинг сплошных стен (бревенчатый частокол лагеря)
        const stripW = 3;
        const numRays = Math.ceil(W / stripW);
        const zBuffer = new Array(numRays);
        const maxDist = isLobby ? 18 : 22;

        for (let r = 0; r < numRays; r++) {
            const cameraX = (2 * r) / numRays - 1;
            const rayDirX = dirX + planeX * cameraX;
            const rayDirY = dirY + planeY * cameraX;

            let mapX = Math.floor(px);
            let mapY = Math.floor(py);

            const deltaDistX = Math.abs(rayDirX) < 1e-6 ? 1e30 : Math.abs(1 / rayDirX);
            const deltaDistY = Math.abs(rayDirY) < 1e-6 ? 1e30 : Math.abs(1 / rayDirY);

            let stepX = 0;
            let sideDistX = 0;
            if (rayDirX < 0) {
                stepX = -1;
                sideDistX = (px - mapX) * deltaDistX;
            } else {
                stepX = 1;
                sideDistX = (mapX + 1.0 - px) * deltaDistX;
            }

            let stepY = 0;
            let sideDistY = 0;
            if (rayDirY < 0) {
                stepY = -1;
                sideDistY = (py - mapY) * deltaDistY;
            } else {
                stepY = 1;
                sideDistY = (mapY + 1.0 - py) * deltaDistY;
            }

            let hitWall = null;
            let side = 0;
            let steps = 0;

            while (!hitWall && steps < maxDist * 2) {
                if (sideDistX < sideDistY) {
                    sideDistX += deltaDistX;
                    mapX += stepX;
                    side = 0;
                } else {
                    sideDistY += deltaDistY;
                    mapY += stepY;
                    side = 1;
                }
                steps++;

                if (isLobby && mapY < 0) {
                    hitWall = 'mist';
                    break;
                }
                hitWall = this.getCellWall(game, mapX, mapY);
            }

            const perpWallDist = hitWall
                 ? Math.max(0.15, side === 0 ? (sideDistX - deltaDistX) : (sideDistY - deltaDistY))
                 : maxDist;

            zBuffer[r] = perpWallDist;

            if (hitWall) {
                const lineHeight = Math.floor(H / perpWallDist);
                const drawStart = Math.max(0, Math.floor(-lineHeight / 2 + halfH));
                const drawEnd = Math.min(H, Math.floor(lineHeight / 2 + halfH));

                let wallX = side === 0 ? (py + perpWallDist * rayDirY) : (px + perpWallDist * rayDirX);
                wallX -= Math.floor(wallX);

                const sideShade = side === 1 ? 0.8 : 1.0;
                const distFog = Math.max(0.2, 1 - perpWallDist / maxDist);
                const shade = sideShade * distFog;

                if (hitWall === 'mist') {
                    ctx.fillStyle = 'rgba(56, 189, 248, ' + (0.28 * distFog).toFixed(2) + ')';
                    ctx.fillRect(r * stripW, drawStart, stripW + 1, drawEnd - drawStart);
                } else {
                    const logProfile = Math.abs(Math.sin(wallX * Math.PI * 4));
                    const logTop = drawStart + Math.floor((1 - logProfile) * lineHeight * 0.07);
                    const woodShade = shade * (0.82 + logProfile * 0.22);
                    ctx.fillStyle = 'rgb(' + Math.round(125 * woodShade) + ',' + Math.round(58 * woodShade) + ',' + Math.round(18 * woodShade) + ')';
                    ctx.fillRect(r * stripW, logTop, stripW + 1, drawEnd - logTop);
                }
            }
        }
        // 4. Отрисовка всех 3D-спрайтов (деревья, камни, мобы, боссы) с пополосной проверкой стен
        const sprites = this.collectSprites(game, actor.x, actor.y, maxDist, timestamp);
        const invDet = 1.0 / (planeX * dirY - dirX * planeY);
        for (let i = 0; i < sprites.length; i++) {
            const sp = sprites[i];
            const spriteX = sp.x - actor.x;
            const spriteY = sp.y - actor.y;
            const transformX = invDet * (dirY * spriteX - dirX * spriteY);
            const transformY = invDet * (-planeY * spriteX + planeX * spriteY);
            if (transformY <= 0.25 || transformY > maxDist)
                continue;
            const spriteScreenX = Math.floor((W / 2) * (1 + transformX / transformY));
            const spriteSize = Math.abs(Math.floor((H / transformY) * sp.scale));
            const vMoveScreen = Math.floor((H / transformY) * sp.yOffset);
            const drawStartX = Math.floor(spriteScreenX - spriteSize / 2);
            const drawEndX = Math.floor(spriteScreenX + spriteSize / 2);
            const drawStartY = Math.floor(-spriteSize / 2 + halfH + vMoveScreen);
            if (drawEndX < 0 || drawStartX > W)
                continue;
            // Вычисляем видимый горизонтальный интервал спрайта, не перекрытый стеной частокола
            let visStartX = Math.max(0, drawStartX);
            let visEndX = Math.min(W, drawEndX);
            while (visStartX < visEndX) {
                const rayIdx = Math.floor(visStartX / stripW);
                if (rayIdx >= 0 && rayIdx < numRays && transformY > zBuffer[rayIdx] + 0.15) {
                    visStartX += stripW;
                } else {
                    break;
                }
            }
            while (visEndX > visStartX) {
                const rayIdx = Math.floor((visEndX - 1) / stripW);
                if (rayIdx >= 0 && rayIdx < numRays && transformY > zBuffer[rayIdx] + 0.15) {
                    visEndX -= stripW;
                } else {
                    break;
                }
            }
            if (visEndX <= visStartX)
                continue;
            ctx.save();
            ctx.beginPath();
            ctx.rect(visStartX, 0, visEndX - visStartX, H);
            ctx.clip();
            this.drawSingleSprite(ctx, sp, spriteScreenX, drawStartY, spriteSize, transformY);
            ctx.restore();
        }
        // 5. Оружие героя в руках от первого лица
        this.drawFirstPersonWeapon(ctx, game, W, H, actor);
        // 6. Относительный 3D-компас внизу экрана
        if (game.state === 'raid' && window.ExtractionRender2D) {
            const compX = W / 2;
            const compY = H - 65;
            const campRelAngle = Math.atan2(0 - actor.y, 0 - actor.x) - actor.aimAngle - Math.PI / 2;
            window.ExtractionRender2D.drawCompassArrow(ctx, compX, compY, campRelAngle, 34, '#facc15', 8);
            if (game.portal) {
                const portRelAngle = Math.atan2(game.portal.y - actor.y, game.portal.x - actor.x) - actor.aimAngle - Math.PI / 2;
                window.ExtractionRender2D.drawCompassArrow(ctx, compX, compY, portRelAngle, 44, '#38bdf8', 10);
            }
            if (activeBoss) {
                const bossRelAngle = Math.atan2(activeBoss.y - actor.y, activeBoss.x - actor.x) - actor.aimAngle - Math.PI / 2;
                window.ExtractionRender2D.drawCompassArrow(ctx, compX, compY, bossRelAngle, 44, '#c084fc', 10);
            }
        }
    },
    drawSingleSprite: function (ctx, sp, cx, topY, size, dist) {
        const cy = topY + size / 2;
        const useTex = !window.ExtractionTextures || window.ExtractionTextures.enabled;
        if (sp.kind === 'tree') {
            if (window.ExtractionTextures && window.ExtractionTextures.get3DTreeSprite) {
                const treeImg = window.ExtractionTextures.get3DTreeSprite(useTex, sp.biome);
                ctx.drawImage(treeImg, cx - size / 2, topY, size, size);
            }
        } else if (sp.kind === 'rock') {
            if (window.ExtractionTextures && window.ExtractionTextures.get3DRockSprite) {
                const rockImg = window.ExtractionTextures.get3DRockSprite(useTex, sp.biome);
                ctx.drawImage(rockImg, cx - size / 2, topY, size, size);
            }
        } else if (sp.kind === 'enemy') {
            const en = sp.enemy;
            const isFrozen = Boolean(en.statuses && en.statuses.freeze);
            if (en.isBoss) {
                if (window.ExtractionTextures && window.ExtractionTextures.getFrontBossSprite) {
                    const bossImg = window.ExtractionTextures.getFrontBossSprite(en.typeId, isFrozen, useTex);
                    ctx.drawImage(bossImg, cx - size / 2, topY, size, size);
                } else {
                    window.ExtractionEnemies.drawBoss(ctx, en, cx, cy);
                }
            } else if (window.ExtractionTextures) {
                const sprite = useTex
                     ? window.ExtractionTextures.getFrontEnemySprite(en.typeId, en.isElite, isFrozen)
                     : window.ExtractionTextures.getFrontSchemaSprite(en.typeId, en.isElite, isFrozen);
                ctx.drawImage(sprite, cx - size / 2, topY, size, size);
            }
            if (!en.isBoss && dist < 12 && en.hp < en.maxHp) {
                const hpW = Math.max(24, Math.floor(size * 0.75));
                ctx.fillStyle = '#0f172a';
                ctx.fillRect(cx - hpW / 2, topY - 10, hpW, 5);
                ctx.fillStyle = '#f87171';
                ctx.fillRect(cx - hpW / 2, topY - 10, Math.max(0, Math.floor(hpW * (en.hp / en.maxHp))), 5);
                if (en.statuses) {
                    const sKeys = Object.keys(en.statuses);
                    if (sKeys.length > 0) {
                        let icons = '';
                        for (let k = 0; k < sKeys.length; k++)
                            icons += en.statuses[sKeys[k]].icon;
                        ctx.font = '12px sans-serif';
                        ctx.textAlign = 'center';
                        ctx.fillText(icons, cx, topY - 15);
                    }
                }
            }
        } else if (sp.kind === 'station') {
            ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
            ctx.beginPath();
            ctx.arc(cx, cy, size * 0.42, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = sp.color;
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.font = Math.max(14, Math.floor(size * 0.55)) + 'px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(sp.icon, cx, cy);
            if (dist < 5.5) {
                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 12px sans-serif';
                ctx.fillText(sp.label, cx, topY - 8);
            }
            ctx.textBaseline = 'alphabetic';
        } else if (sp.kind === 'campfire') {
            ctx.fillStyle = 'rgba(249, 115, 22, 0.35)';
            ctx.beginPath();
            ctx.arc(cx, cy, size * (0.48 + sp.flicker), 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#f97316';
            ctx.beginPath();
            ctx.arc(cx, cy + size * 0.1, size * 0.28, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fef08a';
            ctx.beginPath();
            ctx.arc(cx, cy + size * 0.14, size * 0.14, 0, Math.PI * 2);
            ctx.fill();
        } else if (sp.kind === 'dummy') {
            ctx.fillStyle = '#b45309';
            ctx.fillRect(cx - size * 0.08, topY + size * 0.2, size * 0.16, size * 0.75);
            ctx.fillRect(cx - size * 0.35, topY + size * 0.42, size * 0.7, size * 0.12);
            ctx.fillStyle = sp.isFrozen ? '#38bdf8' : '#fde68a';
            ctx.beginPath();
            ctx.arc(cx, topY + size * 0.22, size * 0.2, 0, Math.PI * 2);
            ctx.fill();
        } else if (sp.kind === 'loot') {
            const isGold = sp.drop.kind === 'gold';
            ctx.fillStyle = isGold ? '#facc15' : sp.drop.item.color;
            ctx.beginPath();
            ctx.arc(cx, cy, size * 0.4, 0, Math.PI * 2);
            ctx.fill();
            if (!isGold && size > 18) {
                ctx.font = Math.floor(size * 0.55) + 'px sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(sp.drop.item.icon, cx, cy);
                ctx.textBaseline = 'alphabetic';
            }
        } else if (sp.kind === 'proj') {
            if (sp.isCannonball) {
                const rad = Math.max(7, size * 0.45);
                // Тёмно-серый чугунный корпус ядра
                ctx.fillStyle = '#0f172a';
                ctx.beginPath();
                ctx.arc(cx, cy, rad, 0, Math.PI * 2);
                ctx.fill();

                // Контур и металлический блик
                ctx.strokeStyle = '#475569';
                ctx.lineWidth = 1.5;
                ctx.stroke();

                ctx.fillStyle = '#94a3b8';
                ctx.beginPath();
                ctx.arc(cx - rad * 0.3, cy - rad * 0.3, rad * 0.3, 0, Math.PI * 2);
                ctx.fill();
            } else {
                ctx.fillStyle = sp.color;
                ctx.beginPath();
                ctx.arc(cx, cy, Math.max(4, size * 0.35), 0, Math.PI * 2);
                ctx.fill();
            }
        } else if (sp.kind === 'portal') {
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.ellipse(cx, cy, size * 0.32, size * (0.48 + sp.pulse), 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = 'rgba(56, 189, 248, 0.28)';
            ctx.fill();
        }
    },
    drawFirstPersonWeapon: function (ctx, game, W, H, actor) {
        const w = game.profile.equipped.weapon;
        const subType = w ? w.subType : 'fist';
        const swing = actor.attackAnim > 0 ? Math.sin((1 - actor.attackAnim / 180) * Math.PI) : 0;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(W / 2 - 8, H / 2);
        ctx.lineTo(W / 2 + 8, H / 2);
        ctx.moveTo(W / 2, H / 2 - 8);
        ctx.lineTo(W / 2, H / 2 + 8);
        ctx.stroke();
        ctx.save();
        const wClass = w ? (w.weaponClass || (w.isRanged ? 'ranged' : (subType === 'sword' ? 'one_handed' : 'two_handed'))) : 'fist';
        const baseX = (wClass === 'two_handed' ? W * 0.62 : W * 0.78) - swing * 120;
        const baseY = H - 20 + swing * 45;

        ctx.translate(baseX, baseY);
        ctx.rotate(-0.25 - swing * 0.85);
        if (subType === 'sword' || subType === 'spear') {
            ctx.fillStyle = '#e2e8f0';
            ctx.beginPath();
            ctx.moveTo(-12, 0);
            ctx.lineTo(-6, -210);
            ctx.lineTo(0, -240);
            ctx.lineTo(6, -210);
            ctx.lineTo(12, 0);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#f59e0b';
            ctx.fillRect(-32, -10, 64, 14);
        } else if (subType === 'axe') {
            ctx.fillStyle = '#78350f';
            ctx.fillRect(-8, -210, 16, 220);
            ctx.fillStyle = '#cbd5e1';
            ctx.beginPath();
            ctx.moveTo(-8, -195);
            ctx.quadraticCurveTo(-75, -170, -65, -120);
            ctx.lineTo(-8, -140);
            ctx.closePath();
            ctx.fill();
        } else if (subType === 'bow' || subType === 'crossbow') {
            ctx.strokeStyle = '#b45309';
            ctx.lineWidth = 10;
            ctx.beginPath();
            ctx.arc(-80, -110, 110, -Math.PI * 0.35, Math.PI * 0.35);
            ctx.stroke();
        } else {
            ctx.fillStyle = '#fde68a';
            ctx.beginPath();
            ctx.arc(-30, -70 - swing * 50, 34, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }
};
