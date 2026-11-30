class ExtractionRPG {
    constructor(canvas, ctx, onExit) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.onExit = onExit;

        this.state = 'lobby';
        this.raidSeed = Math.random() * 10000;
        this.isInventoryOpen = false;
        this.isConfirmExitOpen = false;
        this.hoveredItem = null;
        this.mousePos = {
            x: canvas.width / 2 + 50,
            y: canvas.height / 2
        };

        const loaded = window.ExtractionData.loadProfile();
        this.profile = loaded.profile;
        this.lostOnDisconnect = loaded.lostOnDisconnect;
        this.backpack = this.profile.backpack;

        window.ExtractionCamp.init(this);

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

    normalizeAngleDiff(a, b) {
        let diff = a - b;
        while (diff > Math.PI)
            diff -= Math.PI * 2;
        while (diff < -Math.PI)
            diff += Math.PI * 2;
        return Math.abs(diff);
    }

    canMoveTo(fx, fy) {
        const r = 0.32;
        const minX = Math.floor(fx + 0.5 - r);
        const maxX = Math.floor(fx + 0.5 + r);
        const minY = Math.floor(fy + 0.5 - r);
        const maxY = Math.floor(fy + 0.5 + r);

        for (let y = minY; y <= maxY; y++) {
            for (let x = minX; x <= maxX; x++) {
                if (window.ExtractionCamp.getObstacle(x, y) !== null)
                    return false;
                if (window.ExtractionRaid.getObstacleType(this, x, y) !== null)
                    return false;
            }
        }
        return true;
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

    startRaid(startX, startY, startAim) {
        this.raidSeed = Math.random() * 10000;
        this.profile.inRaid = true;
        this.backpack = this.profile.backpack;
        this.saveProfile();
        this.isInventoryOpen = false;
        this.isConfirmExitOpen = false;
        this.hoveredItem = null;

        this.player = {
            x: startX !== undefined ? startX : 0,
            y: startY !== undefined ? startY : -0.6,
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
            aimAngle: startAim || -Math.PI / 2,
            invulnTimer: 1000
        };

        this.recalcPlayerStats();
        this.player.hp = this.player.maxHp;

        this.enemies = [];
        this.projectiles = [];
        this.enemyProjectiles = [];
        this.lootDrops = [];
        this.floatingTexts = [];

        this.portal = null;
        this.killsForBoss = 8;
        this.bossSpawned = false;
        this.extractProgress = 0;
        this.raidTime = 0;
        this.kills = 0;

        for (let i = 0; i < 8; i++) {
            window.ExtractionRaid.spawnEnemyAroundPlayer(this);
        }

        this.state = 'raid';
        if (typeof Sound !== 'undefined')
            Sound.play('win');
    }

    completeExtraction(returnedToCampGate) {
        this.profile.inRaid = false;
        this.profile.extractions++;
        this.profile.backpack = this.backpack;
        this.isInventoryOpen = false;
        this.isConfirmExitOpen = false;
        this.saveProfile();

        if (returnedToCampGate) {
            window.ExtractionCamp.init(this);
            this.campPlayer.x = this.player.x;
            this.campPlayer.y = 1.2;
            this.campPlayer.aimAngle = this.player.aimAngle;
            this.state = 'lobby';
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

    buyCrate() {
        if (this.profile.gold < 60 || this.profile.stash.length >= 18)
            return;
        this.profile.gold -= 60;
        this.profile.stash.push(window.ExtractionData.generateItem(null, null, 1));
        this.saveProfile();
        if (typeof Sound !== 'undefined')
            Sound.play('win');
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
                    const st = window.ExtractionCamp.getNearestStation(this);
                    if (st)
                        window.ExtractionCamp.interact(this, st);
                }
                return;
            }
            if (k === ' ' && !this.campModal) {
                window.ExtractionCamp.attack(this);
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
                window.ExtractionRaid.attack(this);
            else if (k === 'q' || k === 'e' || k === 'й' || k === 'у' || k === '1')
                this.usePotion();
        } else if (this.state === 'dead' || this.state === 'extracted') {
            if (k === ' ' || k === 'enter') {
                window.ExtractionCamp.init(this);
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
            window.ExtractionCamp.attack(this);
        } else if (this.state === 'raid' && !this.isInventoryOpen && !this.isConfirmExitOpen) {
            window.ExtractionRaid.attack(this);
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
    drawPlayerWithWeapon(px, py) {
        const ctx = this.ctx;
        const w = this.profile.equipped.weapon;
        const armor = this.profile.equipped.armor;
        const subType = w ? w.subType : 'fist';

        let renderAngle = this.player.aimAngle;
        if (!this.player.isRanged && this.player.attackAnim > 0) {
            const progress = 1 - this.player.attackAnim / 180;
            renderAngle = this.player.attackAngle + (progress - 0.5) * this.player.attackArc;
        }

        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(renderAngle);

        // Тень под персонажем
        ctx.fillStyle = 'rgba(2, 6, 23, 0.35)';
        ctx.beginPath();
        ctx.arc(1, 2, 14, 0, Math.PI * 2);
        ctx.fill();

        // Овальные плечи/торс (цвет зависит от надетой брони)
        ctx.fillStyle = armor ? armor.color : '#1e3a8a';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(-1, 0, 10, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Голова / шлем героя
        ctx.fillStyle = '#755C48';
        ctx.beginPath();
        ctx.arc(2, 0, 9.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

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
                window.ExtractionCamp.init(this);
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
            if (window.ExtractionSound)
                window.ExtractionSound.playAmbient('camp');
            window.ExtractionCamp.update(this, dt);
            window.ExtractionCamp.draw(this, theme, timestamp);
        } else if (this.state === 'raid') {
            if (window.ExtractionSound)
                window.ExtractionSound.playAmbient('raid');
            window.ExtractionRaid.update(this, dt);
            if (this.state === 'raid') {
                window.ExtractionRaid.draw(this, theme, timestamp);
            }
        } else if (this.state === 'dead') {
            this.drawEndScreen('💀 Вы погибли в вылазке!', 'Всё надетое снаряжение и рюкзак потеряны.', '#f87171');
        } else if (this.state === 'extracted') {
            this.drawEndScreen('🌀 Успешная эвакуация!', 'Вы вернулись с полным рюкзаком добычи.', '#4ade80');
        } else {
            if (window.ExtractionSound)
                window.ExtractionSound.stopAmbient();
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
