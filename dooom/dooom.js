class DoomGame {
    constructor(canvas, ctx, onExit, config) {
        config = config || { difficulty: 2 };
        this.canvas = canvas;
        this.ctx = ctx;
        this.onExit = onExit;
        this.difficulty = config.difficulty || 2;

        this.keys = {};
        this.mouseFiring = false;
        this.lastMouseX = null;

        this.handleKeyUpBound = this.handleKeyUp.bind(this);
        this.handleMouseDownBound = (e) => {
            if (e.button === 0 && !this.levelFinished) this.mouseFiring = true;
        };
        this.handleMouseUpBound = (e) => {
            if (e.button === 0) this.mouseFiring = false;
        };
        this.handleBlurBound = () => {
            this.mouseFiring = false;
            this.keys = {};
        };
        this.handleMouseMoveBound = this.handleMouseMove.bind(this);

        window.addEventListener('keyup', this.handleKeyUpBound);
        window.addEventListener('mousedown', this.handleMouseDownBound);
        window.addEventListener('mouseup', this.handleMouseUpBound);
        window.addEventListener('blur', this.handleBlurBound);
        window.addEventListener('mousemove', this.handleMouseMoveBound);

        this.weapons = [
            { id: 1, name: 'КАСТЕТ',     ammoType: 'none',    ammoPerShot: 0,  cooldown: 350,  recoilMax: 25, flashColor: null,      auto: false, damage: 35,  range: 1.6, splash: 0   },
            { id: 2, name: 'ПИСТОЛЕТ',   ammoType: 'bullets', ammoPerShot: 1,  cooldown: 280,  recoilMax: 18, flashColor: '#ffeb3b', auto: false, damage: 25,  range: 18,  splash: 0   },
            { id: 3, name: 'ДРОБОВИК',   ammoType: 'shells',  ammoPerShot: 1,  cooldown: 750,  recoilMax: 35, flashColor: '#ff9800', auto: false, damage: 85,  range: 10,  splash: 0   },
            { id: 4, name: 'ДВУСТВОЛКА', ammoType: 'shells',  ammoPerShot: 2,  cooldown: 1100, recoilMax: 50, flashColor: '#ff5722', auto: false, damage: 170, range: 8,   splash: 0   },
            { id: 5, name: 'ПУЛЕМЁТ',    ammoType: 'bullets', ammoPerShot: 1,  cooldown: 100,  recoilMax: 12, flashColor: '#ffc107', auto: true,  damage: 22,  range: 18,  splash: 0   },
            { id: 6, name: 'РАКЕТОМЁТ',  ammoType: 'rockets', ammoPerShot: 1,  cooldown: 850,  recoilMax: 42, flashColor: '#ff3d00', auto: false, damage: 160, range: 22,  splash: 2.2 },
            { id: 7, name: 'ПЛАЗМАГАН',  ammoType: 'cells',   ammoPerShot: 1,  cooldown: 120,  recoilMax: 10, flashColor: '#00e5ff', auto: true,  damage: 40,  range: 20,  splash: 0   },
            { id: 8, name: 'BFG 9000',   ammoType: 'cells',   ammoPerShot: 40, cooldown: 1400, recoilMax: 60, flashColor: '#00e676', auto: false, damage: 500, range: 25,  splash: 5.0 }
        ];

        this.updateLayout();
        this.reset();
    }

    updateLayout() {
        const w = this.canvas.width || 640;
        const h = this.canvas.height || 400;
        this.boardWidth = Math.max(200, Math.min(w - 40, 680));
        this.boardHeight = Math.max(180, Math.min(h - 90, 440));
        this.offsetX = Math.floor((w - this.boardWidth) / 2);
        this.offsetY = Math.floor((h - this.boardHeight) / 2) + 20;
        this.hudHeight = 60;
        this.viewHeight = Math.max(100, this.boardHeight - this.hudHeight);
    }

    reset() {
        this.map = [
            "1111111111111111",
            "1000010000000001",
            "1011020111011101",
            "1010010100010001",
            "1010110101110111",
            "1000000200000001",
            "1112111101111101",
            "1000000101000001",
            "1011110102011101",
            "1010000001010001",
            "1010111111010111",
            "1000100000000001",
            "1110101111121101",
            "1000001000000101",
            "1011102011110031",
            "1111111111111111"
        ].map(row => row.split('').map(Number));

        this.doors = {};
        for (let y = 0; y < this.map.length; y++) {
            for (let x = 0; x < this.map[y].length; x++) {
                if (this.map[y][x] === 2) {
                    this.doors[`${x},${y}`] = { open: 0, opening: false, timer: 0 };
                }
            }
        }

        this.player = {
            x: 1.5, y: 1.5, angle: 0, fov: Math.PI / 3,
            speed: 2.6, rotSpeed: 2.2,
            hp: 100, armor: 25, currentWeapon: 2,
            unlockedWeapons: [true, true, false, false, false, false, false, false],
            ammo: { bullets: 40, shells: 0, rockets: 0, cells: 0 },
            bobTimer: 0, recoil: 0, muzzleFlash: 0, hurtFlash: 0, pickupFlash: 0,
            pickupText: '', pickupTextTimer: 0, lastShotTime: 0
        };

        this.mouseFiring = false;
        this.levelTime = 0;
        this.levelFinished = false;
        this.bestTime = Number(localStorage.getItem('doomBestTime')) || 0;
        this.spawnWorld();
    }
    findFreeSpot(targetX, targetY) {
        const startX = Math.floor(targetX), startY = Math.floor(targetY);
        if (this.map[startY] && this.map[startY][startX] === 0) {
            return { x: startX + 0.5, y: startY + 0.5 };
        }
        for (let radius = 1; radius < this.map.length; radius++) {
            for (let dy = -radius; dy <= radius; dy++) {
                for (let dx = -radius; dx <= radius; dx++) {
                    const nx = startX + dx, ny = startY + dy;
                    if (this.map[ny] && this.map[ny][nx] === 0 && !(nx === 1 && ny === 1)) {
                        return { x: nx + 0.5, y: ny + 0.5 };
                    }
                }
            }
        }
        return { x: 1.5, y: 1.5 };
    }

    spawnWorld() {
        const diffMult = 0.75 + this.difficulty * 0.25;
        const rawEnemies = [
            { x: 4.5,  y: 1.5,  type: 'imp',   hp: 60,  speed: 1.3, damage: 12 },
            { x: 10.5, y: 2.5,  type: 'imp',   hp: 60,  speed: 1.4, damage: 12 },
            { x: 13.5, y: 3.5,  type: 'baron', hp: 180, speed: 1.1, damage: 25 },
            { x: 2.5,  y: 9.5,  type: 'imp',   hp: 60,  speed: 1.4, damage: 12 },
            { x: 7.5,  y: 9.5,  type: 'imp',   hp: 60,  speed: 1.5, damage: 12 },
            { x: 11.5, y: 11.5, type: 'baron', hp: 180, speed: 1.1, damage: 25 },
            { x: 13.5, y: 14.5, type: 'baron', hp: 220, speed: 1.2, damage: 30 }
        ];

        this.enemies = rawEnemies.map(e => {
            const pos = this.findFreeSpot(e.x, e.y);
            return {
                x: pos.x, y: pos.y, type: e.type,
                hp: Math.round(e.hp * diffMult),
                speed: e.speed * (0.9 + this.difficulty * 0.1),
                damage: Math.round(e.damage * diffMult),
                attackCd: 0, hurtTimer: 0, state: 'idle'
            };
        });

        const rawItems = [
            { x: 3.5,  y: 4.5,  type: 'weapon', weaponId: 3, label: 'ДРОБОВИК' },
            { x: 4.5,  y: 5.5,  type: 'ammo',   ammoType: 'shells',  amount: 8,  label: 'ДРОБЬ +8' },
            { x: 8.5,  y: 1.5,  type: 'armor',  amount: 50,                      label: 'БРОНЯ +50%' },
            { x: 14.5, y: 1.5,  type: 'weapon', weaponId: 5, label: 'ПУЛЕМЁТ' },
            { x: 14.5, y: 2.5,  type: 'ammo',   ammoType: 'bullets', amount: 40, label: 'ПАТРОНЫ +40' },
            { x: 8.5,  y: 3.5,  type: 'medkit', amount: 25,                      label: 'АПТЕЧКА +25%' },
            { x: 1.5,  y: 7.5,  type: 'weapon', weaponId: 4, label: 'ДВУСТВОЛКА' },
            { x: 5.5,  y: 9.5,  type: 'medkit', amount: 25,                      label: 'АПТЕЧКА +25%' },
            { x: 9.5,  y: 7.5,  type: 'weapon', weaponId: 6, label: 'РАКЕТОМЁТ' },
            { x: 10.5, y: 7.5,  type: 'ammo',   ammoType: 'rockets', amount: 6,  label: 'РАКЕТЫ +6' },
            { x: 1.5,  y: 13.5, type: 'weapon', weaponId: 7, label: 'ПЛАЗМАГАН' },
            { x: 3.5,  y: 13.5, type: 'ammo',   ammoType: 'cells',   amount: 60, label: 'ЭНЕРГОЯЧЕЙКИ +60' },
            { x: 8.5,  y: 13.5, type: 'armor',  amount: 50,                      label: 'БРОНЯ +50%' },
            { x: 14.5, y: 13.5, type: 'weapon', weaponId: 8, label: 'BFG 9000!' }
        ];

        this.items = rawItems.map(item => {
            const pos = this.findFreeSpot(item.x, item.y);
            return { ...item, x: pos.x, y: pos.y, collected: false };
        });
    }

    handleKeyDown(key) {
        const k = key.toLowerCase();
        this.keys[k] = true;

        if (this.levelFinished) {
            if (k === 'r' || k === 'к' || k === ' ' || k === 'enter') this.reset();
            return;
        }

        if (k >= '1' && k <= '8') {
            const slot = Number(k);
            if (this.player.unlockedWeapons[slot - 1]) {
                this.player.currentWeapon = slot;
                this.player.recoil = 15;
                this.player.muzzleFlash = 0;
            }
        }
        if (k === ' ') this.tryShoot(true);
        if (k === 'e' || k === 'у') this.interactDoor();
    }

    handleKeyUp(e) {
        this.keys[e.key.toLowerCase()] = false;
    }

    handleLeftClick() {
        if (this.levelFinished) {
            this.reset();
            return;
        }
        if (document.pointerLockElement !== this.canvas && this.canvas.requestPointerLock) {
            try {
                const promise = this.canvas.requestPointerLock();
                if (promise && typeof promise.catch === 'function') promise.catch(() => {});
            } catch (e) {}
        }
        this.tryShoot(true);
    }

    handleMouseMove(e) {
        if (this.levelFinished) return;

        if (document.pointerLockElement === this.canvas) {
            const dx = Math.max(-80, Math.min(80, e.movementX || 0));
            this.player.angle += dx * 0.0025;
            this.lastMouseX = null;
            return;
        }

        const rect = this.canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;
        if (mx >= this.offsetX && mx <= this.offsetX + this.boardWidth &&
            my >= this.offsetY && my <= this.offsetY + this.viewHeight) {
            if (this.lastMouseX !== null) {
                const dx = Math.max(-50, Math.min(50, mx - this.lastMouseX));
                this.player.angle += dx * 0.004;
            }
            this.lastMouseX = mx;
        } else {
            this.lastMouseX = null;
        }
    }
    getInteractTarget() {
        for (let dist = 0.5; dist <= 1.7; dist += 0.25) {
            const checkX = Math.floor(this.player.x + Math.cos(this.player.angle) * dist);
            const checkY = Math.floor(this.player.y + Math.sin(this.player.angle) * dist);
            const tile = this.map[checkY] ? this.map[checkY][checkX] : undefined;
            if (tile === 1) return null;
            if (tile === 3) return { type: 'finish', x: checkX, y: checkY };
            if (tile === 2) return { type: 'door', x: checkX, y: checkY, door: this.doors[`${checkX},${checkY}`] };
        }
        return null;
    }

    interactDoor() {
        const target = this.getInteractTarget();
        if (!target) return;

        if (target.type === 'finish') {
            this.levelFinished = true;
            this.mouseFiring = false;
            if (document.pointerLockElement) document.exitPointerLock();
            const sec = Math.floor(this.levelTime);
            if (this.bestTime === 0 || sec < this.bestTime) {
                this.bestTime = sec;
                localStorage.setItem('doomBestTime', this.bestTime);
            }
            if (typeof Sound !== 'undefined') Sound.play('win');
        } else if (target.type === 'door' && target.door) {
            target.door.opening = true;
            target.door.timer = 3.5;
            if (typeof Sound !== 'undefined') Sound.play('open');
        }
    }

    isTileWalkable(x, y) {
        const tx = Math.floor(x), ty = Math.floor(y);
        if (!this.map[ty] || this.map[ty][tx] === undefined) return false;
        if (this.map[ty][tx] === 0) return true;
        if (this.map[ty][tx] === 2) return this.doors[`${tx},${ty}`].open > 0.8;
        return false;
    }

    hasLineOfSight(x1, y1, x2, y2) {
        const dx = x2 - x1, dy = y2 - y1, dist = Math.hypot(dx, dy);
        const steps = Math.ceil(dist / 0.1);
        for (let i = 1; i < steps; i++) {
            if (!this.isTileWalkable(x1 + dx * (i / steps), y1 + dy * (i / steps))) return false;
        }
        return true;
    }

    showPickupMessage(text) {
        this.player.pickupText = text;
        this.player.pickupTextTimer = 2.2;
        this.player.pickupFlash = 0.18;
        if (typeof Sound !== 'undefined') Sound.play('eat');
    }

    checkItemPickups() {
        const p = this.player;
        for (const item of this.items) {
            if (item.collected || Math.hypot(item.x - p.x, item.y - p.y) > 0.55) continue;
            if (item.type === 'medkit' && p.hp < 100) {
                p.hp = Math.min(100, p.hp + item.amount); item.collected = true; this.showPickupMessage(item.label);
            } else if (item.type === 'armor' && p.armor < 100) {
                p.armor = Math.min(100, p.armor + item.amount); item.collected = true; this.showPickupMessage(item.label);
            } else if (item.type === 'ammo') {
                p.ammo[item.ammoType] += item.amount; item.collected = true; this.showPickupMessage(item.label);
            } else if (item.type === 'weapon') {
                const idx = item.weaponId - 1, w = this.weapons[idx];
                p.unlockedWeapons[idx] = true; p.currentWeapon = item.weaponId; p.recoil = 15;
                const bonus = { bullets: 20, shells: 6, rockets: 3, cells: 40 };
                if (w.ammoType !== 'none') p.ammo[w.ammoType] += bonus[w.ammoType];
                item.collected = true; this.showPickupMessage(`ПОДОБРАНО: ${item.label}`);
            }
        }
    }

    tryShoot(isInitialPress) {
        const p = this.player;
        const weapon = this.weapons[p.currentWeapon - 1];
        if (!isInitialPress && !weapon.auto) return;
        const now = performance.now();
        if (now - p.lastShotTime < weapon.cooldown) return;
        if (weapon.ammoType !== 'none') {
            if (p.ammo[weapon.ammoType] < weapon.ammoPerShot) return;
            p.ammo[weapon.ammoType] -= weapon.ammoPerShot;
        }

        p.lastShotTime = now;
        p.recoil = weapon.recoilMax;
        p.muzzleFlash = weapon.flashColor ? 0.06 : 0;
        if (typeof Sound !== 'undefined') Sound.play('open');

        let bestTarget = null, bestDist = weapon.range;
        for (const enemy of this.enemies) {
            if (enemy.state === 'dead') continue;
            const dx = enemy.x - p.x, dy = enemy.y - p.y, dist = Math.hypot(dx, dy);
            if (dist > bestDist) continue;
            let angleDiff = Math.atan2(dy, dx) - p.angle;
            while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
            while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
            if (Math.abs(angleDiff) <= Math.atan2(0.45, dist) && this.hasLineOfSight(p.x, p.y, enemy.x, enemy.y)) {
                bestDist = dist; bestTarget = enemy;
            }
        }

        if (bestTarget) {
            this.damageEnemy(bestTarget, weapon.damage);
            if (weapon.splash > 0) {
                for (const other of this.enemies) {
                    if (other !== bestTarget && other.state !== 'dead' && Math.hypot(other.x - bestTarget.x, other.y - bestTarget.y) <= weapon.splash) {
                        this.damageEnemy(other, weapon.damage * 0.6);
                    }
                }
            }
        }
    }

    damageEnemy(enemy, amount) {
        enemy.hp -= amount;
        enemy.hurtTimer = 0.15;
        if (enemy.hp <= 0) {
            enemy.hp = 0;
            enemy.state = 'dead';
            if (typeof Sound !== 'undefined') Sound.play('boom');
        }
    }

    damagePlayer(amount) {
        const p = this.player;
        const absorbed = Math.min(p.armor, Math.ceil(amount * 0.5));
        p.armor -= absorbed;
        p.hp = Math.max(0, p.hp - (amount - absorbed));
        p.hurtFlash = 0.25;
        if (typeof Sound !== 'undefined') Sound.play('boom');
        if (p.hp <= 0) this.reset();
    }
    update(dtMs) {
        if (this.levelFinished) return;
        const dt = dtMs / 1000;
        const p = this.player;
        this.levelTime += dt;

        if (this.keys['arrowleft'])  p.angle -= p.rotSpeed * dt;
        if (this.keys['arrowright']) p.angle += p.rotSpeed * dt;

        let forward = 0, strafe = 0;
        if (this.keys['w'] || this.keys['ц'] || this.keys['arrowup'])   forward += 1;
        if (this.keys['s'] || this.keys['ы'] || this.keys['arrowdown']) forward -= 1;
        if (this.keys['d'] || this.keys['в']) strafe += 1;
        if (this.keys['a'] || this.keys['ф']) strafe -= 1;

        if (forward !== 0 || strafe !== 0) {
            const len = Math.hypot(forward, strafe);
            forward /= len; strafe /= len;
            const cos = Math.cos(p.angle), sin = Math.sin(p.angle);
            const moveX = (cos * forward - sin * strafe) * p.speed * dt;
            const moveY = (sin * forward + cos * strafe) * p.speed * dt;

            if (this.isTileWalkable(p.x + moveX, p.y)) p.x += moveX;
            if (this.isTileWalkable(p.x, p.y + moveY)) p.y += moveY;
            p.bobTimer += 9 * dt;
            this.checkItemPickups();
        } else {
            p.bobTimer = 0;
        }

        for (const key in this.doors) {
            const d = this.doors[key], [dx, dy] = key.split(',').map(Number);
            const playerInDoor = Math.floor(p.x) === dx && Math.floor(p.y) === dy;
            if (d.opening) {
                d.open = Math.min(1, d.open + 1.8 * dt);
                if (d.open >= 1) { d.timer -= dt; if (d.timer <= 0 && !playerInDoor) d.opening = false; }
            } else if (d.open > 0 && !playerInDoor) {
                d.open = Math.max(0, d.open - 1.5 * dt);
            }
        }

        for (const e of this.enemies) {
            if (e.hurtTimer > 0) e.hurtTimer = Math.max(0, e.hurtTimer - dt);
            if (e.state === 'dead') continue;
            if (e.attackCd > 0) e.attackCd = Math.max(0, e.attackCd - dt);
            const dx = p.x - e.x, dy = p.y - e.y, dist = Math.hypot(dx, dy);
            if (dist < 11 && this.hasLineOfSight(e.x, e.y, p.x, p.y)) {
                if (dist > 0.85) {
                    const nx = e.x + (dx / dist) * e.speed * dt, ny = e.y + (dy / dist) * e.speed * dt;
                    if (this.isTileWalkable(nx, e.y)) e.x = nx;
                    if (this.isTileWalkable(e.x, ny)) e.y = ny;
                } else if (e.attackCd <= 0) {
                    this.damagePlayer(e.damage);
                    e.attackCd = 1.1;
                }
            }
        }

        if (this.keys[' '] || this.mouseFiring) this.tryShoot(false);
        if (p.recoil > 0) p.recoil = Math.max(0, p.recoil - 140 * dt);
        if (p.muzzleFlash > 0) p.muzzleFlash = Math.max(0, p.muzzleFlash - dt);
        if (p.hurtFlash > 0) p.hurtFlash = Math.max(0, p.hurtFlash - dt);
        if (p.pickupFlash > 0) p.pickupFlash = Math.max(0, p.pickupFlash - dt);
        if (p.pickupTextTimer > 0) p.pickupTextTimer = Math.max(0, p.pickupTextTimer - dt);
    }

    drawSprites(zBuffer, doorOverlays) {
        const ctx = this.ctx, p = this.player;
        const renderList = [];

        for (const item of this.items) {
            if (!item.collected) {
                renderList.push({ kind: 'item', data: item, dist: Math.hypot(item.x - p.x, item.y - p.y) });
            }
        }
        for (const enemy of this.enemies) {
            renderList.push({ kind: 'enemy', data: enemy, dist: Math.hypot(enemy.x - p.x, enemy.y - p.y) });
        }

        const doorGroups = {};
        for (const d of doorOverlays) {
            if (!doorGroups[d.key]) doorGroups[d.key] = { kind: 'door', cols: [], distSum: 0 };
            doorGroups[d.key].cols.push(d);
            doorGroups[d.key].distSum += d.rawDist;
        }
        for (const k in doorGroups) {
            const g = doorGroups[k];
            renderList.push({ kind: 'door', cols: g.cols, dist: g.distSum / g.cols.length });
        }

        renderList.sort((a, b) => b.dist - a.dist);

        const hover = Math.sin(performance.now() / 220) * 0.04;
        for (const sp of renderList) {
            if (sp.kind === 'door') {
                for (const d of sp.cols) {
                    const sideFactor = d.side === 1 ? 0.75 : 1.0;
                    const shade = Math.max(0, (220 - d.dist * 16) * sideFactor);
                    ctx.fillStyle = `rgb(${shade * 0.2}, ${shade * 0.75}, ${shade})`;
                    ctx.fillRect(this.offsetX + d.col, d.top, 1, d.height);
                    ctx.fillStyle = '#072a30';
                    ctx.fillRect(this.offsetX + d.col, d.top + d.height - 2, 1, 2);
                }
                continue;
            }

            const obj = sp.data, dist = sp.dist;
            if (dist < 0.25) continue;
            let relAngle = Math.atan2(obj.y - p.y, obj.x - p.x) - p.angle;
            while (relAngle > Math.PI) relAngle -= Math.PI * 2;
            while (relAngle < -Math.PI) relAngle += Math.PI * 2;
            if (Math.abs(relAngle) > p.fov * 0.75) continue;

            const screenX = this.offsetX + (0.5 + relAngle / p.fov) * this.boardWidth;
            const unitH = this.viewHeight / dist, width = unitH * 0.65;
            const startCol = Math.floor((screenX - this.offsetX) - width / 2);
            const endCol = Math.floor((screenX - this.offsetX) + width / 2);

            ctx.save();
            ctx.beginPath();
            let visible = false;
            for (let x = Math.max(0, startCol); x < Math.min(this.boardWidth, endCol); x++) {
                if (dist < zBuffer[x]) { ctx.rect(this.offsetX + x, this.offsetY, 1, this.viewHeight); visible = true; }
            }
            if (!visible) { ctx.restore(); continue; }
            ctx.clip();

            const floorY = this.offsetY + this.viewHeight / 2 + unitH * 0.5;
            if (sp.kind === 'item') {
                const itemH = unitH * 0.32, itemW = unitH * 0.36, topY = floorY - itemH - unitH * (0.06 + hover);
                if (obj.type === 'medkit') {
                    ctx.fillStyle = '#eceff1'; ctx.fillRect(screenX - itemW / 2, topY, itemW, itemH);
                    ctx.fillStyle = '#d32f2f';
                    ctx.fillRect(screenX - itemW * 0.08, topY + itemH * 0.2, itemW * 0.16, itemH * 0.6);
                    ctx.fillRect(screenX - itemW * 0.25, topY + itemH * 0.4, itemW * 0.5, itemH * 0.2);
                } else if (obj.type === 'armor') {
                    ctx.fillStyle = '#2e7d32'; ctx.fillRect(screenX - itemW * 0.45, topY, itemW * 0.9, itemH);
                    ctx.fillStyle = '#66bb6a'; ctx.fillRect(screenX - itemW * 0.25, topY + itemH * 0.2, itemW * 0.5, itemH * 0.5);
                } else if (obj.type === 'ammo') {
                    ctx.fillStyle = '#6d4c41'; ctx.fillRect(screenX - itemW * 0.4, topY + itemH * 0.2, itemW * 0.8, itemH * 0.8);
                    ctx.fillStyle = '#fbc02d'; ctx.fillRect(screenX - itemW * 0.35, topY + itemH * 0.3, itemW * 0.7, itemH * 0.2);
                } else if (obj.type === 'weapon') {
                    ctx.fillStyle = '#37474f'; ctx.fillRect(screenX - itemW * 0.7, topY + itemH * 0.35, itemW * 1.4, itemH * 0.32);
                    ctx.fillStyle = '#ffeb3b'; ctx.fillRect(screenX - itemW * 0.2, topY + itemH * 0.25, itemW * 0.4, itemH * 0.15);
                }
            } else {
                const spriteH = unitH * (obj.type === 'baron' ? 1.15 : 0.9);
                if (obj.state === 'dead') {
                    ctx.fillStyle = '#4a1414'; ctx.fillRect(screenX - width * 0.6, floorY - spriteH * 0.22, width * 1.2, spriteH * 0.22);
                } else {
                    const topY = floorY - spriteH;
                    const bodyColor = obj.hurtTimer > 0 ? '#fff' : (obj.type === 'baron' ? '#ad1457' : '#8d4925');
                    ctx.fillStyle = bodyColor; ctx.fillRect(screenX - width * 0.38, topY + spriteH * 0.22, width * 0.76, spriteH * 0.55);
                    ctx.fillStyle = obj.hurtTimer > 0 ? '#fff' : '#3e2723';
                    ctx.fillRect(screenX - width * 0.32, topY + spriteH * 0.75, width * 0.24, spriteH * 0.25);
                    ctx.fillRect(screenX + width * 0.08, topY + spriteH * 0.75, width * 0.24, spriteH * 0.25);
                    ctx.fillStyle = bodyColor; ctx.fillRect(screenX - width * 0.22, topY + spriteH * 0.05, width * 0.44, spriteH * 0.2);
                    ctx.fillStyle = '#e0e0e0';
                    ctx.fillRect(screenX - width * 0.28, topY, width * 0.08, spriteH * 0.1);
                    ctx.fillRect(screenX + width * 0.20, topY, width * 0.08, spriteH * 0.1);
                    ctx.fillStyle = '#ffeb3b';
                    ctx.fillRect(screenX - width * 0.12, topY + spriteH * 0.11, width * 0.07, spriteH * 0.04);
                    ctx.fillRect(screenX + width * 0.05, topY + spriteH * 0.11, width * 0.07, spriteH * 0.04);
                }
            }
            ctx.restore();
        }
    }
    drawWeapon() {
        const ctx = this.ctx, p = this.player;
        const weapon = this.weapons[p.currentWeapon - 1];
        const bobX = Math.cos(p.bobTimer) * 10, bobY = Math.abs(Math.sin(p.bobTimer)) * 8;
        const baseX = this.offsetX + this.boardWidth / 2 + bobX;
        const baseY = this.offsetY + this.viewHeight + bobY + p.recoil;

        ctx.save();
        if (p.muzzleFlash > 0 && weapon.flashColor) {
            ctx.fillStyle = weapon.flashColor;
            ctx.beginPath(); ctx.arc(baseX, baseY - 95, 22 + Math.random() * 10, 0, Math.PI * 2); ctx.fill();
        }
        switch (weapon.id) {
            case 1:
                const punch = p.recoil * 1.6;
                ctx.fillStyle = '#c68642'; ctx.fillRect(baseX + 20, baseY - 70 - punch, 45, 90);
                ctx.fillStyle = '#4e342e'; ctx.fillRect(baseX + 15, baseY - 95 - punch, 55, 35);
                ctx.fillStyle = '#ffd54f'; ctx.fillRect(baseX + 13, baseY - 102 - punch, 59, 10); break;
            case 2:
                ctx.fillStyle = '#c68642'; ctx.fillRect(baseX - 18, baseY - 45, 36, 55);
                ctx.fillStyle = '#37474f'; ctx.fillRect(baseX - 10, baseY - 90, 20, 55);
                ctx.fillStyle = '#78909c'; ctx.fillRect(baseX - 7, baseY - 95, 14, 45);
                ctx.fillStyle = '#111';    ctx.fillRect(baseX - 3, baseY - 98, 6, 5); break;
            case 3:
                ctx.fillStyle = '#5d4037'; ctx.fillRect(baseX - 14, baseY - 60, 28, 70);
                ctx.fillStyle = '#263238'; ctx.fillRect(baseX - 8, baseY - 115, 16, 65);
                ctx.fillStyle = '#546e7a'; ctx.fillRect(baseX - 3, baseY - 115, 4, 65); break;
            case 4:
                ctx.fillStyle = '#4e342e'; ctx.fillRect(baseX - 20, baseY - 55, 40, 65);
                ctx.fillStyle = '#37474f'; ctx.fillRect(baseX - 18, baseY - 105, 17, 55);
                ctx.fillStyle = '#455a64'; ctx.fillRect(baseX + 1, baseY - 105, 17, 55); break;
            case 5:
                const spin = (Math.floor(performance.now() / 50) % 2) * 4;
                ctx.fillStyle = '#212121'; ctx.fillRect(baseX - 26, baseY - 60, 52, 70);
                ctx.fillStyle = '#607d8b'; ctx.fillRect(baseX - 18 + spin, baseY - 105, 8, 50);
                ctx.fillRect(baseX - 4, baseY - 108, 8, 53); ctx.fillRect(baseX + 10 - spin, baseY - 105, 8, 50);
                ctx.fillStyle = '#fbc02d'; ctx.fillRect(baseX + 26, baseY - 45, 14, 25); break;
            case 6:
                ctx.fillStyle = '#33691e'; ctx.fillRect(baseX - 24, baseY - 115, 48, 125);
                ctx.fillStyle = '#1b5e20'; ctx.fillRect(baseX - 28, baseY - 80, 56, 50);
                ctx.fillStyle = '#111';    ctx.fillRect(baseX - 16, baseY - 120, 32, 10); break;
            case 7:
                ctx.fillStyle = '#455a64'; ctx.fillRect(baseX - 22, baseY - 95, 44, 105);
                ctx.fillStyle = '#00bcd4';
                for (let r = 0; r < 4; r++) ctx.fillRect(baseX - 16, baseY - 88 + r * 14, 32, 6); break;
            case 8:
                ctx.fillStyle = '#37474f'; ctx.fillRect(baseX - 42, baseY - 90, 84, 100);
                ctx.fillStyle = '#263238'; ctx.fillRect(baseX - 28, baseY - 110, 56, 30);
                ctx.fillStyle = '#00e676'; ctx.fillRect(baseX - 18, baseY - 80, 36, 22); break;
        }
        ctx.restore();
    }

    drawHUD() {
        const ctx = this.ctx, p = this.player;
        const y = this.offsetY + this.viewHeight, x0 = this.offsetX;
        const weapon = this.weapons[p.currentWeapon - 1];

        ctx.fillStyle = '#2b2b2b'; ctx.fillRect(x0, y, this.boardWidth, this.hudHeight);
        ctx.fillStyle = '#555';    ctx.fillRect(x0, y, this.boardWidth, 3);

        const sections = 5, secWidth = this.boardWidth / sections;
        ctx.strokeStyle = '#181818'; ctx.lineWidth = 2;
        for (let i = 1; i < sections; i++) {
            ctx.beginPath(); ctx.moveTo(x0 + i * secWidth, y + 4); ctx.lineTo(x0 + i * secWidth, y + this.hudHeight - 4); ctx.stroke();
        }

        ctx.textAlign = 'center';
        const ammoVal = weapon.ammoType === 'none' ? '∞' : p.ammo[weapon.ammoType];
        ctx.fillStyle = '#d32f2f'; ctx.font = 'bold 20px monospace'; ctx.fillText(ammoVal, x0 + secWidth * 0.5, y + 30);
        ctx.fillStyle = '#aaa';    ctx.font = 'bold 10px sans-serif'; ctx.fillText(weapon.name, x0 + secWidth * 0.5, y + 48);

        ctx.fillStyle = '#d32f2f'; ctx.font = 'bold 20px monospace'; ctx.fillText(`${p.hp}%`, x0 + secWidth * 1.5, y + 30);
        ctx.fillStyle = '#aaa';    ctx.font = 'bold 10px sans-serif'; ctx.fillText('ЗДОРОВЬЕ', x0 + secWidth * 1.5, y + 48);

        const faceX = x0 + secWidth * 2.5;
        ctx.fillStyle = '#1a1a1a'; ctx.fillRect(faceX - 18, y + 8, 36, 44);
        ctx.fillStyle = '#e0ac69'; ctx.fillRect(faceX - 11, y + 14, 22, 30);
        ctx.fillStyle = '#3e2723'; ctx.fillRect(faceX - 11, y + 12, 22, 7);
        ctx.fillStyle = '#000';
        ctx.fillRect(faceX - 6, y + 24, 4, 4); ctx.fillRect(faceX + 2, y + 24, 4, 4); ctx.fillRect(faceX - 5, y + 35, 10, 3);

        ctx.fillStyle = '#388e3c'; ctx.font = 'bold 20px monospace'; ctx.fillText(`${p.armor}%`, x0 + secWidth * 3.5, y + 30);
        ctx.fillStyle = '#aaa';    ctx.font = 'bold 10px sans-serif'; ctx.fillText('БРОНЯ', x0 + secWidth * 3.5, y + 48);

        const gridStartX = x0 + secWidth * 4 + 16; ctx.font = 'bold 12px monospace';
        for (let i = 0; i < 8; i++) {
            ctx.fillStyle = p.currentWeapon === i + 1 ? '#ffeb3b' : (p.unlockedWeapons[i] ? '#aaa' : '#444');
            ctx.fillText(i + 1, gridStartX + (i % 4) * 24, y + 24 + Math.floor(i / 4) * 22);
        }
    }

    drawMinimap(rays) {
        const ctx = this.ctx, p = this.player;
        const scale = 7, mx = this.offsetX + 10, my = this.offsetY + 10;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
        ctx.fillRect(mx - 2, my - 2, this.map.length * scale + 4, this.map.length * scale + 4);

        for (let y = 0; y < this.map.length; y++) {
            for (let x = 0; x < this.map[y].length; x++) {
                const tile = this.map[y][x];
                ctx.fillStyle = tile === 1 ? '#888' : (tile === 2 ? '#00bcd4' : (tile === 3 ? '#ffd600' : '#222'));
                ctx.fillRect(mx + x * scale, my + y * scale, scale - 1, scale - 1);
            }
        }
        ctx.strokeStyle = 'rgba(255, 220, 0, 0.25)'; ctx.lineWidth = 1;
        for (let i = 0; i < rays.length; i += 8) {
            ctx.beginPath(); ctx.moveTo(mx + p.x * scale, my + p.y * scale);
            ctx.lineTo(mx + rays[i].x * scale, my + rays[i].y * scale); ctx.stroke();
        }
        for (const item of this.items) {
            if (!item.collected) {
                ctx.fillStyle = item.type === 'weapon' ? '#ffeb3b' : '#4caf50';
                ctx.fillRect(mx + item.x * scale - 1.5, my + item.y * scale - 1.5, 3, 3);
            }
        }
        ctx.fillStyle = '#ff1744';
        for (const e of this.enemies) if (e.state !== 'dead') {
            ctx.beginPath(); ctx.arc(mx + e.x * scale, my + e.y * scale, 2.2, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#0f0';
        ctx.beginPath(); ctx.arc(mx + p.x * scale, my + p.y * scale, 2.5, 0, Math.PI * 2); ctx.fill();
    }
    drawFinishScreen() {
        const ctx = this.ctx, cx = this.offsetX + this.boardWidth / 2, cy = this.offsetY;
        ctx.fillStyle = 'rgba(10, 10, 10, 0.9)';
        ctx.fillRect(this.offsetX, this.offsetY, this.boardWidth, this.boardHeight);

        const killed = this.enemies.filter(e => e.state === 'dead').length, totalE = this.enemies.length;
        const collected = this.items.filter(i => i.collected).length, totalI = this.items.length;
        const mins = Math.floor(this.levelTime / 60);
        const secs = Math.floor(this.levelTime % 60).toString().padStart(2, '0');

        ctx.textAlign = 'center';
        ctx.fillStyle = '#d32f2f'; ctx.font = 'bold 30px monospace'; ctx.fillText('УРОВЕНЬ ПРОЙДЕН!', cx, cy + 75);
        ctx.fillStyle = '#eee';    ctx.font = 'bold 18px monospace';
        ctx.fillText(`ВРАГИ:    ${killed} / ${totalE}  (${Math.round((killed / totalE) * 100)}%)`, cx, cy + 145);
        ctx.fillText(`ПРЕДМЕТЫ: ${collected} / ${totalI}  (${Math.round((collected / totalI) * 100)}%)`, cx, cy + 185);
        ctx.fillText(`ВРЕМЯ:    ${mins}:${secs}`, cx, cy + 225);
        ctx.fillStyle = '#ffeb3b'; ctx.font = 'bold 15px monospace';
        ctx.fillText('Нажмите Пробел или кликните, чтобы пройти снова', cx, cy + 305);
    }

    draw(theme, timestamp) {
        if (!this.boardWidth || this.boardWidth <= 0 || this.viewHeight <= 0) {
            this.updateLayout();
        }

        timestamp = timestamp || performance.now();
        if (!this.lastTime) this.lastTime = timestamp;
        const dt = Math.min(50, timestamp - this.lastTime);
        this.lastTime = timestamp;

        this.update(dt);

        const ctx = this.ctx, p = this.player;
        const killed = this.enemies.filter(e => e.state === 'dead').length;
        const mins = Math.floor(this.levelTime / 60);
        const secs = Math.floor(this.levelTime % 60).toString().padStart(2, '0');

        ctx.fillStyle = theme.text;
        ctx.font = 'bold 15px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`👹 Враги: ${killed}/${this.enemies.length}   ⏱️ ${mins}:${secs}`, this.offsetX, this.offsetY - 12);

        ctx.textAlign = 'right';
        ctx.fillStyle = theme.subtext;
        ctx.font = '12px sans-serif';
        ctx.fillText('WASD — ход | Стрелки/Мышь — обзор | E — дверь | 1–8 — пушки', this.offsetX + this.boardWidth, this.offsetY - 12);

        ctx.save();
        ctx.beginPath();
        ctx.rect(this.offsetX, this.offsetY, this.boardWidth, this.boardHeight);
        ctx.clip();

        if (this.levelFinished) {
            this.drawFinishScreen();
            ctx.restore();
            return;
        }

        ctx.fillStyle = '#1c1c1c'; ctx.fillRect(this.offsetX, this.offsetY, this.boardWidth, this.viewHeight / 2);
        ctx.fillStyle = '#383838'; ctx.fillRect(this.offsetX, this.offsetY + this.viewHeight / 2, this.boardWidth, this.viewHeight / 2);

        const numRays = this.boardWidth, rayStepAngle = p.fov / numRays;
        const rays = [], zBuffer = [], doorOverlays = [];
        let prevCellX = -1, prevCellY = -1, prevSide = -1;

        for (let i = 0; i < numRays; i++) {
            const rayAngle = (p.angle - p.fov / 2) + i * rayStepAngle;
            const rayDirX = Math.cos(rayAngle), rayDirY = Math.sin(rayAngle);
            let distance = 0, hitType = 0, hitX = 0, hitY = 0, side = 0;
            let lastTestX = Math.floor(p.x), lastTestY = Math.floor(p.y), passedDoor = null;

            while (!hitType && distance < 22) {
                distance += 0.015;
                const testX = Math.floor(p.x + rayDirX * distance), testY = Math.floor(p.y + rayDirY * distance);
                const tile = this.map[testY] ? this.map[testY][testX] : 1;

                if (tile === 1 || tile === 3) {
                    hitType = tile; hitX = testX; hitY = testY; side = (testX !== lastTestX) ? 0 : 1;
                } else if (tile === 2) {
                    const door = this.doors[`${testX},${testY}`], doorSide = (testX !== lastTestX) ? 0 : 1;
                    if (door.open <= 0.02) {
                        hitType = 2; hitX = testX; hitY = testY; side = doorSide;
                        passedDoor = { key: `${testX},${testY}`, dist: distance, open: 0, side: doorSide };
                    } else if (!passedDoor && door.open < 0.98) {
                        passedDoor = { key: `${testX},${testY}`, dist: distance, open: door.open, side: doorSide };
                    }
                    lastTestX = testX; lastTestY = testY;
                } else { lastTestX = testX; lastTestY = testY; }
            }

            rays.push({ x: p.x + rayDirX * distance, y: p.y + rayDirY * distance });
            zBuffer[i] = distance;

            if (!passedDoor || passedDoor.open > 0.02) {
                const correctedDist = distance * Math.cos(rayAngle - p.angle);
                const wallHeight = this.viewHeight / correctedDist;
                const wallTop = this.offsetY + (this.viewHeight - wallHeight) / 2;
                const isEdge = i > 0 && (hitX !== prevCellX || hitY !== prevCellY || side !== prevSide);
                if (isEdge) { ctx.fillStyle = '#0d0d0d'; }
                else {
                    const sideFactor = side === 1 ? 0.75 : 1.0;
                    const shade = Math.max(0, (220 - correctedDist * 16) * sideFactor);
                    ctx.fillStyle = hitType === 3 ? `rgb(${shade}, ${shade * 0.85}, ${shade * 0.1})` : `rgb(${shade}, ${shade * 0.28}, ${shade * 0.28})`;
                }
                ctx.fillRect(this.offsetX + i, wallTop, 1, wallHeight);
            }
            prevCellX = hitX; prevCellY = hitY; prevSide = side;

            if (passedDoor) {
                const dDist = passedDoor.dist * Math.cos(rayAngle - p.angle), fullH = this.viewHeight / dDist;
                doorOverlays.push({
                    key: passedDoor.key,
                    col: i,
                    top: this.offsetY + (this.viewHeight - fullH) / 2,
                    height: fullH * (1 - passedDoor.open),
                    dist: dDist,
                    rawDist: passedDoor.dist,
                    side: passedDoor.side
                });
            }
        }

        this.drawSprites(zBuffer, doorOverlays);

        const target = this.getInteractTarget();
        if (target) {
            ctx.fillStyle = '#ffffff'; ctx.font = 'bold 14px monospace'; ctx.textAlign = 'center';
            ctx.fillText(target.type === 'finish' ? '[E] ЗАВЕРШИТЬ УРОВЕНЬ' : '[E] ОТКРЫТЬ ДВЕРЬ', this.offsetX + this.boardWidth / 2, this.offsetY + this.viewHeight / 2 + 28);
        }

        const cx = this.offsetX + this.boardWidth / 2, cy = this.offsetY + this.viewHeight / 2;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
        ctx.fillRect(cx - 5, cy - 1, 10, 2);
        ctx.fillRect(cx - 1, cy - 5, 2, 10);

        if (p.muzzleFlash > 0) { ctx.fillStyle = 'rgba(255, 240, 200, 0.06)'; ctx.fillRect(this.offsetX, this.offsetY, this.boardWidth, this.viewHeight); }
        if (p.hurtFlash > 0)   { ctx.fillStyle = 'rgba(220, 0, 0, 0.28)';      ctx.fillRect(this.offsetX, this.offsetY, this.boardWidth, this.viewHeight); }
        if (p.pickupFlash > 0) { ctx.fillStyle = 'rgba(255, 215, 0, 0.16)';    ctx.fillRect(this.offsetX, this.offsetY, this.boardWidth, this.viewHeight); }

        if (p.pickupTextTimer > 0) {
            ctx.fillStyle = '#ffeb3b'; ctx.font = 'bold 14px monospace'; ctx.textAlign = 'left';
            ctx.fillText(p.pickupText, this.offsetX + 135, this.offsetY + 24);
        }

        this.drawWeapon();
        this.drawMinimap(rays);
        this.drawHUD();
        ctx.restore();
    }

    destroy() {
        if (this.handleKeyUpBound) window.removeEventListener('keyup', this.handleKeyUpBound);
        if (this.handleMouseDownBound) window.removeEventListener('mousedown', this.handleMouseDownBound);
        if (this.handleMouseUpBound) window.removeEventListener('mouseup', this.handleMouseUpBound);
        if (this.handleBlurBound) window.removeEventListener('blur', this.handleBlurBound);
        if (this.handleMouseMoveBound) window.removeEventListener('mousemove', this.handleMouseMoveBound);
        if (document.pointerLockElement === this.canvas && document.exitPointerLock) {
            document.exitPointerLock();
        }
    }
}

registerGame({
    id: 'doom',
    title: '👹 Ретро-шутер (Doom)',
    config: { difficulty: 2 },
    presets: [
        { label: 'Новичок (1)', values: { difficulty: 1 } },
        { label: 'Морпех (2)',  values: { difficulty: 2 } },
        { label: 'Кошмар (3)',  values: { difficulty: 3 } }
    ],
    settingsFields: [
        { key: 'difficulty', label: 'Уровень сложности:', min: 1, max: 3 }
    ],
    getSummary: function (cfg) {
        const names = ['', 'Новичок', 'Морпех', 'Кошмар'];
        return 'Сложность: ' + (names[cfg.difficulty] || 'Морпех');
    },
    getRecord: function () {
        const best = Number(localStorage.getItem('doomBestTime')) || 0;
        if (!best) return 'Рекорд: —';
        return 'Рекорд: ' + Math.floor(best / 60) + ':' + (best % 60).toString().padStart(2, '0');
    },
    resetRecord: function () {
        localStorage.removeItem('doomBestTime');
    },
    create: function (canvas, ctx, onExit, cfg) {
        return new DoomGame(canvas, ctx, onExit, cfg);
    }
});
