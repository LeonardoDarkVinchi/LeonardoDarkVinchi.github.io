class BattleshipGame {
    constructor(canvas, ctx, onExit, config) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.onExit = onExit;

        const cfg = config || {
            customRules: 0,
            gridSize: 10,
            s4: 1,
            s3: 2,
            s2: 3,
            s1: 4
        };
        this.gridSize = cfg.gridSize || 10;
        this.shipSizes = new Array();

        const counts = new Array({
            size: 4,
            count: cfg.s4 || 0
        }, {
            size: 3,
            count: cfg.s3 || 0
        }, {
            size: 2,
            count: cfg.s2 || 0
        }, {
            size: 1,
            count: cfg.s1 || 0
        });
        for (let i = 0; i < counts.length; i++) {
            for (let k = 0; k < counts[i].count; k++) {
                this.shipSizes.push(counts[i].size);
            }
        }
        if (this.shipSizes.length === 0) {
            this.shipSizes.push(1);
        }

        this.wins = parseInt(localStorage.getItem('battleshipWins') || '0', 10);
        this.losses = parseInt(localStorage.getItem('battleshipLosses') || '0', 10);

        this.mousePos = {
            x: 0,
            y: 0
        };
        this.buttons = [];
        this.updateLayout();
        this.resetGame();
    }

    updateLayout() {
        const topSpace = 130;
        const bottomSpace = 85;
        const availH = Math.max(220, this.canvas.height - topSpace - bottomSpace);
        const availW = Math.max(300, (this.canvas.width - 90) / 2);
        const maxBoardPx = Math.min(availW, availH, 380);

        this.cellSize = Math.max(22, Math.floor(maxBoardPx / this.gridSize));
        this.boardPx = this.cellSize * this.gridSize;

        const gap = 46;
        const totalW = this.boardPx * 2 + gap;
        this.leftBoardX = Math.floor((this.canvas.width - totalW) / 2);
        this.rightBoardX = this.leftBoardX + this.boardPx + gap;
        this.boardY = Math.floor(topSpace + (availH - this.boardPx) / 2);
    }

    createEmptyBoard() {
        const grid = [];
        for (let r = 0; r < this.gridSize; r++) {
            // 0: пусто, 1: корабль, 2: промах, 3: попадание, 4: потоплен
            grid.push(new Array(this.gridSize).fill(0));
        }
        return grid;
    }

    resetGame() {
        this.phase = 'setup';
        this.turn = 'player';
        this.winner = null;

        this.playerGrid = this.createEmptyBoard();
        this.aiGrid = this.createEmptyBoard();
        this.playerShips = [];
        this.aiShips = [];

        this.remainingShips = this.shipSizes.slice();
        this.setupHorizontal = true;
        this.aiThinkTimer = 0;
        this.effects = [];

        this.aiHits = [];
        this.aiQueue = [];

        this.randomizeFleet(this.aiGrid, this.aiShips);
    }

    canPlaceShip(grid, r, c, size, horizontal) {
        for (let i = 0; i < size; i++) {
            const nr = r + (horizontal ? 0 : i);
            const nc = c + (horizontal ? i : 0);
            if (nr < 0 || nr >= this.gridSize || nc < 0 || nc >= this.gridSize)
                return false;

            // Проверка самой клетки и всех 8 соседей (правило дистанции в 1 клетку)
            for (let dr = -1; dr <= 1; dr++) {
                for (let dc = -1; dc <= 1; dc++) {
                    const checkR = nr + dr;
                    const checkC = nc + dc;
                    if (checkR >= 0 && checkR < this.gridSize && checkC >= 0 && checkC < this.gridSize) {
                        if (grid[checkR][checkC] !== 0)
                            return false;
                    }
                }
            }
        }
        return true;
    }

    placeShip(grid, shipsList, r, c, size, horizontal) {
        const cells = [];
        for (let i = 0; i < size; i++) {
            const nr = r + (horizontal ? 0 : i);
            const nc = c + (horizontal ? i : 0);
            grid[nr][nc] = 1;
            cells.push({
                r: nr,
                c: nc
            });
        }
        shipsList.push({
            size: size,
            cells: cells,
            sunk: false
        });
    }

    randomizeFleet(grid, shipsList) {
        let bestShips = new Array();
        let bestGrid = this.createEmptyBoard();

        for (let fullTry = 0; fullTry < 40; fullTry++) {
            for (let r = 0; r < this.gridSize; r++)
                grid[r].fill(0);
            shipsList.length = 0;

            for (let s = 0; s < this.shipSizes.length; s++) {
                const size = this.shipSizes[s];
                let placed = false;
                let attempts = 0;

                while (!placed && attempts < 250) {
                    attempts++;
                    const horiz = Math.random() < 0.5;
                    const r = Math.floor(Math.random() * this.gridSize);
                    const c = Math.floor(Math.random() * this.gridSize);
                    if (this.canPlaceShip(grid, r, c, size, horiz)) {
                        this.placeShip(grid, shipsList, r, c, size, horiz);
                        placed = true;
                    }
                }
            }

            if (shipsList.length === this.shipSizes.length)
                return;

            if (shipsList.length > bestShips.length) {
                bestShips = shipsList.map(function (sh) {
                    return {
                        size: sh.size,
                        cells: sh.cells.slice(),
                        sunk: false
                    };
                });
                bestGrid = grid.map(function (row) {
                    return row.slice();
                });
            }
        }

        // Если пользователь задал больше кораблей, чем физически влезает, берём максимум возможного
        for (let r = 0; r < this.gridSize; r++)
            grid[r] = bestGrid[r].slice();
        shipsList.length = 0;
        for (let i = 0; i < bestShips.length; i++)
            shipsList.push(bestShips[i]);
        this.shipSizes = shipsList.map(function (sh) {
            return sh.size;
        });
    }

    autoSetupPlayer() {
        this.randomizeFleet(this.playerGrid, this.playerShips);
        this.remainingShips = [];
    }

    getCurrentSetupSize() {
        return this.remainingShips.length > 0 ? this.remainingShips[0] : null;
    }

    removeShipAt(r, c) {
        for (let i = 0; i < this.playerShips.length; i++) {
            const sh = this.playerShips[i];
            const hit = sh.cells.some(function (cell) {
                return cell.r === r && cell.c === c;
            });
            if (hit) {
                if (sh.cells.length > 1) {
                    this.setupHorizontal = sh.cells[0].r === sh.cells[1].r;
                }
                for (let k = 0; k < sh.cells.length; k++) {
                    this.playerGrid[sh.cells[k].r][sh.cells[k].c] = 0;
                }
                this.playerShips.splice(i, 1);
                this.remainingShips.unshift(sh.size);
                return true;
            }
        }
        return false;
    }

    startBattle() {
        if (this.playerShips.length < this.shipSizes.length)
            return;
        this.phase = 'battle';
        this.turn = 'player';
        if (typeof Sound !== 'undefined')
            Sound.play('win');
    }

    markHaloAroundSunkShip(grid, ship) {
        for (let i = 0; i < ship.cells.length; i++) {
            const cell = ship.cells[i];
            grid[cell.r][cell.c] = 4; // Потопленная палуба
            for (let dr = -1; dr <= 1; dr++) {
                for (let dc = -1; dc <= 1; dc++) {
                    const nr = cell.r + dr;
                    const nc = cell.c + dc;
                    if (nr >= 0 && nr < this.gridSize && nc >= 0 && nc < this.gridSize) {
                        if (grid[nr][nc] === 0)
                            grid[nr][nc] = 2; // Автоматический промах вокруг
                    }
                }
            }
        }
    }

    fireAt(grid, shipsList, r, c, boardX) {
        const val = grid[r][c];
        if (val >= 2)
            return null; // Сюда уже стреляли

        const fx = boardX + (c + 0.5) * this.cellSize;
        const fy = this.boardY + (r + 0.5) * this.cellSize;

        if (val === 1) {
            grid[r][c] = 3; // Попадание
            this.effects.push({
                x: fx,
                y: fy,
                color: '#ef4444',
                timer: 320
            });

            // Проверяем, потоплен ли корабль целиком
            let hitShip = null;
            for (let i = 0; i < shipsList.length; i++) {
                const sh = shipsList[i];
                if (sh.cells.some(function (cell) {
                        return cell.r === r && cell.c === c;
                    })) {
                    hitShip = sh;
                    break;
                }
            }

            let sunkNow = false;
            if (hitShip && hitShip.cells.every(function (cell) {
                    return grid[cell.r][cell.c] >= 3;
                })) {
                hitShip.sunk = true;
                sunkNow = true;
                this.markHaloAroundSunkShip(grid, hitShip);
                if (typeof Sound !== 'undefined')
                    Sound.play('boom');
            } else if (typeof Sound !== 'undefined') {
                Sound.play('eat');
            }

            const allSunk = shipsList.every(function (sh) {
                return sh.sunk;
            });
            return {
                hit: true,
                sunk: sunkNow,
                allSunk: allSunk
            };
        } else {
            grid[r][c] = 2; // Промах
            this.effects.push({
                x: fx,
                y: fy,
                color: '#38bdf8',
                timer: 260
            });
            if (typeof Sound !== 'undefined')
                Sound.play('open');
            return {
                hit: false,
                sunk: false,
                allSunk: false
            };
        }
    }

    performAIShot() {
        let target = null;

        // 1. Если есть очередь клеток для добивания раненого корабля — берём из неё
        while (this.aiQueue.length > 0) {
            const cand = this.aiQueue.shift();
            if (this.playerGrid[cand.r][cand.c] < 2) {
                target = cand;
                break;
            }
        }

        // 2. Иначе ищем цель по шахматной сетке (эффективный поиск многопалубников)
        if (!target) {
            const parityCells = [];
            const anyCells = [];
            for (let r = 0; r < this.gridSize; r++) {
                for (let c = 0; c < this.gridSize; c++) {
                    if (this.playerGrid[r][c] < 2) {
                        anyCells.push({
                            r: r,
                            c: c
                        });
                        if ((r + c) % 2 === 0)
                            parityCells.push({
                                r: r,
                                c: c
                            });
                    }
                }
            }
            const pool = parityCells.length > 0 ? parityCells : anyCells;
            if (pool.length === 0)
                return;
            target = pool[Math.floor(Math.random() * pool.length)];
        }

        const res = this.fireAt(this.playerGrid, this.playerShips, target.r, target.c, this.leftBoardX);
        if (!res)
            return;

        if (res.allSunk) {
            this.phase = 'gameover';
            this.winner = 'ai';
            this.losses++;
            localStorage.setItem('battleshipLosses', String(this.losses));
            return;
        }

        if (res.hit) {
            if (res.sunk) {
                this.aiHits = [];
                this.aiQueue = [];
            } else {
                this.aiHits.push(target);
                this.updateAITargetQueue();
            }
            // ИИ попал и стреляет ещё раз
            this.aiThinkTimer = 550;
        } else {
            this.turn = 'player';
        }
    }

    updateAITargetQueue() {
        this.aiQueue = [];
        const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];

        if (this.aiHits.length === 1) {
            const h = this.aiHits[0];
            for (let d = 0; d < dirs.length; d++) {
                const nr = h.r + dirs[d][0];
                const nc = h.c + dirs[d][1];
                if (nr >= 0 && nr < this.gridSize && nc >= 0 && nc < this.gridSize && this.playerGrid[nr][nc] < 2) {
                    this.aiQueue.push({
                        r: nr,
                        c: nc
                    });
                }
            }
        } else if (this.aiHits.length >= 2) {
            // Определяем ось корабля (горизонталь или вертикаль) и добавляем крайние точки
            const isHoriz = this.aiHits[0].r === this.aiHits[1].r;
            if (isHoriz) {
                const row = this.aiHits[0].r;
                const cols = this.aiHits.map(function (h) {
                    return h.c;
                });
                const minC = Math.min.apply(null, cols) - 1;
                const maxC = Math.max.apply(null, cols) + 1;
                if (minC >= 0 && this.playerGrid[row][minC] < 2)
                    this.aiQueue.push({
                        r: row,
                        c: minC
                    });
                if (maxC < this.gridSize && this.playerGrid[row][maxC] < 2)
                    this.aiQueue.push({
                        r: row,
                        c: maxC
                    });
            } else {
                const col = this.aiHits[0].c;
                const rows = this.aiHits.map(function (h) {
                    return h.r;
                });
                const minR = Math.min.apply(null, rows) - 1;
                const maxR = Math.max.apply(null, rows) + 1;
                if (minR >= 0 && this.playerGrid[minR][col] < 2)
                    this.aiQueue.push({
                        r: minR,
                        c: col
                    });
                if (maxR < this.gridSize && this.playerGrid[maxR][col] < 2)
                    this.aiQueue.push({
                        r: maxR,
                        c: col
                    });
            }
        }
    }
    handleMouseMove(mx, my) {
        this.mousePos.x = mx;
        this.mousePos.y = my;
    }

    handleKeyDown(key) {
        const k = key.toLowerCase();
        if (k === 'r' || k === 'к') {
            if (this.phase === 'setup') {
                this.setupHorizontal = !this.setupHorizontal;
                if (typeof Sound !== 'undefined')
                    Sound.play('open');
            }
        }
    }

    handleRightClick(mx, my) {
        if (this.phase === 'setup') {
            this.setupHorizontal = !this.setupHorizontal;
            if (typeof Sound !== 'undefined')
                Sound.play('open');
        }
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

        if (this.phase === 'setup') {
            const c = Math.floor((mx - this.leftBoardX) / this.cellSize);
            const r = Math.floor((my - this.boardY) / this.cellSize);
            if (r < 0 || r >= this.gridSize || c < 0 || c >= this.gridSize)
                return;

            const currentSize = this.getCurrentSetupSize();

            if (currentSize === null && this.playerGrid[r][c] === 1) {
                if (this.removeShipAt(r, c) && typeof Sound !== 'undefined') {
                    Sound.play('open');
                }
                return;
            }

            if (currentSize !== null) {
                if (this.canPlaceShip(this.playerGrid, r, c, currentSize, this.setupHorizontal)) {
                    this.placeShip(this.playerGrid, this.playerShips, r, c, currentSize, this.setupHorizontal);
                    this.remainingShips.shift();
                    if (typeof Sound !== 'undefined')
                        Sound.play('open');
                } else if (typeof Sound !== 'undefined') {
                    Sound.play('flag');
                }
            }
            return;
        }
        if (this.phase === 'battle' && this.turn === 'player') {
            const c = Math.floor((mx - this.rightBoardX) / this.cellSize);
            const r = Math.floor((my - this.boardY) / this.cellSize);
            if (r < 0 || r >= this.gridSize || c < 0 || c >= this.gridSize)
                return;

            const res = this.fireAt(this.aiGrid, this.aiShips, r, c, this.rightBoardX);
            if (!res)
                return;

            if (res.allSunk) {
                this.phase = 'gameover';
                this.winner = 'player';
                this.wins++;
                localStorage.setItem('battleshipWins', String(this.wins));
                if (typeof Sound !== 'undefined')
                    Sound.play('win');
                return;
            }

            if (!res.hit) {
                this.turn = 'ai';
                this.aiThinkTimer = 550;
            }
        }
    }

    drawBoard(grid, boardX, title, revealShips, theme) {
        const ctx = this.ctx;

        ctx.fillStyle = theme.text;
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(title, boardX + this.boardPx / 2, this.boardY - 38);

        ctx.fillStyle = theme.cardBg;
        ctx.fillRect(boardX - 4, this.boardY - 4, this.boardPx + 8, this.boardPx + 8);
        ctx.strokeStyle = theme.border;
        ctx.lineWidth = 2;
        ctx.strokeRect(boardX - 4, this.boardY - 4, this.boardPx + 8, this.boardPx + 8);

        const letters = 'АБВГДЕЖЗИКЛМ';
        ctx.fillStyle = theme.subtext;
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        for (let i = 0; i < this.gridSize; i++) {
            ctx.fillText(letters[i], boardX + (i + 0.5) * this.cellSize, this.boardY - 16);
            ctx.fillText(String(i + 1), boardX - 14, this.boardY + (i + 0.5) * this.cellSize);
        }

        for (let r = 0; r < this.gridSize; r++) {
            for (let c = 0; c < this.gridSize; c++) {
                const x = boardX + c * this.cellSize;
                const y = this.boardY + r * this.cellSize;
                const val = grid[r][c];

                // Водная клетка
                ctx.fillStyle = theme.isDark ? '#0c2438' : '#e0f2fe';
                ctx.fillRect(x + 1, y + 1, this.cellSize - 2, this.cellSize - 2);

                if (val === 1 && revealShips) {
                    // Палуба нашего корабля
                    ctx.fillStyle = '#3b82f6';
                    ctx.fillRect(x + 3, y + 3, this.cellSize - 6, this.cellSize - 6);
                } else if (val === 2) {
                    // Промах (точка всплеска)
                    ctx.fillStyle = theme.isDark ? '#64748b' : '#475569';
                    ctx.beginPath();
                    ctx.arc(x + this.cellSize / 2, y + this.cellSize / 2, 3.5, 0, Math.PI * 2);
                    ctx.fill();
                } else if (val === 3) {
                    // Подбитая палуба
                    ctx.fillStyle = '#f59e0b';
                    ctx.fillRect(x + 3, y + 3, this.cellSize - 6, this.cellSize - 6);
                    ctx.strokeStyle = '#7c2d12';
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.moveTo(x + 6, y + 6);
                    ctx.lineTo(x + this.cellSize - 6, y + this.cellSize - 6);
                    ctx.moveTo(x + this.cellSize - 6, y + 6);
                    ctx.lineTo(x + 6, y + this.cellSize - 6);
                    ctx.stroke();
                } else if (val === 4) {
                    // Потопленный корабль
                    ctx.fillStyle = '#dc2626';
                    ctx.fillRect(x + 2, y + 2, this.cellSize - 4, this.cellSize - 4);
                    ctx.strokeStyle = '#fecaca';
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.moveTo(x + 6, y + 6);
                    ctx.lineTo(x + this.cellSize - 6, y + this.cellSize - 6);
                    ctx.moveTo(x + this.cellSize - 6, y + 6);
                    ctx.lineTo(x + 6, y + this.cellSize - 6);
                    ctx.stroke();
                }
            }
        }
        ctx.textBaseline = 'alphabetic';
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

        if (this.phase === 'battle' && this.turn === 'ai') {
            this.aiThinkTimer -= dt;
            if (this.aiThinkTimer <= 0) {
                this.performAIShot();
            }
        }

        for (let i = this.effects.length - 1; i >= 0; i--) {
            this.effects[i].timer -= dt;
            if (this.effects[i].timer <= 0)
                this.effects.splice(i, 1);
        }

        // Заголовок и статус боя
        ctx.fillStyle = theme.text;
        ctx.font = 'bold 26px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('⚓ Морской бой', cx, 42);

        let statusText = '';
        let statusColor = theme.subtext;
        if (this.phase === 'setup') {
            const curSize = this.getCurrentSetupSize();
            if (curSize !== null) {
                statusText = 'Установите корабль на ' + curSize + ' пал. ([R] или ПКМ — поворот)';
                statusColor = '#38bdf8';
            } else {
                statusText = 'Флот готов! Кликните по любому кораблю, чтобы переставить, или начните бой';
                statusColor = '#4ade80';
            }
        } else if (this.phase === 'battle') {
            statusText = this.turn === 'player' ? '🟢 ВАШ ЗАЛП — выберите клетку на радаре врага' : '🤖 ЗАЛП ПРОТИВНИКА...';
            statusColor = this.turn === 'player' ? '#22c55e' : '#f59e0b';
        } else {
            statusText = this.winner === 'player' ? '🏆 ПОБЕДА! Вражеский флот потоплен!' : '💀 ПОРАЖЕНИЕ! Ваш флот уничтожен.';
            statusColor = this.winner === 'player' ? '#4ade80' : '#f87171';
        }

        ctx.fillStyle = statusColor;
        ctx.font = 'bold 15px sans-serif';
        ctx.fillText(statusText, cx, 72);

        // Отрисовка обоих полей
        this.drawBoard(this.playerGrid, this.leftBoardX, 'Ваш флот', true, theme);
        this.drawBoard(this.aiGrid, this.rightBoardX, 'Радар', this.phase === 'gameover', theme);

        // Предпросмотр корабля при ручной расстановке или перестановке
        const previewSize = this.phase === 'setup' ? this.getCurrentSetupSize() : null;
        if (previewSize !== null) {
            const hoverC = Math.floor((this.mousePos.x - this.leftBoardX) / this.cellSize);
            const hoverR = Math.floor((this.mousePos.y - this.boardY) / this.cellSize);

            if (hoverR >= 0 && hoverR < this.gridSize && hoverC >= 0 && hoverC < this.gridSize) {
                const valid = this.canPlaceShip(this.playerGrid, hoverR, hoverC, previewSize, this.setupHorizontal);
                ctx.fillStyle = valid ? 'rgba(34, 197, 94, 0.55)' : 'rgba(239, 68, 68, 0.55)';
                for (let i = 0; i < previewSize; i++) {
                    const pr = hoverR + (this.setupHorizontal ? 0 : i);
                    const pc = hoverC + (this.setupHorizontal ? i : 0);
                    if (pr < this.gridSize && pc < this.gridSize) {
                        ctx.fillRect(
                            this.leftBoardX + pc * this.cellSize + 2,
                            this.boardY + pr * this.cellSize + 2,
                            this.cellSize - 4,
                            this.cellSize - 4);
                    }
                }
            }
        }

        // Прицел на радаре противника во время хода игрока
        if (this.phase === 'battle' && this.turn === 'player') {
            const hc = Math.floor((this.mousePos.x - this.rightBoardX) / this.cellSize);
            const hr = Math.floor((this.mousePos.y - this.boardY) / this.cellSize);
            if (hr >= 0 && hr < this.gridSize && hc >= 0 && hc < this.gridSize && this.aiGrid[hr][hc] < 2) {
                ctx.strokeStyle = '#facc15';
                ctx.lineWidth = 2;
                ctx.strokeRect(
                    this.rightBoardX + hc * this.cellSize + 2,
                    this.boardY + hr * this.cellSize + 2,
                    this.cellSize - 4,
                    this.cellSize - 4);
            }
        }

        // Анимация колец всплесков и взрывов
        for (let i = 0; i < this.effects.length; i++) {
            const ef = this.effects[i];
            const ratio = 1 - ef.timer / 320;
            ctx.save();
            ctx.globalAlpha = Math.max(0, 1 - ratio);
            ctx.strokeStyle = ef.color;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(ef.x, ef.y, 4 + ratio * (this.cellSize * 0.65), 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }

        // Нижняя панель кнопок управления
        const footerY = this.boardY + this.boardPx + 22;
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        if (this.phase === 'setup') {
            // 4 компактные кнопки в один ряд по центру (общая ширина 660 px)
            const btnH = 42;
            const gap = 10;
            const w1 = 165; // Случайный флот
            const w2 = 145; // Повернуть
            const w3 = 185; // Начать бой
            const w4 = 135; // В меню
            const totalW = w1 + w2 + w3 + w4 + gap * 3;
            let curX = Math.floor(cx - totalW / 2);

            // 1. Случайный флот
            ctx.fillStyle = theme.secBtnBg;
            ctx.fillRect(curX, footerY, w1, btnH);
            ctx.fillStyle = theme.secBtnText;
            ctx.fillText('🎲 Случайный флот', curX + w1 / 2, footerY + btnH / 2);
            this.buttons.push({
                x: curX,
                y: footerY,
                w: w1,
                h: btnH,
                onClick: () => {
                    this.autoSetupPlayer();
                }
            });
            curX += w1 + gap;

            // 2. Повернуть
            ctx.fillStyle = theme.secBtnBg;
            ctx.fillRect(curX, footerY, w2, btnH);
            ctx.fillStyle = theme.secBtnText;
            ctx.fillText('↻ Повернуть [R]', curX + w2 / 2, footerY + btnH / 2);
            this.buttons.push({
                x: curX,
                y: footerY,
                w: w2,
                h: btnH,
                onClick: () => {
                    this.setupHorizontal = !this.setupHorizontal;
                }
            });
            curX += w2 + gap;

            // 3. Начать сражение
            const ready = this.remainingShips.length === 0;
            ctx.fillStyle = ready ? '#16a34a' : theme.secBtnBg;
            ctx.fillRect(curX, footerY, w3, btnH);
            ctx.fillStyle = ready ? '#ffffff' : theme.subtext;
            ctx.fillText('⚔️ Начать сражение', curX + w3 / 2, footerY + btnH / 2);
            if (ready) {
                this.buttons.push({
                    x: curX,
                    y: footerY,
                    w: w3,
                    h: btnH,
                    onClick: () => {
                        this.startBattle();
                    }
                });
            }
            curX += w3 + gap;

            // 4. В меню
            ctx.fillStyle = theme.secBtnBg;
            ctx.fillRect(curX, footerY, w4, btnH);
            ctx.fillStyle = theme.secBtnText;
            ctx.fillText('← В меню', curX + w4 / 2, footerY + btnH / 2);
            this.buttons.push({
                x: curX,
                y: footerY,
                w: w4,
                h: btnH,
                onClick: () => {
                    if (typeof this.onExit === 'function')
                        this.onExit();
                }
            });
        } else {
            ctx.fillStyle = theme.btnBg;
            ctx.fillRect(cx - 175, footerY, 165, 42);
            ctx.fillStyle = '#ffffff';
            ctx.fillText('🔄 Новый бой', cx - 92, footerY + 21);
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
        }

        ctx.textBaseline = 'alphabetic';
    }

}

registerGame({
    id: 'battleship',
    title: '⚓ Морской бой',
    config: {
        customRules: 0,
        gridSize: 10,
        s4: 1,
        s3: 2,
        s2: 3,
        s1: 4
    },
    presets: [{
            label: '⚡ Спринт (5×5)',
            values: {
                customRules: 0,
                gridSize: 5,
                s4: 0,
                s3: 1,
                s2: 1,
                s1: 1
            }
        }, {
            label: '🔥 Блиц (8×8)',
            values: {
                customRules: 0,
                gridSize: 8,
                s4: 0,
                s3: 1,
                s2: 2,
                s1: 3
            }
        }, {
            label: '⚓ Классика (10×10)',
            values: {
                customRules: 0,
                gridSize: 10,
                s4: 1,
                s3: 2,
                s2: 3,
                s1: 4
            }
        }
    ],
    settingsFields: [{
            key: 'customRules',
            label: 'Свои правила',
            type: 'toggle',
            offLabel: 'Пресет',
            onLabel: 'Настроить'
        }, {
            key: 'gridSize',
            label: 'Размер поля',
            min: 5,
            max: 12,
            visibleIf: function (c) {
                return c.customRules === 1;
            }
        }, {
            key: 's4',
            label: '4-палубные линкоры',
            min: 0,
            max: function (c) {
                if (c.gridSize < 6)
                    return 0;
                const budget = Math.floor((c.gridSize * c.gridSize) * 0.48);
                const used = (c.s3 || 0) * 5 + (c.s2 || 0) * 4 + (c.s1 || 0) * 3;
                return Math.max(0, Math.min(3, Math.floor((budget - used) / 6)));
            },
            visibleIf: function (c) {
                return c.customRules === 1;
            }
        }, {
            key: 's3',
            label: '3-палубные крейсеры',
            min: 0,
            max: function (c) {
                const budget = Math.floor((c.gridSize * c.gridSize) * 0.48);
                const used = (c.s4 || 0) * 6 + (c.s2 || 0) * 4 + (c.s1 || 0) * 3;
                return Math.max(0, Math.min(4, Math.floor((budget - used) / 5)));
            },
            visibleIf: function (c) {
                return c.customRules === 1;
            }
        }, {
            key: 's2',
            label: '2-палубные эсминцы',
            min: 0,
            max: function (c) {
                const budget = Math.floor((c.gridSize * c.gridSize) * 0.48);
                const used = (c.s4 || 0) * 6 + (c.s3 || 0) * 5 + (c.s1 || 0) * 3;
                return Math.max(0, Math.min(5, Math.floor((budget - used) / 4)));
            },
            visibleIf: function (c) {
                return c.customRules === 1;
            }
        }, {
            key: 's1',
            label: '1-палубные катера',
            min: 0,
            max: function (c) {
                const budget = Math.floor((c.gridSize * c.gridSize) * 0.48);
                const used = (c.s4 || 0) * 6 + (c.s3 || 0) * 5 + (c.s2 || 0) * 4;
                return Math.max(1, Math.min(6, Math.floor((budget - used) / 3)));
            },
            visibleIf: function (c) {
                return c.customRules === 1;
            }
        }
    ],
    getSummary: function (cfg) {
        const totalShips = (cfg.s4 || 0) + (cfg.s3 || 0) + (cfg.s2 || 0) + (cfg.s1 || 0);
        const prefix = cfg.customRules === 1 ? 'Свои правила: ' : '';
        return prefix + 'поле ' + cfg.gridSize + '×' + cfg.gridSize + ' (кораблей: ' + totalShips + ')';
    },
    getRecord: function () {
        const w = localStorage.getItem('battleshipWins') || '0';
        const l = localStorage.getItem('battleshipLosses') || '0';
        return 'Побед: ' + w + ' | Поражений: ' + l;
    },
    resetRecord: function () {
        localStorage.removeItem('battleshipWins');
        localStorage.removeItem('battleshipLosses');
    },
    create: function (canvas, ctx, onExit, config) {
        return new BattleshipGame(canvas, ctx, onExit, config);
    }
});
