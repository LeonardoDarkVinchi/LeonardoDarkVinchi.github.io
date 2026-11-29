class LodeRunnerGame {
    constructor(canvas, ctx, onExit, config) {
        config = config || {
            lives: 3
        };
        this.canvas = canvas;
        this.ctx = ctx;
        this.onExit = onExit;

        this.maxLives = config.lives || 3;
        this.cols = 20;
        this.rows = 13;

        // Обозначения:
        // '#' - кирпич (прожигаемый), 'X' - бетон (неразрушимый),
        // 'H' - лестница, '-' - перекладина, '$' - золото,
        // 'P' - игрок, 'E' - охранник, 'S' - скрытая финишная лестница
        this.levels = [
            [
                '........S...........',
                '........H...........',
                '...$....H.....$.....',
                '.#####..H..#######..',
                '.....H..H.....H.....',
                '.....H..----..H..$..',
                '..E..H....H...H.###.',
                '.#######..H...H.....',
                '..........H...H..E..',
                '....$.....H..#######',
                '..#####...H.........',
                '......P...H....$....',
                'XXXXXXXXXXXXXXXXXXXX'
            ],
            [
                '...........S........',
                '...........H........',
                '..$........H.....$..',
                '.####..------..####.',
                '....H..........H....',
                '.E..H....$.....H..E.',
                '.######..H..#######.',
                '.........H..........',
                '...$.....H.....$....',
                '.#####...H...######.',
                '.....H...H...H......',
                '.....H...P...H...$..',
                'XXXXXXXXXXXXXXXXXXXX'
            ],
            [
                '....S...............',
                '....H...............',
                '$...H....$......$...',
                '###.H..#####..#####.',
                '....H..H..........H.',
                '.E..----..E.......H.',
                '###.......#####...H.',
                '......$...........H.',
                '....#####..----...H.',
                '..$...............H.',
                '.####...P....E....H.',
                '........H..#######H.',
                'XXXXXXXXXXXXXXXXXXXX'
            ]
        ];

        this.keys = {};
        this.handleKeyUpBound = this.handleKeyUp.bind(this);
        window.addEventListener('keyup', this.handleKeyUpBound);

        this.updateLayout();
        this.resetFullGame();
    }

    updateLayout() {
        const maxW = this.canvas.width - 80;
        const maxH = this.canvas.height - 140;
        this.cellSize = Math.max(22, Math.min(40, Math.floor(Math.min(maxW / this.cols, maxH / this.rows))));

        this.boardWidth = this.cols * this.cellSize;
        this.boardHeight = this.rows * this.cellSize;
        this.offsetX = Math.floor((this.canvas.width - this.boardWidth) / 2);
        this.offsetY = Math.floor((this.canvas.height - this.boardHeight) / 2) + 25;
    }

    resetFullGame() {
        this.levelIndex = 0;
        this.lives = this.maxLives;
        this.score = 0;
        this.highScore = Number(localStorage.getItem('lodeRunnerHighScore')) || 0;
        this.gameOver = false;
        this.victory = false;
        this.loadLevel(this.levelIndex);
    }

    loadLevel(idx) {
        const raw = this.levels[idx % this.levels.length];
        this.grid = new Array(this.rows);
        this.exitLadders = new Array();
        this.burnedHoles = new Array();
        this.guards = new Array();
        this.goldLeft = 0;
        this.exitRevealed = false;

        for (let r = 0; r < this.rows; r++) {
            this.grid[r] = new Array(this.cols);
            for (let c = 0; c < this.cols; c++) {
                const ch = raw[r][c];
                if (ch === 'P') {
                    this.player = {
                        x: c,
                        y: r,
                        dir: 1,
                        moveTimer: 0
                    };
                    this.grid[r][c] = '.';
                } else if (ch === 'E') {
                    this.guards.push({
                        x: c,
                        y: r,
                        spawnX: c,
                        spawnY: r,
                        moveTimer: 0,
                        trappedTimer: 0
                    });
                    this.grid[r][c] = '.';
                } else if (ch === 'S') {
                    this.exitLadders.push({
                        r: r,
                        c: c
                    });
                    this.grid[r][c] = '.';
                } else {
                    if (ch === '$')
                        this.goldLeft++;
                    this.grid[r][c] = ch;
                }
            }
        }
    }

    isSolid(r, c) {
        if (c < 0 || c >= this.cols || r < 0 || r >= this.rows)
            return true;
        const tile = this.grid[r][c];
        return tile === '#' || tile === 'X';
    }

    hasGuardAt(r, c, ignoreGuard) {
        for (let i = 0; i < this.guards.length; i++) {
            const g = this.guards[i];
            if (g !== ignoreGuard && g.x === c && g.y === r)
                return g;
        }
        return null;
    }

    canStandAt(r, c) {
        if (this.isSolid(r + 1, c))
            return true;
        if (this.grid[r + 1] && this.grid[r + 1][c] === 'H')
            return true;
        if (this.grid[r] && (this.grid[r][c] === 'H' || this.grid[r][c] === '-'))
            return true;
        if (this.hasGuardAt(r + 1, c, null))
            return true;
        return false;
    }

    dig(side) {
        const targetC = this.player.x + side;
        const targetR = this.player.y + 1;

        if (targetC < 0 || targetC >= this.cols || targetR >= this.rows)
            return;
        if (this.grid[targetR][targetC] === '#' && !this.isSolid(this.player.y, targetC)) {
            this.grid[targetR][targetC] = '.';
            this.burnedHoles.push({
                r: targetR,
                c: targetC,
                timer: 4500
            });
            if (typeof Sound !== 'undefined')
                Sound.play('open');
        }
    }

    handleKeyDown(key) {
        const k = key.toLowerCase();
        this.keys[k] = true;

        if (this.gameOver || this.victory) {
            if (k === ' ' || k === 'enter') {
                this.resetFullGame();
            }
            return;
        }

        if (k === 'z' || k === 'q' || k === 'я' || k === 'й') {
            this.dig(-1);
        } else if (k === 'x' || k === 'e' || k === 'ч' || k === 'у') {
            this.dig(1);
        }
    }

    handleKeyUp(e) {
        this.keys[e.key.toLowerCase()] = false;
    }

    handleLeftClick() {
        if (this.gameOver || this.victory) {
            this.resetFullGame();
        }
    }
    updateHoles(dt) {
        for (let i = this.burnedHoles.length - 1; i >= 0; i--) {
            const hole = this.burnedHoles[i];
            hole.timer -= dt;

            if (hole.timer <= 0) {
                this.grid[hole.r][hole.c] = '#';
                this.burnedHoles.splice(i, 1);

                // Если в яме был охранник — он замуровывается и возрождается сверху
                for (let j = 0; j < this.guards.length; j++) {
                    const g = this.guards[j];
                    if (g.x === hole.c && g.y === hole.r) {
                        g.x = g.spawnX;
                        g.y = 1;
                        g.trappedTimer = 0;
                        this.addScore(150);
                    }
                }

                // Если в яме остался игрок — теряет жизнь
                if (this.player.x === hole.c && this.player.y === hole.r) {
                    this.loseLife();
                    return;
                }
            }
        }
    }

    updatePlayer(dt) {
        this.player.moveTimer += dt;
        if (this.player.moveTimer < 115)
            return;
        this.player.moveTimer = 0;

        const px = this.player.x;
        const py = this.player.y;

        // Проверка падения
        if (!this.canStandAt(py, px)) {
            this.player.y++;
            this.checkGoldAndExit();
            return;
        }

        let dx = 0;
        let dy = 0;

        if (this.keys['arrowleft'] || this.keys['a'] || this.keys['ф'])
            dx = -1;
        else if (this.keys['arrowright'] || this.keys['d'] || this.keys['в'])
            dx = 1;
        else if (this.keys['arrowup'] || this.keys['w'] || this.keys['ц'])
            dy = -1;
        else if (this.keys['arrowdown'] || this.keys['s'] || this.keys['ы'])
            dy = 1;

        if (dx !== 0) {
            this.player.dir = dx;
            if (!this.isSolid(py, px + dx)) {
                this.player.x += dx;
            }
        } else if (dy !== 0) {
            const curTile = this.grid[py][px];
            const belowTile = this.grid[py + 1] ? this.grid[py + 1][px] : 'X';

            if (dy === -1 && curTile === 'H' && !this.isSolid(py - 1, px)) {
                this.player.y--;
            } else if (dy === 1 && (curTile === 'H' || curTile === '-' || belowTile === 'H' || !this.isSolid(py + 1, px))) {
                if (!this.isSolid(py + 1, px)) {
                    this.player.y++;
                }
            }
        }

        this.checkGoldAndExit();
    }

    checkGoldAndExit() {
        const px = this.player.x;
        const py = this.player.y;

        if (this.grid[py][px] === '$') {
            this.grid[py][px] = '.';
            this.goldLeft--;
            this.addScore(100);
            if (typeof Sound !== 'undefined')
                Sound.play('eat');

            if (this.goldLeft <= 0 && !this.exitRevealed) {
                this.exitRevealed = true;
                for (let i = 0; i < this.exitLadders.length; i++) {
                    const el = this.exitLadders[i];
                    this.grid[el.r][el.c] = 'H';
                }
                if (typeof Sound !== 'undefined')
                    Sound.play('win');
            }
        }

        // Выход на самый верхний ряд после сбора всего золота
        if (this.exitRevealed && py === 0) {
            this.addScore(500);
            if (typeof Sound !== 'undefined')
                Sound.play('win');

            if (this.levelIndex + 1 < this.levels.length) {
                this.levelIndex++;
                this.loadLevel(this.levelIndex);
            } else {
                this.victory = true;
            }
        }
    }

    updateGuards(dt) {
        for (let i = 0; i < this.guards.length; i++) {
            const g = this.guards[i];

            // Проверяем, сидит ли охранник в прожжённой яме
            let inHole = false;
            for (let h = 0; h < this.burnedHoles.length; h++) {
                if (this.burnedHoles[h].c === g.x && this.burnedHoles[h].r === g.y) {
                    inHole = true;
                    break;
                }
            }

            if (inHole) {
                g.trappedTimer += dt;
                if (g.trappedTimer >= 2600) {
                    // Выбирается из ямы вверх и в сторону игрока
                    g.trappedTimer = 0;
                    const stepDir = this.player.x >= g.x ? 1 : -1;
                    if (!this.isSolid(g.y - 1, g.x) && !this.isSolid(g.y - 1, g.x + stepDir)) {
                        g.y--;
                        g.x += stepDir;
                    } else if (!this.isSolid(g.y - 1, g.x)) {
                        g.y--;
                    }
                }
                continue;
            }

            g.moveTimer += dt;
            if (g.moveTimer < 230)
                continue;
            g.moveTimer = 0;

            // Падение охранника (если не над другой головой)
            if (!this.canStandAt(g.y, g.x)) {
                g.y++;
                continue;
            }

            // Простой ИИ преследования игрока по этажам и лестницам
            let moved = false;
            const curTile = this.grid[g.y][g.x];
            const belowTile = this.grid[g.y + 1] ? this.grid[g.y + 1][g.x] : 'X';

            if (this.player.y < g.y && curTile === 'H' && !this.isSolid(g.y - 1, g.x) && !this.hasGuardAt(g.y - 1, g.x, g)) {
                g.y--;
                moved = true;
            } else if (this.player.y > g.y && (curTile === 'H' || belowTile === 'H' || curTile === '-') && !this.isSolid(g.y + 1, g.x) && !this.hasGuardAt(g.y + 1, g.x, g)) {
                g.y++;
                moved = true;
            }

            if (!moved && this.player.x !== g.x) {
                const dir = this.player.x > g.x ? 1 : -1;
                if (!this.isSolid(g.y, g.x + dir) && !this.hasGuardAt(g.y, g.x + dir, g)) {
                    g.x += dir;
                }
            }
        }
    }

    checkGuardCollision() {
        for (let i = 0; i < this.guards.length; i++) {
            const g = this.guards[i];
            if (g.x === this.player.x && g.y === this.player.y) {
                // Если охранник в яме — по его голове можно безопасно пройти
                let inHole = false;
                for (let h = 0; h < this.burnedHoles.length; h++) {
                    if (this.burnedHoles[h].c === g.x && this.burnedHoles[h].r === g.y) {
                        inHole = true;
                        break;
                    }
                }
                if (!inHole) {
                    this.loseLife();
                    return;
                }
            }
        }
    }

    loseLife() {
        if (typeof Sound !== 'undefined')
            Sound.play('boom');
        this.lives--;
        if (this.lives <= 0) {
            this.gameOver = true;
        } else {
            this.loadLevel(this.levelIndex);
        }
    }

    addScore(pts) {
        this.score += pts;
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('lodeRunnerHighScore', this.highScore);
        }
    }

    draw(theme, timestamp) {
        timestamp = timestamp || performance.now();
        if (!this.lastTime)
            this.lastTime = timestamp;
        const dt = Math.min(50, timestamp - this.lastTime);
        this.lastTime = timestamp;

        if (!this.gameOver && !this.victory) {
            this.updateHoles(dt);
            this.updatePlayer(dt);
            this.updateGuards(dt);
            this.checkGuardCollision();
        }

        const ctx = this.ctx;

        // Верхняя панель статуса
        ctx.fillStyle = theme.text;
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(
            '🏃 Ур. ' + (this.levelIndex + 1) + '/' + this.levels.length +
            '   ❤️ ' + this.lives +
            '   💰 ' + this.score +
            '   🏆 ' + this.highScore,
            this.offsetX,
            this.offsetY - 15);

        ctx.textAlign = 'right';
        ctx.fillStyle = theme.subtext;
        ctx.font = '13px sans-serif';
        ctx.fillText('WASD — бег | Z/X — копать | Esc — меню', this.offsetX + this.boardWidth, this.offsetY - 15);

        // Фон игрового поля
        ctx.fillStyle = theme.isDark ? '#0b1120' : '#1e293b';
        ctx.fillRect(this.offsetX, this.offsetY, this.boardWidth, this.boardHeight);

        // Отрисовка тайлов уровня
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                const tile = this.grid[r][c];
                const x = this.offsetX + c * this.cellSize;
                const y = this.offsetY + r * this.cellSize;
                const s = this.cellSize;

                if (tile === '#') {
                    ctx.fillStyle = '#b45309';
                    ctx.fillRect(x + 1, y + 1, s - 2, s - 2);
                    ctx.fillStyle = '#92400e';
                    ctx.fillRect(x + 1, y + Math.floor(s / 2), s - 2, 2);
                } else if (tile === 'X') {
                    ctx.fillStyle = '#475569';
                    ctx.fillRect(x, y, s, s);
                } else if (tile === 'H') {
                    ctx.fillStyle = '#eab308';
                    ctx.fillRect(x + Math.floor(s * 0.2), y, 3, s);
                    ctx.fillRect(x + Math.floor(s * 0.8) - 3, y, 3, s);
                    for (let ry = 4; ry < s; ry += 8) {
                        ctx.fillRect(x + Math.floor(s * 0.2), y + ry, Math.floor(s * 0.6), 2);
                    }
                } else if (tile === '-') {
                    ctx.fillStyle = '#94a3b8';
                    ctx.fillRect(x, y + 4, s, 3);
                } else if (tile === '$') {
                    ctx.fillStyle = '#facc15';
                    ctx.beginPath();
                    ctx.arc(x + s / 2, y + s * 0.6, s * 0.25, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        }

        // Охранники
        for (let i = 0; i < this.guards.length; i++) {
            const g = this.guards[i];
            const gx = this.offsetX + g.x * this.cellSize + this.cellSize / 2;
            const gy = this.offsetY + g.y * this.cellSize + this.cellSize / 2;
            ctx.fillStyle = '#ef4444';
            ctx.beginPath();
            ctx.arc(gx, gy, this.cellSize * 0.34, 0, Math.PI * 2);
            ctx.fill();
        }

        // Игрок
        const px = this.offsetX + this.player.x * this.cellSize + this.cellSize / 2;
        const py = this.offsetY + this.player.y * this.cellSize + this.cellSize / 2;
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(px, py, this.cellSize * 0.36, 0, Math.PI * 2);
        ctx.fill();

        if (this.gameOver) {
            this.drawOverlay(
                'Жизни закончились! Счёт: ' + this.score,
                'Нажмите Пробел или кликните, чтобы начать заново',
                '#f87171');
        }

        if (this.victory) {
            this.drawOverlay(
                'Победа! Все уровни пройдены! Счёт: ' + this.score,
                'Нажмите Пробел или кликните, чтобы сыграть снова',
                '#4ade80');
        }
    }

    drawOverlay(title, subtitle, titleColor) {
        const ctx = this.ctx;
        const boxW = 440;
        const boxH = 90;
        const boxX = (this.canvas.width - boxW) / 2;
        const boxY = (this.canvas.height - boxH) / 2;

        ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
        ctx.fillRect(boxX, boxY, boxW, boxH);

        ctx.fillStyle = titleColor;
        ctx.font = 'bold 20px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(title, this.canvas.width / 2, boxY + 36);

        ctx.fillStyle = '#cbd5e1';
        ctx.font = '14px sans-serif';
        ctx.fillText(subtitle, this.canvas.width / 2, boxY + 66);
    }

	destroy() {
	    if (this.handleKeyUpBound) {
	        window.removeEventListener('keyup', this.handleKeyUpBound);
	    }
	}
}

registerGame({
    id: 'loderunner',
    title: '🏃 Lode Runner',
    config: {
        lives: 3
    },
    presets: [{
            label: 'Хардкор (1 жизнь)',
            values: {
                lives: 1
            }
        }, {
            label: 'Стандарт (3 жизни)',
            values: {
                lives: 3
            }
        }, {
            label: 'Запас (5 жизней)',
            values: {
                lives: 5
            }
        }
    ],
    settingsFields: [{
            key: 'lives',
            label: 'Количество жизней:',
            min: 1,
            max: 9
        }
    ],
    getSummary: function (cfg) {
        return 'Жизней на старт: ' + cfg.lives;
    },
    getRecord: function () {
        const best = Number(localStorage.getItem('lodeRunnerHighScore')) || 0;
        return 'Рекорд: ' + best;
    },
    resetRecord: function () {
        localStorage.removeItem('lodeRunnerHighScore');
    },
    create: function (canvas, ctx, onExit, cfg) {
        return new LodeRunnerGame(canvas, ctx, onExit, cfg);
    }
});
