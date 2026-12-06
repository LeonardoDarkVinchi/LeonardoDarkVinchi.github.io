class LodeRunnerGame {
    constructor(canvas, ctx, onExit, config) {
        config = config || {
            lives: 3
        };
        this.canvas = canvas;
        this.ctx = ctx;
        this.onExit = onExit;

        this.maxLives = config.lives || 3;
        this.defaultCols = 20;
        this.defaultRows = 13;
        this.cols = this.defaultCols;
        this.rows = this.defaultRows;

        this.baseLevels = Array.isArray(window.LODE_RUNNER_LEVELS) && window.LODE_RUNNER_LEVELS.length > 0
             ? window.LODE_RUNNER_LEVELS
             : [[
                    '........S...........',
                    '........H...........',
                    '...$....H.....$.....',
                    '.########..########.',
                    '.....H..H.....H.....',
                    '.....H..-------..$..',
                    '..E..H....H...H.###.',
                    '.#######..H...H.....',
                    '..........H...H..E..',
                    '....$.....H..#######',
                    '..#####...H.........',
                    '......P...H....$....',
                    'XXXXXXXXXXXXXXXXXXXX'
                ]];

        this.customLevels = this.loadCustomLevels();
        this.rebuildLevelsList();
        this.highScore = Number(localStorage.getItem('lodeRunnerHighScore')) || 0;
        this.playerSpeed = 6;
        this.guardSpeedRatio = 0.75;

        this.keys = {};
        this.buttons = new Array();
        this.isMousePainting = false;
        this.isTestingCustom = false;

        this.handleKeyUpBound = this.handleKeyUp.bind(this);
        this.handleMouseDownBound = (e) => {
            if (this.mode !== 'editor')
                return;
            const pos = this.getCanvasCoords(e);
            if (e.button === 0) {
                this.isMousePainting = true;
                this.handleEditorClick(pos.x, pos.y, false);
            } else if (e.button === 2) {
                this.handleEditorClick(pos.x, pos.y, true);
            }
        };
        this.handleMouseMoveBound = (e) => {
            if (this.mode !== 'editor' || !this.isMousePainting)
                return;
            const pos = this.getCanvasCoords(e);
            this.paintEditorCell(pos.x, pos.y, this.selectedBrush);
        };
        this.handleMouseUpBound = () => {
            this.isMousePainting = false;
        };

        window.addEventListener('keyup', this.handleKeyUpBound);
        this.canvas.addEventListener('mousedown', this.handleMouseDownBound);
        window.addEventListener('mousemove', this.handleMouseMoveBound);
        window.addEventListener('mouseup', this.handleMouseUpBound);

        this.updateLayout();

        if (config.startInEditor) {
            this.openEditor();
        } else {
            this.mode = 'play';
            this.resetFullGame();
        }
    }

    destroy() {
        if (this.handleKeyUpBound)
            window.removeEventListener('keyup', this.handleKeyUpBound);
        if (this.handleMouseDownBound)
            this.canvas.removeEventListener('mousedown', this.handleMouseDownBound);
        if (this.handleMouseMoveBound)
            window.removeEventListener('mousemove', this.handleMouseMoveBound);
        if (this.handleMouseUpBound)
            window.removeEventListener('mouseup', this.handleMouseUpBound);
    }

    getCanvasCoords(e) {
        const rect = this.canvas.getBoundingClientRect();
        return {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        };
    }

    loadCustomLevels() {
        try {
            const raw = localStorage.getItem('lodeRunnerCustomLevels');
            if (!raw)
                return new Array();
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : new Array();
        } catch (e) {
            return new Array();
        }
    }

    saveCustomLevels() {
        localStorage.setItem('lodeRunnerCustomLevels', JSON.stringify(this.customLevels));
        this.rebuildLevelsList();
    }

    rebuildLevelsList() {
        this.levels = this.baseLevels.concat(this.customLevels);
    }

    updateLayout() {
        const maxW = this.canvas.width - 70;
        const maxH = this.canvas.height - 195;
        const cCount = this.cols || this.defaultCols;
        const rCount = this.rows || this.defaultRows;
        this.cellSize = Math.max(18, Math.min(38, Math.floor(Math.min(maxW / cCount, maxH / rCount))));

        this.boardWidth = cCount * this.cellSize;
        this.boardHeight = rCount * this.cellSize;
        this.offsetX = Math.floor((this.canvas.width - this.boardWidth) / 2);
        this.offsetY = Math.floor((this.canvas.height - this.boardHeight) / 2) + 18;
    }

    // --- ЛОГИКА РЕДАКТОРА УРОВНЕЙ ---
    openEditor(levelRows) {
        this.mode = 'editor';
        this.isTestingCustom = false;
        this.selectedBrush = '#';
        this.editorNotice = null;
        this.editingSlotIndex = this.customLevels.length > 0 ? 0 : -1;

        this.brushes = new Array({
            ch: '#',
            label: 'Кирпич'
        }, {
            ch: 'F',
            label: 'Ловушка'
        }, {
            ch: 'X',
            label: 'Бетон'
        }, {
            ch: 'H',
            label: 'Лестница'
        }, {
            ch: '-',
            label: 'Трос'
        }, {
            ch: '$',
            label: 'Золото'
        }, {
            ch: 'P',
            label: 'Игрок'
        }, {
            ch: 'E',
            label: 'Враг'
        }, {
            ch: 'S',
            label: 'Выход'
        }, {
            ch: '.',
            label: 'Ластик'
        });

        if (levelRows) {
            this.loadRowsIntoEditor(levelRows);
        } else if (this.customLevels.length > 0) {
            this.loadRowsIntoEditor(this.customLevels[0]);
        } else {
            this.cols = this.defaultCols;
            this.rows = this.defaultRows;
            this.updateLayout();
            this.createEmptyEditorGrid();
        }
    }

    createEmptyEditorGrid() {
        this.editorGrid = new Array();
        for (let r = 0; r < this.rows; r++) {
            const row = new Array(this.cols).fill('.');
            if (r === this.rows - 1)
                row.fill('X');
            this.editorGrid.push(row);
        }
        this.editorGrid[this.rows - 2][2] = 'P';
        this.editorGrid[this.rows - 2][Math.max(4, this.cols - 4)] = '$';
        this.editorGrid[0][Math.floor(this.cols / 2)] = 'S';
    }

    loadRowsIntoEditor(rowsArr) {
        this.rows = Math.max(11, Math.min(18, rowsArr.length || this.defaultRows));
        this.cols = Math.max(16, Math.min(30, (rowsArr[0] && rowsArr[0].length) || this.defaultCols));
        this.updateLayout();

        this.editorGrid = new Array();
        for (let r = 0; r < this.rows; r++) {
            const row = new Array();
            const srcRow = rowsArr[r] || '';
            for (let c = 0; c < this.cols; c++) {
                row.push(srcRow[c] || (r === this.rows - 1 ? 'X' : '.'));
            }
            this.editorGrid.push(row);
        }
    }

    resizeEditorGrid(deltaCols, deltaRows) {
        const newCols = Math.max(16, Math.min(30, this.cols + deltaCols));
        const newRows = Math.max(11, Math.min(18, this.rows + deltaRows));
        if (newCols === this.cols && newRows === this.rows)
            return;

        const nextGrid = new Array();
        for (let r = 0; r < newRows; r++) {
            const row = new Array();
            for (let c = 0; c < newCols; c++) {
                if (r === newRows - 1) {
                    row.push('X');
                } else if (r < this.rows && c < this.cols && !(r === this.rows - 1 && this.editorGrid[r][c] === 'X')) {
                    row.push(this.editorGrid[r][c]);
                } else {
                    row.push('.');
                }
            }
            nextGrid.push(row);
        }

        this.cols = newCols;
        this.rows = newRows;
        this.editorGrid = nextGrid;
        this.updateLayout();
    }

    exportEditorRows() {
        return this.editorGrid.map(function (row) {
            return row.join('');
        });
    }

    validateEditorLevel() {
        let hasPlayer = false;
        let goldCount = 0;
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                if (this.editorGrid[r][c] === 'P')
                    hasPlayer = true;
                if (this.editorGrid[r][c] === '$')
                    goldCount++;
            }
        }
        if (!hasPlayer) {
            this.editorNotice = {
                text: '⚠️ Поставьте Игрока (P) на карту!',
                color: '#ef4444',
                timer: 2000
            };
            return false;
        }
        if (goldCount === 0) {
            this.editorNotice = {
                text: '⚠️ Добавьте хотя бы 1 слиток Золота ($)!',
                color: '#ef4444',
                timer: 2000
            };
            return false;
        }
        return true;
    }

    paintEditorCell(mx, my, brushChar) {
        const c = Math.floor((mx - this.offsetX) / this.cellSize);
        const r = Math.floor((my - this.offsetY) / this.cellSize);
        if (c < 0 || c >= this.cols || r < 0 || r >= this.rows)
            return;
        if (brushChar === 'P') {
            for (let rr = 0; rr < this.rows; rr++) {
                for (let cc = 0; cc < this.cols; cc++) {
                    if (this.editorGrid[rr][cc] === 'P')
                        this.editorGrid[rr][cc] = '.';
                }
            }
        }
        this.editorGrid[r][c] = brushChar;
    }

    handleEditorClick(mx, my, isErase) {
        if (!isErase) {
            for (let i = 0; i < this.buttons.length; i++) {
                const b = this.buttons[i];
                if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) {
                    if (typeof Sound !== 'undefined')
                        Sound.play('click');
                    b.onClick();
                    return;
                }
            }
        }
        this.paintEditorCell(mx, my, isErase ? '.' : this.selectedBrush);
    }

    saveCurrentEditorLevel() {
        if (!this.validateEditorLevel()) {
            if (typeof Sound !== 'undefined')
                Sound.play('flag');
            return;
        }
        const rows = this.exportEditorRows();
        if (this.editingSlotIndex >= 0 && this.editingSlotIndex < this.customLevels.length) {
            this.customLevels[this.editingSlotIndex] = rows;
        } else {
            this.customLevels.push(rows);
            this.editingSlotIndex = this.customLevels.length - 1;
        }
        this.saveCustomLevels();
        this.editorNotice = {
            text: '✅ Уровень сохранён (Свой #' + (this.editingSlotIndex + 1) + ')!',
            color: '#4ade80',
            timer: 2200
        };
        if (typeof Sound !== 'undefined')
            Sound.play('win');
    }
    deleteCurrentEditorLevel() {
        if (this.editingSlotIndex < 0 || this.editingSlotIndex >= this.customLevels.length) {
            this.createEmptyEditorGrid();
            this.editorNotice = {
                text: '🧹 Поле очищено',
                color: '#94a3b8',
                timer: 1400
            };
            return;
        }
        const deletedNum = this.editingSlotIndex + 1;
        this.customLevels.splice(this.editingSlotIndex, 1);
        this.saveCustomLevels();
        if (this.customLevels.length > 0) {
            this.editingSlotIndex = Math.min(this.editingSlotIndex, this.customLevels.length - 1);
            this.loadRowsIntoEditor(this.customLevels[this.editingSlotIndex]);
        } else {
            this.editingSlotIndex = -1;
            this.cols = this.defaultCols;
            this.rows = this.defaultRows;
            this.updateLayout();
            this.createEmptyEditorGrid();
        }
        this.editorNotice = {
            text: '🗑️ Свой уровень #' + deletedNum + ' удалён',
            color: '#f87171',
            timer: 2000
        };
        if (typeof Sound !== 'undefined')
            Sound.play('boom');
    }
    copyEditorLevelToClipboard() {
        const rows = this.exportEditorRows();
        const formatted = '[\n' + rows.map(function (r) {
            return "    '" + r + "'";
        }).join(',\n') + '\n],';
        const showSuccess = () => {
            this.editorNotice = {
                text: '📋 Код уровня скопирован в буфер обмена!',
                color: '#38bdf8',
                timer: 2200
            };
            if (typeof Sound !== 'undefined')
                Sound.play('win');
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(formatted).then(showSuccess).catch(() => {
                window.prompt('Скопируйте код уровня (Ctrl+C):', formatted);
            });
        } else {
            window.prompt('Скопируйте код уровня (Ctrl+C):', formatted);
        }
    }
    testCurrentEditorLevel() {
        if (!this.validateEditorLevel()) {
            if (typeof Sound !== 'undefined')
                Sound.play('flag');
            return;
        }
        const rows = this.exportEditorRows();
        this.mode = 'play';
        this.isTestingCustom = true;
        this.lives = this.maxLives;
        this.score = 0;
        this.gameOver = false;
        this.victory = false;
        this.loadLevelFromRows(rows);
    }
    // --- ЛОГИКА ИГРОВОГО ПРОЦЕССА ---
    resetFullGame() {
        this.isTestingCustom = false;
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
        this.loadLevelFromRows(raw);
    }

    loadLevelFromRows(raw) {
        this.rows = raw.length;
        this.cols = raw[0] ? raw[0].length : this.defaultCols;
        this.updateLayout();
        this.grid = new Array(this.rows);
        this.exitLadders = new Array();
        this.burnedHoles = new Array();
        this.particles = new Array();
        this.guards = new Array();
        this.goldLeft = 0;
        this.exitRevealed = false;
        for (let r = 0; r < this.rows; r++) {
            this.grid[r] = new Array(this.cols);
            for (let c = 0; c < this.cols; c++) {
                const ch = raw[r][c] || '.';
                if (ch === 'P') {
                    this.player = {
                        x: c,
                        y: r,
                        dir: 1,
                        isMoving: false,
                        dropTimer: 0,
                        diggingTimer: 0
                    };
                    this.grid[r][c] = '.';
                } else if (ch === 'E') {
                    this.guards.push({
                        x: c,
                        y: r,
                        spawnX: c,
                        spawnY: r,
                        trappedTimer: 0,
                        isMoving: false,
                        hasGold: false,
                        dropTimer: 0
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
            if (g !== ignoreGuard && Math.abs(g.x - c) < 0.65 && Math.abs(g.y - r) < 0.65)
                return g;
        }
        return null;
    }

    canStandAt(x, y, isDropping, ignoreGuard) {
        const c = Math.round(x);
        const r = Math.round(y);
        const curTile = (this.grid[r] && this.grid[r][c]) || '.';
        const belowTile = (this.grid[r + 1] && this.grid[r + 1][c]) || '.';

        // Внутри клетки с лестницей персонаж держится в любой точке
        if (curTile === 'H')
            return true;

        // Над верхним торцом лестницы (в клетке r, когда прямо снизу в r + 1 стоит 'H'):
        // персонаж может стоять на самом верху (y === r) и плавно подниматься/спускаться к нему (y >= r)
        if (belowTile === 'H' && !(r > y))
            return true;

        // На перекладине '-' держимся на её уровне (или при подъёме снизу)
        if (curTile === '-' && !isDropping) {
            if (0.14 >= Math.abs(y - r))
                return true;
            if (belowTile === 'H' && y > r)
                return true;
        }

        if (Math.abs(y - r) > 0.08)
            return false;

        if (this.hasGuardAt(r + 1, c, ignoreGuard || null))
            return true;

        for (const hole of this.burnedHoles) {
            if (
                !(hole.digTimer > 0) &&
                hole.r === r + 1 &&
                0.42 > Math.abs(x - hole.c)) {
                return false;
            }
        }

        if (this.isSolid(r + 1, c))
            return true;

        return false;
    }

    dig(side) {
        if (this.player.diggingTimer > 0)
            return;
        if (!this.canStandAt(this.player.x, this.player.y, this.player.dropTimer > 0))
            return;

        const px = Math.round(this.player.x);
        const py = Math.round(this.player.y);

        const targetC = px + side;
        const targetR = py + 1;

        if (0 > targetC || !(this.cols > targetC) || !(this.rows > targetR))
            return;

        for (let i = 0; i < this.burnedHoles.length; i++) {
            if (this.burnedHoles[i].c === targetC && this.burnedHoles[i].r === targetR)
                return;
        }

        // Проверяем клетку прямо над целевым кирпичом:
        // нельзя прожигать кирпич, если на нём стоит лестница ('H'), трос ('-'), золото ('$') или стена
        const aboveTarget = (this.grid[py] && this.grid[py][targetC]) || '.';
        if (aboveTarget !== '.')
            return;

        if (this.grid[targetR][targetC] === '#') {
            this.player.dir = side;
            this.player.isMoving = false;
            this.player.diggingTimer = 240;

            this.burnedHoles.push({
                r: targetR,
                c: targetC,
                timer: 4500,
                maxTimer: 4500,
                digTimer: 240,
                digDuration: 240,
                sourceX: this.player.x,
                sourceY: this.player.y
            });

            const s = this.cellSize;
            const hitX = this.offsetX + (targetC + 0.5) * s;
            const hitY = this.offsetY + targetR * s + 2;
            const sparkColors = ['#fef08a', '#facc15', '#fb923c', '#ef4444'];

            for (let i = 0; i < 16; i++) {
                const angle = -Math.PI * (0.1 + Math.random() * 0.8);
                const spd = 40 + Math.random() * 110;
                this.particles.push({
                    x: hitX + (Math.random() - 0.5) * (s * 0.5),
                    y: hitY + Math.random() * 4,
                    vx: Math.cos(angle) * spd,
                    vy: Math.sin(angle) * spd - 20,
                    life: 260 + Math.random() * 240,
                    maxLife: 500,
                    size: 1.5 + Math.random() * 2,
                    color: sparkColors[Math.floor(Math.random() * sparkColors.length)]
                });
            }

            if (typeof Sound !== 'undefined')
                Sound.play('open');
        }
    }

    handleKeyDown(key) {
        const k = key.toLowerCase();
        this.keys[k] = true;
        if (this.mode === 'editor') {
            if (k >= '1' && k <= '9') {
                const idx = Number(k) - 1;
                if (this.brushes[idx])
                    this.selectedBrush = this.brushes[idx].ch;
            } else if (k === '0') {
                if (this.brushes[9])
                    this.selectedBrush = this.brushes[9].ch;
            }
            return;
        }
        if (this.gameOver || this.victory) {
            if (k === ' ' || k === 'enter') {
                if (this.isTestingCustom) {
                    this.mode = 'editor';
                } else {
                    this.resetFullGame();
                }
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
    handleLeftClick(mx, my) {
        if (this.mode === 'editor')
            return;
        for (let i = 0; i < this.buttons.length; i++) {
            const b = this.buttons[i];
            if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) {
                if (typeof Sound !== 'undefined')
                    Sound.play('click');
                b.onClick();
                return;
            }
        }
        if (this.gameOver || this.victory) {
            if (this.isTestingCustom) {
                this.mode = 'editor';
            } else {
                this.resetFullGame();
            }
        }
    }

    findGuardRespawnPos(guard) {
        const candidates = [];

        // Проверяем верхние строки уровня (со 2-й по 4-ю строку, индексы 1..3),
        // чтобы охранник не появился внутри потолка или сразу на голове у игрока
        for (let r = 1; 4 > r; r++) {
            if (!(this.rows > r))
                break;

            for (let c = 1; this.cols - 1 > c; c++) {
                // Клетка должна быть пустой ('.') и не совпадать с игроком или другим охранником
                if (this.grid[r][c] === '.') {
                    const tooCloseToPlayer = 2.5 > Math.abs(this.player.x - c) && 2.5 > Math.abs(this.player.y - r);
                    const occupiedByGuard = Boolean(this.hasGuardAt(r, c, guard));

                    if (!tooCloseToPlayer && !occupiedByGuard) {
                        candidates.push({
                            r: r,
                            c: c
                        });
                    }
                }
            }

            // Если на самой верхней доступной строке (r = 1) уже нашлись свободные места — берём их
            if (candidates.length > 0)
                break;
        }

        if (candidates.length > 0) {
            return candidates[Math.floor(Math.random() * candidates.length)];
        }

        // Запасной вариант, если весь верх застроен
        return {
            r: 1,
            c: guard.spawnX
        };
    }

    updateHoles(dt) {
        for (let i = this.burnedHoles.length - 1; i >= 0; i--) {
            const hole = this.burnedHoles[i];

            // Фаза плавного прожигания кирпича
            if (hole.digTimer > 0) {
                hole.digTimer -= dt;
                if (hole.digTimer <= 0) {
                    hole.digTimer = 0;
                    this.grid[hole.r][hole.c] = '.';
                }
                continue;
            }

            hole.timer -= dt;

            if (hole.timer <= 0) {
                this.grid[hole.r][hole.c] = '#';
                this.burnedHoles.splice(i, 1);

                for (let j = 0; j < this.guards.length; j++) {
                    const g = this.guards[j];
                    if (Math.round(g.x) === hole.c && Math.round(g.y) === hole.r) {
                        if (g.hasGold) {
                            this.dropGuardGold(g, hole.r - 1, hole.c);
                        }
                        const respawn = this.findGuardRespawnPos(g);
                        g.x = respawn.c;
                        g.y = respawn.r;
                        g.trappedTimer = 0;
                        g.dropTimer = 0;
                        g.isMoving = false;
                        this.addScore(150);
                    }
                }

                if (Math.round(this.player.x) === hole.c && Math.round(this.player.y) === hole.r) {
                    this.loseLife();
                    return;
                }
            }
        }
    }

    updateParticles(dt) {
        const sec = dt / 1000;
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const pt = this.particles[i];
            pt.life -= dt;
            if (pt.life <= 0) {
                this.particles.splice(i, 1);
                continue;
            }
            pt.vy += 280 * sec; // гравитация для искр
            pt.x += pt.vx * sec;
            pt.y += pt.vy * sec;
        }
    }

    moveCharacter(entity, dx, dy, speed, options) {
        options = options || {};
        const ignoreGuard = options.ignoreGuard || null;
        const blockByGuards = Boolean(options.blockByGuards);
        const dropDuration = options.dropDuration || 180;

        entity.isMoving = false;
        const c = Math.round(entity.x);
        const r = Math.round(entity.y);

        // 1. Падение (с авто-центровкой в прожжённую яму и проверкой перехода строки)
        if (!this.canStandAt(entity.x, entity.y, entity.dropTimer > 0, ignoreGuard)) {
            let targetC = c;
            const fallRow = Math.floor(entity.y) + 1;

            for (const hole of this.burnedHoles) {
                if (
                    !(hole.digTimer > 0) &&
                    hole.r === fallRow &&
                    0.5 > Math.abs(entity.x - hole.c)) {
                    targetC = hole.c;
                    break;
                }
            }

            const prevFloor = Math.floor(entity.y);
            entity.x += (targetC - entity.x) * Math.min(1, speed * 5);
            entity.y += speed * 1.15;
            const nextFloor = Math.floor(entity.y);

            if (
                nextFloor > prevFloor &&
                this.canStandAt(entity.x, nextFloor, entity.dropTimer > 0, ignoreGuard)) {
                entity.y = nextFloor;
            }

            entity.isMoving = true;
            return true;
        }

        const curTile = (this.grid[r] && this.grid[r][c]) || '.';
        const aboveTile = (this.grid[r - 1] && this.grid[r - 1][c]) || 'X';
        const belowTile = (this.grid[r + 1] && this.grid[r + 1][c]) || 'X';

        const isCellBlocked = (tr, tc) => {
            if (this.isSolid(tr, tc))
                return true;
            if (blockByGuards && this.hasGuardAt(tr, tc, ignoreGuard))
                return true;
            return false;
        };

        // 2. Горизонтальный бег / перехват по шесту
        if (dx !== 0) {
            entity.dir = dx;
            const nextX = entity.x + dx * speed;
            const neighborCol = c + dx;

            const blockedRight = dx > 0 && (nextX + 0.45 > neighborCol - 0.5);
            const blockedLeft = 0 > dx && (neighborCol + 0.5 > nextX - 0.45);
            const hitWall = isCellBlocked(r, neighborCol) && (blockedRight || blockedLeft);

            if (!hitWall) {
                entity.x = nextX;
                entity.y += (r - entity.y) * Math.min(1, speed * 4);
                entity.isMoving = true;
            } else {
                const stopX = c + dx * 0.04;
                if (Math.abs(stopX - entity.x) > 0.005) {
                    entity.x = stopX;
                    entity.isMoving = true;
                }
            }
            return entity.isMoving;
        }

        // 3. Вертикальное движение (лестница и шест)
        if (dy !== 0) {
            // Спрыгивание с шеста вниз (только если под шестом НЕ лестница)
            if (dy === 1 && curTile === '-' && belowTile !== 'H' && !isCellBlocked(r + 1, c)) {
                entity.dropTimer = dropDuration;
                entity.y = r + 0.16;
                entity.isMoving = true;
                return true;
            }

            const nearLadderCenter = 0.55 > Math.abs(entity.x - c);

            // Подъём вверх по лестнице или выход на верхний торец лестницы / шест
            if (
                dy === -1 &&
                (curTile === 'H' || belowTile === 'H' || aboveTile === 'H' || (curTile === '-' && entity.y > r)) &&
                nearLadderCenter) {
                const nextY = entity.y - speed;

                // Если мы уже стоим на самом верхнем торце лестницы (над 'H', в клетке r),
                // останавливаемся ровно в центре этой клетки (entity.y = r)
                if (curTile !== 'H' && curTile !== '-' && belowTile === 'H') {
                    if (entity.y > r) {
                        entity.y = Math.max(r, nextY);
                        entity.x += (c - entity.x) * Math.min(1, speed * 3);
                        entity.isMoving = true;
                    }
                    return entity.isMoving;
                }

                // Проверяем, не упираемся ли головой в потолок (верхний край персонажа в точке nextY)
                const headRow = Math.floor(nextY);
                if (!isCellBlocked(headRow, c)) {
                    if (curTile === '-' && !(nextY > r)) {
                        entity.y = r;
                    } else {
                        entity.y = nextY;
                    }
                    entity.x += (c - entity.x) * Math.min(1, speed * 3);
                    entity.isMoving = true;
                } else {
                    // Упёрлись головой в потолок в строке headRow — останавливаемся ровно под ним (headRow + 1)
                    const ceilY = headRow + 1;
                    if (entity.y > ceilY) {
                        entity.y = ceilY;
                        entity.x += (c - entity.x) * Math.min(1, speed * 3);
                        entity.isMoving = true;
                    }
                }
                return entity.isMoving;
            }

            // Спуск вниз по лестнице
            if (
                dy === 1 &&
                (curTile === 'H' || belowTile === 'H' || !isCellBlocked(r + 1, c)) &&
                nearLadderCenter) {
                const nextY = entity.y + speed;
                // Клетка, в которую заходят ступни при движении вниз: nextY + 0.99
                // Если стоим на y = 11.0 и жмём вниз, nextY = 11.08 -> footRow = 12 (сразу видит пол!)
                const footRow = Math.floor(nextY + 0.99);

                if (!isCellBlocked(footRow, c)) {
                    entity.y = nextY;
                    entity.x += (c - entity.x) * Math.min(1, speed * 3);
                    entity.isMoving = true;
                } else {
                    // Останавливаемся строго на поверхности пола (footRow - 1, то есть ровно 11.0)
                    const floorY = footRow - 1;
                    if (floorY > entity.y) {
                        entity.y = floorY;
                        entity.x += (c - entity.x) * Math.min(1, speed * 3);
                        entity.isMoving = true;
                    }
                }
                return entity.isMoving;
            }
        }

        return false;
    }

    updatePlayer(dt) {
        const speed = this.playerSpeed * (dt / 1000);
        const p = this.player;

        if (p.dropTimer > 0)
            p.dropTimer = Math.max(0, p.dropTimer - dt);

        // Пока идёт копание — перехватываем управление и удерживаем персонажа на месте
        if (p.diggingTimer > 0) {
            p.diggingTimer = Math.max(0, p.diggingTimer - dt);
            p.isMoving = false;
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

        this.moveCharacter(p, dx, dy, speed, {
            ignoreGuard: null,
            blockByGuards: false,
            dropDuration: 180
        });

        this.checkGoldAndExit();
    }

    checkGoldAndExit() {
        const px = Math.round(this.player.x);
        const py = Math.round(this.player.y);
        if (this.grid[py] && this.grid[py][px] === '$') {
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
        if (this.exitRevealed && py === 0) {
            this.addScore(500);
            if (typeof Sound !== 'undefined')
                Sound.play('win');
            if (this.isTestingCustom) {
                this.victory = true;
                return;
            }
            if (this.levelIndex + 1 < this.levels.length) {
                this.levelIndex++;
                this.loadLevel(this.levelIndex);
            } else {
                this.victory = true;
            }
        }
    }

    dropGuardGold(g, targetR, targetC) {
        if (!g.hasGold)
            return;
        const candidates = [{
                r: targetR,
                c: targetC
            }, {
                r: Math.round(g.y) - 1,
                c: Math.round(g.x)
            }, {
                r: Math.round(g.y),
                c: Math.round(g.x)
            }
        ];
        for (let i = 0; i < candidates.length; i++) {
            const pos = candidates[i];
            if (pos.r >= 0 && pos.r < this.rows && pos.c >= 0 && pos.c < this.cols) {
                if (this.grid[pos.r][pos.c] === '.') {
                    this.grid[pos.r][pos.c] = '$';
                    g.hasGold = false;
                    return;
                }
            }
        }
    }

    findGuardNextStep(guard) {
        const startC = Math.round(guard.x);
        const startR = Math.round(guard.y);
        const targetC = Math.round(this.player.x);
        const targetR = Math.round(this.player.y);

        if (startC === targetC && startR === targetR) {
            const diffX = this.player.x - guard.x;
            const diffY = this.player.y - guard.y;
            if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 0.05) {
                return {
                    dx: diffX > 0 ? 1 : -1,
                    dy: 0
                };
            }
            if (Math.abs(diffY) > 0.05) {
                return {
                    dx: 0,
                    dy: diffY > 0 ? 1 : -1
                };
            }
            return {
                dx: 0,
                dy: 0
            };
        }

        const rows = this.rows;
        const cols = this.cols;
        if (0 > startR || !(rows > startR) || 0 > startC || !(cols > startC)) {
            return {
                dx: 0,
                dy: 0
            };
        }

        const hasSupportAt = (r, c) => {
            const tile = (this.grid[r] && this.grid[r][c]) || '.';
            const below = (this.grid[r + 1] && this.grid[r + 1][c]) || 'X';
            if (tile === 'H' || tile === '-' || below === 'H')
                return true;
            if (this.isSolid(r + 1, c))
                return true;
            if (this.hasGuardAt(r + 1, c, guard))
                return true;
            return false;
        };

        const visited = new Uint8Array(rows * cols);
        const queue = [];

        visited[startR * cols + startC] = 1;
        queue.push({
            r: startR,
            c: startC,
            hasStep: false,
            firstDx: 0,
            firstDy: 0
        });

        let head = 0;
        let bestNode = null;
        let bestDist = Math.abs(startR - targetR) * 2 + Math.abs(startC - targetC);

        while (queue.length > head) {
            const cur = queue[head++];
            const r = cur.r;
            const c = cur.c;

            if (c === targetC && 1 >= Math.abs(r - targetR)) {
                return {
                    dx: cur.firstDx,
                    dy: cur.firstDy
                };
            }

            if (cur.hasStep) {
                const dist = Math.abs(r - targetR) * 2 + Math.abs(c - targetC);
                if (bestDist > dist) {
                    bestDist = dist;
                    bestNode = cur;
                }
            }

            if (!hasSupportAt(r, c)) {
                const nr = r + 1;
                if (rows > nr && !this.isSolid(nr, c)) {
                    const idx = nr * cols + c;
                    if (!visited[idx]) {
                        visited[idx] = 1;
                        queue.push({
                            r: nr,
                            c: c,
                            hasStep: true,
                            firstDx: cur.hasStep ? cur.firstDx : 0,
                            firstDy: cur.hasStep ? cur.firstDy : 1
                        });
                    }
                }
                continue;
            }

            const curTile = (this.grid[r] && this.grid[r][c]) || '.';
            const belowTile = (this.grid[r + 1] && this.grid[r + 1][c]) || 'X';

            // 1. Вверх по лестнице
            if ((curTile === 'H' || belowTile === 'H') && r > 0 && !this.isSolid(r - 1, c)) {
                const nr = r - 1;
                const idx = nr * cols + c;
                if (!visited[idx]) {
                    visited[idx] = 1;
                    queue.push({
                        r: nr,
                        c: c,
                        hasStep: true,
                        firstDx: cur.hasStep ? cur.firstDx : 0,
                        firstDy: cur.hasStep ? cur.firstDy : -1
                    });
                }
            }

            // 2. Влево и вправо
            const sideDirs = [-1, 1];
            for (const dir of sideDirs) {
                const nc = c + dir;
                if (0 > nc || !(cols > nc))
                    continue;

                if (!this.isSolid(r, nc)) {
                    const idx = r * cols + nc;
                    if (!visited[idx]) {
                        visited[idx] = 1;
                        queue.push({
                            r: r,
                            c: nc,
                            hasStep: true,
                            firstDx: cur.hasStep ? cur.firstDx : dir,
                            firstDy: cur.hasStep ? cur.firstDy : 0
                        });
                    }
                }
            }

            // 3. Вниз по лестнице или спрыгивание
            if (rows > r + 1 && !this.isSolid(r + 1, c)) {
                const nr = r + 1;
                const idx = nr * cols + c;
                if (!visited[idx]) {
                    visited[idx] = 1;
                    queue.push({
                        r: nr,
                        c: c,
                        hasStep: true,
                        firstDx: cur.hasStep ? cur.firstDx : 0,
                        firstDy: cur.hasStep ? cur.firstDy : 1
                    });
                }
            }
        }

        if (bestNode) {
            return {
                dx: bestNode.firstDx,
                dy: bestNode.firstDy
            };
        }

        // Если мы уже в самой близкой к игроку клетке у стены — дожимаем вплотную к стене
        if (Math.abs(this.player.x - guard.x) > 0.35) {
            return {
                dx: this.player.x > guard.x ? 1 : -1,
                dy: 0
            };
        }
        return {
            dx: 0,
            dy: 0
        };
    }

    updateGuards(dt) {
        const speed = (this.playerSpeed * this.guardSpeedRatio) * (dt / 1000);

        for (let i = 0; i < this.guards.length; i++) {
            const g = this.guards[i];
            const gc = Math.round(g.x);
            const gr = Math.round(g.y);
            g.isMoving = false;

            if (g.dropTimer > 0)
                g.dropTimer = Math.max(0, g.dropTimer - dt);

            // 1. Проверка нахождения в прожжённой яме
            let inHole = false;
            for (const hole of this.burnedHoles) {
                if (hole.c === gc && hole.r === gr) {
                    inHole = true;
                    break;
                }
            }

            if (inHole) {
                if (g.hasGold) {
                    this.dropGuardGold(g, gr - 1, gc);
                }
                g.x += (gc - g.x) * Math.min(1, speed * 3);
                g.y += (gr - g.y) * Math.min(1, speed * 3);
                g.trappedTimer += dt;

                if (g.trappedTimer >= 2600) {
                    g.trappedTimer = 0;
                    const stepDir = this.player.x >= g.x ? 1 : -1;
                    if (!this.isSolid(gr - 1, gc) && !this.isSolid(gr - 1, gc + stepDir)) {
                        g.y = gr - 1;
                        g.x = gc + stepDir * 0.6;
                        g.isMoving = true;
                    } else if (!this.isSolid(gr - 1, gc)) {
                        g.y = gr - 1;
                        g.isMoving = true;
                    }
                }
                continue;
            }

            // 2. Подбор слитка золота с пола
            if (!g.hasGold && this.grid[gr] && this.grid[gr][gc] === '$') {
                this.grid[gr][gc] = '.';
                g.hasGold = true;
            }

            // 3. Поиск маршрута до игрока (BFS)
            const step = this.findGuardNextStep(g);
            let moveDx = step.dx;
            let moveDy = step.dy;

            if (moveDy !== 0 && Math.abs(g.x - gc) > 0.25) {
                moveDx = gc > g.x ? 1 : -1;
                moveDy = 0;
            } else if (moveDx !== 0) {
                const curTile = (this.grid[gr] && this.grid[gr][gc]) || '.';
                const sideTile = (this.grid[gr] && this.grid[gr][gc + moveDx]) || '.';
                if (curTile === 'H' && sideTile === '-' && Math.abs(g.y - gr) > 0.08) {
                    moveDy = gr > g.y ? 1 : -1;
                    moveDx = 0;
                }
            }

            this.moveCharacter(g, moveDx, moveDy, speed, {
                ignoreGuard: g,
                blockByGuards: true,
                dropDuration: 220
            });
        }
    }

    checkGuardCollision() {
        for (const g of this.guards) {
            if (0.72 > Math.abs(g.x - this.player.x) && 0.72 > Math.abs(g.y - this.player.y)) {
                const gc = Math.round(g.x);
                let isFallingOrTrappedInHole = false;

                for (const hole of this.burnedHoles) {
                    if (
                        !(hole.digTimer > 0) &&
                        hole.c === gc &&
                        g.y > hole.r - 0.85 &&
                        !(g.y > hole.r + 0.3)) {
                        isFallingOrTrappedInHole = true;
                        break;
                    }
                }

                if (!isFallingOrTrappedInHole) {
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
        } else if (this.isTestingCustom) {
            this.loadLevelFromRows(this.exportEditorRows());
        } else {
            this.loadLevel(this.levelIndex);
        }
    }
    addScore(pts) {
        this.score += pts;
        if (!this.isTestingCustom && this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('lodeRunnerHighScore', this.highScore);
        }
    }
    // --- ОТРИСОВКА ---
    getEntityPose(x, y, isDropping) {
        const c = Math.round(x);
        const r = Math.round(y);
        const tile = (this.grid && this.grid[r] && this.grid[r][c]) || '.';

        if (tile === 'H')
            return 'ladder';
        if (tile === '-' && !isDropping && Math.abs(y - r) <= 0.12)
            return 'rope';
        if (this.grid && !this.canStandAt(x, y, isDropping))
            return 'fall';
        return 'run';
    }

    drawPlayer(x, y, s, dir, isMoving, pose) {
        const ctx = this.ctx;
        const cx = x + s / 2;
        pose = pose || 'run';
        const phase = isMoving ? Math.sin(performance.now() * 0.022) : 0;
        if (pose === 'ladder') {
            const climb = phase * (s * 0.13);
            ctx.strokeStyle = '#1d4ed8';
            ctx.lineWidth = Math.max(2, s * 0.11);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(cx - s * 0.11, y + s * 0.64);
            ctx.lineTo(cx - s * 0.14, y + s * 0.86 + climb);
            ctx.moveTo(cx + s * 0.11, y + s * 0.64);
            ctx.lineTo(cx + s * 0.14, y + s * 0.86 - climb);
            ctx.stroke();
            ctx.strokeStyle = '#fdba74';
            ctx.lineWidth = Math.max(2, s * 0.09);
            ctx.beginPath();
            ctx.moveTo(cx - s * 0.14, y + s * 0.45);
            ctx.lineTo(cx - s * 0.18, y + s * 0.24 - climb);
            ctx.moveTo(cx + s * 0.14, y + s * 0.45);
            ctx.lineTo(cx + s * 0.18, y + s * 0.24 + climb);
            ctx.stroke();
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(cx - s * 0.15, y + s * 0.4, s * 0.3, s * 0.28);
            ctx.fillStyle = '#78350f';
            ctx.beginPath();
            ctx.arc(cx, y + s * 0.26, s * 0.14, 0, Math.PI * 2);
            ctx.fill();
            return;
        }
        if (pose === 'rope') {
            const reach = phase * (s * 0.14);
            const swing = phase * (s * 0.08);
            const barY = y + 5;
            ctx.strokeStyle = '#fdba74';
            ctx.lineWidth = Math.max(2, s * 0.09);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(cx - s * 0.08, y + s * 0.48);
            ctx.lineTo(cx - s * 0.16 + reach, barY);
            ctx.moveTo(cx + s * 0.08, y + s * 0.48);
            ctx.lineTo(cx + s * 0.16 - reach, barY);
            ctx.stroke();
            ctx.strokeStyle = '#1d4ed8';
            ctx.lineWidth = Math.max(2, s * 0.11);
            ctx.beginPath();
            ctx.moveTo(cx - s * 0.06, y + s * 0.72);
            ctx.lineTo(cx - s * 0.08 - swing, y + s * 0.94);
            ctx.moveTo(cx + s * 0.06, y + s * 0.72);
            ctx.lineTo(cx + s * 0.08 - swing, y + s * 0.94);
            ctx.stroke();
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(cx - s * 0.15, y + s * 0.46, s * 0.3, s * 0.27);
            ctx.fillStyle = '#fdba74';
            ctx.beginPath();
            ctx.arc(cx, y + s * 0.33, s * 0.13, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#78350f';
            ctx.beginPath();
            ctx.arc(cx - dir * s * 0.03, y + s * 0.29, s * 0.12, Math.PI, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(cx + dir * s * 0.06, y + s * 0.31, 2, 2);
            return;
        }
        const isDigging = pose === 'dig';
        const isFalling = pose === 'fall';
        const step = isFalling ? s * 0.1 : (isDigging ? s * 0.06 : phase * (s * 0.15));
        ctx.strokeStyle = '#1d4ed8';
        ctx.lineWidth = Math.max(2, s * 0.11);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx - s * 0.06, y + s * 0.66);
        ctx.lineTo(cx - s * 0.12 - step, y + s * 0.9);
        ctx.moveTo(cx + s * 0.06, y + s * 0.66);
        ctx.lineTo(cx + s * 0.12 + step, y + s * 0.9);
        ctx.stroke();
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(cx - s * 0.15, y + s * 0.4, s * 0.3, s * 0.28);
        // Руки: при падении — вверх, при копании — вытянуты с бластером, при беге — машут в противофазе ногам, стоя — опущены вниз
        ctx.strokeStyle = '#fdba74';
        ctx.lineWidth = Math.max(2, s * 0.09);
        ctx.beginPath();
        if (isFalling) {
            ctx.moveTo(cx - s * 0.14, y + s * 0.46);
            ctx.lineTo(cx - s * 0.24, y + s * 0.26);
            ctx.moveTo(cx + s * 0.14, y + s * 0.46);
            ctx.lineTo(cx + s * 0.24, y + s * 0.26);
        } else if (isDigging) {
            ctx.moveTo(cx, y + s * 0.46);
            ctx.lineTo(cx + dir * s * 0.26, y + s * 0.62);
        } else if (isMoving) {
            // При ходьбе/беге обе руки размахивают в противофазе ногам
            const armSwing = phase * (s * 0.2);
            // Дальняя рука (рисуется первой, за корпусом или сбоку)
            ctx.moveTo(cx - dir * s * 0.06, y + s * 0.45);
            ctx.lineTo(cx - dir * s * 0.06 + armSwing, y + s * 0.64);
            // Ближняя рука
            ctx.moveTo(cx + dir * s * 0.04, y + s * 0.45);
            ctx.lineTo(cx + dir * s * 0.04 - armSwing, y + s * 0.64);
        } else {
            // В спокойной стойке руки свободно опущены вдоль туловища
            ctx.moveTo(cx - s * 0.16, y + s * 0.44);
            ctx.lineTo(cx - s * 0.17, y + s * 0.66);
            ctx.moveTo(cx + s * 0.16, y + s * 0.44);
            ctx.lineTo(cx + s * 0.17, y + s * 0.66);
        }
        ctx.stroke();

        // Бластер в руке во время копания
        if (isDigging) {
            ctx.fillStyle = '#334155';
            ctx.fillRect(cx + dir * s * 0.22 - 2, y + s * 0.59, 5, 4);
        }

        ctx.stroke();
        ctx.fillStyle = '#fdba74';
        ctx.beginPath();
        ctx.arc(cx, y + s * 0.26, s * 0.14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#78350f';
        ctx.beginPath();
        ctx.arc(cx - dir * s * 0.03, y + s * 0.22, s * 0.13, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(cx + dir * s * 0.06, y + s * 0.24, 2, 2);
    }
    drawGuard(x, y, s, isTrapped, isMoving, pose, hasGold) {
        const ctx = this.ctx;
        const cx = x + s / 2;
        pose = pose || 'run';
        const phase = (!isTrapped && isMoving) ? Math.sin(performance.now() * 0.018) : 0;
        if (pose === 'ladder') {
            const climb = phase * (s * 0.12);
            ctx.strokeStyle = '#1e293b';
            ctx.lineWidth = Math.max(2, s * 0.11);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(cx - s * 0.11, y + s * 0.64);
            ctx.lineTo(cx - s * 0.14, y + s * 0.86 + climb);
            ctx.moveTo(cx + s * 0.11, y + s * 0.64);
            ctx.lineTo(cx + s * 0.14, y + s * 0.86 - climb);
            ctx.stroke();
            ctx.strokeStyle = '#dc2626';
            ctx.lineWidth = Math.max(2, s * 0.09);
            ctx.beginPath();
            ctx.moveTo(cx - s * 0.14, y + s * 0.45);
            ctx.lineTo(cx - s * 0.18, y + s * 0.24 - climb);
            ctx.moveTo(cx + s * 0.14, y + s * 0.45);
            ctx.lineTo(cx + s * 0.18, y + s * 0.24 + climb);
            ctx.stroke();
            ctx.fillStyle = '#dc2626';
            ctx.fillRect(cx - s * 0.16, y + s * 0.4, s * 0.32, s * 0.28);
            ctx.fillStyle = '#fca5a5';
            ctx.beginPath();
            ctx.arc(cx, y + s * 0.27, s * 0.13, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#991b1b';
            ctx.fillRect(cx - s * 0.16, y + s * 0.13, s * 0.32, s * 0.1);
        } else if (pose === 'rope') {
            const reach = phase * (s * 0.13);
            const swing = phase * (s * 0.07);
            const barY = y + 5;
            ctx.strokeStyle = '#dc2626';
            ctx.lineWidth = Math.max(2, s * 0.09);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(cx - s * 0.08, y + s * 0.48);
            ctx.lineTo(cx - s * 0.16 + reach, barY);
            ctx.moveTo(cx + s * 0.08, y + s * 0.48);
            ctx.lineTo(cx + s * 0.16 - reach, barY);
            ctx.stroke();
            ctx.strokeStyle = '#1e293b';
            ctx.lineWidth = Math.max(2, s * 0.11);
            ctx.beginPath();
            ctx.moveTo(cx - s * 0.06, y + s * 0.72);
            ctx.lineTo(cx - s * 0.08 - swing, y + s * 0.94);
            ctx.moveTo(cx + s * 0.06, y + s * 0.72);
            ctx.lineTo(cx + s * 0.08 - swing, y + s * 0.94);
            ctx.stroke();
            ctx.fillStyle = '#dc2626';
            ctx.fillRect(cx - s * 0.16, y + s * 0.46, s * 0.32, s * 0.27);
            ctx.fillStyle = '#fca5a5';
            ctx.beginPath();
            ctx.arc(cx, y + s * 0.34, s * 0.12, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#991b1b';
            ctx.fillRect(cx - s * 0.15, y + s * 0.2, s * 0.3, s * 0.07);
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(cx - s * 0.17, y + s * 0.26, s * 0.34, 2);
        } else {
            const step = pose === 'fall' ? s * 0.1 : phase * (s * 0.13);
            ctx.strokeStyle = '#1e293b';
            ctx.lineWidth = Math.max(2, s * 0.11);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(cx - s * 0.06, y + s * 0.66);
            ctx.lineTo(cx - s * 0.12 - step, y + s * 0.9);
            ctx.moveTo(cx + s * 0.06, y + s * 0.66);
            ctx.lineTo(cx + s * 0.12 + step, y + s * 0.9);
            ctx.stroke();
            ctx.fillStyle = '#dc2626';
            ctx.fillRect(cx - s * 0.16, y + s * 0.4, s * 0.32, s * 0.28);
            ctx.fillStyle = '#fca5a5';
            ctx.beginPath();
            ctx.arc(cx, y + s * 0.27, s * 0.13, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#991b1b';
            ctx.fillRect(cx - s * 0.16, y + s * 0.13, s * 0.32, s * 0.08);
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(cx - s * 0.18, y + s * 0.19, s * 0.36, 2);
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(cx - s * 0.07, y + s * 0.25, 2, 2);
            ctx.fillRect(cx + s * 0.04, y + s * 0.25, 2, 2);
        }
        if (hasGold) {
            const gw = s * 0.42;
            const gh = s * 0.2;
            const gx = cx - gw / 2;
            const gy = y - s * 0.06;
            ctx.fillStyle = '#facc15';
            ctx.beginPath();
            ctx.moveTo(gx + gw * 0.15, gy);
            ctx.lineTo(gx + gw * 0.85, gy);
            ctx.lineTo(gx + gw, gy + gh);
            ctx.lineTo(gx, gy + gh);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#854d0e';
            ctx.lineWidth = 1;
            ctx.stroke();
        }
    }
    drawTile(ch, x, y, s, isEditor) {
        const ctx = this.ctx;
        if (ch === '#' || ch === 'F') {
            this.drawBrickBlock(x, y, s);
            if (isEditor && ch === 'F') {
                ctx.strokeStyle = '#facc15';
                ctx.lineWidth = 1.5;
                ctx.setLineDash(new Array(3, 3));
                ctx.strokeRect(x + 3, y + 3, s - 6, s - 6);
                ctx.setLineDash(new Array());
            }
        } else if (ch === 'X') {
            ctx.fillStyle = '#475569';
            ctx.fillRect(x, y, s, s);
        } else if (ch === 'H') {
            ctx.fillStyle = '#eab308';
            ctx.fillRect(x + Math.floor(s * 0.2), y, 3, s);
            ctx.fillRect(x + Math.floor(s * 0.8) - 3, y, 3, s);
            for (let ry = 4; ry < s; ry += 8) {
                ctx.fillRect(x + Math.floor(s * 0.2), y + ry, Math.floor(s * 0.6), 2);
            }
        } else if (ch === '-') {
            ctx.fillStyle = '#94a3b8';
            ctx.fillRect(x, y + 4, s, 3);
        } else if (ch === '$') {
            const gx = x + s * 0.2;
            const gy = y + s * 0.56;
            const gw = s * 0.6;
            const gh = s * 0.32;
            ctx.fillStyle = '#ca8a04';
            ctx.beginPath();
            ctx.moveTo(gx + gw * 0.15, gy);
            ctx.lineTo(gx + gw * 0.85, gy);
            ctx.lineTo(gx + gw, gy + gh);
            ctx.lineTo(gx, gy + gh);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#facc15';
            ctx.beginPath();
            ctx.moveTo(gx + gw * 0.18, gy + 1);
            ctx.lineTo(gx + gw * 0.82, gy + 1);
            ctx.lineTo(gx + gw * 0.72, gy + gh * 0.45);
            ctx.lineTo(gx + gw * 0.28, gy + gh * 0.45);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#fef9c3';
            ctx.fillRect(gx + gw * 0.26, gy + 2, gw * 0.22, 2);
        } else if (isEditor && ch === 'P') {
            this.drawPlayer(x, y, s, 1, false, 'run');
        } else if (isEditor && ch === 'E') {
            this.drawGuard(x, y, s, true, false, 'run', false);
        } else if (isEditor && ch === 'S') {
            ctx.strokeStyle = '#4ade80';
            ctx.lineWidth = 2;
            ctx.setLineDash(new Array(4, 3));
            ctx.strokeRect(x + 4, y + 2, s - 8, s - 4);
            ctx.setLineDash(new Array());
        }
    }
    drawBurnedHoles() {
        const ctx = this.ctx;
        const s = this.cellSize;

        for (let i = 0; i < this.burnedHoles.length; i++) {
            const hole = this.burnedHoles[i];
            const x = this.offsetX + hole.c * s;
            const y = this.offsetY + hole.r * s;

            // 1. Анимация активного прожигания (плавное выгорание сверху вниз + луч)
            if (hole.digTimer > 0) {
                const burnRatio = hole.digTimer / (hole.digDuration || 240);
                const remainH = Math.max(2, Math.floor(s * burnRatio));
                const topY = y + (s - remainH);

                // Поверх уже нарисованного кирпича закрываем выгоревшую верхнюю часть фоном
                ctx.fillStyle = '#0b1120';
                ctx.fillRect(x, y, s, s - remainH);

                // Раскалённая кромка плавления
                ctx.fillStyle = '#fef08a';
                ctx.fillRect(x, topY, s, 2);
                ctx.fillStyle = 'rgba(249, 115, 22, 0.55)';
                ctx.fillRect(x, topY + 2, s, Math.min(6, remainH));

                // Лазерный луч от бластера игрока к прожигаемому блоку
                const startX = this.offsetX + (hole.sourceX + 0.5) * s;
                const startY = this.offsetY + (hole.sourceY + 0.52) * s;
                const endX = x + s * 0.5;
                const endY = topY + 1;

                ctx.save();
                ctx.strokeStyle = 'rgba(250, 204, 21, 0.35)';
                ctx.lineWidth = 5;
                ctx.beginPath();
                ctx.moveTo(startX, startY);
                ctx.lineTo(endX, endY);
                ctx.stroke();

                ctx.strokeStyle = '#fef9c3';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(startX, startY);
                ctx.lineTo(endX, endY);
                ctx.stroke();
                ctx.restore();
                continue;
            }

            // 2. Фаза восстановления ямы
            const progress = 1 - Math.max(0, hole.timer / (hole.maxTimer || 4500));

            if (progress < 0.65) {
                ctx.strokeStyle = 'rgba(251, 146, 60, 0.35)';
                ctx.lineWidth = 1;
                ctx.strokeRect(x + 2, y + 2, s - 4, s - 4);
                continue;
            }

            const fillRatio = (progress - 0.65) / 0.35;
            const fillH = Math.max(2, Math.floor((s - 2) * fillRatio));
            const topY = y + s - 1 - fillH;

            const isWarning = hole.timer < 500 && Math.floor(hole.timer / 80) % 2 === 0;
            ctx.fillStyle = isWarning ? '#ea580c' : '#9a3412';
            ctx.fillRect(x + 1, topY, s - 2, fillH);

            ctx.fillStyle = '#fb923c';
            ctx.fillRect(x + 1, topY, s - 2, 2);
        }
    }

    drawParticles() {
        const ctx = this.ctx;
        for (let i = 0; i < this.particles.length; i++) {
            const pt = this.particles[i];
            ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
            ctx.fillStyle = pt.color;
            ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
        }
        ctx.globalAlpha = 1;
    }

    drawEditor(theme, dt) {
        const ctx = this.ctx;
        const cx = this.canvas.width / 2;
        this.buttons = new Array();
        ctx.fillStyle = theme.text;
        ctx.font = 'bold 18px sans-serif';
        ctx.textAlign = 'left';
        const slotTitle = this.editingSlotIndex >= 0 ? ('Свой #' + (this.editingSlotIndex + 1)) : 'Новый уровень';
        ctx.fillText('🛠️ ' + slotTitle + ' (' + this.cols + '×' + this.rows + ')', this.offsetX, this.offsetY - 48);
        const sizeControls = new Array({
            label: 'Ш-',
            fn: () => {
                this.resizeEditorGrid(-2, 0);
            }
        }, {
            label: 'Ш+',
            fn: () => {
                this.resizeEditorGrid(2, 0);
            }
        }, {
            label: 'В-',
            fn: () => {
                this.resizeEditorGrid(0, -1);
            }
        }, {
            label: 'В+',
            fn: () => {
                this.resizeEditorGrid(0, 1);
            }
        });
        const scW = 34;
        const scGap = 5;
        let scX = this.offsetX + this.boardWidth - (sizeControls.length * scW + (sizeControls.length - 1) * scGap);
        const scY = this.offsetY - 64;
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (let i = 0; i < sizeControls.length; i++) {
            const sc = sizeControls[i];
            ctx.fillStyle = theme.secBtnBg;
            ctx.fillRect(scX, scY, scW, 22);
            ctx.fillStyle = theme.secBtnText;
            ctx.fillText(sc.label, scX + scW / 2, scY + 11);
            this.buttons.push({
                x: scX,
                y: scY,
                w: scW,
                h: 22,
                onClick: sc.fn
            });
            scX += scW + scGap;
        }
        const brushW = Math.floor((this.boardWidth - (this.brushes.length - 1) * 4) / this.brushes.length);
        const brushH = 26;
        const brushY = this.offsetY - 34;
        for (let i = 0; i < this.brushes.length; i++) {
            const br = this.brushes[i];
            const bx = this.offsetX + i * (brushW + 4);
            const isSel = this.selectedBrush === br.ch;
            ctx.fillStyle = isSel ? theme.btnBg : theme.secBtnBg;
            ctx.fillRect(bx, brushY, brushW, brushH);
            if (isSel) {
                ctx.strokeStyle = '#facc15';
                ctx.lineWidth = 2;
                ctx.strokeRect(bx, brushY, brushW, brushH);
            }
            ctx.fillStyle = isSel ? '#ffffff' : theme.secBtnText;
            ctx.font = 'bold 10px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(br.label, bx + brushW / 2, brushY + brushH / 2);
            this.buttons.push({
                x: bx,
                y: brushY,
                w: brushW,
                h: brushH,
                onClick: () => {
                    this.selectedBrush = br.ch;
                }
            });
        }
        ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = theme.isDark ? '#0b1120' : '#1e293b';
        ctx.fillRect(this.offsetX, this.offsetY, this.boardWidth, this.boardHeight);
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                const x = this.offsetX + c * this.cellSize;
                const y = this.offsetY + r * this.cellSize;
                ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
                ctx.lineWidth = 1;
                ctx.strokeRect(x, y, this.cellSize, this.cellSize);
                this.drawTile(this.editorGrid[r][c], x, y, this.cellSize, true);
            }
        }
        if (this.editorNotice) {
            this.editorNotice.timer -= dt;
            if (this.editorNotice.timer <= 0) {
                this.editorNotice = null;
            } else {
                ctx.fillStyle = this.editorNotice.color;
                ctx.font = 'bold 13px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(this.editorNotice.text, cx, this.offsetY + this.boardHeight + 20);
            }
        }
        const footerY = this.offsetY + this.boardHeight + 30;
        const actionBtns = new Array({
            label: '▶️ Тест',
            bg: '#16a34a',
            fg: '#ffffff',
            fn: () => {
                this.testCurrentEditorLevel();
            }
        }, {
            label: '💾 Сохранить',
            bg: theme.btnBg,
            fg: '#ffffff',
            fn: () => {
                this.saveCurrentEditorLevel();
            }
        }, {
            label: '📋 Код',
            bg: '#0284c7',
            fg: '#ffffff',
            fn: () => {
                this.copyEditorLevelToClipboard();
            }
        }, {
            label: '📄 Новый',
            bg: theme.secBtnBg,
            fg: theme.secBtnText,
            fn: () => {
                this.editingSlotIndex = -1;
                this.createEmptyEditorGrid();
            }
        }, {
            label: '📂 Слот (' + this.customLevels.length + ')',
            bg: theme.secBtnBg,
            fg: theme.secBtnText,
            fn: () => {
                if (this.customLevels.length === 0)
                    return;
                this.editingSlotIndex = (this.editingSlotIndex + 1) % this.customLevels.length;
                this.loadRowsIntoEditor(this.customLevels[this.editingSlotIndex]);
            }
        }, {
                label: '🗑️ Удалить',
                bg: '#dc2626',
                fg: '#ffffff',
                fn: () => {
                    this.deleteCurrentEditorLevel();
                }
            }, {
                label: '← Меню',
                bg: theme.secBtnBg,
                fg: theme.secBtnText,
                fn: () => {
                    if (typeof this.onExit === 'function')
                        this.onExit();
                }
            });
        const btnW = Math.floor((this.boardWidth - (actionBtns.length - 1) * 5) / actionBtns.length);
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (let i = 0; i < actionBtns.length; i++) {
            const ab = actionBtns[i];
            const bx = this.offsetX + i * (btnW + 5);
            ctx.fillStyle = ab.bg;
            ctx.fillRect(bx, footerY, btnW, 36);
            ctx.fillStyle = ab.fg;
            ctx.fillText(ab.label, bx + btnW / 2, footerY + 18);
            this.buttons.push({
                x: bx,
                y: footerY,
                w: btnW,
                h: 36,
                onClick: ab.fn
            });
        }
        ctx.textBaseline = 'alphabetic';
    }

    drawBrickBlock(x, y, s) {
        const ctx = this.ctx;

        // Фон цементного раствора
        ctx.fillStyle = '#451a03';
        ctx.fillRect(x, y, s, s);

        const rows = 3;
        const mortar = 1;
        const rowStep = s / rows;

        // Прежняя спокойная терракотовая палитра: 0 — светлый, 1 — тёмный
        const brickColors = ['#b45309', '#a14607'];

        // Ряд 0: светлый слева (0), тёмный справа (1)
        // Ряд 1: светлые по краям (0), тёмный посередине (1)
        // Ряд 2: сдвиг на 2/3, тёмный слева (1), светлый справа (0)
        const rowLayouts = [{
                segments: [0, 0.5, 1],
                leftMortar: true,
                mergeEnds: false,
                colorOffset: 0
            }, {
                segments: [0, 0.17, 0.67, 1],
                leftMortar: false,
                mergeEnds: true,
                colorOffset: 0
            }, {
                segments: [0, 0.34, 0.84, 1],
                leftMortar: false,
                mergeEnds: true,
                colorOffset: 1
            }
        ];

        for (let r = 0; r < rows; r++) {
            const by = Math.round(y + r * rowStep);
            const nextBy = Math.round(y + (r + 1) * rowStep);
            const bh = Math.max(2, nextBy - by - mortar);
            const layout = rowLayouts[r];
            const segs = layout.segments;

            for (let k = 0; k < segs.length - 1; k++) {
                const isFirst = k === 0;
                const isLast = k === segs.length - 2;

                const addLeftMortar = !isFirst || layout.leftMortar;
                const bx1 = Math.round(x + segs[k] * s) + (addLeftMortar ? mortar : 0);
                const bx2 = Math.round(x + segs[k + 1] * s);
                const bw = bx2 - bx1;
                if (0 >= bw)
                    continue;

                const segIdx = (layout.mergeEnds && isLast) ? 0 : k;
                const colorIdx = (segIdx + layout.colorOffset) % 2;

                ctx.fillStyle = brickColors[colorIdx];
                ctx.fillRect(bx1, by, bw, bh);

                // Верхний светлый блик (фаска)
                ctx.fillStyle = '#d97706';
                ctx.fillRect(bx1, by, bw, 1);

                // Нижняя тень
                ctx.fillStyle = '#78350f';
                ctx.fillRect(bx1, by + bh - 1, bw, 1);
            }
        }
    }

    draw(theme, timestamp) {
        timestamp = timestamp || performance.now();
        if (!this.lastTime)
            this.lastTime = timestamp;
        const dt = Math.min(50, timestamp - this.lastTime);
        this.lastTime = timestamp;
        if (this.mode === 'editor') {
            this.drawEditor(theme, dt);
            return;
        }
        if (!this.gameOver && !this.victory) {
            this.updateHoles(dt);
            this.updateParticles(dt);
            this.updatePlayer(dt);
            this.updateGuards(dt);
            this.checkGuardCollision();
        }
        const ctx = this.ctx;
        this.buttons = new Array();
        ctx.fillStyle = theme.text;
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'left';
        const lvlLabel = this.isTestingCustom ? '🧪 Тест уровня' : ('🏃 Ур. ' + (this.levelIndex + 1) + '/' + this.levels.length);
        ctx.fillText(
            lvlLabel +
            '   ❤️ ' + this.lives +
            '   💰 ' + this.score +
            '   🏆 ' + (this.highScore || 0),
            this.offsetX,
            this.offsetY - 15);
        ctx.textAlign = 'right';
        ctx.fillStyle = theme.subtext;
        ctx.font = '13px sans-serif';
        ctx.fillText('WASD — бег | Z/X — копать | Esc — меню', this.offsetX + this.boardWidth, this.offsetY - 15);
        ctx.fillStyle = theme.isDark ? '#0b1120' : '#1e293b';
        ctx.fillRect(this.offsetX, this.offsetY, this.boardWidth, this.boardHeight);
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                this.drawTile(
                    this.grid[r][c],
                    this.offsetX + c * this.cellSize,
                    this.offsetY + r * this.cellSize,
                    this.cellSize,
                    false);
            }
        }
        this.drawBurnedHoles();
        // Охранники
        for (let i = 0; i < this.guards.length; i++) {
            const g = this.guards[i];
            const gx = this.offsetX + g.x * this.cellSize;
            const gy = this.offsetY + g.y * this.cellSize;
            const gPose = this.getEntityPose(g.x, g.y, g.dropTimer > 0);
            this.drawGuard(gx, gy, this.cellSize, g.trappedTimer > 0, g.isMoving, gPose, g.hasGold);
        }

        // Игрок
        const px = this.offsetX + this.player.x * this.cellSize;
        const py = this.offsetY + this.player.y * this.cellSize;
        const pPose = this.player.diggingTimer > 0
             ? 'dig'
             : this.getEntityPose(this.player.x, this.player.y, this.player.dropTimer > 0);
        this.drawPlayer(px, py, this.cellSize, this.player.dir || 1, this.player.isMoving, pPose);

        this.drawPlayer(px, py, this.cellSize, this.player.dir || 1, this.player.isMoving, pPose);
        this.drawParticles();

        if (this.isTestingCustom) {
            const btnY = this.offsetY + this.boardHeight + 16;
            ctx.fillStyle = theme.secBtnBg;
            ctx.fillRect(this.canvas.width / 2 - 110, btnY, 220, 36);
            ctx.fillStyle = theme.secBtnText;
            ctx.font = 'bold 13px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('🛠️ Вернуться в редактор', this.canvas.width / 2, btnY + 18);
            ctx.textBaseline = 'alphabetic';
            this.buttons.push({
                x: this.canvas.width / 2 - 110,
                y: btnY,
                w: 220,
                h: 36,
                onClick: () => {
                    this.mode = 'editor';
                }
            });
        }
        if (this.gameOver) {
            this.drawOverlay(
                'Жизни закончились! Счёт: ' + this.score,
                this.isTestingCustom ? 'Нажмите Пробел, чтобы вернуться в редактор' : 'Нажмите Пробел или кликните, чтобы начать заново',
                '#f87171');
        }
        if (this.victory) {
            this.drawOverlay(
                this.isTestingCustom ? 'Тестовый уровень пройден!' : 'Победа! Все уровни пройдены! Счёт: ' + this.score,
                this.isTestingCustom ? 'Нажмите Пробел, чтобы вернуться в редактор' : 'Нажмите Пробел или кликните, чтобы сыграть снова',
                '#4ade80');
        }
    }
    drawOverlay(title, subtitle, titleColor) {
        const ctx = this.ctx;
        const boxW = 460;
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
}
registerGame({
    id: 'loderunner',
    title: '🏃 Lode Runner',
    config: {
        lives: 3
    },
    presets: new Array({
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
    }),
    settingsFields: new Array({
        key: 'lives',
        label: 'Количество жизней:',
        min: 1,
        max: 9
    }),
    extraButtons: new Array({
        label: '🛠️ Редактор уровней',
        variant: 'secondary',
        onClick: function (cfg, launch) {
            launch({
                startInEditor: true
            });
        }
    }),
    getSummary: function (cfg) {
        let customCount = 0;
        try {
            const raw = localStorage.getItem('lodeRunnerCustomLevels');
            if (raw)
                customCount = JSON.parse(raw).length;
        } catch (e) {}
        return 'Жизней на старт: ' + cfg.lives + (customCount > 0 ? ('  |  Своих уровней: ' + customCount) : '');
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
