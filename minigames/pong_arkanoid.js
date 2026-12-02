class PongArkanoidGame {
    constructor(canvas, ctx, onExit, config) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.onExit = onExit;

        const cfg = config || {
            hasBricks: 1,
            hasTopPaddle: 1,
            topMode: 1,
            mysteryCapsules: 0,
            ballSpeed: 6
        };
        this.hasBricks = cfg.hasBricks !== 0;
        this.hasTopPaddle = cfg.hasTopPaddle !== 0;
        if (!this.hasBricks && !this.hasTopPaddle) {
            this.hasBricks = true;
        }

        this.isMirrorMode = this.hasTopPaddle && (cfg.topMode === 0);
        this.mysteryCapsules = cfg.mysteryCapsules === 1;
        this.baseBallSpeed = (cfg.ballSpeed || 6) * 68;

        this.keys = {};
        this.handleKeyUpBound = (e) => {
            this.keys[e.key.toLowerCase()] = false;
        };
        this.handlePointerMoveBound = (e) => {
            if (document.pointerLockElement === this.canvas && !this.isGameOver) {
                const speedMult = this.bottomPaddle.slowTimer > 0 ? 0.55 : 1.0;
                this.bottomPaddle.x += e.movementX * speedMult;
            }
        };
        window.addEventListener('keyup', this.handleKeyUpBound);
        document.addEventListener('mousemove', this.handlePointerMoveBound);

        this.buttons = [];
        this.updateLayout();
        this.resetGame();
    }

    destroy() {
        if (this.handleKeyUpBound) {
            window.removeEventListener('keyup', this.handleKeyUpBound);
        }
        if (this.handlePointerMoveBound) {
            document.removeEventListener('mousemove', this.handlePointerMoveBound);
        }
        this.releasePointerLock();
    }

    releasePointerLock() {
        if (document.pointerLockElement === this.canvas && document.exitPointerLock) {
            document.exitPointerLock();
        }
    }

    updateLayout() {
        const topMargin = 96;
        const bottomMargin = 88;
        this.arenaH = Math.max(350, Math.min(560, this.canvas.height - topMargin - bottomMargin));
        this.arenaW = Math.max(320, Math.min(680, this.canvas.width - 40));
        this.arenaX = Math.floor((this.canvas.width - this.arenaW) / 2);
        this.arenaY = Math.floor(topMargin + (this.canvas.height - topMargin - bottomMargin - this.arenaH) / 2);
    }

    resetGame() {
        this.playerScore = 0;
        this.aiScore = 0;
        this.lives = 3;
        this.maxLives = 9;
        this.level = 1;
        this.winScore = this.hasBricks ? 900 : 7;
        this.ballSpeedTimer = 0;
        this.ballSpeedMult = 1;
        this.isGameOver = false;
        this.winTitle = '';
        this.particles = [];
        this.powerups = [];
        this.floatingLabels = [];

        this.basePadW = Math.round(this.arenaW * 0.18);
        this.basePadSpeed = 520;
        this.baseAiSpeed = 390;
        const padH = 14;

        this.bottomPaddle = {
            x: this.arenaX + (this.arenaW - this.basePadW) / 2,
            y: this.arenaY + this.arenaH - 26,
            w: this.basePadW,
            h: padH,
            speed: this.basePadSpeed,
            wideTimer: 0,
            narrowTimer: 0,
            stickyTimer: 0,
            slowTimer: 0
        };

        this.topPaddle = {
            x: this.arenaX + (this.arenaW - this.basePadW) / 2,
            y: this.arenaY + 12,
            w: this.basePadW,
            h: padH,
            speed: this.baseAiSpeed,
            wideTimer: 0,
            narrowTimer: 0,
            stickyTimer: 0,
            slowTimer: 0
        };

        this.bricks = [];
        if (this.hasBricks) {
            this.buildBricks();
        }

        this.resetBalls('player');
    }

    buildBricks() {
        this.bricks = [];
        const cols = 9;
        const rows = this.hasTopPaddle ? 4 : 5;
        const gap = 6;
        const marginX = 24;
        const brickW = Math.floor((this.arenaW - marginX * 2 - gap * (cols - 1)) / cols);
        const brickH = 20;

        const totalBlockH = rows * brickH + (rows - 1) * gap;
        const startY = this.hasTopPaddle
             ? Math.floor(this.arenaY + (this.arenaH - totalBlockH) / 2)
             : (this.arenaY + 42);

        const rowColors = new Array('#ef4444', '#f97316', '#eab308', '#22c55e', '#38bdf8');
        const isSymmetric = this.level >= 2 && (this.level % 2 === 0);

        const grid = new Array();
        for (let r = 0; r < rows; r++) {
            grid.push(new Array(cols).fill(0));
        }

        if (this.level === 1) {
            for (let r = 0; r < rows; r++) {
                for (let c = 0; c < cols; c++) {
                    if (this.hasTopPaddle && (r === 0 || r === rows - 1) && (c === 0 || c === cols - 1))
                        continue;
                    grid[r][c] = 1;
                }
            }
        } else if (isSymmetric) {
            const halfRows = this.hasTopPaddle ? Math.ceil(rows / 2) : rows;
            const halfCols = Math.ceil(cols / 2);

            for (let r = 0; r < halfRows; r++) {
                for (let c = 0; c < halfCols; c++) {
                    if (Math.random() < 0.22)
                        continue;
                    const hp = Math.random() < 0.28 ? 2 : 1;
                    const mirrorR = rows - 1 - r;
                    const mirrorC = cols - 1 - c;

                    grid[r][c] = hp;
                    grid[r][mirrorC] = hp;
                    if (this.hasTopPaddle) {
                        grid[mirrorR][c] = hp;
                        grid[mirrorR][mirrorC] = hp;
                    }
                }
            }
        } else {
            for (let r = 0; r < rows; r++) {
                for (let c = 0; c < cols; c++) {
                    if (Math.random() < 0.25)
                        continue;
                    grid[r][c] = Math.random() < 0.32 ? 2 : 1;
                }
            }
        }

        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const hp = grid[r][c];
                if (hp <= 0)
                    continue;

                const bx = this.arenaX + marginX + c * (brickW + gap);
                const by = startY + r * (brickH + gap);
                this.bricks.push({
                    x: bx,
                    y: by,
                    w: brickW,
                    h: brickH,
                    hp: hp,
                    color: hp > 1 ? '#94a3b8' : rowColors[r % rowColors.length]
                });
            }
        }
    }

    resetBalls(server) {
        const speed = this.baseBallSpeed * (1 + (this.level - 1) * 0.06);
        const isAiServer = server === 'ai' && this.hasTopPaddle && !this.isMirrorMode;

        this.balls = new Array({
            x: this.bottomPaddle.x + this.bottomPaddle.w / 2,
            y: this.bottomPaddle.y - 9,
            vx: 0,
            vy: 0,
            r: 8,
            speed: speed,
            stuckTo: isAiServer ? 'ai' : 'player',
            stuckOffset: 0,
            aiLaunchTimer: isAiServer ? 0.85 : 0,
            lastHitter: isAiServer ? 'ai' : 'player'
        });
        this.syncStuckBalls();
    }

    syncStuckBalls() {
        for (let i = 0; i < this.balls.length; i++) {
            const b = this.balls[i];
            if (!b.stuckTo)
                continue;
            if (b.stuckTo === 'ai') {
                const maxOff = this.topPaddle.w / 2 - b.r;
                const off = Math.max(-maxOff, Math.min(maxOff, b.stuckOffset || 0));
                b.x = this.topPaddle.x + this.topPaddle.w / 2 + off;
                b.y = this.topPaddle.y + this.topPaddle.h + b.r + 1;
            } else {
                const maxOff = this.bottomPaddle.w / 2 - b.r;
                const off = Math.max(-maxOff, Math.min(maxOff, b.stuckOffset || 0));
                b.x = this.bottomPaddle.x + this.bottomPaddle.w / 2 + off;
                b.y = this.bottomPaddle.y - b.r - 1;
            }
        }
    }

    launchStuckBalls(owner) {
        let launched = false;
        for (let i = 0; i < this.balls.length; i++) {
            const b = this.balls[i];
            if (b.stuckTo === owner) {
                const launchUp = owner === 'player';
                const pad = owner === 'ai' ? this.topPaddle : this.bottomPaddle;
                const hitNorm = (b.stuckOffset || 0) / Math.max(1, pad.w / 2);
                const angle = Math.abs(hitNorm) > 0.05 ? (hitNorm * 0.95) : ((Math.random() - 0.5) * 0.7);
                b.vx = Math.sin(angle) * b.speed;
                b.vy = Math.cos(angle) * b.speed * (launchUp ? -1 : 1);
                b.lastHitter = owner;
                b.stuckTo = null;
                b.stuckOffset = 0;
                launched = true;
            }
        }
        if (launched && typeof Sound !== 'undefined')
            Sound.play('open');
    }

    spawnPowerup(x, y, opener) {
        if (Math.random() > 0.42)
            return;

        const types = new Array({
            id: 'wide',
            icon: '↔️',
            label: '+Ширина',
            isDebuff: false,
            color: '#22c55e',
            weight: 20
        }, {
            id: 'sticky',
            icon: '🧲',
            label: 'Липучка',
            isDebuff: false,
            color: '#eab308',
            weight: 18
        }, {
            id: 'multi',
            icon: '🔮',
            label: 'Мультимяч',
            isDebuff: false,
            color: '#38bdf8',
            weight: 16
        }, {
            id: 'slow_ball',
            icon: '🐢',
            label: 'Тихий мяч',
            isDebuff: false,
            color: '#10b981',
            weight: 14
        }, {
            id: 'life_up',
            icon: '❤️',
            label: '+1 Жизнь',
            isDebuff: false,
            color: '#ec4899',
            weight: 10
        }, {
            id: 'narrow',
            icon: '🤏',
            label: '-Ширина',
            isDebuff: true,
            color: '#ef4444',
            weight: 16
        }, {
            id: 'slow_pad',
            icon: '🧊',
            label: 'Вязкость',
            isDebuff: true,
            color: '#6366f1',
            weight: 15
        }, {
            id: 'fast_ball',
            icon: '⚡',
            label: 'Ускорение',
            isDebuff: true,
            color: '#f97316',
            weight: 14
        }, {
            id: 'life_down',
            icon: '💔',
            label: '-1 Жизнь',
            isDebuff: true,
            color: '#991b1b',
            weight: 9
        });

        let totalW = 0;
        for (let i = 0; i < types.length; i++)
            totalW += types[i].weight;
        let roll = Math.random() * totalW;
        let pick = types[0];
        for (let i = 0; i < types.length; i++) {
            roll -= types[i].weight;
            if (roll <= 0) {
                pick = types[i];
                break;
            }
        }

        const fallDown = (!this.hasTopPaddle || this.isMirrorMode || opener !== 'ai');

        this.powerups.push({
            x: x,
            y: y,
            w: 28,
            h: 16,
            vy: fallDown ? 155 : -155,
            type: pick
        });
    }

    applyPowerup(pu, collector) {
        const pad = collector === 'ai' ? this.topPaddle : this.bottomPaddle;
        const t = pu.type;
        const isDuel = this.hasTopPaddle && !this.isMirrorMode;

        let displayLabel = t.icon + ' ' + t.label;
        if (isDuel && t.id === 'life_up')
            displayLabel = '⭐ +30 очк.';
        if (isDuel && t.id === 'life_down')
            displayLabel = '💥 Гол врагу!';

        this.floatingLabels.push({
            x: pad.x + pad.w / 2,
            y: collector === 'ai' ? (pad.y + 32) : (pad.y - 16),
            text: displayLabel,
            color: t.color,
            life: 950
        });

        if (typeof Sound !== 'undefined') {
            Sound.play(t.isDebuff ? 'flag' : 'win');
        }

        if (t.id === 'wide') {
            pad.narrowTimer = 0;
            pad.wideTimer = 12;
            pad.w = Math.round(this.basePadW * 1.45);
            if (this.isMirrorMode) {
                this.topPaddle.narrowTimer = 0;
                this.topPaddle.wideTimer = 12;
                this.topPaddle.w = pad.w;
            }
        } else if (t.id === 'narrow') {
            pad.wideTimer = 0;
            pad.narrowTimer = 10;
            pad.w = Math.round(this.basePadW * 0.65);
            if (this.isMirrorMode) {
                this.topPaddle.wideTimer = 0;
                this.topPaddle.narrowTimer = 10;
                this.topPaddle.w = pad.w;
            }
        } else if (t.id === 'sticky') {
            pad.stickyTimer = 14;
            if (this.isMirrorMode)
                this.topPaddle.stickyTimer = 14;
        } else if (t.id === 'slow_pad') {
            pad.slowTimer = 10;
            if (this.isMirrorMode)
                this.topPaddle.slowTimer = 10;
        } else if (t.id === 'slow_ball') {
            this.ballSpeedMult = 0.75;
            this.ballSpeedTimer = 10;
        } else if (t.id === 'fast_ball') {
            this.ballSpeedMult = 1.3;
            this.ballSpeedTimer = 10;
        } else if (t.id === 'multi') {
            const ref = this.balls[0];
            if (ref && this.balls.length < 5) {
                for (let k = -1; k <= 1; k += 2) {
                    const baseAng = ref.stuckTo ? (collector === 'ai' ? Math.PI / 2 : -Math.PI / 2) : Math.atan2(ref.vy, ref.vx);
                    const angle = baseAng + k * 0.35;
                    this.balls.push({
                        x: ref.x,
                        y: ref.y,
                        vx: Math.cos(angle) * ref.speed,
                        vy: Math.sin(angle) * ref.speed,
                        r: ref.r,
                        speed: ref.speed,
                        stuckTo: null,
                        stuckOffset: 0,
                        aiLaunchTimer: 0,
                        lastHitter: collector
                    });
                }
            }
        } else if (t.id === 'life_up') {
            if (isDuel) {
                if (collector === 'ai') {
                    this.aiScore += 30;
                    if (this.aiScore >= this.winScore)
                        this.finishGame('🤖 ИИ набрал ' + this.aiScore + ' очков и победил!');
                } else {
                    this.playerScore += 30;
                    if (this.playerScore >= this.winScore)
                        this.finishGame('🏆 Победа! Вы набрали ' + this.playerScore + ' очков!');
                }
            } else {
                this.lives = Math.min(this.maxLives, this.lives + 1);
            }
        } else if (t.id === 'life_down') {
            if (isDuel) {
                if (collector === 'ai') {
                    this.playerScore += 30;
                    if (this.playerScore >= this.winScore)
                        this.finishGame('🏆 Победа! Вы набрали ' + this.playerScore + ' очков!');
                } else {
                    this.aiScore += 30;
                    if (this.aiScore >= this.winScore)
                        this.finishGame('🤖 ИИ набрал ' + this.aiScore + ' очков и победил!');
                }
            } else {
                this.lives--;
                if (this.lives <= 0) {
                    this.finishGame('💔 Потеряна последняя жизнь! Счёт: ' + this.playerScore);
                }
            }
        }
    }
    spawnParticles(x, y, color) {
        for (let i = 0; i < 8; i++) {
            const a = Math.random() * Math.PI * 2;
            const spd = 60 + Math.random() * 140;
            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(a) * spd,
                vy: Math.sin(a) * spd,
                color: color,
                life: 320
            });
        }
    }

    handleKeyDown(key) {
        const k = key.toLowerCase();
        this.keys[k] = true;
        if (k === ' ' && !this.isGameOver) {
            this.launchStuckBalls('player');
        } else if ((k === 'r' || k === 'к') && this.isGameOver) {
            this.resetGame();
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

        if (this.isGameOver)
            return;

        if (mx >= this.arenaX && mx <= this.arenaX + this.arenaW && my >= this.arenaY && my <= this.arenaY + this.arenaH) {
            if (document.pointerLockElement !== this.canvas && this.canvas.requestPointerLock) {
                this.canvas.requestPointerLock();
            }
            this.launchStuckBalls('player');
        }
    }

    updatePaddleTimers(pad, dtSec) {
        if (pad.wideTimer > 0) {
            pad.wideTimer -= dtSec;
            if (pad.wideTimer <= 0 && pad.narrowTimer <= 0)
                pad.w = this.basePadW;
        }
        if (pad.narrowTimer > 0) {
            pad.narrowTimer -= dtSec;
            if (pad.narrowTimer <= 0 && pad.wideTimer <= 0)
                pad.w = this.basePadW;
        }
        if (pad.stickyTimer > 0) {
            pad.stickyTimer = Math.max(0, pad.stickyTimer - dtSec);
        }
        if (pad.slowTimer > 0) {
            pad.slowTimer = Math.max(0, pad.slowTimer - dtSec);
        }
    }

    update(dtSec) {
        if (this.isGameOver)
            return;

        if (this.ballSpeedTimer > 0) {
            this.ballSpeedTimer -= dtSec;
            if (this.ballSpeedTimer <= 0) {
                this.ballSpeedTimer = 0;
                this.ballSpeedMult = 1;
            }
        }

        this.updatePaddleTimers(this.bottomPaddle, dtSec);
        this.updatePaddleTimers(this.topPaddle, dtSec);

        // 1. Управление нижней ракеткой
        let moveDir = 0;
        if (this.keys['arrowleft'] || this.keys['a'] || this.keys['ф'])
            moveDir -= 1;
        if (this.keys['arrowright'] || this.keys['d'] || this.keys['в'])
            moveDir += 1;

        if (moveDir !== 0) {
            const spd = this.bottomPaddle.speed * (this.bottomPaddle.slowTimer > 0 ? 0.55 : 1.0);
            this.bottomPaddle.x += moveDir * spd * dtSec;
        }

        this.bottomPaddle.x = Math.max(
                this.arenaX + 4,
                Math.min(this.arenaX + this.arenaW - this.bottomPaddle.w - 4, this.bottomPaddle.x));

        // 2. Управление верхней ракеткой
        if (this.hasTopPaddle) {
            if (this.isMirrorMode) {
                this.topPaddle.x = this.bottomPaddle.x;
            } else {
                const aiCenter = this.topPaddle.x + this.topPaddle.w / 2;
                let targetX = this.arenaX + this.arenaW / 2;

                let highestBall = null;
                for (let i = 0; i < this.balls.length; i++) {
                    const cand = this.balls[i];
                    if (cand.stuckTo === 'ai') {
                        highestBall = cand;
                        break;
                    }
                    if (cand.vy < 0 && (!highestBall || cand.y < highestBall.y)) {
                        highestBall = cand;
                    }
                }

                if (highestBall) {
                    targetX = highestBall.stuckTo === 'ai'
                         ? this.arenaX + this.arenaW * (0.35 + Math.sin(performance.now() * 0.005) * 0.25)
                         : highestBall.x;
                }

                const diff = targetX - aiCenter;
                if (Math.abs(diff) > 6) {
                    const aiSpd = this.topPaddle.speed * (this.topPaddle.slowTimer > 0 ? 0.55 : 1.0);
                    const step = Math.sign(diff) * Math.min(Math.abs(diff), aiSpd * dtSec);
                    this.topPaddle.x += step;
                }
                this.topPaddle.x = Math.max(
                        this.arenaX + 4,
                        Math.min(this.arenaX + this.arenaW - this.topPaddle.w - 4, this.topPaddle.x));
            }
        }

        // 3. Падающие капсулы бонусов и дебаффов
        for (let i = this.powerups.length - 1; i >= 0; i--) {
            const pu = this.powerups[i];
            pu.y += pu.vy * dtSec;

            if (
                pu.vy > 0 &&
                pu.y + pu.h / 2 >= this.bottomPaddle.y &&
                pu.y - pu.h / 2 <= this.bottomPaddle.y + this.bottomPaddle.h &&
                pu.x + pu.w / 2 >= this.bottomPaddle.x &&
                pu.x - pu.w / 2 <= this.bottomPaddle.x + this.bottomPaddle.w) {
                this.applyPowerup(pu, 'player');
                this.powerups.splice(i, 1);
                if (this.isGameOver)
                    return;
                continue;
            }

            if (
                this.hasTopPaddle &&
                pu.vy < 0 &&
                pu.y - pu.h / 2 <= this.topPaddle.y + this.topPaddle.h &&
                pu.y + pu.h / 2 >= this.topPaddle.y &&
                pu.x + pu.w / 2 >= this.topPaddle.x &&
                pu.x - pu.w / 2 <= this.topPaddle.x + this.topPaddle.w) {
                this.applyPowerup(pu, this.isMirrorMode ? 'player' : 'ai');
                this.powerups.splice(i, 1);
                if (this.isGameOver)
                    return;
                continue;
            }

            if (pu.y + pu.h / 2 >= this.arenaY + this.arenaH || pu.y - pu.h / 2 <= this.arenaY) {
                this.powerups.splice(i, 1);
            }
        }

        // 4. Синхронизация прилипших мячей и запуск ИИ
        this.syncStuckBalls();
        for (let i = 0; i < this.balls.length; i++) {
            if (this.balls[i].stuckTo === 'ai') {
                this.balls[i].aiLaunchTimer -= dtSec;
                if (this.balls[i].aiLaunchTimer <= 0) {
                    this.launchStuckBalls('ai');
                }
            }
        }

        // 5. Физика мячей
        for (let bi = this.balls.length - 1; bi >= 0; bi--) {
            const b = this.balls[bi];
            if (b.stuckTo)
                continue;

            b.x += b.vx * this.ballSpeedMult * dtSec;
            b.y += b.vy * this.ballSpeedMult * dtSec;

            if (b.x - b.r < this.arenaX) {
                b.x = this.arenaX + b.r;
                b.vx = Math.abs(b.vx);
                if (typeof Sound !== 'undefined')
                    Sound.play('open');
            } else if (b.x + b.r > this.arenaX + this.arenaW) {
                b.x = this.arenaX + this.arenaW - b.r;
                b.vx = -Math.abs(b.vx);
                if (typeof Sound !== 'undefined')
                    Sound.play('open');
            }

            // Отскок от нижней ракетки
            if (
                b.vy > 0 &&
                b.y + b.r >= this.bottomPaddle.y &&
                b.y - b.r <= this.bottomPaddle.y + this.bottomPaddle.h &&
                b.x + b.r >= this.bottomPaddle.x &&
                b.x - b.r <= this.bottomPaddle.x + this.bottomPaddle.w) {
                const offset = b.x - (this.bottomPaddle.x + this.bottomPaddle.w / 2);
                b.lastHitter = 'player';
                if (this.isMirrorMode && !this.hasBricks)
                    this.playerScore += 10;

                if (this.bottomPaddle.stickyTimer > 0) {
                    b.stuckTo = 'player';
                    b.stuckOffset = offset;
                    b.vx = 0;
                    b.vy = 0;
                    this.syncStuckBalls();
                } else {
                    const hitPos = offset / (this.bottomPaddle.w / 2);
                    const angle = hitPos * 1.05;
                    b.speed = Math.min(b.speed * 1.02, this.baseBallSpeed * 1.7);
                    b.vx = Math.sin(angle) * b.speed;
                    b.vy = -Math.abs(Math.cos(angle) * b.speed);
                    b.y = this.bottomPaddle.y - b.r;
                }
                if (typeof Sound !== 'undefined')
                    Sound.play('open');
            }

            // Верхняя ракетка / стена
            if (this.hasTopPaddle) {
                if (
                    b.vy < 0 &&
                    b.y - b.r <= this.topPaddle.y + this.topPaddle.h &&
                    b.y + b.r >= this.topPaddle.y &&
                    b.x + b.r >= this.topPaddle.x &&
                    b.x - b.r <= this.topPaddle.x + this.topPaddle.w) {
                    const offset = b.x - (this.topPaddle.x + this.topPaddle.w / 2);
                    b.lastHitter = this.isMirrorMode ? 'player' : 'ai';
                    if (this.isMirrorMode && !this.hasBricks)
                        this.playerScore += 10;

                    if (this.topPaddle.stickyTimer > 0) {
                        b.stuckTo = this.isMirrorMode ? 'player' : 'ai';
                        b.stuckOffset = offset;
                        b.aiLaunchTimer = 0.65;
                        b.vx = 0;
                        b.vy = 0;
                        this.syncStuckBalls();
                    } else {
                        const hitPos = offset / (this.topPaddle.w / 2);
                        const angle = hitPos * 1.05;
                        b.speed = Math.min(b.speed * 1.02, this.baseBallSpeed * 1.7);
                        b.vx = Math.sin(angle) * b.speed;
                        b.vy = Math.abs(Math.cos(angle) * b.speed);
                        b.y = this.topPaddle.y + this.topPaddle.h + b.r;
                    }
                    if (typeof Sound !== 'undefined')
                        Sound.play('open');
                }
            } else if (b.y - b.r <= this.arenaY) {
                b.y = this.arenaY + b.r;
                b.vy = Math.abs(b.vy);
                if (typeof Sound !== 'undefined')
                    Sound.play('open');
            }

            // Столкновение с блоками
            if (this.hasBricks) {
                for (let i = this.bricks.length - 1; i >= 0; i--) {
                    const br = this.bricks[i];
                    if (b.x + b.r >= br.x && b.x - b.r <= br.x + br.w && b.y + b.r >= br.y && b.y - b.r <= br.y + br.h) {
                        const overlapLeft = (b.x + b.r) - br.x;
                        const overlapRight = (br.x + br.w) - (b.x - b.r);
                        const overlapTop = (b.y + b.r) - br.y;
                        const overlapBottom = (br.y + br.h) - (b.y - b.r);
                        const minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);

                        if (minOverlap === overlapLeft || minOverlap === overlapRight) {
                            b.vx = -b.vx;
                        } else {
                            b.vy = -b.vy;
                        }

                        br.hp--;
                        if (br.hp <= 0) {
                            const cxBrick = br.x + br.w / 2;
                            const cyBrick = br.y + br.h / 2;
                            this.spawnParticles(cxBrick, cyBrick, br.color);
                            this.spawnPowerup(cxBrick, cyBrick, b.lastHitter);
                            this.bricks.splice(i, 1);

                            if (b.lastHitter === 'ai' && !this.isMirrorMode) {
                                this.aiScore += 10;
                                if (this.hasTopPaddle && this.aiScore >= this.winScore) {
                                    this.finishGame('🤖 ИИ набрал ' + this.aiScore + ' очков и победил!');
                                    return;
                                }
                            } else {
                                this.playerScore += 10;
                                if (this.hasTopPaddle && !this.isMirrorMode && this.playerScore >= this.winScore) {
                                    this.finishGame('🏆 Победа! Вы набрали ' + this.playerScore + ' очков!');
                                    return;
                                }
                            }
                            if (typeof Sound !== 'undefined')
                                Sound.play('eat');
                        } else {
                            br.color = '#64748b';
                            if (typeof Sound !== 'undefined')
                                Sound.play('open');
                        }
                        break;
                    }
                }
                if (this.bricks.length === 0) {
                    this.level++;
                    this.playerScore += 50;
                    this.powerups = [];
                    if (typeof Sound !== 'undefined')
                        Sound.play('win');
                    if (this.hasTopPaddle && !this.isMirrorMode && this.playerScore >= this.winScore) {
                        this.finishGame('🏆 Победа! Вы набрали ' + this.playerScore + ' очков!');
                        return;
                    }
                    this.buildBricks();
                    this.resetBalls('player');
                    return;
                }
            }
            // Вылет мяча за нижнюю или верхнюю границу
            if (b.y + b.r >= this.arenaY + this.arenaH) {
                b.y = this.arenaY + this.arenaH - b.r;
                if (this.balls.length > 1) {
                    this.balls.splice(bi, 1);
                    continue;
                }
                if (this.hasTopPaddle && !this.isMirrorMode) {
                    this.aiScore += this.hasBricks ? 30 : 1;
                    if (typeof Sound !== 'undefined')
                        Sound.play('boom');
                    if (this.aiScore >= this.winScore) {
                        this.finishGame('🤖 ИИ победил со счётом ' + this.aiScore + ':' + this.playerScore);
                        return;
                    }
                    this.resetBalls('player');
                    return;
                } else {
                    this.lives--;
                    if (typeof Sound !== 'undefined')
                        Sound.play('boom');
                    if (this.lives <= 0) {
                        this.finishGame('💥 Игра окончена! Счёт: ' + this.playerScore);
                        return;
                    }
                    this.resetBalls('player');
                    return;
                }
            } else if (this.hasTopPaddle && b.y - b.r <= this.arenaY) {
                b.y = this.arenaY + b.r;
                if (this.balls.length > 1) {
                    this.balls.splice(bi, 1);
                    continue;
                }
                if (this.isMirrorMode) {
                    this.lives--;
                    if (typeof Sound !== 'undefined')
                        Sound.play('boom');
                    if (this.lives <= 0) {
                        this.finishGame('💥 Пропущен удар сверху! Счёт: ' + this.playerScore);
                        return;
                    }
                    this.resetBalls('ai');
                    return;
                } else {
                    this.playerScore += this.hasBricks ? 30 : 1;
                    if (typeof Sound !== 'undefined')
                        Sound.play('win');
                    if (this.playerScore >= this.winScore) {
                        this.finishGame('🏆 Победа! Вы выиграли ' + this.playerScore + ':' + this.aiScore);
                        return;
                    }
                    this.resetBalls('ai');
                    return;
                }
            }
        }
    }
    finishGame(title) {
        this.isGameOver = true;
        this.winTitle = title;
        this.releasePointerLock();
        const prevBest = parseInt(localStorage.getItem('pongArkanoidBest') || '0', 10);
        if (this.playerScore > prevBest) {
            localStorage.setItem('pongArkanoidBest', String(this.playerScore));
        }
    }
    drawActiveEffectsBar(pad, yPos, theme, includeGlobal) {
        const badges = new Array();
        if (pad.wideTimer > 0)
            badges.push({
                icon: '↔️',
                sec: pad.wideTimer,
                max: 12,
                color: '#22c55e'
            });
        if (pad.narrowTimer > 0)
            badges.push({
                icon: '🤏',
                sec: pad.narrowTimer,
                max: 10,
                color: '#ef4444'
            });
        if (pad.stickyTimer > 0)
            badges.push({
                icon: '🧲',
                sec: pad.stickyTimer,
                max: 14,
                color: '#eab308'
            });
        if (pad.slowTimer > 0)
            badges.push({
                icon: '🧊',
                sec: pad.slowTimer,
                max: 10,
                color: '#6366f1'
            });

        if (includeGlobal && this.ballSpeedTimer > 0) {
            if (this.ballSpeedMult < 1) {
                badges.push({
                    icon: '🐢',
                    sec: this.ballSpeedTimer,
                    max: 10,
                    color: '#10b981'
                });
            } else {
                badges.push({
                    icon: '⚡',
                    sec: this.ballSpeedTimer,
                    max: 10,
                    color: '#f97316'
                });
            }
        }

        if (badges.length === 0)
            return;

        const ctx = this.ctx;
        const badgeW = 68;
        const badgeH = 20;
        const gap = 8;
        const totalW = badges.length * badgeW + (badges.length - 1) * gap;
        const startX = Math.floor(this.canvas.width / 2 - totalW / 2);

        for (let i = 0; i < badges.length; i++) {
            const b = badges[i];
            const bx = startX + i * (badgeW + gap);

            ctx.fillStyle = theme.cardBg;
            ctx.fillRect(bx, yPos, badgeW, badgeH);
            ctx.strokeStyle = b.color;
            ctx.lineWidth = 1.2;
            ctx.strokeRect(bx, yPos, badgeW, badgeH);

            const ratio = Math.max(0, Math.min(1, b.sec / b.max));
            ctx.fillStyle = b.color;
            ctx.globalAlpha = 0.28;
            ctx.fillRect(bx + 1, yPos + 1, Math.floor((badgeW - 2) * ratio), badgeH - 2);
            ctx.globalAlpha = 1;

            ctx.fillStyle = theme.text;
            ctx.font = 'bold 11px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(b.icon + ' ' + b.sec.toFixed(1) + 'с', bx + badgeW / 2, yPos + badgeH / 2);
        }
        ctx.textBaseline = 'alphabetic';
    }

    draw(theme, timestamp) {
        timestamp = timestamp || performance.now();
        if (!this.lastTime)
            this.lastTime = timestamp;
        const dt = Math.min(40, timestamp - this.lastTime);
        this.lastTime = timestamp;
        this.update(dt / 1000);
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx * (dt / 1000);
            p.y += p.vy * (dt / 1000);
            p.life -= dt;
            if (p.life <= 0)
                this.particles.splice(i, 1);
        }
        for (let i = this.floatingLabels.length - 1; i >= 0; i--) {
            const fl = this.floatingLabels[i];
            fl.y -= 28 * (dt / 1000);
            fl.life -= dt;
            if (fl.life <= 0)
                this.floatingLabels.splice(i, 1);
        }
        const ctx = this.ctx;
        const cx = this.canvas.width / 2;
        this.buttons = [];
        // Верхний HUD
        ctx.fillStyle = theme.text;
        ctx.font = 'bold 24px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🏓 Понг-Арканоид', cx, 36);
        let hudText = '';
        if (this.hasTopPaddle && !this.isMirrorMode) {
            hudText = 'Вы: ' + this.playerScore + '   |   ИИ: ' + this.aiScore + '   |   До ' + this.winScore + ' очк.';
        } else {
            const modeName = this.isMirrorMode ? 'Режим Зеркала' : 'Ур. ' + this.level;
            const safeLives = Math.max(0, this.lives);
            const livesStr = safeLives > 3 ? (safeLives + '×❤️') : '❤️'.repeat(safeLives);
            hudText = modeName + '   |   Счёт: ' + this.playerScore + '   |   Жизни: ' + livesStr;
        }
        ctx.fillStyle = theme.subtext;
        ctx.font = 'bold 14px sans-serif';
        ctx.fillText(hudText, cx, 60);
        // Игровая арена
        ctx.fillStyle = theme.cardBg;
        ctx.fillRect(this.arenaX, this.arenaY, this.arenaW, this.arenaH);
        ctx.strokeStyle = theme.border;
        ctx.lineWidth = 2;
        ctx.strokeRect(this.arenaX, this.arenaY, this.arenaW, this.arenaH);
        if (!this.hasBricks) {
            ctx.save();
            ctx.setLineDash(new Array(8, 8));
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
            ctx.beginPath();
            ctx.moveTo(this.arenaX + 12, this.arenaY + this.arenaH / 2);
            ctx.lineTo(this.arenaX + this.arenaW - 12, this.arenaY + this.arenaH / 2);
            ctx.stroke();
            ctx.restore();
        }
        // Блоки
        for (let i = 0; i < this.bricks.length; i++) {
            const br = this.bricks[i];
            ctx.fillStyle = br.color;
            ctx.fillRect(br.x, br.y, br.w, br.h);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
            ctx.fillRect(br.x, br.y, br.w, 4);
            if (br.hp > 1) {
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 1.5;
                ctx.strokeRect(br.x + 1, br.y + 1, br.w - 2, br.h - 2);
            }
        }
        // Падающие капсулы
        for (let i = 0; i < this.powerups.length; i++) {
            const pu = this.powerups[i];
            ctx.fillStyle = this.mysteryCapsules ? '#7e22ce' : pu.type.color;
            ctx.fillRect(pu.x - pu.w / 2, pu.y - pu.h / 2, pu.w, pu.h);
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.2;
            ctx.strokeRect(pu.x - pu.w / 2, pu.y - pu.h / 2, pu.w, pu.h);
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 11px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(this.mysteryCapsules ? '❓' : pu.type.icon, pu.x, pu.y);
        }
        ctx.textBaseline = 'alphabetic';
        // Нижняя ракетка
        ctx.fillStyle = this.bottomPaddle.slowTimer > 0 ? '#6366f1' : '#3b82f6';
        ctx.fillRect(this.bottomPaddle.x, this.bottomPaddle.y, this.bottomPaddle.w, this.bottomPaddle.h);
        ctx.fillStyle = this.bottomPaddle.stickyTimer > 0 ? '#facc15' : '#93c5fd';
        ctx.fillRect(this.bottomPaddle.x + 2, this.bottomPaddle.y, this.bottomPaddle.w - 4, 3);
        // Верхняя ракетка
        if (this.hasTopPaddle) {
            ctx.fillStyle = this.topPaddle.slowTimer > 0
                 ? '#6366f1'
                 : (this.isMirrorMode ? '#3b82f6' : '#ef4444');
            ctx.fillRect(this.topPaddle.x, this.topPaddle.y, this.topPaddle.w, this.topPaddle.h);
            ctx.fillStyle = this.topPaddle.stickyTimer > 0
                 ? '#facc15'
                 : (this.isMirrorMode ? '#93c5fd' : '#fca5a5');
            ctx.fillRect(this.topPaddle.x + 2, this.topPaddle.y + this.topPaddle.h - 3, this.topPaddle.w - 4, 3);
        }
        // Мячи
        for (let i = 0; i < this.balls.length; i++) {
            const b = this.balls[i];
            ctx.fillStyle = '#facc15';
            ctx.beginPath();
            ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
            ctx.fill();
        }
        // Подсказка запуска
        const hasPlayerStuck = this.balls.some(function (b) {
            return b.stuckTo === 'player';
        });
        if (!this.isGameOver && hasPlayerStuck) {
            const isLocked = document.pointerLockElement === this.canvas;
            ctx.fillStyle = 'rgba(248, 250, 252, 0.85)';
            ctx.font = 'bold 13px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(
                isLocked ? 'Кликните или нажмите [Пробел] для запуска' : 'Кликните по полю для захвата мыши и запуска',
                cx,
                this.bottomPaddle.y - 26);
        }
        // Всплывающие надписи бонусов
        for (let i = 0; i < this.floatingLabels.length; i++) {
            const fl = this.floatingLabels[i];
            ctx.globalAlpha = Math.max(0, fl.life / 950);
            ctx.fillStyle = fl.color;
            ctx.font = 'bold 13px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(fl.text, fl.x, fl.y);
        }
        ctx.globalAlpha = 1;
        // Искры
        for (let i = 0; i < this.particles.length; i++) {
            const p = this.particles[i];
            ctx.globalAlpha = Math.max(0, p.life / 320);
            ctx.fillStyle = p.color;
            ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
        }
        ctx.globalAlpha = 1;
        // Полоска таймеров игрока под ареной (включая скорость мяча)
        this.drawActiveEffectsBar(this.bottomPaddle, this.arenaY + this.arenaH + 6, theme, true);

        // Полоска таймеров ИИ над ареной (в режиме дуэли с ИИ)
        if (this.hasTopPaddle && !this.isMirrorMode) {
            this.drawActiveEffectsBar(this.topPaddle, this.arenaY - 24, theme, false);
        }
        // Нижние кнопки
        const footerY = this.arenaY + this.arenaH + 34;
        ctx.fillStyle = theme.btnBg;
        ctx.fillRect(cx - 175, footerY, 165, 38);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🔄 Заново', cx - 92, footerY + 19);
        this.buttons.push({
            x: cx - 175,
            y: footerY,
            w: 165,
            h: 38,
            onClick: () => {
                this.resetGame();
            }
        });
        ctx.fillStyle = theme.secBtnBg;
        ctx.fillRect(cx + 10, footerY, 165, 38);
        ctx.fillStyle = theme.secBtnText;
        ctx.fillText('← В меню', cx + 92, footerY + 19);
        ctx.textBaseline = 'alphabetic';
        this.buttons.push({
            x: cx + 10,
            y: footerY,
            w: 165,
            h: 38,
            onClick: () => {
                this.releasePointerLock();
                if (typeof this.onExit === 'function')
                    this.onExit();
            }
        });
        // Экран конца игры
        if (this.isGameOver) {
            ctx.fillStyle = 'rgba(2, 6, 23, 0.82)';
            ctx.fillRect(this.arenaX, this.arenaY, this.arenaW, this.arenaH);
            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 24px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(this.winTitle, cx, this.arenaY + this.arenaH / 2 - 20);
            ctx.fillStyle = '#3b82f6';
            ctx.fillRect(cx - 105, this.arenaY + this.arenaH / 2 + 16, 210, 42);
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 15px sans-serif';
            ctx.textBaseline = 'middle';
            ctx.fillText('Сыграть ещё раз [R]', cx, this.arenaY + this.arenaH / 2 + 37);
            ctx.textBaseline = 'alphabetic';
            this.buttons.push({
                x: cx - 105,
                y: this.arenaY + this.arenaH / 2 + 16,
                w: 210,
                h: 42,
                onClick: () => {
                    this.resetGame();
                }
            });
        }
    }
}
registerGame({
    id: 'pong_arkanoid',
    title: '🏓 Понг-Арканоид',
    config: {
        hasBricks: 1,
        hasTopPaddle: 1,
        topMode: 1,
        mysteryCapsules: 0,
        ballSpeed: 6
    },
    presets: new Array({
        label: '🧱 Арканоид',
        values: {
            hasBricks: 1,
            hasTopPaddle: 0,
            topMode: 1,
            ballSpeed: 6
        }
    }, {
        label: '🏓 Понг с ИИ',
        values: {
            hasBricks: 0,
            hasTopPaddle: 1,
            topMode: 1,
            ballSpeed: 6
        }
    }, {
        label: '🔄 Понг: Зеркало',
        values: {
            hasBricks: 0,
            hasTopPaddle: 1,
            topMode: 0,
            ballSpeed: 6
        }
    }, {
        label: '🪞 Гибрид: Зеркало',
        values: {
            hasBricks: 1,
            hasTopPaddle: 1,
            topMode: 0,
            ballSpeed: 6
        }
    }, {
        label: '⚔️ Гибрид: ИИ',
        values: {
            hasBricks: 1,
            hasTopPaddle: 1,
            topMode: 1,
            ballSpeed: 6
        }
    }),
    settingsFields: new Array({
        key: 'hasBricks',
        label: 'Блоки из арканоида',
        type: 'toggle',
        offLabel: 'Выкл',
        onLabel: 'Вкл',
        onChange: function (cfg) {
            if (cfg.hasBricks === 0)
                cfg.hasTopPaddle = 1;
        }
    }, {
        key: 'hasTopPaddle',
        label: 'Верхняя ракетка',
        type: 'toggle',
        offLabel: 'Выкл',
        onLabel: 'Вкл',
        onChange: function (cfg) {
            if (cfg.hasTopPaddle === 0)
                cfg.hasBricks = 1;
        }
    }, {
        key: 'topMode',
        label: 'Управление верхом',
        type: 'toggle',
        offLabel: 'Зеркало',
        onLabel: 'ИИ',
        visibleIf: function (cfg) {
            return cfg.hasTopPaddle === 1;
        }
    }, {
        key: 'mysteryCapsules',
        label: 'Тайные капсулы (❓)',
        type: 'toggle',
        offLabel: 'Видны',
        onLabel: 'Скрыты',
        visibleIf: function (cfg) {
            return cfg.hasBricks === 1;
        }
    }, {
        key: 'ballSpeed',
        label: 'Скорость мяча',
        min: 4,
        max: 10
    }),
    getSummary: function (cfg) {
        if (cfg.hasBricks === 1 && cfg.hasTopPaddle === 0) {
            return 'Классический Арканоид' + (cfg.mysteryCapsules ? ' (Тайные капсулы)' : '');
        }
        if (cfg.hasBricks === 0 && cfg.hasTopPaddle === 1) {
            return (cfg.topMode === 0 ? 'Понг: Зеркало на счёт' : 'Классический Понг с ИИ') + ' (скорость ' + cfg.ballSpeed + ')';
        }
        const modeStr = cfg.topMode === 0 ? 'Зеркало' : 'Против ИИ';
        return 'Гибрид: Блоки + Ракетка (' + modeStr + ')';
    },
    getRecord: function () {
        return 'Лучший счёт: ' + (localStorage.getItem('pongArkanoidBest') || '0');
    },
    resetRecord: function () {
        localStorage.removeItem('pongArkanoidBest');
    },
    create: function (canvas, ctx, onExit, config) {
        return new PongArkanoidGame(canvas, ctx, onExit, config);
    }
});
