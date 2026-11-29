class BombermanGame {
    constructor(canvas, ctx, onExit, config) {
        config = config || {
            enemiesCount: 4
        };
        this.canvas = canvas;
        this.ctx = ctx;
        this.onExit = onExit;

        this.baseEnemies = config.enemiesCount || 4;
        this.cols = 15;
        this.rows = 13;

        this.keys = {};
        this.handleKeyUpBound = this.handleKeyUp.bind(this);
        window.addEventListener('keyup', this.handleKeyUpBound);

        this.updateLayout();
        this.resetFullGame();
    }

    updateLayout() {
        const maxW = this.canvas.width - 80;
        const maxH = this.canvas.height - 140;
        this.cellSize = Math.max(22, Math.min(42, Math.floor(Math.min(maxW / this.cols, maxH / this.rows))));

        this.boardWidth = this.cols * this.cellSize;
        this.boardHeight = this.rows * this.cellSize;
        this.offsetX = Math.floor((this.canvas.width - this.boardWidth) / 2);
        this.offsetY = Math.floor((this.canvas.height - this.boardHeight) / 2) + 25;
    }

    resetFullGame() {
        this.score = 0;
        this.highScore = Number(localStorage.getItem('bombermanHighScore')) || 0;
        this.lives = 3;
        this.level = 1;
        this.bombLimit = 1;
        this.bombRange = 2;
        this.gameOver = false;
        this.loadLevel();
    }

    loadLevel() {
        this.grid = new Array(this.rows);
        this.powerups = new Array(this.rows);
        this.bombs = new Array();
        this.explosions = new Array();
        this.enemies = new Array();
        this.exitPos = null;
        this.exitRevealed = false;

        const brickCells = new Array();
        const emptyCells = new Array();

        for (let r = 0; r < this.rows; r++) {
            this.grid[r] = new Array(this.cols);
            this.powerups[r] = new Array(this.cols).fill(null);

            for (let c = 0; c < this.cols; c++) {
                const isBorder = r === 0 || r === this.rows - 1 || c === 0 || c === this.cols - 1;
                const isPillar = r % 2 === 0 && c % 2 === 0;
                const isSafeStart = (r === 1 && c === 1) || (r === 1 && c === 2) || (r === 2 && c === 1);

                if (isBorder || isPillar) {
                    this.grid[r][c] = '#';
                } else if (isSafeStart) {
                    this.grid[r][c] = '.';
                } else if (Math.random() < 0.42) {
                    this.grid[r][c] = 'B';
                    brickCells.push({
                        r: r,
                        c: c
                    });
                } else {
                    this.grid[r][c] = '.';
                    if (r > 3 || c > 3) {
                        emptyCells.push({
                            r: r,
                            c: c
                        });
                    }
                }
            }
        }

        if (brickCells.length > 0) {
            const exitIdx = Math.floor(Math.random() * brickCells.length);
            this.exitPos = brickCells[exitIdx];
            brickCells.splice(exitIdx, 1);
        }

        if (brickCells.length > 0) {
            const rangeIdx = Math.floor(Math.random() * brickCells.length);
            const rc = brickCells[rangeIdx];
            this.powerups[rc.r][rc.c] = 'range';
            brickCells.splice(rangeIdx, 1);
        }

        if (brickCells.length > 0) {
            const countIdx = Math.floor(Math.random() * brickCells.length);
            const cc = brickCells[countIdx];
            this.powerups[cc.r][cc.c] = 'count';
            brickCells.splice(countIdx, 1);
        }

        // Непрерывные координаты игрока (в единицах клеток)
        this.player = {
            x: 1,
            y: 1,
            speed: 4.6, // клеток в секунду
            invulnTimer: 1500
        };

        const totalEnemies = Math.min(emptyCells.length, this.baseEnemies + (this.level - 1));
        const dirs = new Array({
            dx: 1,
            dy: 0
        }, {
            dx: -1,
            dy: 0
        }, {
            dx: 0,
            dy: 1
        }, {
            dx: 0,
            dy: -1
        });

        for (let i = 0; i < totalEnemies; i++) {
            const idx = Math.floor(Math.random() * emptyCells.length);
            const cell = emptyCells[idx];
            emptyCells.splice(idx, 1);

            const d = dirs[Math.floor(Math.random() * dirs.length)];
            this.enemies.push({
                x: cell.c,
                y: cell.r,
                dirX: d.dx,
                dirY: d.dy,
                speed: Math.min(4.2, 2.3 + (this.level - 1) * 0.25)
            });
        }
    }

    hasBombAt(gx, gy) {
        for (let i = 0; i < this.bombs.length; i++) {
            if (this.bombs[i].x === gx && this.bombs[i].y === gy)
                return true;
        }
        return false;
    }

    isCellSolid(gx, gy) {
        if (gy < 0 || gy >= this.rows || gx < 0 || gx >= this.cols)
            return true;
        const tile = this.grid[gy][gx];
        return tile === '#' || tile === 'B';
    }

    // Проверка проходимости для плавного хитбокса (r = 0.34 клетки)
    canOccupy(fx, fy, ignoredBombs) {
        const r = 0.42;
        const minC = Math.floor(fx + 0.5 - r);
        const maxC = Math.floor(fx + 0.5 + r);
        const minR = Math.floor(fy + 0.5 - r);
        const maxR = Math.floor(fy + 0.5 + r);

        for (let row = minR; row <= maxR; row++) {
            for (let col = minC; col <= maxC; col++) {
                if (this.isCellSolid(col, row))
                    return false;

                if (this.hasBombAt(col, row)) {
                    let isIgnored = false;
                    if (ignoredBombs) {
                        for (let k = 0; k < ignoredBombs.length; k++) {
                            if (ignoredBombs[k].x === col && ignoredBombs[k].y === row) {
                                isIgnored = true;
                                break;
                            }
                        }
                    }
                    if (!isIgnored)
                        return false;
                }
            }
        }
        return true;
    }

    placeBomb() {
        if (this.gameOver)
            return;
        if (this.bombs.length >= this.bombLimit)
            return;

        const gx = Math.round(this.player.x);
        const gy = Math.round(this.player.y);
        if (this.hasBombAt(gx, gy))
            return;

        this.bombs.push({
            x: gx,
            y: gy,
            timer: 2400,
            range: this.bombRange,
            playerStandingOn: true
        });

        if (typeof Sound !== 'undefined')
            Sound.play('flag');
    }

    detonateBomb(bomb) {
        if (typeof Sound !== 'undefined')
            Sound.play('boom');

        const cells = new Array({
            x: bomb.x,
            y: bomb.y
        });
        const dirs = new Array({
            dx: 1,
            dy: 0
        }, {
            dx: -1,
            dy: 0
        }, {
            dx: 0,
            dy: 1
        }, {
            dx: 0,
            dy: -1
        });

        for (let d = 0; d < dirs.length; d++) {
            for (let step = 1; step <= bomb.range; step++) {
                const tx = bomb.x + dirs[d].dx * step;
                const ty = bomb.y + dirs[d].dy * step;

                if (ty < 0 || ty >= this.rows || tx < 0 || tx >= this.cols)
                    break;
                const tile = this.grid[ty][tx];

                if (tile === '#') {
                    break;
                }

                cells.push({
                    x: tx,
                    y: ty
                });

                for (let b = this.bombs.length - 1; b >= 0; b--) {
                    if (this.bombs[b].x === tx && this.bombs[b].y === ty) {
                        const chainBomb = this.bombs[b];
                        this.bombs.splice(b, 1);
                        this.detonateBomb(chainBomb);
                    }
                }

                if (tile === 'B') {
                    this.grid[ty][tx] = '.';
                    this.addScore(20);
                    if (this.exitPos && this.exitPos.r === ty && this.exitPos.c === tx) {
                        this.exitRevealed = true;
                    }
                    break;
                }
            }
        }

        this.explosions.push({
            cells: cells,
            timer: 500
        });
    }

    addScore(pts) {
        this.score += pts;
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('bombermanHighScore', this.highScore);
        }
    }

    handleKeyDown(key) {
        const k = key.toLowerCase();
        this.keys[k] = true;

        if (this.gameOver) {
            if (k === ' ' || k === 'enter') {
                this.resetFullGame();
            }
            return;
        }

        if (k === ' ') {
            this.placeBomb();
        }
    }

    handleKeyUp(e) {
        this.keys[e.key.toLowerCase()] = false;
    }

    handleLeftClick() {
        if (this.gameOver) {
            this.resetFullGame();
        } else {
            this.placeBomb();
        }
    }

    movePlayer(dt) {
        const dtSec = dt / 1000;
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

        if (dx === 0 && dy === 0)
            return;

        if (dx !== 0 && dy !== 0) {
            const inv = 1 / Math.sqrt(2);
            dx *= inv;
            dy *= inv;
        }

        // Собираем бомбы, с которых хитбокс игрока (r = 0.42) ещё не полностью сошёл
        const standingBombs = new Array();
        for (let i = 0; i < this.bombs.length; i++) {
            const b = this.bombs[i];
            if (b.playerStandingOn) {
                if (Math.abs(this.player.x - b.x) < 0.93 && Math.abs(this.player.y - b.y) < 0.93) {
                    standingBombs.push(b);
                } else {
                    b.playerStandingOn = false;
                }
            }
        }

        const step = this.player.speed * dtSec;

        // Движение по X + автоцентрирование по центру горизонтального коридора
        if (dx !== 0) {
            const nx = this.player.x + dx * step;
            const nearestRow = Math.round(this.player.y);
            const diffY = nearestRow - this.player.y;

            if (this.canOccupy(nx, this.player.y, standingBombs)) {
                this.player.x = nx;
                if (dy === 0 && Math.abs(diffY) > 0.005 && this.canOccupy(this.player.x, nearestRow, standingBombs)) {
                    this.player.y += Math.sign(diffY) * Math.min(Math.abs(diffY), step * 0.65);
                }
            } else if (dy === 0 && Math.abs(diffY) > 0.005 && Math.abs(diffY) <= 0.48 && this.canOccupy(nx, nearestRow, standingBombs)) {
                this.player.y += Math.sign(diffY) * Math.min(Math.abs(diffY), step);
            }
        }

        // Движение по Y + автоцентрирование по центру вертикального коридора
        if (dy !== 0) {
            const ny = this.player.y + dy * step;
            const nearestCol = Math.round(this.player.x);
            const diffX = nearestCol - this.player.x;

            if (this.canOccupy(this.player.x, ny, standingBombs)) {
                this.player.y = ny;
                if (dx === 0 && Math.abs(diffX) > 0.005 && this.canOccupy(nearestCol, this.player.y, standingBombs)) {
                    this.player.x += Math.sign(diffX) * Math.min(Math.abs(diffX), step * 0.65);
                }
            } else if (dx === 0 && Math.abs(diffX) > 0.005 && Math.abs(diffX) <= 0.48 && this.canOccupy(nearestCol, ny, standingBombs)) {
                this.player.x += Math.sign(diffX) * Math.min(Math.abs(diffX), step);
            }
        }

        this.checkPickupsAndExit();
    }

    checkPickupsAndExit() {
        const px = Math.round(this.player.x);
        const py = Math.round(this.player.y);

        if (py < 0 || py >= this.rows || px < 0 || px >= this.cols)
            return;

        const item = this.powerups[py][px];
        if (item === 'range') {
            this.bombRange++;
            this.powerups[py][px] = null;
            this.addScore(100);
            if (typeof Sound !== 'undefined')
                Sound.play('eat');
        } else if (item === 'count') {
            this.bombLimit++;
            this.powerups[py][px] = null;
            this.addScore(100);
            if (typeof Sound !== 'undefined')
                Sound.play('eat');
        }

        if (
            this.exitRevealed &&
            this.enemies.length === 0 &&
            this.exitPos &&
            this.exitPos.c === px &&
            this.exitPos.r === py) {
            this.level++;
            this.addScore(500);
            if (typeof Sound !== 'undefined')
                Sound.play('win');
            this.loadLevel();
        }
    }

    damagePlayer() {
        if (this.player.invulnTimer > 0 || this.gameOver)
            return;

        if (typeof Sound !== 'undefined')
            Sound.play('boom');
        this.lives--;
        if (this.lives <= 0) {
            this.gameOver = true;
        } else {
            this.player.x = 1;
            this.player.y = 1;
            this.player.invulnTimer = 2200;
        }
    }

    isCellWalkableForEnemy(gx, gy) {
        if (this.isCellSolid(gx, gy))
            return false;
        if (this.hasBombAt(gx, gy))
            return false;
        return true;
    }

    updateEnemies(dt) {
        const dtSec = dt / 1000;
        const dirs = new Array({
            dx: 1,
            dy: 0
        }, {
            dx: -1,
            dy: 0
        }, {
            dx: 0,
            dy: 1
        }, {
            dx: 0,
            dy: -1
        });

        for (let i = 0; i < this.enemies.length; i++) {
            const en = this.enemies[i];
            let remainingDist = en.speed * dtSec;

            while (remainingDist > 0.0001) {
                const cellX = Math.round(en.x);
                const cellY = Math.round(en.y);
                const distToCenter = Math.hypot(cellX - en.x, cellY - en.y);

                // Если враг находится точно в центре клетки — выбираем направление и выходим из центра
                if (distToCenter < 0.001) {
                    en.x = cellX;
                    en.y = cellY;

                    const aheadWalkable = (en.dirX !== 0 || en.dirY !== 0) &&
                    this.isCellWalkableForEnemy(cellX + en.dirX, cellY + en.dirY);

                    const options = new Array();
                    for (let d = 0; d < dirs.length; d++) {
                        const cand = dirs[d];
                        const isReverse = cand.dx === -en.dirX && cand.dy === -en.dirY;
                        if (!isReverse && this.isCellWalkableForEnemy(cellX + cand.dx, cellY + cand.dy)) {
                            options.push(cand);
                        }
                    }

                    if (!aheadWalkable) {
                        if (options.length > 0) {
                            const chosen = options[Math.floor(Math.random() * options.length)];
                            en.dirX = chosen.dx;
                            en.dirY = chosen.dy;
                        } else if (this.isCellWalkableForEnemy(cellX - en.dirX, cellY - en.dirY)) {
                            en.dirX = -en.dirX;
                            en.dirY = -en.dirY;
                        } else {
                            en.dirX = 0;
                            en.dirY = 0;
                            break;
                        }
                    } else if (options.length > 1 && Math.random() < 0.28) {
                        const chosen = options[Math.floor(Math.random() * options.length)];
                        en.dirX = chosen.dx;
                        en.dirY = chosen.dy;
                    }

                    const stepOut = Math.min(remainingDist, 0.5);
                    en.x += en.dirX * stepOut;
                    en.y += en.dirY * stepOut;
                    remainingDist -= stepOut;
                } else {
                    // Враг между центрами клеток — идём до ближайшего центра по ходу движения
                    const targetX = en.dirX > 0 ? Math.ceil(en.x) : (en.dirX < 0 ? Math.floor(en.x) : cellX);
                    const targetY = en.dirY > 0 ? Math.ceil(en.y) : (en.dirY < 0 ? Math.floor(en.y) : cellY);
                    const distToTarget = Math.hypot(targetX - en.x, targetY - en.y);

                    if (remainingDist >= distToTarget) {
                        en.x = targetX;
                        en.y = targetY;
                        remainingDist -= distToTarget;
                    } else {
                        en.x += en.dirX * remainingDist;
                        en.y += en.dirY * remainingDist;
                        remainingDist = 0;
                    }
                }
            }

            // Проверка столкновения с игроком
            const dist = Math.hypot(en.x - this.player.x, en.y - this.player.y);
            if (dist < 0.62) {
                this.damagePlayer();
            }
        }
    }

    update(dt) {
        if (this.gameOver)
            return;

        if (this.player.invulnTimer > 0) {
            this.player.invulnTimer = Math.max(0, this.player.invulnTimer - dt);
        }

        this.movePlayer(dt);

        // Таймеры бомб
        for (let i = this.bombs.length - 1; i >= 0; i--) {
            this.bombs[i].timer -= dt;
            if (this.bombs[i].timer <= 0) {
                const b = this.bombs[i];
                this.bombs.splice(i, 1);
                this.detonateBomb(b);
            }
        }

        // Таймеры взрывов
        for (let i = this.explosions.length - 1; i >= 0; i--) {
            const exp = this.explosions[i];
            exp.timer -= dt;

            for (let c = 0; c < exp.cells.length; c++) {
                const cell = exp.cells[c];

                if (Math.abs(cell.x - this.player.x) < 0.55 && Math.abs(cell.y - this.player.y) < 0.55) {
                    this.damagePlayer();
                }

                for (let e = this.enemies.length - 1; e >= 0; e--) {
                    if (Math.abs(this.enemies[e].x - cell.x) < 0.6 && Math.abs(this.enemies[e].y - cell.y) < 0.6) {
                        this.enemies.splice(e, 1);
                        this.addScore(150);
                    }
                }
            }

            if (exp.timer <= 0) {
                this.explosions.splice(i, 1);
            }
        }

        this.updateEnemies(dt);
    }

    draw(theme, timestamp) {
        timestamp = timestamp || performance.now();
        if (!this.lastTime)
            this.lastTime = timestamp;
        const dt = Math.min(50, timestamp - this.lastTime);
        this.lastTime = timestamp;

        this.update(dt);

        const ctx = this.ctx;
        const s = this.cellSize;

        // Верхняя панель статуса
        ctx.fillStyle = theme.text;
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(
            '🧨 Ур. ' + this.level +
            '   ❤️ ' + this.lives +
            '   💣 ' + this.bombLimit + ' (🔥' + this.bombRange + ')' +
            '   👾 ' + this.enemies.length +
            '   🏆 ' + this.score + '/' + this.highScore,
            this.offsetX,
            this.offsetY - 15);

        ctx.textAlign = 'right';
        ctx.fillStyle = theme.subtext;
        ctx.font = '13px sans-serif';
        ctx.fillText('WASD — ход | Пробел — бомба | Esc — меню', this.offsetX + this.boardWidth, this.offsetY - 15);

        // Фон арены
        ctx.fillStyle = theme.isDark ? '#14532d' : '#4d7c0f';
        ctx.fillRect(this.offsetX, this.offsetY, this.boardWidth, this.boardHeight);

        // Отрисовка клеток уровня
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                const tile = this.grid[r][c];
                const x = this.offsetX + c * s;
                const y = this.offsetY + r * s;

                if (tile === '#') {
                    ctx.fillStyle = theme.isDark ? '#334155' : '#64748b';
                    ctx.fillRect(x, y, s, s);
                    ctx.fillStyle = theme.isDark ? '#475569' : '#94a3b8';
                    ctx.fillRect(x + 2, y + 2, s - 4, 4);
                } else if (tile === 'B') {
                    ctx.fillStyle = '#b45309';
                    ctx.fillRect(x + 1, y + 1, s - 2, s - 2);
                    ctx.fillStyle = '#92400e';
                    ctx.fillRect(x + 1, y + Math.floor(s / 2), s - 2, 2);
                } else {
                    if (this.exitRevealed && this.exitPos && this.exitPos.r === r && this.exitPos.c === c) {
                        ctx.fillStyle = this.enemies.length === 0 ? '#38bdf8' : '#1e3a8a';
                        ctx.fillRect(x + 4, y + 4, s - 8, s - 8);
                    }

                    const item = this.powerups[r][c];
                    if (item) {
                        ctx.font = Math.floor(s * 0.55) + 'px sans-serif';
                        ctx.textAlign = 'center';
                        ctx.textBaseline = 'middle';
                        ctx.fillText(item === 'range' ? '🔥' : '💣', x + s / 2, y + s / 2);
                        ctx.textBaseline = 'alphabetic';
                    }
                }
            }
        }

        // Бомбы
        for (let i = 0; i < this.bombs.length; i++) {
            const b = this.bombs[i];
            const bx = this.offsetX + b.x * s + s / 2;
            const by = this.offsetY + b.y * s + s / 2;
            const pulse = 0.34 + Math.sin(timestamp * 0.015) * 0.05;

            ctx.fillStyle = '#0f172a';
            ctx.beginPath();
            ctx.arc(bx, by, s * pulse, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#f97316';
            ctx.beginPath();
            ctx.arc(bx + s * 0.16, by - s * 0.24, 3, 0, Math.PI * 2);
            ctx.fill();
        }
        // Взрывы
        for (let i = 0; i < this.explosions.length; i++) {
            const exp = this.explosions[i];
            for (let c = 0; c < exp.cells.length; c++) {
                const cell = exp.cells[c];
                const ex = this.offsetX + cell.x * s;
                const ey = this.offsetY + cell.y * s;
                ctx.fillStyle = '#f97316';
                ctx.fillRect(ex + 2, ey + 2, s - 4, s - 4);
                ctx.fillStyle = '#fef08a';
                ctx.fillRect(ex + 7, ey + 7, s - 14, s - 14);
            }
        }
        // Враги (плавные координаты en.x, en.y)
        for (let i = 0; i < this.enemies.length; i++) {
            const en = this.enemies[i];
            const ex = this.offsetX + en.x * s + s / 2;
            const ey = this.offsetY + en.y * s + s / 2;
            ctx.fillStyle = '#ec4899';
            ctx.beginPath();
            ctx.arc(ex, ey, s * 0.36, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(ex - 5, ey - 3, 3, 3);
            ctx.fillRect(ex + 2, ey - 3, 3, 3);
        }
        // Игрок (плавные координаты player.x, player.y)
        const showPlayer = this.player.invulnTimer <= 0 || Math.floor(timestamp / 120) % 2 === 0;
        if (showPlayer) {
            const px = this.offsetX + this.player.x * s + s / 2;
            const py = this.offsetY + this.player.y * s + s / 2;
            ctx.fillStyle = '#f8fafc';
            ctx.beginPath();
            ctx.arc(px, py, s * 0.36, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#2563eb';
            ctx.fillRect(px - s * 0.2, py - s * 0.14, s * 0.4, s * 0.16);
        }
        if (this.gameOver) {
            const boxW = 420;
            const boxH = 90;
            const boxX = (this.canvas.width - boxW) / 2;
            const boxY = (this.canvas.height - boxH) / 2;
            ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
            ctx.fillRect(boxX, boxY, boxW, boxH);
            ctx.fillStyle = '#f87171';
            ctx.font = 'bold 21px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('Игра окончена! Счёт: ' + this.score, this.canvas.width / 2, boxY + 36);
            ctx.fillStyle = '#cbd5e1';
            ctx.font = '14px sans-serif';
            ctx.fillText('Нажмите Пробел или кликните, чтобы сыграть снова', this.canvas.width / 2, boxY + 66);
        }
    }

    destroy() {
        if (this.handleKeyUpBound) {
            window.removeEventListener('keyup', this.handleKeyUpBound);
        }
    }

}

registerGame({
    id: 'bomberman',
    title: '🧨 Бомбермен',
    config: {
        enemiesCount: 4
    },
    presets: [{
            label: 'Легко (3 врага)',
            values: {
                enemiesCount: 3
            }
        }, {
            label: 'Норма (4 врага)',
            values: {
                enemiesCount: 4
            }
        }, {
            label: 'Хардкор (6 врагов)',
            values: {
                enemiesCount: 6
            }
        }
    ],
    settingsFields: [{
            key: 'enemiesCount',
            label: 'Врагов на старте:',
            min: 2,
            max: 8
        }
    ],
    getSummary: function (cfg) {
        return 'Врагов на 1 уровне: ' + cfg.enemiesCount;
    },
    getRecord: function () {
        const best = Number(localStorage.getItem('bombermanHighScore')) || 0;
        return 'Рекорд: ' + best;
    },
    resetRecord: function () {
        localStorage.removeItem('bombermanHighScore');
    },
    create: function (canvas, ctx, onExit, cfg) {
        return new BombermanGame(canvas, ctx, onExit, cfg);
    }
});
