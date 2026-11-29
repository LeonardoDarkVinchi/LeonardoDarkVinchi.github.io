class ExtractionRPG {
    constructor(canvas, ctx, onExit) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.onExit = onExit;

        this.rarities = {
            common: {
                name: 'Обычн.',
                color: '#94a3b8',
                mult: 1.0
            },
            rare: {
                name: 'Редк.',
                color: '#38bdf8',
                mult: 1.5
            },
            epic: {
                name: 'Эпик',
                color: '#a855f7',
                mult: 2.2
            },
            legendary: {
                name: 'Легенд.',
                color: '#f59e0b',
                mult: 3.2
            }
        };

        // Шаблоны предметов: 3 оружия ближнего боя + 2 дальнобойных + броня + зелье
        this.itemTemplates = new Array({
            type: 'weapon',
            subType: 'sword',
            isRanged: false,
            name: 'Железный меч',
            baseVal: 11,
            arc: 1.75,
            reach: 1.9,
            cd: 380,
            icon: '🗡️'
        }, {
            type: 'weapon',
            subType: 'axe',
            isRanged: false,
            name: 'Боевой топор',
            baseVal: 15,
            arc: 2.85,
            reach: 1.65,
            cd: 520,
            icon: '🪓'
        }, {
            type: 'weapon',
            subType: 'spear',
            isRanged: false,
            name: 'Пика стража',
            baseVal: 12,
            arc: 0.65,
            reach: 2.8,
            cd: 420,
            icon: '🔱'
        }, {
            type: 'weapon',
            subType: 'bow',
            isRanged: true,
            name: 'Охотничий лук',
            baseVal: 10,
            projSpeed: 13.5,
            reach: 9.5,
            cd: 430,
            icon: '🏹'
        }, {
            type: 'weapon',
            subType: 'crossbow',
            isRanged: true,
            name: 'Тяжёлый арбалет',
            baseVal: 17,
            projSpeed: 18.0,
            reach: 11.5,
            cd: 680,
            icon: '🎯'
        }, {
            type: 'armor',
            name: 'Кожанка',
            baseVal: 20,
            icon: '🧥'
        }, {
            type: 'armor',
            name: 'Кольчуга',
            baseVal: 35,
            icon: '🛡️'
        }, {
            type: 'armor',
            name: 'Латы титана',
            baseVal: 55,
            icon: '🦾'
        }, {
            type: 'potion',
            name: 'Зелье здоровья',
            baseVal: 45,
            icon: '🧪'
        });

        this.state = 'lobby';
        this.isInventoryOpen = false;
        this.isConfirmExitOpen = false;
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

        if (this.profile.inRaid) {
            this.profile.inRaid = false;
            this.profile.equipped = {
                weapon: null,
                armor: null,
                potion: null
            };
            this.saveProfile();
            this.lostOnDisconnect = true;
        } else {
            this.lostOnDisconnect = false;
        }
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
            equipped: {
                weapon: null,
                armor: null,
                potion: null
            }
        };
        this.saveProfile();
    }

    saveProfile() {
        localStorage.setItem('extRpgSave', JSON.stringify(this.profile));
    }

    generateItem(forcedType, forcedRarity, levelBonus) {
        const pool = forcedType
             ? this.itemTemplates.filter(function (t) {
                return t.type === forcedType;
            })
             : this.itemTemplates;

        const tpl = pool[Math.floor(Math.random() * pool.length)];
        let rarityKey = forcedRarity;

        if (!rarityKey) {
            const roll = Math.random();
            if (roll < 0.55)
                rarityKey = 'common';
            else if (roll < 0.83)
                rarityKey = 'rare';
            else if (roll < 0.96)
                rarityKey = 'epic';
            else
                rarityKey = 'legendary';
        }

        const rInfo = this.rarities[rarityKey];
        const power = Math.round((tpl.baseVal + (levelBonus || 0) * 3) * rInfo.mult);

        const item = {
            id: Date.now() + '_' + Math.random().toString(36).substr(2, 5),
            type: tpl.type,
            name: tpl.name,
            icon: tpl.icon,
            rarity: rarityKey,
            rarityName: rInfo.name,
            color: rInfo.color,
            power: power,
            price: Math.max(15, Math.round(power * 2.5))
        };

        if (tpl.type === 'weapon') {
            item.subType = tpl.subType;
            item.isRanged = Boolean(tpl.isRanged);
            item.arc = tpl.arc || 0;
            item.reach = tpl.reach || 1.9;
            item.projSpeed = tpl.projSpeed || 14;
            item.cd = tpl.cd || 400;
        }

        return item;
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
            this.player.attackCdMax = w.cd || 380;
        } else {
            this.player.dmg = 5;
            this.player.isRanged = false;
            this.player.attackArc = 1.4;
            this.player.attackReach = 1.35;
            this.player.projSpeed = 0;
            this.player.attackCdMax = 320;
        }
    }

    startRaid() {
        this.profile.inRaid = true;
        this.saveProfile();
        this.isInventoryOpen = false;
        this.isConfirmExitOpen = false;

        this.player = {
            x: 0,
            y: 0,
            hp: 100,
            maxHp: 100,
            dmg: 5,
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

        this.backpack = new Array();
        this.enemies = new Array();
        this.projectiles = new Array();
        this.lootDrops = new Array();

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
        this.isInventoryOpen = false;
        this.isConfirmExitOpen = false;

        for (let i = 0; i < this.backpack.length; i++) {
            if (this.profile.stash.length < 18) {
                this.profile.stash.push(this.backpack[i]);
            } else {
                this.profile.gold += this.backpack[i].price;
            }
        }

        this.backpack = new Array();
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
        this.backpack = new Array();
        this.isInventoryOpen = false;
        this.isConfirmExitOpen = false;
        this.saveProfile();
        this.state = 'dead';
        if (typeof Sound !== 'undefined')
            Sound.play('boom');
    }
    // Детерминированный генератор объектов природы: 'tree' | 'rock' | null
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

    // Декоративные элементы земли (трава, цветы, мелкие камешки)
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

    handleEnemyHit(enemyIndex, damage, knockbackDist, hitAngle) {
        const en = this.enemies[enemyIndex];
        en.hp -= damage;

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

            if (en.isElite || Math.random() < 0.48) {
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

    // Атака: выстрел стрелой/болтом для дальнобойного или удар по конусу для ближнего
    playerAttack() {
        if (this.player.attackCooldown > 0 || this.state !== 'raid' || this.isInventoryOpen)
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
        if (!pot)
            return;
        if (this.player.hp >= this.player.maxHp)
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
            if (this.canMoveTo(this.player.x + dx * step, this.player.y)) {
                this.player.x += dx * step;
            }
            if (this.canMoveTo(this.player.x, this.player.y + dy * step)) {
                this.player.y += dy * step;
            }
        }

        // Обновление стрел и арбалетных болтов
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

            if (hitEnemy) {
                this.projectiles.splice(i, 1);
            }
        }

        // Обновление врагов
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

        // Подбор лута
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

        // Таймер портала эвакуации
        if (!this.portal) {
            this.portalTimer -= dt;
            if (this.portalTimer <= 0) {
                this.spawnPortal();
            }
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
    handleMouseMove(mx, my) {
        this.mousePos.x = mx;
        this.mousePos.y = my;
    }

    handleKeyDown(key) {
        const k = key.toLowerCase();
        this.keys[k] = true;

        if (this.state === 'raid') {
            if (k === 'i' || k === 'ш' || k === 'tab') {
                this.isInventoryOpen = !this.isInventoryOpen;
                if (typeof Sound !== 'undefined')
                    Sound.play('click');
                return;
            }

            if (this.isInventoryOpen)
                return;

            if (k === ' ') {
                this.playerAttack();
            } else if (k === 'q' || k === 'e' || k === 'й' || k === 'у' || k === '1') {
                this.usePotion();
            }

            if (e.key === 'Escape') {
                if (state === 'game') {
                    if (activeGameInstance && typeof activeGameInstance.handleEscape === 'function') {
                        if (activeGameInstance.handleEscape())
                            return;
                    }
                    exitToPreviousMenu();
                } else if (state === 'settings') {
                    state = 'submenu';
                } else if (state === 'submenu' || state === 'records') {
                    selectedGame = null;
                    state = 'menu';
                }
                return;
            }

        } else if (this.state === 'dead' || this.state === 'extracted') {
            if (k === ' ' || k === 'enter') {
                this.state = 'lobby';
            }
        }
    }

    handleEscape() {
        if (this.state === 'raid') {
            // 1. Если открыт рюкзак — просто закрываем его
            if (this.isInventoryOpen) {
                this.isInventoryOpen = false;
                if (typeof Sound !== 'undefined')
                    Sound.play('click');
                return true;
            }

            // 2. Если окно подтверждения уже открыто — закрываем его и продолжаем рейд
            if (this.isConfirmExitOpen) {
                this.isConfirmExitOpen = false;
                if (typeof Sound !== 'undefined')
                    Sound.play('click');
                return true;
            }

            // 3. Иначе открываем окно предупреждения о потере лута
            this.isConfirmExitOpen = true;
            if (typeof Sound !== 'undefined')
                Sound.play('flag');
            return true;
        }

        // В лагере или на экранах конца рейда Esc работает как обычно (выход в главное меню)
        return false;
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

        if (this.state === 'raid' && !this.isInventoryOpen) {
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

    equipFromStash(index) {
        const item = this.profile.stash[index];
        if (!item)
            return;

        const slot = item.type;
        const prev = this.profile.equipped[slot];
        this.profile.equipped[slot] = item;
        this.profile.stash.splice(index, 1);

        if (prev) {
            this.profile.stash.push(prev);
        }
        this.saveProfile();
    }

    unequipSlot(slot) {
        const item = this.profile.equipped[slot];
        if (!item || this.profile.stash.length >= 18)
            return;

        this.profile.stash.push(item);
        this.profile.equipped[slot] = null;
        this.saveProfile();
    }

    equipFromBackpack(index) {
        const item = this.backpack[index];
        if (!item)
            return;

        const slot = item.type;
        const prev = this.profile.equipped[slot];
        this.profile.equipped[slot] = item;
        this.backpack.splice(index, 1);

        if (prev) {
            this.backpack.push(prev);
        }

        this.recalcPlayerStats();
        this.saveProfile();
    }

    unequipInRaid(slot) {
        const item = this.profile.equipped[slot];
        if (!item || this.backpack.length >= 8)
            return;

        this.backpack.push(item);
        this.profile.equipped[slot] = null;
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
        const newItem = this.generateItem(null, null, 1);
        this.profile.stash.push(newItem);
        this.saveProfile();
        if (typeof Sound !== 'undefined')
            Sound.play('win');
    }

    getWeaponTypeLabel(subType) {
        if (subType === 'axe')
            return 'Топор (Широкий)';
        if (subType === 'spear')
            return 'Копьё (Дальний)';
        if (subType === 'bow')
            return 'Лук (Стрельба)';
        if (subType === 'crossbow')
            return 'Арбалет (Снайп.)';
        return 'Меч (Баланс)';
    }

    drawLobby(theme) {
        const ctx = this.ctx;
        const cx = this.canvas.width / 2;
        this.buttons = new Array();

        ctx.fillStyle = theme.text;
        ctx.font = 'bold 30px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('⚔️ Лагерь искателя', cx, 65);

        ctx.fillStyle = '#f59e0b';
        ctx.font = 'bold 17px sans-serif';
        ctx.fillText(
            '💰 Золото: ' + this.profile.gold + '   |   🌀 Успешных выходов: ' + this.profile.extractions,
            cx,
            96);

        if (this.lostOnDisconnect) {
            ctx.fillStyle = '#ef4444';
            ctx.font = 'bold 14px sans-serif';
            ctx.fillText('⚠️ Вы покинули прошлый рейд без портала — экипировка утеряна!', cx, 122);
        }

        const panelTop = 145;
        const leftX = cx - 340;
        const rightX = cx - 40;

        ctx.fillStyle = theme.text;
        ctx.font = 'bold 18px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('Снаряжение (риск потери!)', leftX, panelTop);

        const slots = new Array({
            key: 'weapon',
            label: 'Оружие (Урон)'
        }, {
            key: 'armor',
            label: 'Броня (+HP)'
        }, {
            key: 'potion',
            label: 'Зелье (Q/E)'
        });

        for (let i = 0; i < slots.length; i++) {
            const s = slots[i];
            const sy = panelTop + 18 + i * 68;
            const item = this.profile.equipped[s.key];

            ctx.fillStyle = theme.cardBg;
            ctx.fillRect(leftX, sy, 270, 56);
            ctx.strokeStyle = item ? item.color : theme.border;
            ctx.lineWidth = 2;
            ctx.strokeRect(leftX, sy, 270, 56);

            ctx.textBaseline = 'middle';
            if (item) {
                ctx.fillStyle = item.color;
                ctx.font = 'bold 14px sans-serif';
                ctx.fillText(item.icon + ' ' + item.name + ' (+' + item.power + ')', leftX + 12, sy + 19);
                ctx.fillStyle = theme.subtext;
                ctx.font = '11px sans-serif';
                const subInfo = item.type === 'weapon' ? this.getWeaponTypeLabel(item.subType) : 'Клик — снять в схрон';
                ctx.fillText(subInfo, leftX + 12, sy + 39);

                this.buttons.push({
                    x: leftX,
                    y: sy,
                    w: 270,
                    h: 56,
                    onClick: () => {
                        this.unequipSlot(s.key);
                    }
                });
            } else {
                ctx.fillStyle = theme.subtext;
                ctx.font = '14px sans-serif';
                ctx.fillText(s.label + ': Пусто', leftX + 12, sy + 28);
            }
            ctx.textBaseline = 'alphabetic';
        }

        const crateY = panelTop + 232;
        const canBuy = this.profile.gold >= 60 && this.profile.stash.length < 18;
        ctx.fillStyle = canBuy ? '#d97706' : theme.secBtnBg;
        ctx.fillRect(leftX, crateY, 270, 44);
        ctx.fillStyle = canBuy ? '#ffffff' : theme.subtext;
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('📦 Купить сундук (60 золота)', leftX + 135, crateY + 22);
        ctx.textBaseline = 'alphabetic';

        if (canBuy) {
            this.buttons.push({
                x: leftX,
                y: crateY,
                w: 270,
                h: 44,
                onClick: () => {
                    this.buyCrate();
                }
            });
        }

        ctx.fillStyle = theme.text;
        ctx.font = 'bold 18px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('Схрон (' + this.profile.stash.length + '/18) — ЛКМ надеть | ПКМ продать', rightX, panelTop);

        const cols = 3;
        const boxW = 122;
        const boxH = 52;
        const gap = 8;

        for (let i = 0; i < 18; i++) {
            const col = i % cols;
            const row = Math.floor(i / cols);
            const bx = rightX + col * (boxW + gap);
            const by = panelTop + 18 + row * (boxH + gap);
            const item = this.profile.stash[i];

            ctx.fillStyle = theme.cardBg;
            ctx.fillRect(bx, by, boxW, boxH);
            ctx.strokeStyle = item ? item.color : theme.border;
            ctx.lineWidth = item ? 1.5 : 1;
            ctx.strokeRect(bx, by, boxW, boxH);

            if (item) {
                ctx.fillStyle = item.color;
                ctx.font = 'bold 12px sans-serif';
                ctx.textAlign = 'left';
                ctx.fillText(item.icon + ' ' + item.name, bx + 6, by + 18);

                ctx.fillStyle = theme.subtext;
                ctx.font = '11px sans-serif';
                ctx.fillText('+' + item.power + ' | ' + item.price + '💰', bx + 6, by + 38);

                const idx = i;
                this.buttons.push({
                    x: bx,
                    y: by,
                    w: boxW,
                    h: boxH,
                    onClick: () => {
                        this.equipFromStash(idx);
                    },
                    onRightClick: () => {
                        this.profile.gold += item.price;
                        this.profile.stash.splice(idx, 1);
                        this.saveProfile();
                    }
                });
            }
        }

        const startY = panelTop + 390;
        ctx.fillStyle = '#16a34a';
        ctx.fillRect(cx - 140, startY, 280, 52);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 19px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('⚔️ ОТПРАВИТЬСЯ В ВЫЛАЗКУ', cx, startY + 26);
        ctx.textBaseline = 'alphabetic';

        this.buttons.push({
            x: cx - 140,
            y: startY,
            w: 280,
            h: 52,
            onClick: () => {
                this.startRaid();
            }
        });
    }
    drawTree(sx, sy, s) {
        const ctx = this.ctx;
        const cx = sx + s / 2;
        const cy = sy + s / 2;

        // Тень под деревом
        ctx.fillStyle = 'rgba(2, 6, 23, 0.35)';
        ctx.beginPath();
        ctx.ellipse(cx + 3, cy + s * 0.28, s * 0.42, s * 0.22, 0, 0, Math.PI * 2);
        ctx.fill();

        // Ствол
        ctx.fillStyle = '#78350f';
        ctx.fillRect(cx - 4, cy + 2, 8, s * 0.32);

        // Нижний ярус кроны
        ctx.fillStyle = '#14532d';
        ctx.beginPath();
        ctx.arc(cx, cy - 2, s * 0.42, 0, Math.PI * 2);
        ctx.fill();

        // Верхний светлый ярус кроны
        ctx.fillStyle = '#15803d';
        ctx.beginPath();
        ctx.arc(cx - 3, cy - 6, s * 0.3, 0, Math.PI * 2);
        ctx.fill();
    }

    drawRock(sx, sy, s) {
        const ctx = this.ctx;
        const cx = sx + s / 2;
        const cy = sy + s / 2;

        // Тень валуна
        ctx.fillStyle = 'rgba(2, 6, 23, 0.35)';
        ctx.beginPath();
        ctx.ellipse(cx + 2, cy + s * 0.25, s * 0.4, s * 0.2, 0, 0, Math.PI * 2);
        ctx.fill();

        // Многогранный камень
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.moveTo(cx - s * 0.36, cy + s * 0.16);
        ctx.lineTo(cx - s * 0.28, cy - s * 0.24);
        ctx.lineTo(cx + s * 0.08, cy - s * 0.34);
        ctx.lineTo(cx + s * 0.38, cy - s * 0.08);
        ctx.lineTo(cx + s * 0.3, cy + s * 0.22);
        ctx.closePath();
        ctx.fill();

        // Светлая грань
        ctx.fillStyle = '#64748b';
        ctx.beginPath();
        ctx.moveTo(cx - s * 0.24, cy - s * 0.2);
        ctx.lineTo(cx + s * 0.06, cy - s * 0.3);
        ctx.lineTo(cx + s * 0.16, cy - s * 0.04);
        ctx.lineTo(cx - s * 0.12, cy + s * 0.02);
        ctx.closePath();
        ctx.fill();
    }

    // Отрисовка персонажа с руками и конкретным оружием, направленным на курсор
    drawPlayerWithWeapon(px, py) {
        const ctx = this.ctx;
        const w = this.profile.equipped.weapon;
        const subType = w ? w.subType : 'fist';

        // Вычисляем угол взмаха для ближнего боя или угол прицеливания
        let renderAngle = this.player.aimAngle;
        if (!this.player.isRanged && this.player.attackAnim > 0) {
            const progress = 1 - this.player.attackAnim / 180;
            const swingOffset = (progress - 0.5) * this.player.attackArc;
            renderAngle = this.player.attackAngle + swingOffset;
        }

        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(renderAngle);

        // Тело героя
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();

        // Плечи / наплечники
        ctx.fillStyle = '#0284c7';
        ctx.beginPath();
        ctx.arc(0, -11, 5, 0, Math.PI * 2);
        ctx.arc(0, 11, 5, 0, Math.PI * 2);
        ctx.fill();

        // Отрисовка оружия и кистей рук в зависимости от типа
        if (subType === 'sword') {
            // Клинок меча
            ctx.fillStyle = '#e2e8f0';
            ctx.beginPath();
            ctx.moveTo(14, -2.5);
            ctx.lineTo(36, -2);
            ctx.lineTo(42, 0);
            ctx.lineTo(36, 2);
            ctx.lineTo(14, 2.5);
            ctx.closePath();
            ctx.fill();
            // Гарда
            ctx.fillStyle = '#f59e0b';
            ctx.fillRect(13, -7, 3, 14);
            // Правая рука на рукояти
            ctx.fillStyle = '#fde68a';
            ctx.beginPath();
            ctx.arc(12, 2, 4, 0, Math.PI * 2);
            ctx.fill();
        } else if (subType === 'axe') {
            // Древко топора
            ctx.fillStyle = '#92400e';
            ctx.fillRect(10, -2, 28, 4);
            // Лезвие секиры
            ctx.fillStyle = '#cbd5e1';
            ctx.beginPath();
            ctx.moveTo(28, -2);
            ctx.quadraticCurveTo(36, -14, 41, -11);
            ctx.lineTo(38, 2);
            ctx.closePath();
            ctx.fill();
            // Две руки на древке
            ctx.fillStyle = '#fde68a';
            ctx.beginPath();
            ctx.arc(12, 3, 4, 0, Math.PI * 2);
            ctx.arc(20, -3, 4, 0, Math.PI * 2);
            ctx.fill();
        } else if (subType === 'spear') {
            // Длинное древко копья
            ctx.fillStyle = '#78350f';
            ctx.fillRect(-6, -1.5, 52, 3);
            // Наконечник пики
            ctx.fillStyle = '#e2e8f0';
            ctx.beginPath();
            ctx.moveTo(46, -4);
            ctx.lineTo(58, 0);
            ctx.lineTo(46, 4);
            ctx.closePath();
            ctx.fill();
            // Две руки
            ctx.fillStyle = '#fde68a';
            ctx.beginPath();
            ctx.arc(8, 4, 4, 0, Math.PI * 2);
            ctx.arc(22, -3, 4, 0, Math.PI * 2);
            ctx.fill();
        } else if (subType === 'bow') {
            // Дуга лука
            ctx.strokeStyle = '#b45309';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(12, 0, 16, -Math.PI * 0.45, Math.PI * 0.45);
            ctx.stroke();
            // Тетива
            const pullBack = this.player.attackAnim > 0 ? 6 : 12;
            ctx.strokeStyle = '#e2e8f0';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(14, -15);
            ctx.lineTo(pullBack, 0);
            ctx.lineTo(14, 15);
            ctx.stroke();
            // Руки
            ctx.fillStyle = '#fde68a';
            ctx.beginPath();
            ctx.arc(26, 0, 3.8, 0, Math.PI * 2);
            ctx.arc(pullBack, 0, 3.8, 0, Math.PI * 2);
            ctx.fill();
        } else if (subType === 'crossbow') {
            // Ложе арбалета
            ctx.fillStyle = '#78350f';
            ctx.fillRect(8, -3, 24, 6);
            // Плечи арбалета
            ctx.strokeStyle = '#94a3b8';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(28, -14);
            ctx.quadraticCurveTo(32, 0, 28, 14);
            ctx.stroke();
            // Руки
            ctx.fillStyle = '#fde68a';
            ctx.beginPath();
            ctx.arc(12, 4, 4, 0, Math.PI * 2);
            ctx.arc(22, -4, 4, 0, Math.PI * 2);
            ctx.fill();
        } else {
            // Кулаки (без оружия)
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
        ctx.fillText('🎒 Рюкзак и снаряжение в рейде (Пауза)', cx, by + 32);

        ctx.fillStyle = theme.subtext;
        ctx.font = '12px sans-serif';
        ctx.fillText('ЛКМ — надеть / снять  |  ПКМ по рюкзаку — выбросить на землю  |  I / Tab — закрыть', cx, by + 54);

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
                ctx.font = 'bold 13px sans-serif';
                ctx.fillText(item.icon + ' ' + item.name + ' (+' + item.power + ')', leftX + 10, sy + 19);
                ctx.fillStyle = theme.subtext;
                ctx.font = '11px sans-serif';
                ctx.fillText('Клик — убрать в рюкзак', leftX + 10, sy + 38);

                this.buttons.push({
                    x: leftX,
                    y: sy,
                    w: 230,
                    h: 54,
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
                ctx.font = 'bold 12px sans-serif';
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

        // Травяной фон лесной пустоши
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
                if (obs === 'tree') {
                    this.drawTree(sx, sy, s);
                } else if (obs === 'rock') {
                    this.drawRock(sx, sy, s);
                } else {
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

        // Летящие стрелы и болты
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
            // Прицельная линия для лука и арбалета
            ctx.save();
            ctx.setLineDash([5, 5]);
            ctx.strokeStyle = 'rgba(248, 250, 252, 0.25)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(px + Math.cos(this.player.aimAngle) * 24, py + Math.sin(this.player.aimAngle) * 24);
            ctx.lineTo(px + Math.cos(this.player.aimAngle) * reachPx, py + Math.sin(this.player.aimAngle) * reachPx);
            ctx.stroke();
            ctx.restore();
        } else {
            // Контур и вспышка конуса ближнего боя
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

        // Отрисовка игрока с руками и оружием
        this.drawPlayerWithWeapon(px, py);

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

        // HUD рейда
        const zone = Math.floor(Math.hypot(this.player.x, this.player.y) / 14) + 1;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.fillRect(16, 16, 420, 84);
        ctx.fillStyle = '#334155';
        ctx.fillRect(28, 28, 200, 16);
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(28, 28, Math.max(0, Math.floor(200 * (this.player.hp / this.player.maxHp))), 16);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('HP: ' + Math.max(0, this.player.hp) + '/' + this.player.maxHp + '  |  Урон: ' + this.player.dmg, 34, 40);
        ctx.fillStyle = '#3b82f6';
        ctx.fillRect(245, 25, 175, 22);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🎒 Рюкзак [I]: ' + this.backpack.length + '/8', 332, 40);
        this.buttons.push({
            x: 245,
            y: 25,
            w: 175,
            h: 22,
            onClick: () => {
                this.isInventoryOpen = !this.isInventoryOpen;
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
            ctx.fillText('До портала: ' + Math.ceil(this.portalTimer / 1000) + 'с  |  Esc — бросить всё и уйти', 28, 84);
        }
        if (this.isInventoryOpen) {
            this.drawRaidInventory(theme);
        }
        if (this.isConfirmExitOpen) {
            this.drawConfirmExitModal(theme);
        }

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

        // Кнопка: Остаться в рейде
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

        // Кнопка: Бросить лут и выйти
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
            this.drawLobby(theme);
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

    destroy() {
        if (this.handleKeyUpBound) {
            window.removeEventListener('keyup', this.handleKeyUpBound);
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
