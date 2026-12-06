class ColorLinesGame_online {
    constructor(canvas, ctx, onExit, config) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.onExit = onExit;

        this.gridSize = (config && config.gridSize) ? config.gridSize : 9;
        this.colorsCount = (config && config.colorsCount) ? config.colorsCount : 7;
        this.spawnCount = (config && config.spawnCount) ? config.spawnCount : 3;

        const p2pMode = config && config.p2pMode ? config.p2pMode : null;
        this.isP2P = (p2pMode === 'host' || p2pMode === 'guest');
        this.isHost = (p2pMode === 'host');
        this.vsAI = !this.isP2P && Boolean(config && config.vsAI === 1);

        this.animationsEnabled = config ? (config.animations !== 0) : true;
        this.lineLength = 5;

        // В constructor(canvas, ctx, onExit, config):
        this.isP2P = Boolean(config && config.onlineMode);
        this.isHost = false;
        this.vsAI = !this.isP2P && Boolean(config && config.vsAI === 1);

        this.p2p = null;
        this.p2pConnected = false;
        this.p2pMethod = null; // 'ip' | 'qr' | 'manual'
        this.p2pUiStage = 'select_method'; // 'select_method' | 'select_role' | 'connecting'
        this.p2pStep = '';
        this.p2pCode = '';
        this.p2pNotice = '';
        this.qrCanvas = null;
        this.qrScanner = null;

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
        this.p2pWins = parseInt(localStorage.getItem('linesP2pWins') || '0', 10);

        this.p2p = null;
        this.p2pConnected = false;
        this.p2pCode = '';
        this.p2pStep = '';
        this.p2pNotice = '';

        this.buttons = [];
        this.updateLayout();
        this.resetGame(false);
		
        if (this.isP2P) {
            this.p2pUiStage = 'select_method';
        }

    }

    destroy() {
        if (this.p2p) {
            this.p2p.close();
            this.p2p = null;
        }
    }

    startP2PSession(method, isHost) {
        if (typeof NativeP2P === 'undefined') {
            this.p2pUiStage = 'connecting';
            this.p2pStep = 'error';
            this.p2pNotice = 'Ошибка: не подключён файл native-p2p.js';
            return;
        }

        this.destroy();
        this.p2pMethod = method;
        this.isHost = isHost;
        this.p2pUiStage = 'connecting';
        this.p2pConnected = false;
        this.p2pCode = '';
        this.p2pNotice = '';
        this.qrCanvas = null;

        this.p2p = new NativeP2P({
            onMessage: (data) => this.handleP2PMessage(data),
            onConnected: () => {
                this.p2pConnected = true;
                this.p2pNotice = '';
                this.qrCanvas = null;
                if (this.isHost) {
                    this.resetGame(true);
                }
            },
            onDisconnect: () => {
                this.p2pConnected = false;
                this.p2pStep = 'disconnected';
                this.p2pNotice = 'Соперник отключился от игры';
            }
        }, {
            useStun: false,
            channelName: 'color-lines'
        });

        // 1. СПОСОБ ПО IP
        if (method === 'ip') {
            if (isHost) {
                this.p2pStep = 'ip_host_wait';
                this.p2p.hostViaIP(8765).catch(() => {
                    this.p2pStep = 'error';
                    this.p2pNotice = 'Не найден локальный сервер (запустите node signal.js)';
                });
            } else {
                this.p2pStep = 'ip_guest_prompt';
                const lastIp = localStorage.getItem('lastHostIp') || '192.168.1.';
                const ip = prompt('Введите IP-адрес Хоста (например, 192.168.1.15):', lastIp);
                if (!ip) {
                    this.p2pUiStage = 'select_role';
                    return;
                }
                localStorage.setItem('lastHostIp', ip.trim());
                this.p2pStep = 'ip_guest_connecting';
                this.p2p.joinViaIP(ip).catch((err) => {
                    this.p2pStep = 'error';
                    this.p2pNotice = err.message || 'Не удалось подключиться по IP';
                });
            }
        }
        // 2. СПОСОБ ПО QR-КОДУ
        else if (method === 'qr') {
            if (isHost) {
                this.p2pStep = 'generating';
                this.p2p.createOffer().then(code => {
                    this.p2pCode = code;
                    this.qrCanvas = NativeP2P.createQRCanvas(code, 190);
                    if (!this.qrCanvas) {
                        this.p2pStep = 'error';
                        this.p2pNotice = 'Не подключена библиотека qrcode.min.js';
                        return;
                    }
                    this.p2pStep = 'qr_host_show';
                });
            } else {
                this.p2pStep = 'qr_guest_scan';
                this.qrScanner = this.p2p.startQRScanner(
                        async(offerCode) => {
                        this.qrScanner = null;
                        this.p2pStep = 'generating';
                        try {
                            const answerCode = await this.p2p.acceptOffer(offerCode);
                            this.p2pCode = answerCode;
                            this.qrCanvas = NativeP2P.createQRCanvas(answerCode, 190);
                            this.p2pStep = 'qr_guest_show';
                        } catch (e) {
                            this.p2pStep = 'error';
                            this.p2pNotice = 'Некорректный QR-код Хоста';
                        }
                    },
                        (errMsg) => {
                        this.p2pStep = 'error';
                        this.p2pNotice = errMsg;
                    });
            }
        }
        // 3. РУЧНОЙ ОБМЕН КЛЮЧАМИ
        else if (method === 'manual') {
            if (isHost) {
                this.p2pStep = 'generating';
                this.p2p.createOffer().then(code => {
                    this.p2pCode = code;
                    this.p2pStep = 'host_wait_answer';
                });
            } else {
                this.p2pStep = 'guest_wait_offer';
            }
        }
    }

    drawP2POverlay(ctx, cx) {
        ctx.fillStyle = 'rgba(2, 6, 23, 0.94)';
        ctx.fillRect(this.boardX, this.boardY, this.boardPx, this.boardPx);

        const midY = this.boardY + this.boardPx / 2;

        const drawBtn = (y, label, bgColor, onClick, w = 270, h = 42) => {
            ctx.fillStyle = bgColor;
            ctx.fillRect(cx - w / 2, y, w, h);
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 14px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(label, cx, y + h / 2);
            ctx.textBaseline = 'alphabetic';
            this.buttons.push({
                x: cx - w / 2,
                y: y,
                w: w,
                h: h,
                onClick: onClick
            });
        };

        ctx.textAlign = 'center';

        // ЭКРАН 1: ВЫБОР СПОСОБА ПОДКЛЮЧЕНИЯ
        // В методе drawP2POverlay(ctx, cx):
        if (this.p2pUiStage === 'select_method') {
            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 20px sans-serif';
            ctx.fillText('🌐 Способ подключения', cx, midY - 85);

            drawBtn(midY - 38, '📱 По QR-коду (камера)', '#8b5cf6', () => {
                this.p2pMethod = 'qr';
                this.p2pUiStage = 'select_role';
            });
            drawBtn(midY + 20, '📋 Ручной обмен ключами', '#3b82f6', () => {
                this.p2pMethod = 'manual';
                this.p2pUiStage = 'select_role';
            });
            return;
        }

        // ЭКРАН 2: ВЫБОР РОЛИ (ХОСТ / ГОСТЬ)
        if (this.p2pUiStage === 'select_role') {
            const titles = {
                ip: '📡 По локальному IP',
                qr: '📱 По QR-коду',
                manual: '📋 Обмен ключами'
            };
            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 20px sans-serif';
            ctx.fillText(titles[this.p2pMethod] || 'Онлайн', cx, midY - 95);

            drawBtn(midY - 50, '🏠 Создать игру (Хост)', '#22c55e', () => {
                this.startP2PSession(this.p2pMethod, true);
            });
            drawBtn(midY + 6, '🔗 Подключиться (Гость)', '#3b82f6', () => {
                this.startP2PSession(this.p2pMethod, false);
            });
            drawBtn(midY + 72, '← Выбрать другой способ', '#334155', () => {
                this.p2pUiStage = 'select_method';
            }, 220, 36);
            return;
        }

        // ЭКРАН 3: ПРОЦЕСС ПОДКЛЮЧЕНИЯ
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 19px sans-serif';
        ctx.fillText(this.isHost ? '🏠 Комната Хоста' : '🔗 Подключение Гостя', cx, midY - 125);

        ctx.fillStyle = '#94a3b8';
        ctx.font = '14px sans-serif';

        if (this.p2pStep === 'generating') {
            ctx.fillText('Подготовка P2P-канала...', cx, midY);
        }
        // --- IP ---
        else if (this.p2pStep === 'ip_host_wait') {
            ctx.fillText('Комната зарегистрирована на signal.js', cx, midY - 35);
            ctx.fillStyle = '#22c55e';
            ctx.font = 'bold 15px sans-serif';
            ctx.fillText('Ожидание подключения друга по вашему IP...', cx, midY);
            drawBtn(midY + 55, '← Назад', '#334155', () => {
                this.destroy();
                this.p2pUiStage = 'select_role';
            }, 180, 36);
        } else if (this.p2pStep === 'ip_guest_connecting') {
            ctx.fillText('Подключение к Хосту по IP...', cx, midY);
        }
        // --- QR ---
        else if (this.p2pStep === 'qr_host_show') {
            ctx.fillText('1. Покажите QR-код другу:', cx, midY - 98);
            if (this.qrCanvas) {
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(cx - 100, midY - 88, 200, 200);
                ctx.drawImage(this.qrCanvas, cx - 95, midY - 83, 190, 190);
            }
            drawBtn(midY + 122, '📷 Сканировать ответ друга', '#22c55e', () => {
                this.p2pStep = 'qr_host_scan';
                this.qrScanner = this.p2p.startQRScanner(
                        async(answerCode) => {
                        this.qrScanner = null;
                        await this.p2p.acceptAnswer(answerCode);
                    },
                        (err) => {
                        this.p2pStep = 'error';
                        this.p2pNotice = err;
                    });
            }, 250, 38);
        } else if (this.p2pStep === 'qr_guest_show') {
            ctx.fillText('2. Покажите ответный QR Хосту:', cx, midY - 98);
            if (this.qrCanvas) {
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(cx - 100, midY - 88, 200, 200);
                ctx.drawImage(this.qrCanvas, cx - 95, midY - 83, 190, 190);
            }
            ctx.fillStyle = '#facc15';
            ctx.fillText('Ожидаем сканирования Хостом...', cx, midY + 132);
        } else if (this.p2pStep === 'qr_guest_scan' || this.p2pStep === 'qr_host_scan') {
            ctx.fillText('Наведите камеру на QR-код соперника', cx, midY - 95);
            if (this.qrScanner && this.qrScanner.video && this.qrScanner.video.readyState >= 2) {
                ctx.drawImage(this.qrScanner.video, cx - 100, midY - 80, 200, 180);
            }
            drawBtn(midY + 115, 'Отмена', '#475569', () => {
                this.destroy();
                this.p2pUiStage = 'select_role';
            }, 160, 36);
        }
        // --- MANUAL ---
        else if (this.p2pStep === 'host_wait_answer') {
            ctx.fillText('1. Скопируйте ключ и отправьте другу:', cx, midY - 56);
            drawBtn(midY - 40, '📋 Скопировать мой ключ', '#3b82f6', async() => {
                const ok = await NativeP2P.writeClipboardSafe(this.p2pCode);
                this.p2pNotice = ok ? 'Ключ скопирован! Отправьте его другу.' : 'Ключ готов.';
            });
            ctx.fillStyle = '#94a3b8';
            ctx.fillText('2. Вставьте ответный ключ от друга:', cx, midY + 28);
            drawBtn(midY + 42, '📥 Вставить ответ из буфера', '#22c55e', async() => {
                try {
                    const code = await NativeP2P.readClipboardSafe('Вставьте ответный ключ от Гостя:');
                    await this.p2p.acceptAnswer(code);
                    this.p2pNotice = 'Установка соединения...';
                } catch (e) {
                    this.p2pNotice = 'Ошибка: неверный ключ ответа';
                }
            });
        } else if (this.p2pStep === 'guest_wait_offer') {
            ctx.fillText('1. Скопируйте ключ у Хоста и нажмите:', cx, midY - 42);
            drawBtn(midY - 24, '📥 Вставить ключ Хоста', '#3b82f6', async() => {
                try {
                    const code = await NativeP2P.readClipboardSafe('Вставьте ключ приглашения от Хоста:');
                    this.p2pCode = await this.p2p.acceptOffer(code);
                    this.p2pStep = 'guest_send_answer';
                    this.p2pNotice = 'Ответный ключ сгенерирован!';
                } catch (e) {
                    this.p2pNotice = 'Ошибка: некорректный ключ Хоста';
                }
            });
        } else if (this.p2pStep === 'guest_send_answer') {
            ctx.fillText('2. Отправьте ответный ключ обратно Хосту:', cx, midY - 42);
            drawBtn(midY - 24, '📋 Скопировать ответ для Хоста', '#22c55e', async() => {
                const ok = await NativeP2P.writeClipboardSafe(this.p2pCode);
                this.p2pNotice = ok ? 'Скопировано! Ждём подтверждения Хоста...' : 'Отправьте ключ Хосту.';
            });
        } else if (this.p2pStep === 'disconnected' || this.p2pStep === 'error') {
            drawBtn(midY - 10, '← Вернуться к выбору', '#3b82f6', () => {
                this.destroy();
                this.p2pUiStage = 'select_role';
            });
        }
        if (this.p2pNotice) {
            ctx.fillStyle = '#facc15';
            ctx.font = 'bold 13px sans-serif';
            ctx.fillText(this.p2pNotice, cx, midY + 145);
        }
    }

    handleP2PMessage(data) {
        if (data.type === 'SYNC_INIT') {
            if (data.gridSize && data.gridSize !== this.gridSize) {
                this.gridSize = data.gridSize;
                this.updateLayout();
            }
            this.grid = data.grid;
            this.nextColors = data.nextColors;
            this.score = 0;
            this.aiScore = 0;
            this.turn = 'opponent';
            this.selected = null;
            this.movingAnim = null;
            this.spawnAnims = [];
            this.popAnims = [];
            this.isGameOver = false;
        } else if (data.type === 'MOVE') {
            const path = this.findPath(data.fromR, data.fromC, data.toR, data.toC);
            if (path && path.length > 1) {
                this.startBallMove(data.fromR, data.fromC, path, data.color, 'opponent', true);
            }
        } else if (data.type === 'SPAWN') {
            for (let i = 0; i < data.spawns.length; i++) {
                const s = data.spawns[i];
                this.grid[s.r][s.c] = s.color;
                if (this.animationsEnabled) {
                    this.spawnAnims.push({
                        r: s.r,
                        c: s.c,
                        progress: 0
                    });
                }
            }
            this.nextColors = data.nextColors;
            this.checkAndClearLines(data.owner);
            if (this.getEmptyCells().length === 0) {
                this.finishMatch();
            } else {
                this.turn = (data.owner === 'player') ? 'opponent' : 'player';
            }
        }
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

    resetGame(broadcast = true) {
        if (this.isP2P && !this.isHost && broadcast) {
            return;
        }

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

        if (this.isP2P && this.isHost && this.p2pConnected && broadcast) {
            this.p2p.send({
                type: 'SYNC_INIT',
                gridSize: this.gridSize,
                grid: this.grid,
                nextColors: this.nextColors
            });
        }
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
                if (this.grid[r][c] === -1) {
                    empty.push({
                        r: r,
                        c: c
                    });
                }
            }
        }
        return empty;
    }

    spawnBalls(colors, checkLinesAfter, owner) {
        if (this.isP2P && !this.isHost && checkLinesAfter) {
            return;
        }

        const spawns = [];
        for (let i = 0; i < colors.length; i++) {
            const empty = this.getEmptyCells();
            if (empty.length === 0)
                break;

            const pick = empty[Math.floor(Math.random() * empty.length)];
            this.grid[pick.r][pick.c] = colors[i];
            spawns.push({
                r: pick.r,
                c: pick.c,
                color: colors[i]
            });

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

        if (this.isP2P && this.isHost && checkLinesAfter && this.p2pConnected) {
            this.nextColors = this.generateNextColors();
            const guestOwner = (owner === 'player') ? 'opponent' : 'player';
            this.p2p.send({
                type: 'SPAWN',
                spawns: spawns,
                nextColors: this.nextColors,
                owner: guestOwner
            });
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
        } else if (this.isP2P && this.score > this.aiScore) {
            this.p2pWins++;
            localStorage.setItem('linesP2pWins', String(this.p2pWins));
        }

        if (typeof Sound !== 'undefined') {
            const won = (!this.vsAI && !this.isP2P) || this.score >= this.aiScore;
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
                this.startBallMove(bestMove.fromR, bestMove.fromC, path, bestMove.color, 'ai', false);
                return;
            }
        }

        this.finishMatch();
    }

    startBallMove(fromR, fromC, path, color, owner, isRemote = false) {
        this.grid[fromR][fromC] = -1;
        this.selected = null;
        if (this.isP2P && !isRemote && this.p2pConnected) {
            const dest = path[path.length - 1];
            this.p2p.send({
                type: 'MOVE',
                fromR: fromR,
                fromC: fromC,
                toR: dest.r,
                toC: dest.c,
                color: color
            });
        }
        if (!this.animationsEnabled) {
            const dest = path[path.length - 1];
            this.completeBallMove(dest, color, owner);
            return;
        }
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
            if (!this.isP2P) {
                this.nextColors = this.generateNextColors();
            }
            if ((this.vsAI || this.isP2P) && !this.isGameOver) {
                if (owner === 'player') {
                    this.turn = this.vsAI ? 'ai' : 'opponent';
                    if (this.vsAI) {
                        this.aiThinkTimer = this.animationsEnabled ? 420 : 180;
                    }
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
        for (let r = 0; r < this.gridSize; r++) {
            visited.push(new Array(this.gridSize).fill(false));
        }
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
        if (owner === 'ai' || owner === 'opponent') {
            this.aiScore += gained;
        } else {
            this.score += gained;
            if (!this.isP2P && this.score > this.bestScore) {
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
        if (this.isGameOver || this.movingAnim)
            return;
        if (this.vsAI && this.turn === 'ai')
            return;
        if (this.isP2P && (!this.p2pConnected || this.turn !== 'player'))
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
                this.startBallMove(this.selected.r, this.selected.c, path, ballColor, 'player', false);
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
            if (!this.isP2P || this.isHost) {
                this.resetGame(true);
            }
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
        // Заголовок
        ctx.fillStyle = theme.text;
        ctx.font = 'bold 26px sans-serif';
        ctx.textAlign = 'center';
        let titleText = '🔮 Цветные линии';
        if (this.vsAI)
            titleText = '🔮 Цветные линии: Дуэль с ИИ';
        else if (this.isP2P)
            titleText = '🔮 Цветные линии: P2P Дуэль';
        ctx.fillText(titleText, cx, 42);
        // Статус и счёт
        if (this.vsAI) {
            const turnText = this.turn === 'player' ? '🟢 ВАШ ХОД' : '🤖 ХОД ИИ...';
            ctx.fillStyle = this.turn === 'player' ? '#22c55e' : '#f59e0b';
            ctx.font = 'bold 15px sans-serif';
            ctx.fillText('Вы: ' + this.score + '  |  ИИ: ' + this.aiScore + '  |  Побед: ' + this.aiWins + '  |  ' + turnText, cx, 72);
        } else if (this.isP2P) {
            const turnText = !this.p2pConnected
                 ? '⏳ ОЖИДАНИЕ ПОДКЛЮЧЕНИЯ'
                 : (this.turn === 'player' ? '🟢 ВАШ ХОД' : '🟠 ХОД СОПЕРНИКА...');
            ctx.fillStyle = this.turn === 'player' && this.p2pConnected ? '#22c55e' : '#f59e0b';
            ctx.font = 'bold 15px sans-serif';
            ctx.fillText('Вы: ' + this.score + '  |  Соперник: ' + this.aiScore + '  |  Побед: ' + this.p2pWins + '  |  ' + turnText, cx, 72);
        } else {
            ctx.fillStyle = theme.subtext;
            ctx.font = 'bold 15px sans-serif';
            ctx.fillText('Счёт: ' + this.score + '   |   Рекорд: ' + this.bestScore, cx, 72);
        }
        // Превью следующих цветов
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
        // Рамка доски
        const isOpponentTurn = (this.vsAI && this.turn === 'ai') || (this.isP2P && this.turn === 'opponent');
        ctx.fillStyle = theme.cardBg;
        ctx.fillRect(this.boardX - 6, this.boardY - 6, this.boardPx + 12, this.boardPx + 12);
        ctx.strokeStyle = isOpponentTurn ? '#f59e0b' : theme.border;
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
        // Нижние кнопки управления
        const footerY = this.boardY + this.boardPx + 22;
        const canReset = !this.isP2P || (this.isHost && this.p2pConnected);
        ctx.fillStyle = canReset ? theme.btnBg : '#475569';
        ctx.fillRect(cx - 175, footerY, 165, 42);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 15px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.isP2P && !this.isHost ? '🔒 Ждём Хоста' : '🔄 Новая игра', cx - 92, footerY + 21);
        if (canReset) {
            this.buttons.push({
                x: cx - 175,
                y: footerY,
                w: 165,
                h: 42,
                onClick: () => {
                    this.resetGame(true);
                }
            });
        }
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
                this.destroy();
                if (typeof this.onExit === 'function')
                    this.onExit();
            }
        });
        // Оверлей P2P-подключения (обмен ключами)
        if (this.isP2P && !this.p2pConnected) {
            this.drawP2POverlay(ctx, cx);
            return;
        }
        // Оверлей окончания игры
        if (this.isGameOver) {
            ctx.fillStyle = 'rgba(2, 6, 23, 0.82)';
            ctx.fillRect(this.boardX, this.boardY, this.boardPx, this.boardPx);
            let endTitle = 'Поле заполнено!';
            let titleCol = '#f87171';
            if (this.vsAI || this.isP2P) {
                const oppName = this.vsAI ? 'ИИ' : 'соперником';
                if (this.score > this.aiScore) {
                    endTitle = '🏆 Победа над ' + oppName + '!';
                    titleCol = '#4ade80';
                } else if (this.score < this.aiScore) {
                    endTitle = this.vsAI ? '🤖 ИИ победил!' : '😔 Соперник победил!';
                    titleCol = '#f87171';
                } else {
                    endTitle = '🤝 Ничья!';
                    titleCol = '#facc15';
                }
            }
            ctx.fillStyle = titleCol;
            ctx.font = 'bold 28px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(endTitle, cx, this.boardY + this.boardPx / 2 - 28);
            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 18px sans-serif';
            const scoreInfo = (this.vsAI || this.isP2P)
             ? ('Вы: ' + this.score + '  —  ' + (this.vsAI ? 'ИИ: ' : 'Соперник: ') + this.aiScore)
             : ('Ваш счёт: ' + this.score);
            ctx.fillText(scoreInfo, cx, this.boardY + this.boardPx / 2 + 12);
            if (!this.isP2P || this.isHost) {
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
                        this.resetGame(true);
                    }
                });
            } else {
                ctx.fillStyle = '#94a3b8';
                ctx.font = '14px sans-serif';
                ctx.fillText('Ожидание перезапуска от Хоста...', cx, this.boardY + this.boardPx / 2 + 58);
            }
        }
    }
}
registerGame({
    id: 'color_lines_online',
    title: '🔮 Цветные линии (Онлайн)',
    config: {
        gridSize: 9,
        colorsCount: 7,
        spawnCount: 3,
        vsAI: 0,
        animations: 1
    },
    extraButtons: [{
            label: '🌐 Онлайн',
            variant: 'secondary',
            onClick: function (cfg, launchWithExtra) {
                launchWithExtra({
                    onlineMode: true
                });
            }
        }
    ],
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
        const aiWins = localStorage.getItem('linesAiWins') || '0';
        const p2pWins = localStorage.getItem('linesP2pWins') || '0';
        return 'Соло: ' + solo + ' | ИИ: ' + aiWins + ' | P2P: ' + p2pWins;
    },
    resetRecord: function () {
        Object.keys(localStorage).forEach(function (k) {
            if (k.startsWith('linesBest_') || k === 'linesAiWins' || k === 'linesP2pWins') {
                localStorage.removeItem(k);
            }
        });
    },
    create: function (canvas, ctx, onExit, config) {
        return new ColorLinesGame_online(canvas, ctx, onExit, config);
    }
});
