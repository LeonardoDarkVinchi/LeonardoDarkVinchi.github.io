class ColorLinesGame {
    constructor(canvas, ctx, onExit, config) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.onExit = onExit;

        this.gridSize = (config && config.gridSize) ? config.gridSize : 9;
        this.colorsCount = (config && config.colorsCount) ? config.colorsCount : 7;
        this.spawnCount = (config && config.spawnCount) ? config.spawnCount : 3;
        this.vsAI = config ? (config.vsAI === 1) : false;
        this.animationsEnabled = config ? (config.animations !== 0) : true;
        this.lineLength = 5;

        this.palette = [{
                main: '#ef4444',
                light: '#fca5a5',
                dark: '#991b1b'
            }, {
                main: '#3b82f6',
                light: '#93c5fd',
                dark: '#1e40af'
            }, {
                main: '#22c55e',
                light: '#86efac',
                dark: '#166534'
            }, {
                main: '#eab308',
                light: '#fef08a',
                dark: '#854d0e'
            }, {
                main: '#a855f7',
                light: '#d8b4fe',
                dark: '#6b21a8'
            }, {
                main: '#06b6d4',
                light: '#a5f3fc',
                dark: '#155e75'
            }, {
                main: '#f97316',
                light: '#fdba74',
                dark: '#9a3412'
            }, {
                main: '#ec4899',
                light: '#f9a8d4',
                dark: '#9d174d'
            }, {
                main: '#10b981',
                light: '#6ee7b7',
                dark: '#065f46'
            }
        ];

        this.recordKey = 'linesBest_' + this.gridSize + '_' + this.colorsCount + (this.vsAI ? '_ai' : '');
        this.bestScore = parseInt(localStorage.getItem(this.recordKey) || '0', 10);
        this.aiWins = parseInt(localStorage.getItem('linesAiWins') || '0', 10);

        this.buttons = [];
        this.updateLayout();
        this.resetGame();
    }

    updateLayout() {
        const topSpace = 155;
        const bottomSpace = 85;
        const availH = Math.max(240, this.canvas.height - topSpace - bottomSpace);
        const availW = Math.max(240, this.canvas.width - 40);
        const maxBoardPx = Math.min(availW, availH, 540);

        this.cellSize = Math.floor(maxBoardPx / this.gridSize);
        this.boardPx = this.cellSize * this.gridSize;
        this.boardX = Math.floor((this.canvas.width - this.boardPx) / 2);
        this.boardY = Math.floor(topSpace + (availH - this.boardPx) / 2);
    }

    resetGame() {
        this.grid = [];
        for (let r = 0; r < this.gridSize; r++) {
            this.grid.push(new Array(this.gridSize).fill(-1));
        }

        this.score = 0;
        this.aiScore = 0;
        this.turn = 'player';
        this.aiThinkTimer = 0;
        this.selected = null;
        this.movingAnim = null;
        this.spawnAnims = [];
        this.popAnims = [];
        this.blockedCell = null;
        this.isGameOver = false;

        this.nextColors = this.generateNextColors();
        this.spawnBalls(this.nextColors, false, 'player');
        this.nextColors = this.generateNextColors();
    }

    generateNextColors() {
        const arr = [];
        for (let i = 0; i < this.spawnCount; i++) {
            arr.push(Math.floor(Math.random() * this.colorsCount));
        }
        return arr;
    }

    getEmptyCells() {
        const empty = [];
        for (let r = 0; r < this.gridSize; r++) {
            for (let c = 0; c < this.gridSize; c++) {
                if (this.grid[r][c] === -1)
                    empty.push({
                        r: r,
                        c: c
                    });
            }
        }
        return empty;
    }

    spawnBalls(colors, checkLinesAfter, owner) {
        for (let i = 0; i < colors.length; i++) {
            const empty = this.getEmptyCells();
            if (empty.length === 0)
                break;

            const pick = empty[Math.floor(Math.random() * empty.length)];
            this.grid[pick.r][pick.c] = colors[i];

            if (this.animationsEnabled) {
                this.spawnAnims.push({
                    r: pick.r,
                    c: pick.c,
                    progress: 0
                });
            }
        }

        if (checkLinesAfter) {
            this.checkAndClearLines(owner);
        }

        if (this.getEmptyCells().length === 0) {
            this.finishMatch();
        }
    }

    finishMatch() {
        if (this.isGameOver)
            return;
        this.isGameOver = true;

        if (this.vsAI && this.score > this.aiScore) {
            this.aiWins++;
            localStorage.setItem('linesAiWins', String(this.aiWins));
        }

        if (typeof Sound !== 'undefined') {
            const won = !this.vsAI || this.score >= this.aiScore;
            Sound.play(won ? 'win' : 'boom');
        }
    }

    findPath(startR, startC, endR, endC) {
        const visited = [];
        const parent = [];
        for (let r = 0; r < this.gridSize; r++) {
            visited.push(new Array(this.gridSize).fill(false));
            parent.push(new Array(this.gridSize).fill(null));
        }

        const queue = [{
                r: startR,
                c: startC
            }
        ];
        visited[startR][startC] = true;
        const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];

        while (queue.length > 0) {
            const curr = queue.shift();
            if (curr.r === endR && curr.c === endC) {
                const path = [];
                let trace = curr;
                while (trace) {
                    path.unshift(trace);
                    trace = parent[trace.r][trace.c];
                }
                return path;
            }

            for (let d = 0; d < dirs.length; d++) {
                const nr = curr.r + dirs[d][0];
                const nc = curr.c + dirs[d][1];
                if (nr >= 0 && nr < this.gridSize && nc >= 0 && nc < this.gridSize) {
                    if (!visited[nr][nc] && this.grid[nr][nc] === -1) {
                        visited[nr][nc] = true;
                        parent[nr][nc] = curr;
                        queue.push({
                            r: nr,
                            c: nc
                        });
                    }
                }
            }
        }
        return null;
    }

    makeAIMove() {
        const balls = [];
        for (let r = 0; r < this.gridSize; r++) {
            for (let c = 0; c < this.gridSize; c++) {
                if (this.grid[r][c] !== -1) {
                    balls.push({
                        r: r,
                        c: c,
                        color: this.grid[r][c]
                    });
                }
            }
        }

        if (balls.length === 0)
            return;

        let bestMove = null;
        let bestScore = -9999;
        const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];

        for (let b = 0; b < balls.length; b++) {
            const ball = balls[b];
            const reachable = this.getAllReachable(ball.r, ball.c);

            for (let i = 0; i < reachable.length; i++) {
                const target = reachable[i];

                this.grid[ball.r][ball.c] = -1;
                this.grid[target.r][target.c] = ball.color;

                let moveEval = 0;
                for (let d = 0; d < dirs.length; d++) {
                    let count = 1;
                    for (let sign = -1; sign <= 1; sign += 2) {
                        let nr = target.r + dirs[d][0] * sign;
                        let nc = target.c + dirs[d][1] * sign;
                        while (nr >= 0 && nr < this.gridSize && nc >= 0 && nc < this.gridSize && this.grid[nr][nc] === ball.color) {
                            count++;
                            nr += dirs[d][0] * sign;
                            nc += dirs[d][1] * sign;
                        }
                    }
                    if (count >= this.lineLength)
                        moveEval += 1000 + count * 100;
                    else if (count === 4)
                        moveEval += 120;
                    else if (count === 3)
                        moveEval += 35;
                    else if (count === 2)
                        moveEval += 8;
                }

                moveEval += Math.random() * 5;

                this.grid[target.r][target.c] = -1;
                this.grid[ball.r][ball.c] = ball.color;

                if (moveEval > bestScore) {
                    bestScore = moveEval;
                    bestMove = {
                        fromR: ball.r,
                        fromC: ball.c,
                        toR: target.r,
                        toC: target.c,
                        color: ball.color
                    };
                }
            }
        }

        if (bestMove) {
            const path = this.findPath(bestMove.fromR, bestMove.fromC, bestMove.toR, bestMove.toC);
            if (path && path.length > 1) {
                this.startBallMove(bestMove.fromR, bestMove.fromC, path, bestMove.color, 'ai');
                return;
            }
        }

        this.finishMatch();
    }

    startBallMove(fromR, fromC, path, color, owner) {
        this.grid[fromR][fromC] = -1;
        this.selected = null;

        if (!this.animationsEnabled) {
            const dest = path[path.length - 1];
            this.completeBallMove(dest, color, owner);
            return;
        }

        // 95 мс на каждую клетку пути — шарик катится плавно и не носится по полю
        const totalDuration = Math.max(220, (path.length - 1) * 95);
        this.movingAnim = {
            color: color,
            path: path,
            elapsed: 0,
            duration: totalDuration,
            owner: owner
        };
    }

    completeBallMove(dest, color, owner) {
        this.grid[dest.r][dest.c] = color;
        this.movingAnim = null;

        const cleared = this.checkAndClearLines(owner);
        if (!cleared) {
            this.spawnBalls(this.nextColors, true, owner);
            this.nextColors = this.generateNextColors();

            if (this.vsAI && !this.isGameOver) {
                if (owner === 'player') {
                    this.turn = 'ai';
                    this.aiThinkTimer = this.animationsEnabled ? 420 : 180;
                } else {
                    this.turn = 'player';
                }
            }
        } else if (this.vsAI && owner === 'ai' && !this.isGameOver) {
            this.aiThinkTimer = this.animationsEnabled ? 480 : 200;
        }
    }

    getAllReachable(startR, startC) {
        const visited = [];
        for (let r = 0; r < this.gridSize; r++)
            visited.push(new Array(this.gridSize).fill(false));
        const queue = [{
                r: startR,
                c: startC
            }
        ];
        visited[startR][startC] = true;
        const res = [];
        const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];

        while (queue.length > 0) {
            const curr = queue.shift();
            if (curr.r !== startR || curr.c !== startC)
                res.push(curr);

            for (let d = 0; d < dirs.length; d++) {
                const nr = curr.r + dirs[d][0];
                const nc = curr.c + dirs[d][1];
                if (nr >= 0 && nr < this.gridSize && nc >= 0 && nc < this.gridSize) {
                    if (!visited[nr][nc] && this.grid[nr][nc] === -1) {
                        visited[nr][nc] = true;
                        queue.push({
                            r: nr,
                            c: nc
                        });
                    }
                }
            }
        }
        return res;
    }

    checkAndClearLines(owner) {
        const toRemove = {};
        const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];

        for (let r = 0; r < this.gridSize; r++) {
            for (let c = 0; c < this.gridSize; c++) {
                const color = this.grid[r][c];
                if (color === -1)
                    continue;

                for (let d = 0; d < dirs.length; d++) {
                    const dr = dirs[d][0];
                    const dc = dirs[d][1];
                    const line = [{
                            r: r,
                            c: c
                        }
                    ];

                    let nr = r + dr;
                    let nc = c + dc;
                    while (nr >= 0 && nr < this.gridSize && nc >= 0 && nc < this.gridSize && this.grid[nr][nc] === color) {
                        line.push({
                            r: nr,
                            c: nc
                        });
                        nr += dr;
                        nc += dc;
                    }

                    if (line.length >= this.lineLength) {
                        for (let k = 0; k < line.length; k++) {
                            toRemove[line[k].r + ',' + line[k].c] = line[k];
                        }
                    }
                }
            }
        }

        const keys = Object.keys(toRemove);
        if (keys.length === 0)
            return false;
        for (let i = 0; i < keys.length; i++) {
            const cell = toRemove[keys[i]];
            if (this.animationsEnabled) {
                this.popAnims.push({
                    r: cell.r,
                    c: cell.c,
                    color: this.grid[cell.r][cell.c],
                    timer: 280
                });
            }
            this.grid[cell.r][cell.c] = -1;
        }
        const gained = keys.length * 2 + Math.max(0, keys.length - 5) * 3;
        if (owner === 'ai') {
            this.aiScore += gained;
        } else {
            this.score += gained;
            if (this.score > this.bestScore) {
                this.bestScore = this.score;
                localStorage.setItem(this.recordKey, String(this.bestScore));
            }
        }
        if (typeof Sound !== 'undefined')
            Sound.play('eat');
        return true;
    }
    handleLeftClick(mx, my) {
        for (let i = 0; i < this.buttons.length; i++) {
            const b = this.buttons[i];
            if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) {
                if (typeof Sound !== 'undefined')
                    Sound.play('click');
                b.onClick();
                return;
            }
        }
        if (this.isGameOver || this.movingAnim || (this.vsAI && this.turn === 'ai'))
            return;
        const c = Math.floor((mx - this.boardX) / this.cellSize);
        const r = Math.floor((my - this.boardY) / this.cellSize);
        if (r < 0 || r >= this.gridSize || c < 0 || c >= this.gridSize)
            return;
        const clickedColor = this.grid[r][c];
        if (clickedColor !== -1) {
            this.selected = {
                r: r,
                c: c
            };
            if (typeof Sound !== 'undefined')
                Sound.play('open');
            return;
        }
        if (this.selected) {
            const path = this.findPath(this.selected.r, this.selected.c, r, c);
            if (path && path.length > 1) {
                const ballColor = this.grid[this.selected.r][this.selected.c];
                this.startBallMove(this.selected.r, this.selected.c, path, ballColor, 'player');
            } else {
                if (this.animationsEnabled) {
                    this.blockedCell = {
                        r: r,
                        c: c,
                        timer: 240
                    };
                }
                if (typeof Sound !== 'undefined')
                    Sound.play('flag');
            }
        }
    }
    handleKeyDown(key) {
        if (key.toLowerCase() === 'r' || key.toLowerCase() === 'к') {
            this.resetGame();
        }
    }
    drawBall(cx, cy, radius, colorIdx, scale) {
        const ctx = this.ctx;
        const pal = this.palette[colorIdx % this.palette.length];
        const r = Math.max(2, radius * (scale || 1));
        ctx.fillStyle = 'rgba(2, 6, 23, 0.35)';
        ctx.beginPath();
        ctx.arc(cx + 2, cy + 3, r, 0, Math.PI * 2);
        ctx.fill();
        const grad = ctx.createRadialGradient(cx - r * 0.32, cy - r * 0.32, r * 0.1, cx, cy, r);
        grad.addColorStop(0, pal.light);
        grad.addColorStop(0.45, pal.main);
        grad.addColorStop(1, pal.dark);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.beginPath();
        ctx.arc(cx - r * 0.3, cy - r * 0.3, r * 0.22, 0, Math.PI * 2);
        ctx.fill();
    }
    draw(theme, timestamp) {
        timestamp = timestamp || performance.now();
        if (!this.lastTime)
            this.lastTime = timestamp;
        const dt = Math.min(50, timestamp - this.lastTime);
        this.lastTime = timestamp;
        const ctx = this.ctx;
        const cx = this.canvas.width / 2;
        this.buttons = [];
        if (this.vsAI && this.turn === 'ai' && !this.movingAnim && !this.isGameOver) {
            this.aiThinkTimer -= dt;
            if (this.aiThinkTimer <= 0) {
                this.makeAIMove();
            }
        }
        // Сверхплавная анимация перемещения по кривой easeInOut
        if (this.movingAnim) {
            this.movingAnim.elapsed += dt;
            if (this.movingAnim.elapsed >= this.movingAnim.duration) {
                const dest = this.movingAnim.path[this.movingAnim.path.length - 1];
                this.completeBallMove(dest, this.movingAnim.color, this.movingAnim.owner);
            }
        }
        for (let i = this.spawnAnims.length - 1; i >= 0; i--) {
            this.spawnAnims[i].progress += dt / 220;
            if (this.spawnAnims[i].progress >= 1)
                this.spawnAnims.splice(i, 1);
        }
        for (let i = this.popAnims.length - 1; i >= 0; i--) {
            this.popAnims[i].timer -= dt;
            if (this.popAnims[i].timer <= 0)
                this.popAnims.splice(i, 1);
        }
        if (this.blockedCell) {
            this.blockedCell.timer -= dt;
            if (this.blockedCell.timer <= 0)
                this.blockedCell = null;
        }
        ctx.fillStyle = theme.text;
        ctx.font = 'bold 26px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(this.vsAI ? '🔮 Цветные линии: Дуэль с ИИ' : '🔮 Цветные линии', cx, 42);
        if (this.vsAI) {
            const turnText = this.turn === 'player' ? '🟢 ВАШ ХОД' : '🤖 ХОД ИИ...';
            ctx.fillStyle = this.turn === 'player' ? '#22c55e' : '#f59e0b';
            ctx.font = 'bold 15px sans-serif';
            ctx.fillText('Вы: ' + this.score + '  |  ИИ: ' + this.aiScore + '  |  Побед: ' + this.aiWins + '  |  ' + turnText, cx, 72);
        } else {
            ctx.fillStyle = theme.subtext;
            ctx.font = 'bold 15px sans-serif';
            ctx.fillText('Счёт: ' + this.score + '   |   Рекорд: ' + this.bestScore, cx, 72);
        }
        const previewW = 84 + this.nextColors.length * 34;
        const previewH = 38;
        const previewX = cx - previewW / 2;
        const previewY = 88;

        ctx.fillStyle = theme.cardBg;
        ctx.fillRect(previewX, previewY, previewW, previewH);
        ctx.strokeStyle = theme.border;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(previewX, previewY, previewW, previewH);

        ctx.fillStyle = theme.subtext;
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText('След.:', previewX + 12, previewY + previewH / 2);

        for (let i = 0; i < this.nextColors.length; i++) {
            this.drawBall(previewX + 70 + i * 34, previewY + previewH / 2, 11, this.nextColors[i], 1);
        }
        ctx.textBaseline = 'alphabetic';

        ctx.fillStyle = theme.cardBg;
        ctx.fillRect(this.boardX - 6, this.boardY - 6, this.boardPx + 12, this.boardPx + 12);
        ctx.strokeStyle = this.vsAI && this.turn === 'ai' ? '#f59e0b' : theme.border;
        ctx.lineWidth = 2;
        ctx.strokeRect(this.boardX - 6, this.boardY - 6, this.boardPx + 12, this.boardPx + 12);
        const ballRadius = this.cellSize * 0.37;
        for (let r = 0; r < this.gridSize; r++) {
            for (let c = 0; c < this.gridSize; c++) {
                const x = this.boardX + c * this.cellSize;
                const y = this.boardY + r * this.cellSize;
                const isAlt = (r + c) % 2 === 1;
                ctx.fillStyle = isAlt ? theme.cellOpen : theme.cellClosed;
                ctx.fillRect(x + 1, y + 1, this.cellSize - 2, this.cellSize - 2);
                if (this.blockedCell && this.blockedCell.r === r && this.blockedCell.c === c) {
                    ctx.fillStyle = 'rgba(239, 68, 68, 0.45)';
                    ctx.fillRect(x + 1, y + 1, this.cellSize - 2, this.cellSize - 2);
                }
                const color = this.grid[r][c];
                if (color !== -1) {
                    const isSelected = this.selected && this.selected.r === r && this.selected.c === c;
                    const bounceY = (isSelected && this.animationsEnabled)
                     ? -Math.abs(Math.sin(timestamp * 0.006)) * 5.5
                     : 0;
                    let spawnScale = 1;
                    for (let s = 0; s < this.spawnAnims.length; s++) {
                        if (this.spawnAnims[s].r === r && this.spawnAnims[s].c === c) {
                            const t = Math.min(1, this.spawnAnims[s].progress);
                            // Плавное пружинящее появление (easeOutBack)
                            spawnScale = 1 + 0.18 * Math.sin(t * Math.PI) * (1 - t) - Math.pow(1 - t, 3);
                            break;
                        }
                    }
                    if (isSelected) {
                        ctx.strokeStyle = '#facc15';
                        ctx.lineWidth = 2.5;
                        ctx.strokeRect(x + 2, y + 2, this.cellSize - 4, this.cellSize - 4);
                    }
                    this.drawBall(
                        x + this.cellSize / 2,
                        y + this.cellSize / 2 + bounceY,
                        ballRadius,
                        color,
                        Math.max(0.1, spawnScale));
                }
            }
        }
        if (this.movingAnim) {
            const rawT = Math.min(1, this.movingAnim.elapsed / this.movingAnim.duration);
            // Плавная S-кривая скорости (easeInOutSine)
            const smoothT =  - (Math.cos(Math.PI * rawT) - 1) / 2;
            const maxSeg = this.movingAnim.path.length - 1;
            const exactPos = smoothT * maxSeg;
            const segIdx = Math.min(maxSeg - 1, Math.floor(exactPos));
            const localT = exactPos - segIdx;
            const p1 = this.movingAnim.path[segIdx];
            const p2 = this.movingAnim.path[segIdx + 1];
            if (p1 && p2) {
                const interpR = p1.r + (p2.r - p1.r) * localT;
                const interpC = p1.c + (p2.c - p1.c) * localT;
                const mx = this.boardX + (interpC + 0.5) * this.cellSize;
                const my = this.boardY + (interpR + 0.5) * this.cellSize;
                this.drawBall(mx, my, ballRadius, this.movingAnim.color, 1.06);
            }
        }
        for (let i = 0; i < this.popAnims.length; i++) {
            const pop = this.popAnims[i];
            const ratio = Math.max(0, pop.timer / 280);
            const px = this.boardX + (pop.c + 0.5) * this.cellSize;
            const py = this.boardY + (pop.r + 0.5) * this.cellSize;
            ctx.globalAlpha = ratio;
            this.drawBall(px, py, ballRadius, pop.color, 1 + (1 - ratio) * 0.45);
            ctx.globalAlpha = 1;
        }
        const footerY = this.boardY + this.boardPx + 22;
        ctx.fillStyle = theme.btnBg;
        ctx.fillRect(cx - 175, footerY, 165, 42);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 15px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🔄 Новая игра', cx - 92, footerY + 21);
        this.buttons.push({
            x: cx - 175,
            y: footerY,
            w: 165,
            h: 42,
            onClick: () => {
                this.resetGame();
            }
        });
        ctx.fillStyle = theme.secBtnBg;
        ctx.fillRect(cx + 10, footerY, 165, 42);
        ctx.fillStyle = theme.secBtnText;
        ctx.fillText('← В меню', cx + 92, footerY + 21);
        ctx.textBaseline = 'alphabetic';
        this.buttons.push({
            x: cx + 10,
            y: footerY,
            w: 165,
            h: 42,
            onClick: () => {
                if (typeof this.onExit === 'function')
                    this.onExit();
            }
        });
        if (this.isGameOver) {
            ctx.fillStyle = 'rgba(2, 6, 23, 0.82)';
            ctx.fillRect(this.boardX, this.boardY, this.boardPx, this.boardPx);
            let endTitle = 'Поле заполнено!';
            let titleCol = '#f87171';
            if (this.vsAI) {
                if (this.score > this.aiScore) {
                    endTitle = '🏆 Победа над ИИ!';
                    titleCol = '#4ade80';
                } else if (this.score < this.aiScore) {
                    endTitle = '🤖 ИИ победил!';
                    titleCol = '#f87171';
                } else {
                    endTitle = '🤝 Ничья!';
                    titleCol = '#facc15';
                }
            }
            ctx.fillStyle = titleCol;
            ctx.font = 'bold 30px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(endTitle, cx, this.boardY + this.boardPx / 2 - 28);
            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 18px sans-serif';
            const scoreInfo = this.vsAI
                 ? ('Вы: ' + this.score + '  —  ИИ: ' + this.aiScore)
                 : ('Ваш счёт: ' + this.score);
            ctx.fillText(scoreInfo, cx, this.boardY + this.boardPx / 2 + 12);
            ctx.fillStyle = '#3b82f6';
            ctx.fillRect(cx - 100, this.boardY + this.boardPx / 2 + 38, 200, 42);
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 15px sans-serif';
            ctx.textBaseline = 'middle';
            ctx.fillText('Сыграть ещё раз', cx, this.boardY + this.boardPx / 2 + 59);
            ctx.textBaseline = 'alphabetic';
            this.buttons.push({
                x: cx - 100,
                y: this.boardY + this.boardPx / 2 + 38,
                w: 200,
                h: 42,
                onClick: () => {
                    this.resetGame();
                }
            });
        }
    }
}
registerGame({
    id: 'color_lines',
    title: '🔮 Цветные линии',
    config: {
        gridSize: 9,
        colorsCount: 7,
        spawnCount: 3,
        vsAI: 0,
        animations: 1
    },
    presets: [{
            label: 'Лёгкий (7×7)',
            values: {
                gridSize: 7,
                colorsCount: 5,
                spawnCount: 2,
                vsAI: 0
            }
        }, {
            label: 'Классика (9×9)',
            values: {
                gridSize: 9,
                colorsCount: 7,
                spawnCount: 3,
                vsAI: 0
            }
        }, {
            label: '🤖 Дуэль с ИИ',
            values: {
                gridSize: 9,
                colorsCount: 6,
                spawnCount: 3,
                vsAI: 1
            }
        }
    ],
    settingsFields: [{
            key: 'gridSize',
            label: 'Размер поля',
            min: 7,
            max: 12
        }, {
            key: 'colorsCount',
            label: 'Количество цветов',
            min: 1,
            max: 9
        }, {
            key: 'spawnCount',
            label: 'Шаров за ход',
            min: 1,
            max: 9
        }, {
            key: 'vsAI',
            label: 'Режим игры',
            type: 'toggle',
            offLabel: 'Соло',
            onLabel: 'Против ИИ'
        }, {
            key: 'animations',
            label: 'Анимации',
            type: 'toggle',
            offLabel: 'Выкл',
            onLabel: 'Вкл'
        }
    ],
    getSummary: function (cfg) {
        const modeStr = cfg.vsAI === 1 ? 'Дуэль с ИИ' : 'Одиночная игра';
        return modeStr + ' | Поле ' + cfg.gridSize + '×' + cfg.gridSize + ', цв: ' + cfg.colorsCount + ', за ход: +' + (cfg.spawnCount || 3);
    },
    getRecord: function () {
        const solo = localStorage.getItem('linesBest_9_7') || '0';
        const wins = localStorage.getItem('linesAiWins') || '0';
        return 'Соло: ' + solo + ' | Побед над ИИ: ' + wins;
    },
    resetRecord: function () {
        Object.keys(localStorage).forEach(function (k) {
            if (k.startsWith('linesBest_') || k === 'linesAiWins')
                localStorage.removeItem(k);
        });
    },
    create: function (canvas, ctx, onExit, config) {
        return new ColorLinesGame(canvas, ctx, onExit, config);
    }
});
