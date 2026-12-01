class ExtractionRPG {
    constructor(canvas, ctx, onExit, config) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.onExit = onExit;

        this.isFirstPerson = config ? (config.viewMode === 1) : (localStorage.getItem('extViewMode') === '3d');
        localStorage.setItem('extViewMode', this.isFirstPerson ? '3d' : '2d');

        this.state = 'lobby';
        this.raidSeed = Math.random() * 10000;
        this.isInventoryOpen = false;
        this.isConfirmExitOpen = false;
        this.campModal = null;
        this.reforgeTarget = null;
        this.hoveredItem = null;
        this.mousePos = {
            x: canvas.width / 2,
            y: canvas.height / 2
        };

        const loaded = window.ExtractionData.loadProfile();
        this.profile = loaded.profile;
        this.lostOnDisconnect = loaded.lostOnDisconnect;
        this.backpack = this.profile.backpack;

        window.ExtractionWorld.initCamp(this, false);

        this.keys = {};
        this.handleKeyUpBound = this.handleKeyUp.bind(this);
        window.addEventListener('keyup', this.handleKeyUpBound);

        this.buttons = [];
        this.updateLayout();
    }

    destroy() {
        if (this.handleKeyUpBound) {
            window.removeEventListener('keyup', this.handleKeyUpBound);
        }
        if (window.ExtractionSound) {
            window.ExtractionSound.stopAmbient();
        }
    }

    updateLayout() {
        this.tileSize = 42;
        this.viewCols = Math.ceil(this.canvas.width / this.tileSize) + 2;
        this.viewRows = Math.ceil(this.canvas.height / this.tileSize) + 2;
    }

    saveProfile() {
        window.ExtractionData.saveProfile(this.profile);
    }

    toggleViewMode() {
        this.isFirstPerson = !this.isFirstPerson;
        localStorage.setItem('extViewMode', this.isFirstPerson ? '3d' : '2d');
        if (typeof Sound !== 'undefined')
            Sound.play('click');
    }

    normalizeAngleDiff(a, b) {
        let diff = a - b;
        while (diff > Math.PI)
            diff -= Math.PI * 2;
        while (diff < -Math.PI)
            diff += Math.PI * 2;
        return Math.abs(diff);
    }

    canMoveTo(fx, fy) {
        return window.ExtractionWorld.canMoveTo(this, fx, fy);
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
            this.player.weaponEffects = w.effects || [];
        } else {
            this.player.dmg = 5;
            this.player.isRanged = false;
            this.player.attackArc = 1.4;
            this.player.attackReach = 1.35;
            this.player.projSpeed = 0;
            this.player.attackCdMax = 320;
            this.player.critChance = 0.05;
            this.player.weaponEffects = [];
        }
    }

    completeExtraction(returnedToCampGate) {
        this.profile.inRaid = false;
        this.profile.extractions++;
        this.profile.backpack = this.backpack;
        this.isInventoryOpen = false;
        this.isConfirmExitOpen = false;
        this.merchantStock = window.ExtractionData.generateMerchantStock(this.profile.extractions);
        this.saveProfile();

        if (returnedToCampGate) {
            window.ExtractionWorld.initCamp(this, true);
        } else {
            this.state = 'extracted';
        }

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
        this.profile.backpack = [];
        this.backpack = this.profile.backpack;
        this.isInventoryOpen = false;
        this.isConfirmExitOpen = false;
        this.saveProfile();
        this.state = 'dead';
        if (typeof Sound !== 'undefined')
            Sound.play('boom');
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
        if (window.ExtractionSound)
            window.ExtractionSound.playSfx('potion');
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

        if (k === 'v' || k === 'м') {
            this.toggleViewMode();
            return;
        }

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
                    const st = window.ExtractionWorld.getNearestInteractable(this);
                    if (st)
                        window.ExtractionWorld.interact(this, st);
                }
                return;
            }
            if (k === ' ' && !this.campModal) {
                window.ExtractionWorld.playerAttack(this);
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
                window.ExtractionWorld.playerAttack(this);
            else if (k === 'q' || k === 'e' || k === 'й' || k === 'у' || k === '1')
                this.usePotion();
        } else if (this.state === 'dead' || this.state === 'extracted') {
            if (k === ' ' || k === 'enter') {
                window.ExtractionWorld.initCamp(this, false);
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

        window.ExtractionWorld.playerAttack(this);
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

    drawTopHud(activeBoss) {
        const ctx = this.ctx;
        const useTex = !window.ExtractionTextures || window.ExtractionTextures.enabled;

        if (this.state === 'lobby') {
            ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
            ctx.fillRect(16, 16, 450, 44);
            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 15px sans-serif';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillText('🏕️ Лагерь  |  💰 ' + this.profile.gold + '  |  🌀 Выходов: ' + this.profile.extractions, 28, 38);
            ctx.fillStyle = '#f59e0b';
            ctx.fillRect(325, 24, 130, 28);
            ctx.fillStyle = '#0f172a';
            ctx.font = 'bold 12px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('📦 Сундук [I]', 390, 38);
            this.buttons.push({
                x: 325,
                y: 24,
                w: 130,
                h: 28,
                onClick: () => {
                    this.campModal = this.campModal === 'stash' ? null : 'stash';
                    this.hoveredItem = null;
                }
            });
            const nearest = window.ExtractionWorld.getNearestInteractable(this);
            if (nearest && !this.campModal) {
                ctx.fillStyle = '#38bdf8';
                ctx.font = 'bold 15px sans-serif';
                ctx.fillText('Нажмите [E] или кликните: ' + nearest.label, this.canvas.width / 2, this.canvas.height - 34);
            }
            if (this.lostOnDisconnect) {
                ctx.fillStyle = '#ef4444';
                ctx.font = 'bold 13px sans-serif';
                ctx.fillText('⚠️ Прошлый рейд был прерван без выхода — снаряжение и рюкзак утеряны!', this.canvas.width / 2, 82);
            }
        } else if (this.state === 'raid') {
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
            ctx.textBaseline = 'alphabetic';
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
                ctx.fillText('🌀 ПОРТАЛ ОТКРЫТ! Синяя стрелка или ворота лагеря (' + Math.ceil(this.portal.lifeTimer / 1000) + 'с)', 28, 84);
            } else if (activeBoss) {
                ctx.fillStyle = '#c084fc';
                ctx.fillText('⚠️ БОСС РЯДОМ! Победите его, чтобы открыть портал!', 28, 84);
            } else {
                ctx.fillStyle = '#94a3b8';
                ctx.fillText('Охота до Босса: ' + this.kills + ' / ' + this.killsForBoss + '  |  Жёлтая стрелка — ворота', 28, 84);
            }
            if (activeBoss) {
                window.ExtractionEnemies.drawBossBar(ctx, this.canvas.width, activeBoss);
            }
        }
        // Общие кнопки переключения текстур и 2D/3D камеры
        const ctrlX = this.state === 'lobby' ? 480 : 470;
        const ctrlH = this.state === 'lobby' ? 44 : 36;
        ctx.fillStyle = useTex ? '#10b981' : '#475569';
        ctx.fillRect(ctrlX, 16, 150, ctrlH);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(useTex ? '🎨 Текстуры: ВКЛ' : '📐 Текстуры: ВЫКЛ', ctrlX + 75, 16 + ctrlH / 2);
        this.buttons.push({
            x: ctrlX,
            y: 16,
            w: 150,
            h: ctrlH,
            onClick: () => {
                if (window.ExtractionTextures)
                    window.ExtractionTextures.toggle();
            }
        });
        const viewX = ctrlX + 160;
        ctx.fillStyle = this.isFirstPerson ? '#8b5cf6' : '#0284c7';
        ctx.fillRect(viewX, 16, 125, ctrlH);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(this.isFirstPerson ? '👁️ Вид: 3D [V]' : '🗺️ Вид: 2D [V]', viewX + 62, 16 + ctrlH / 2);
        ctx.textBaseline = 'alphabetic';
        this.buttons.push({
            x: viewX,
            y: 16,
            w: 125,
            h: ctrlH,
            onClick: () => {
                this.toggleViewMode();
            }
        });
    }
    drawItemTooltip() {
        const item = this.hoveredItem;
        if (!item)
            return;

        const ctx = this.ctx;
        const hasModules = item.modules && item.modules.length > 0;
        const w = 290;
        const h = hasModules ? 174 : 88;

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
                    const effStr = m.effect ? (' ' + m.effect.icon + Math.round(m.effect.chance * 100) + '%') : '';
                    const bonusStr = '+' + m.dmg + ' ур.' + effStr;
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

    drawStashModal(theme) {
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
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, by, boxW, boxH);

        ctx.fillStyle = theme.text;
        ctx.font = 'bold 20px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('📦 Личный сундук-схрон и Сборы в рейд', cx, by + 30);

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
                        if (window.ExtractionSound)
                            window.ExtractionSound.playSfx('coin');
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

    drawAnvilModal(theme) {
        const ctx = this.ctx;
        const cx = this.canvas.width / 2;
        const cy = this.canvas.height / 2;

        ctx.fillStyle = 'rgba(2, 6, 23, 0.84)';
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        const boxW = Math.min(780, this.canvas.width - 30);
        const boxH = 445;
        const bx = cx - boxW / 2;
        const by = cy - boxH / 2;

        ctx.fillStyle = theme.cardBg;
        ctx.fillRect(bx, by, boxW, boxH);
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, by, boxW, boxH);

        ctx.fillStyle = theme.text;
        ctx.font = 'bold 20px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🔨 Верстак перековки модулей', cx, by + 32);

        ctx.fillStyle = theme.subtext;
        ctx.font = '12px sans-serif';
        ctx.fillText('Выберите оружие слева и перекуйте любой из 3 модулей для улучшения статов и стихий  |  💰 ' + this.profile.gold, cx, by + 54);

        const weapons = [];
        if (this.profile.equipped.weapon)
            weapons.push({
                item: this.profile.equipped.weapon,
                loc: 'На герое'
            });
        for (let i = 0; i < this.profile.backpack.length; i++) {
            if (this.profile.backpack[i].type === 'weapon')
                weapons.push({
                    item: this.profile.backpack[i],
                    loc: 'Рюкзак'
                });
        }
        for (let i = 0; i < this.profile.stash.length; i++) {
            if (this.profile.stash[i].type === 'weapon')
                weapons.push({
                    item: this.profile.stash[i],
                    loc: 'Сундук'
                });
        }

        if (!this.reforgeTarget || !weapons.some(function (w) {
                return w.item.id === this.reforgeTarget.id;
            }, this)) {
            this.reforgeTarget = weapons.length > 0 ? weapons[0].item : null;
        }

        const leftX = bx + 20;
        const topY = by + 76;
        ctx.fillStyle = theme.text;
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('Доступное оружие:', leftX, topY - 8);
        for (let i = 0; i < Math.min(6, weapons.length); i++) {
            const entry = weapons[i];
            const wy = topY + i * 48;
            const isSelected = this.reforgeTarget && this.reforgeTarget.id === entry.item.id;
            ctx.fillStyle = isSelected ? 'rgba(56, 189, 248, 0.16)' : theme.bg;
            ctx.fillRect(leftX, wy, 235, 42);
            ctx.strokeStyle = isSelected ? '#38bdf8' : entry.item.color;
            ctx.lineWidth = isSelected ? 2 : 1;
            ctx.strokeRect(leftX, wy, 235, 42);
            ctx.fillStyle = entry.item.color;
            ctx.font = 'bold 12px sans-serif';
            ctx.textBaseline = 'middle';
            ctx.fillText(entry.item.icon + ' ' + entry.item.name, leftX + 8, wy + 15);
            ctx.fillStyle = theme.subtext;
            ctx.font = '10px sans-serif';
            ctx.fillText('Ур: ' + entry.item.power + ' | ' + entry.loc, leftX + 8, wy + 31);
            const targetRef = entry.item;
            this.buttons.push({
                x: leftX,
                y: wy,
                w: 235,
                h: 42,
                item: entry.item,
                onClick: () => {
                    this.reforgeTarget = targetRef;
                }
            });
        }
        const rightX = bx + 275;
        const rightW = boxW - 295;
        const target = this.reforgeTarget;
        if (!target) {
            ctx.fillStyle = theme.subtext;
            ctx.font = '15px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('У вас пока нет оружия для перековки', rightX + rightW / 2, topY + 120);
        } else {
            ctx.fillStyle = target.color;
            ctx.font = 'bold 17px sans-serif';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'alphabetic';
            ctx.fillText(target.icon + ' ' + target.name + ' (' + target.rarityName + ')', rightX, topY + 12);
            ctx.fillStyle = theme.subtext;
            ctx.font = '12px sans-serif';
            ctx.fillText('Урон: ' + target.power + '  |  Скор: ' + target.aps + '/с  |  Крит: ' + Math.round(target.crit * 100) + '%', rightX, topY + 32);
            for (let mIdx = 0; mIdx < target.modules.length; mIdx++) {
                const mod = target.modules[mIdx];
                const my = topY + 52 + mIdx * 82;
                ctx.fillStyle = theme.bg;
                ctx.fillRect(rightX, my, rightW, 72);
                ctx.strokeStyle = mod.color;
                ctx.lineWidth = 1.5;
                ctx.strokeRect(rightX, my, rightW, 72);
                ctx.textAlign = 'left';
                ctx.textBaseline = 'middle';
                ctx.fillStyle = mod.color;
                ctx.font = 'bold 13px sans-serif';
                ctx.fillText(mod.label + ': ' + mod.name, rightX + 12, my + 22);
                ctx.fillStyle = '#cbd5e1';
                ctx.font = '11px sans-serif';
                const effText = mod.effect ? (' | ' + mod.effect.icon + ' ' + mod.effect.name + ' (' + Math.round(mod.effect.chance * 100) + '%)') : ' | Без стихии';
                ctx.fillText('+' + mod.dmg + ' ур. | +' + Math.round(mod.crit * 100) + '% крит' + effText, rightX + 12, my + 48);
                const rank = window.ExtractionData.rarities[mod.rarity].rank;
                const cost = 35 + rank * 25;
                const canAfford = this.profile.gold >= cost;
                const btnW = 138;
                const btnX = rightX + rightW - btnW - 10;
                const btnY = my + 16;
                ctx.fillStyle = canAfford ? '#0284c7' : theme.secBtnBg;
                ctx.fillRect(btnX, btnY, btnW, 40);
                ctx.fillStyle = canAfford ? '#ffffff' : theme.subtext;
                ctx.font = 'bold 12px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText('Перековать (' + cost + '💰)', btnX + btnW / 2, btnY + 20);
                if (canAfford) {
                    const idxCopy = mIdx;
                    this.buttons.push({
                        x: btnX,
                        y: btnY,
                        w: btnW,
                        h: 40,
                        onClick: () => {
                            this.profile.gold -= cost;
                            window.ExtractionData.reforgeWeaponModule(target, idxCopy);
                            this.saveProfile();
                            if (window.ExtractionSound)
                                window.ExtractionSound.playSfx('anvil');
                        }
                    });
                }
            }
        }
        const closeY = by + boxH - 48;
        ctx.fillStyle = '#3b82f6';
        ctx.fillRect(cx - 110, closeY, 220, 34);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Закрыть [E / Esc]', cx, closeY + 17);
        ctx.textBaseline = 'alphabetic';
        this.buttons.push({
            x: cx - 110,
            y: closeY,
            w: 220,
            h: 34,
            onClick: () => {
                this.campModal = null;
                this.hoveredItem = null;
            }
        });
        this.drawItemTooltip();
    }
    drawMerchantModal(theme) {
        const ctx = this.ctx;
        const cx = this.canvas.width / 2;
        const cy = this.canvas.height / 2;
        ctx.fillStyle = 'rgba(2, 6, 23, 0.84)';
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        const boxW = Math.min(820, this.canvas.width - 30);
        const boxH = 460;
        const bx = cx - boxW / 2;
        const by = cy - boxH / 2;
        ctx.fillStyle = theme.cardBg;
        ctx.fillRect(bx, by, boxW, boxH);
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, by, boxW, boxH);
        ctx.fillStyle = theme.text;
        ctx.font = 'bold 20px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('⚖️ Лавка торговца пустоши  |  💰 Золото: ' + this.profile.gold, cx, by + 32);
        ctx.fillStyle = theme.subtext;
        ctx.font = '12px sans-serif';
        ctx.fillText('Наведите на товар для осмотра модулей  |  ПКМ по ячейке сундука справа — продать за золото', cx, by + 54);
        const leftX = bx + 20;
        const topY = by + 82;
        const cardW = 395;
        ctx.fillStyle = '#10b981';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('🛒 Витрина товаров (покупка в сундук):', leftX, topY - 10);
        for (let i = 0; i < this.merchantStock.length; i++) {
            const offer = this.merchantStock[i];
            const oy = topY + i * 64;
            const isCrate = offer.kind === 'crate';
            const title = isCrate ? offer.name : offer.item.name;
            const icon = isCrate ? offer.icon : offer.item.icon;
            const color = isCrate ? offer.color : offer.item.color;
            ctx.fillStyle = theme.bg;
            ctx.fillRect(leftX, oy, cardW, 56);
            ctx.strokeStyle = color;
            ctx.lineWidth = 1.5;
            ctx.strokeRect(leftX, oy, cardW, 56);
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = color;
            ctx.font = 'bold 13px sans-serif';
            ctx.fillText(icon + ' ' + title, leftX + 10, oy + 19);
            ctx.fillStyle = theme.subtext;
            ctx.font = '11px sans-serif';
            const sub = isCrate
                 ? offer.desc
                 : (offer.item.type === 'weapon'
                     ? ('Урон: ' + offer.item.power + ' | Крит: ' + Math.round(offer.item.crit * 100) + '% | ' + offer.item.rarityName)
                     : ('Бонус: +' + offer.item.power + ' HP | ' + offer.item.rarityName));
            ctx.fillText(sub, leftX + 10, oy + 39);
            const canBuy = this.profile.gold >= offer.cost && this.profile.stash.length < 18;
            const btnW = 92;
            const btnX = leftX + cardW - btnW - 8;
            ctx.fillStyle = canBuy ? '#059669' : theme.secBtnBg;
            ctx.fillRect(btnX, oy + 10, btnW, 36);
            ctx.fillStyle = canBuy ? '#ffffff' : theme.subtext;
            ctx.font = 'bold 12px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(offer.cost + '💰', btnX + btnW / 2, oy + 28);
            const offerIdx = i;
            this.buttons.push({
                x: leftX,
                y: oy,
                w: cardW,
                h: 56,
                item: isCrate ? null : offer.item,
                onClick: () => {
                    if (!canBuy)
                        return;
                    this.profile.gold -= offer.cost;
                    if (isCrate) {
                        const rarity = Math.random() < 0.35 ? 'rare' : null;
                        this.profile.stash.push(window.ExtractionData.generateItem(null, rarity, 1));
                    } else {
                        this.profile.stash.push(offer.item);
                        this.merchantStock.splice(offerIdx, 1);
                    }
                    this.saveProfile();
                    if (window.ExtractionSound)
                        window.ExtractionSound.playSfx('coin');
                }
            });
        }
        const rerollY = topY + 264;
        const canReroll = this.profile.gold >= 25;
        ctx.fillStyle = canReroll ? '#d97706' : theme.secBtnBg;
        ctx.fillRect(leftX, rerollY, cardW, 38);
        ctx.fillStyle = canReroll ? '#ffffff' : theme.subtext;
        ctx.font = 'bold 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🔄 Обновить ассортимент (25💰)', leftX + cardW / 2, rerollY + 19);
        if (canReroll) {
            this.buttons.push({
                x: leftX,
                y: rerollY,
                w: cardW,
                h: 38,
                onClick: () => {
                    this.profile.gold -= 25;
                    this.merchantStock = window.ExtractionData.generateMerchantStock(this.profile.extractions);
                    this.saveProfile();
                    if (window.ExtractionSound)
                        window.ExtractionSound.playSfx('coin');
                }
            });
        }
        const rightX = bx + 435;
        ctx.fillStyle = '#f59e0b';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.fillText('📦 Сундук (' + this.profile.stash.length + '/18) — ПКМ продать:', rightX, topY - 10);
        const stW = 116;
        const stH = 46;
        const stGap = 6;
        for (let i = 0; i < 18; i++) {
            const col = i % 3;
            const row = Math.floor(i / 3);
            const sx = rightX + col * (stW + stGap);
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
                ctx.fillText('Продать: +' + item.price + '💰', sx + 5, sy + 32);
                const idx = i;
                this.buttons.push({
                    x: sx,
                    y: sy,
                    w: stW,
                    h: stH,
                    item: item,
                    onClick: () => {},
                    onRightClick: () => {
                        this.profile.gold += item.price;
                        this.profile.stash.splice(idx, 1);
                        this.saveProfile();
                        if (window.ExtractionSound)
                            window.ExtractionSound.playSfx('coin');
                    }
                });
            }
        }
        const closeY = by + boxH - 48;
        ctx.fillStyle = '#3b82f6';
        ctx.fillRect(cx - 110, closeY, 220, 34);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Закрыть [E / Esc]', cx, closeY + 17);
        ctx.textBaseline = 'alphabetic';
        this.buttons.push({
            x: cx - 110,
            y: closeY,
            w: 220,
            h: 34,
            onClick: () => {
                this.campModal = null;
                this.hoveredItem = null;
            }
        });
        this.drawItemTooltip();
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
        const slots = [{
                key: 'weapon',
                label: 'Оружие'
            }, {
                key: 'armor',
                label: 'Броня'
            }, {
                key: 'potion',
                label: 'Зелье'
            }
        ];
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
                        this.unequipSlot(s.key);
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
        ctx.fillText('Вы ещё не вернулись в лагерь и не вошли в портал.', cx, by + 78);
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
    drawEndScreen(title, subtitle, color) {
        const ctx = this.ctx;
        const cx = this.canvas.width / 2;
        const cy = this.canvas.height / 2;
        this.buttons = [];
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
                window.ExtractionWorld.initCamp(this, false);
            }
        });
    }
    draw(theme, timestamp) {
        timestamp = timestamp || performance.now();
        if (!this.lastTime)
            this.lastTime = timestamp;
        const dt = Math.min(50, timestamp - this.lastTime);
        this.lastTime = timestamp;
        this.isDarkTheme = theme.isDark;
        if (this.state === 'lobby' || this.state === 'raid') {
            if (window.ExtractionSound) {
                window.ExtractionSound.playAmbient(this.state === 'lobby' ? 'camp' : 'raid');
            }
            window.ExtractionWorld.update(this, dt);
            if (this.state !== 'lobby' && this.state !== 'raid')
                return;
            this.buttons = [];
            const activeBoss = this.state === 'raid'
                 ? this.enemies.find(function (e) {
                    return e.isBoss;
                })
                 : null;
            if (this.isFirstPerson && window.ExtractionRaycast) {
                window.ExtractionRaycast.render(this, theme, timestamp, activeBoss);
            } else {
                window.ExtractionRender2D.render(this, theme, timestamp, activeBoss);
            }
            this.drawTopHud(activeBoss);
            if (this.state === 'lobby' && this.campModal) {
                if (this.campModal === 'anvil')
                    this.drawAnvilModal(theme);
                else if (this.campModal === 'merchant')
                    this.drawMerchantModal(theme);
                else
                    this.drawStashModal(theme);
            } else if (this.state === 'raid') {
                if (this.isInventoryOpen)
                    this.drawRaidInventory(theme);
                if (this.isConfirmExitOpen)
                    this.drawConfirmExitModal(theme);
            }
        } else {
            if (window.ExtractionSound)
                window.ExtractionSound.stopAmbient();
            if (this.state === 'dead') {
                this.drawEndScreen('💀 Вы погибли в вылазке!', 'Всё надетое снаряжение и рюкзак потеряны.', '#f87171');
            } else if (this.state === 'extracted') {
                this.drawEndScreen('🌀 Успешная эвакуация!', 'Вы вернулись с полным рюкзаком добычи.', '#4ade80');
            }
        }
    }
}
registerGame({
    id: 'extraction_rpg',
    title: '⚔️ Extraction RPG',
    config: {
        viewMode: localStorage.getItem('extViewMode') === '3d' ? 1 : 0
    },
    settingsFields: [{
            key: 'viewMode',
            label: 'Камера (0: Вид сверху, 1: От 1-го лица)',
            min: 0,
            max: 1
        }
    ],
    getSummary: function (cfg) {
        return cfg.viewMode === 1 ? 'Режим камеры: 3D (От первого лица)' : 'Режим камеры: 2D (Вид сверху)';
    },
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
    create: function (canvas, ctx, onExit, config) {
        return new ExtractionRPG(canvas, ctx, onExit, config);
    }
});
