class SpaceShooterGame {
    constructor(canvas, ctx, onExit, config) {
        config = config || {
            difficulty: 2
        };
        this.canvas = canvas;
        this.ctx = ctx;
        this.onExit = onExit;

        this.difficulty = config.difficulty || 2;

        this.keys = {};
        this.handleKeyUpBound = this.handleKeyUp.bind(this);
        window.addEventListener('keyup', this.handleKeyUpBound);

        this.updateLayout();
        this.reset();
    }

    updateLayout() {
        this.boardWidth = Math.min(this.canvas.width - 40, 560);
        this.boardHeight = Math.min(this.canvas.height - 110, 680);
        this.offsetX = Math.floor((this.canvas.width - this.boardWidth) / 2);
        this.offsetY = Math.floor((this.canvas.height - this.boardHeight) / 2) + 25;

        if (this.player) {
            this.player.x = Math.max(24, Math.min(this.boardWidth - 24, this.player.x));
            this.player.y = Math.max(40, Math.min(this.boardHeight - 30, this.player.y));
        }
    }

    reset() {
        this.player = {
            x: Math.floor(this.boardWidth / 2),
            y: this.boardHeight - 60,
            radius: 18,
            speed: 360,
            shootCooldown: 0,
            doubleShotTimer: 0,
            shieldTimer: 0,
            invulnTimer: 1500
        };

        this.bullets = new Array();
        this.enemyBullets = new Array();
        this.enemies = new Array();
        this.powerups = new Array();
        this.particles = new Array();

        this.boss = null;
        this.bossesDefeated = 0;
        this.nextBossScore = 800;

        this.stars = new Array(55);
        for (let i = 0; i < 55; i++) {
            this.stars[i] = {
                x: Math.random() * this.boardWidth,
                y: Math.random() * this.boardHeight,
                size: 1 + Math.random() * 2,
                speed: 40 + Math.random() * 110
            };
        }

        this.score = 0;
        this.highScore = Number(localStorage.getItem('shooterHighScore')) || 0;
        this.lives = 3;
        this.wave = 1;
        this.spawnTimer = 800;
        this.gameOver = false;
    }

    handleKeyDown(key) {
        const k = key.toLowerCase();
        this.keys[k] = true;

        if (this.gameOver && (k === ' ' || k === 'enter')) {
            this.reset();
        }
    }

    handleKeyUp(e) {
        this.keys[e.key.toLowerCase()] = false;
    }

    handleLeftClick() {
        if (this.gameOver) {
            this.reset();
        } else {
            this.firePlayerBullet();
        }
    }

    firePlayerBullet() {
        if (this.player.shootCooldown > 0 || this.gameOver)
            return;

        if (this.player.doubleShotTimer > 0) {
            this.bullets.push({
                x: this.player.x - 11,
                y: this.player.y - 16,
                vy: -580
            });
            this.bullets.push({
                x: this.player.x + 11,
                y: this.player.y - 16,
                vy: -580
            });
            this.player.shootCooldown = 190;
        } else {
            this.bullets.push({
                x: this.player.x,
                y: this.player.y - 18,
                vy: -580
            });
            this.player.shootCooldown = 230;
        }

        if (typeof Sound !== 'undefined')
            Sound.play('open');
    }

    spawnExplosion(x, y, color, count) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 50 + Math.random() * 180;
            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 300 + Math.random() * 250,
                maxLife: 550,
                color: color,
                size: 2 + Math.random() * 3
            });
        }
    }

    spawnBoss() {
        const bossTypeIndex = this.bossesDefeated % 3;
        const cycle = Math.floor(this.bossesDefeated / 3);
        const hpMult = (1 + cycle * 0.5) * (0.8 + this.difficulty * 0.2);

        if (bossTypeIndex === 0) {
            // Босс 1: Космический Змей (голова + 7 сегментов)
            const maxHp = Math.floor(32 * hpMult);
            const segs = new Array(8);
            for (let i = 0; i < 8; i++) {
                segs[i] = {
                    x: this.boardWidth / 2,
                    y: 70 - i * 18,
                    radius: i === 0 ? 22 : 16
                };
            }
            this.boss = {
                type: 'snake',
                name: 'КОСМИЧЕСКИЙ ЗМЕЙ',
                x: this.boardWidth / 2,
                y: 85,
                hp: maxHp,
                maxHp: maxHp,
                segments: segs,
                time: 0,
                shootTimer: 1200,
                points: 600
            };
        } else if (bossTypeIndex === 1) {
            // Босс 2: Большой Дредноут с несколькими режимами огня
            const maxHp = Math.floor(45 * hpMult);
            this.boss = {
                type: 'cruiser',
                name: 'ДРЕДНОУТ «ЛЕВИАФАН»',
                x: this.boardWidth / 2,
                y: 95,
                vx: 110,
                radius: 42,
                hp: maxHp,
                maxHp: maxHp,
                attackMode: 0,
                shootTimer: 1100,
                points: 850
            };
        } else {
            // Босс 3: Зеркальная копия игрока
            const maxHp = Math.floor(36 * hpMult);
            this.boss = {
                type: 'mirror',
                name: 'ТЁМНЫЙ ДВОЙНИК',
                x: this.boardWidth / 2,
                y: 105,
                vx: 220,
                radius: 20,
                hp: maxHp,
                maxHp: maxHp,
                shootTimer: 650,
                shieldTimer: 0,
                shieldCooldown: 4500,
                points: 1000
            };
        }

        if (typeof Sound !== 'undefined')
            Sound.play('boom');
    }

    spawnEnemy() {
        const roll = Math.random();
        const x = 35 + Math.random() * (this.boardWidth - 70);
        const speedMult = 1 + (this.wave - 1) * 0.08 + (this.difficulty - 2) * 0.18;

        if (roll < 0.55) {
            this.enemies.push({
                type: 'scout',
                x: x,
                y: -25,
                vx: (Math.random() - 0.5) * 70,
                vy: 135 * speedMult,
                radius: 16,
                hp: 1,
                points: 50,
                shootTimer: 1600 + Math.random() * 1400
            });
        } else if (roll < 0.85) {
            this.enemies.push({
                type: 'zigzag',
                x: x,
                y: -25,
                vx: (Math.random() < 0.5 ? -1 : 1) * 160,
                vy: 175 * speedMult,
                radius: 15,
                hp: 1,
                points: 80,
                shootTimer: 99999
            });
        } else {
            this.enemies.push({
                type: 'heavy',
                x: x,
                y: -32,
                vx: 0,
                vy: 75 * speedMult,
                radius: 24,
                hp: 3,
                points: 200,
                shootTimer: 1100
            });
        }
    }

    addScore(pts) {
        this.score += pts;
        this.wave = 1 + Math.floor(this.score / 1000);
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('shooterHighScore', this.highScore);
        }

        if (!this.boss && this.score >= this.nextBossScore) {
            this.spawnBoss();
        }
    }

    damagePlayer() {
        if (this.player.invulnTimer > 0 || this.gameOver)
            return;

        if (this.player.shieldTimer > 0) {
            this.player.shieldTimer = 0;
            this.player.invulnTimer = 1000;
            this.spawnExplosion(this.player.x, this.player.y, '#38bdf8', 14);
            if (typeof Sound !== 'undefined')
                Sound.play('flag');
            return;
        }

        this.spawnExplosion(this.player.x, this.player.y, '#f97316', 24);
        if (typeof Sound !== 'undefined')
            Sound.play('boom');
        this.lives--;

        if (this.lives <= 0) {
            this.gameOver = true;
        } else {
            this.player.invulnTimer = 2000;
        }
    }

    updateBoss(dt) {
        if (!this.boss)
            return;
        const dtSec = dt / 1000;
        const b = this.boss;
        const bulletSpeed = 260 + this.difficulty * 35;

        if (b.type === 'snake') {
            // Движение головы змея по плавной восьмёрке и следование сегментов
            b.time += dtSec * (1.8 + this.difficulty * 0.25);
            const centerX = this.boardWidth / 2;
            const ampX = this.boardWidth * 0.36;
            b.x = centerX + Math.sin(b.time) * ampX;
            b.y = 95 + Math.sin(b.time * 2) * 35;

            b.segments[0].x = b.x;
            b.segments[0].y = b.y;

            for (let i = 1; i < b.segments.length; i++) {
                const prev = b.segments[i - 1];
                const curr = b.segments[i];
                const dx = prev.x - curr.x;
                const dy = prev.y - curr.y;
                const dist = Math.hypot(dx, dy);
                const targetDist = 24;
                if (dist > targetDist) {
                    curr.x += (dx / dist) * (dist - targetDist);
                    curr.y += (dy / dist) * (dist - targetDist);
                }
            }

            b.shootTimer -= dt;
            if (b.shootTimer <= 0) {
                b.shootTimer = Math.max(650, 1250 - this.difficulty * 150);
                const shooterIdx = Math.floor(Math.random() * b.segments.length);
                const seg = b.segments[shooterIdx];
                const angle = Math.atan2(this.player.y - seg.y, this.player.x - seg.x);
                this.enemyBullets.push({
                    x: seg.x,
                    y: seg.y + 10,
                    vx: Math.cos(angle) * bulletSpeed * 0.7,
                    vy: Math.sin(angle) * bulletSpeed,
                    isHeavy: true
                });
            }
        } else if (b.type === 'cruiser') {
            // Движение большого дредноута
            b.x += b.vx * dtSec;
            if (b.x < 65 || b.x > this.boardWidth - 65) {
                b.vx = -b.vx;
                b.x = Math.max(65, Math.min(this.boardWidth - 65, b.x));
            }

            b.shootTimer -= dt;
            if (b.shootTimer <= 0) {
                b.attackMode = (b.attackMode + 1) % 3;
                if (b.attackMode === 0) {
                    // Режим 1: Веер из 5 снарядов
                    b.shootTimer = 1350;
                    const angles = new Array(-0.5, -0.25, 0, 0.25, 0.5);
                    for (let i = 0; i < angles.length; i++) {
                        const a = Math.PI / 2 + angles[i];
                        this.enemyBullets.push({
                            x: b.x,
                            y: b.y + 28,
                            vx: Math.cos(a) * bulletSpeed,
                            vy: Math.sin(a) * bulletSpeed,
                            isHeavy: true
                        });
                    }
                } else if (b.attackMode === 1) {
                    // Режим 2: Парный залп из бортовых турелей в игрока
                    b.shootTimer = 1000;
                    const offsets = new Array(-28, 28);
                    for (let i = 0; i < offsets.length; i++) {
                        const sx = b.x + offsets[i];
                        const angle = Math.atan2(this.player.y - b.y, this.player.x - sx);
                        this.enemyBullets.push({
                            x: sx,
                            y: b.y + 22,
                            vx: Math.cos(angle) * bulletSpeed * 1.1,
                            vy: Math.sin(angle) * bulletSpeed * 1.1,
                            isHeavy: false
                        });
                    }
                } else {
                    // Режим 3: Круговая волна из 8 снарядов
                    b.shootTimer = 1500;
                    for (let i = 0; i < 8; i++) {
                        const a = (Math.PI * 2 * i) / 8;
                        this.enemyBullets.push({
                            x: b.x,
                            y: b.y,
                            vx: Math.cos(a) * bulletSpeed * 0.75,
                            vy: Math.sin(a) * bulletSpeed * 0.75,
                            isHeavy: true
                        });
                    }
                }
            }
        } else if (b.type === 'mirror') {
            // Зеркальная копия игрока: повторяет позицию по X с уклонением и ставит щит
            if (b.shieldTimer > 0)
                b.shieldTimer = Math.max(0, b.shieldTimer - dt);
            b.shieldCooldown -= dt;
            if (b.shieldCooldown <= 0) {
                b.shieldTimer = 2600;
                b.shieldCooldown = 6500;
            }

            const targetX = this.player.x;
            const diffX = targetX - b.x;
            if (Math.abs(diffX) > 4) {
                b.x += Math.sign(diffX) * Math.min(Math.abs(diffX), (230 + this.difficulty * 35) * dtSec);
            }
            b.y = 95 + Math.sin(performance.now() * 0.004) * 20;

            b.shootTimer -= dt;
            if (b.shootTimer <= 0) {
                b.shootTimer = Math.max(420, 750 - this.difficulty * 90);
                // Двойной лазер как у игрока
                this.enemyBullets.push({
                    x: b.x - 11,
                    y: b.y + 16,
                    vx: 0,
                    vy: bulletSpeed * 1.25,
                    isHeavy: false
                });
                this.enemyBullets.push({
                    x: b.x + 11,
                    y: b.y + 16,
                    vx: 0,
                    vy: bulletSpeed * 1.25,
                    isHeavy: false
                });
            }
        }

        // Проверка попаданий пуль игрока по боссу
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const bul = this.bullets[i];
            let hit = false;

            if (b.type === 'snake') {
                for (let s = 0; s < b.segments.length; s++) {
                    const seg = b.segments[s];
                    if (Math.hypot(bul.x - seg.x, bul.y - seg.y) < seg.radius + 5) {
                        hit = true;
                        break;
                    }
                }
            } else {
                if (Math.hypot(bul.x - b.x, bul.y - b.y) < b.radius + 5) {
                    hit = true;
                }
            }

            if (hit) {
                this.bullets.splice(i, 1);

                if (b.type === 'mirror' && b.shieldTimer > 0) {
                    this.spawnExplosion(bul.x, bul.y, '#38bdf8', 5);
                    continue;
                }

                b.hp--;
                this.spawnExplosion(bul.x, bul.y, '#fde047', 7);

                if (b.hp <= 0) {
                    const reward = b.points;
                    this.spawnExplosion(b.x, b.y, '#f97316', 45);
                    if (typeof Sound !== 'undefined')
                        Sound.play('win');

                    // Выпадение гарантированного бонуса при победе над боссом
                    const pTypes = new Array('double', 'shield', 'life');
                    const pType = pTypes[this.bossesDefeated % pTypes.length];
                    this.powerups.push({
                        x: b.x,
                        y: b.y,
                        vy: 100,
                        type: pType
                    });

                    this.boss = null;
                    this.bossesDefeated++;
                    this.nextBossScore = this.score + reward + 900;
                    this.addScore(reward);
                    break;
                }
            }
        }
    }

    update(dt) {
        const dtSec = dt / 1000;

        for (let i = 0; i < this.stars.length; i++) {
            const s = this.stars[i];
            s.y += s.speed * dtSec;
            if (s.y > this.boardHeight) {
                s.y = 0;
                s.x = Math.random() * this.boardWidth;
            }
        }

        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx * dtSec;
            p.y += p.vy * dtSec;
            p.life -= dt;
            if (p.life <= 0) {
                this.particles.splice(i, 1);
            }
        }

        if (this.gameOver)
            return;

        if (this.player.shootCooldown > 0)
            this.player.shootCooldown = Math.max(0, this.player.shootCooldown - dt);
        if (this.player.doubleShotTimer > 0)
            this.player.doubleShotTimer = Math.max(0, this.player.doubleShotTimer - dt);
        if (this.player.shieldTimer > 0)
            this.player.shieldTimer = Math.max(0, this.player.shieldTimer - dt);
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

        if (dx !== 0 && dy !== 0) {
            const inv = 1 / Math.sqrt(2);
            dx *= inv;
            dy *= inv;
        }

        this.player.x = Math.max(22, Math.min(this.boardWidth - 22, this.player.x + dx * this.player.speed * dtSec));
        this.player.y = Math.max(40, Math.min(this.boardHeight - 26, this.player.y + dy * this.player.speed * dtSec));

        if (this.keys[' ']) {
            this.firePlayerBullet();
        }

        // Спавн обычных врагов (замедляется во время боя с боссом)
        this.spawnTimer -= dt;
        if (this.spawnTimer <= 0) {
            if (!this.boss || this.enemies.length < 2) {
                this.spawnEnemy();
            }
            const baseDelay = Math.max(400, 1200 - (this.wave - 1) * 70 - (this.difficulty - 2) * 180);
            this.spawnTimer = this.boss ? baseDelay * 2.2 : baseDelay;
        }

        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const b = this.bullets[i];
            b.y += b.vy * dtSec;
            if (b.y < -20) {
                this.bullets.splice(i, 1);
            }
        }

        for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
            const eb = this.enemyBullets[i];
            eb.x += eb.vx * dtSec;
            eb.y += eb.vy * dtSec;

            if (Math.hypot(eb.x - this.player.x, eb.y - this.player.y) < this.player.radius + 4) {
                this.enemyBullets.splice(i, 1);
                this.damagePlayer();
                continue;
            }

            if (eb.y > this.boardHeight + 20 || eb.x < -20 || eb.x > this.boardWidth + 20) {
                this.enemyBullets.splice(i, 1);
            }
        }

        this.updateBoss(dt);
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const en = this.enemies[i];
            en.x += en.vx * dtSec;
            en.y += en.vy * dtSec;

            if (en.x < en.radius + 8 || en.x > this.boardWidth - en.radius - 8) {
                en.vx = -en.vx;
                en.x = Math.max(en.radius + 8, Math.min(this.boardWidth - en.radius - 8, en.x));
            }

            en.shootTimer -= dt;
            if (en.shootTimer <= 0 && en.y > 20 && en.y < this.boardHeight - 130) {
                const bulletSpeed = 240 + (this.difficulty - 2) * 40;
                const baseAngle = Math.atan2(this.player.y - en.y, this.player.x - en.x);

                if (en.type === 'heavy') {
                    en.shootTimer = Math.max(1100, 1750 - this.difficulty * 150);
                    const spread = new Array(-0.32, 0, 0.32);
                    for (let s = 0; s < spread.length; s++) {
                        const a = baseAngle + spread[s];
                        this.enemyBullets.push({
                            x: en.x,
                            y: en.y + en.radius,
                            vx: Math.cos(a) * bulletSpeed * 0.75,
                            vy: Math.sin(a) * bulletSpeed,
                            isHeavy: true
                        });
                    }
                } else {
                    en.shootTimer = 2200;
                    this.enemyBullets.push({
                        x: en.x,
                        y: en.y + en.radius,
                        vx: Math.cos(baseAngle) * bulletSpeed * 0.45,
                        vy: bulletSpeed,
                        isHeavy: false
                    });
                }
            }

            if (Math.hypot(en.x - this.player.x, en.y - this.player.y) < en.radius + this.player.radius - 4) {
                this.enemies.splice(i, 1);
                this.damagePlayer();
                continue;
            }

            let destroyed = false;
            for (let b = this.bullets.length - 1; b >= 0; b--) {
                const bul = this.bullets[b];
                if (Math.hypot(bul.x - en.x, bul.y - en.y) < en.radius + 6) {
                    this.bullets.splice(b, 1);
                    en.hp--;
                    this.spawnExplosion(bul.x, bul.y, '#fde047', 6);

                    if (en.hp <= 0) {
                        this.addScore(en.points);
                        this.spawnExplosion(en.x, en.y, en.type === 'heavy' ? '#a855f7' : '#ef4444', 18);
                        if (typeof Sound !== 'undefined')
                            Sound.play('eat');

                        if (Math.random() < 0.22) {
                            const pTypes = new Array('double', 'shield', 'life');
                            const pType = pTypes[Math.floor(Math.random() * pTypes.length)];
                            this.powerups.push({
                                x: en.x,
                                y: en.y,
                                vy: 110,
                                type: pType
                            });
                        }

                        this.enemies.splice(i, 1);
                        destroyed = true;
                    }
                    break;
                }
            }

            if (!destroyed && en.y > this.boardHeight + 40) {
                this.enemies.splice(i, 1);
            }
        }

        for (let i = this.powerups.length - 1; i >= 0; i--) {
            const pw = this.powerups[i];
            pw.y += pw.vy * dtSec;

            if (Math.hypot(pw.x - this.player.x, pw.y - this.player.y) < this.player.radius + 14) {
                if (pw.type === 'double') {
                    this.player.doubleShotTimer = 9000;
                } else if (pw.type === 'shield') {
                    this.player.shieldTimer = 10000;
                } else if (pw.type === 'life') {
                    this.lives = Math.min(5, this.lives + 1);
                }
                this.addScore(100);
                if (typeof Sound !== 'undefined')
                    Sound.play('win');
                this.powerups.splice(i, 1);
                continue;
            }

            if (pw.y > this.boardHeight + 30) {
                this.powerups.splice(i, 1);
            }
        }
    }
    drawBoss() {
        if (!this.boss)
            return;
        const ctx = this.ctx;
        const b = this.boss;

        if (b.type === 'snake') {
            for (let i = b.segments.length - 1; i >= 0; i--) {
                const seg = b.segments[i];
                const sx = this.offsetX + seg.x;
                const sy = this.offsetY + seg.y;

                ctx.fillStyle = i === 0 ? '#10b981' : (i % 2 === 0 ? '#059669' : '#34d399');
                ctx.beginPath();
                ctx.arc(sx, sy, seg.radius, 0, Math.PI * 2);
                ctx.fill();

                if (i === 0) {
                    ctx.fillStyle = '#fef08a';
                    ctx.beginPath();
                    ctx.arc(sx - 7, sy + 5, 4, 0, Math.PI * 2);
                    ctx.arc(sx + 7, sy + 5, 4, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        } else if (b.type === 'cruiser') {
            const bx = this.offsetX + b.x;
            const by = this.offsetY + b.y;

            ctx.fillStyle = '#6d28d9';
            ctx.beginPath();
            ctx.moveTo(bx, by + 40);
            ctx.lineTo(bx - 52, by - 10);
            ctx.lineTo(bx - 34, by - 36);
            ctx.lineTo(bx + 34, by - 36);
            ctx.lineTo(bx + 52, by - 10);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = '#c084fc';
            ctx.fillRect(bx - 32, by + 4, 8, 18);
            ctx.fillRect(bx + 24, by + 4, 8, 18);

            ctx.fillStyle = '#f43f5e';
            ctx.beginPath();
            ctx.arc(bx, by - 4, 12, 0, Math.PI * 2);
            ctx.fill();
        } else if (b.type === 'mirror') {
            const bx = this.offsetX + b.x;
            const by = this.offsetY + b.y;

            ctx.fillStyle = '#1e293b';
            ctx.strokeStyle = '#f43f5e';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(bx, by + 22);
            ctx.lineTo(bx - 19, by - 15);
            ctx.lineTo(bx, by - 8);
            ctx.lineTo(bx + 19, by - 15);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#f43f5e';
            ctx.beginPath();
            ctx.arc(bx, by + 2, 5, 0, Math.PI * 2);
            ctx.fill();

            if (b.shieldTimer > 0) {
                ctx.strokeStyle = '#f43f5e';
                ctx.lineWidth = 2.5;
                ctx.beginPath();
                ctx.arc(bx, by, 26, 0, Math.PI * 2);
                ctx.stroke();
            }
        }

        const barW = this.boardWidth - 80;
        const barH = 14;
        const barX = this.offsetX + 40;
        const barY = this.offsetY + 12;

        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.fillRect(barX, barY, barW, barH);

        ctx.fillStyle = '#ef4444';
        ctx.fillRect(barX, barY, Math.max(0, Math.floor(barW * (b.hp / b.maxHp))), barH);

        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1;
        ctx.strokeRect(barX, barY, barW, barH);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(b.name + ' (' + b.hp + '/' + b.maxHp + ')', barX + barW / 2, barY + barH / 2);
        ctx.textBaseline = 'alphabetic';
    }
    drawBonusTimers() {
        const ctx = this.ctx;
        let barY = this.boss ? this.offsetY + 34 : this.offsetY + 14;
        const barX = this.offsetX + 14;
        const barW = 136;
        const barH = 18;

        const activeTimers = new Array();
        if (this.player.doubleShotTimer > 0) {
            activeTimers.push({
                label: '2X Лазер: ' + (this.player.doubleShotTimer / 1000).toFixed(1) + 'с',
                ratio: Math.min(1, this.player.doubleShotTimer / 9000),
                color: '#f59e0b'
            });
        }
        if (this.player.shieldTimer > 0) {
            activeTimers.push({
                label: 'Щит: ' + (this.player.shieldTimer / 1000).toFixed(1) + 'с',
                ratio: Math.min(1, this.player.shieldTimer / 10000),
                color: '#0ea5e9'
            });
        }

        for (let i = 0; i < activeTimers.length; i++) {
            const item = activeTimers[i];

            ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
            ctx.fillRect(barX, barY, barW, barH);

            ctx.fillStyle = item.color;
            ctx.fillRect(barX, barY, Math.floor(barW * item.ratio), barH);

            ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
            ctx.lineWidth = 1;
            ctx.strokeRect(barX, barY, barW, barH);

            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 11px sans-serif';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillText(item.label, barX + 6, barY + barH / 2);

            barY += barH + 8;
        }

        ctx.textBaseline = 'alphabetic';
    }

    draw(theme, timestamp) {
        timestamp = timestamp || performance.now();
        if (!this.lastTime)
            this.lastTime = timestamp;
        const dt = Math.min(50, timestamp - this.lastTime);
        this.lastTime = timestamp;

        this.update(dt);

        const ctx = this.ctx;

        ctx.fillStyle = theme.text;
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(
            '🚀 Волна ' + this.wave +
            '   ❤️ ' + this.lives +
            '   💥 ' + this.score +
            '   🏆 ' + this.highScore,
            this.offsetX,
            this.offsetY - 14);

        ctx.textAlign = 'right';
        ctx.fillStyle = theme.subtext;
        ctx.font = '13px sans-serif';
        ctx.fillText('WASD — полёт | Пробел — огонь | Esc — меню', this.offsetX + this.boardWidth, this.offsetY - 14);

        ctx.save();
        ctx.beginPath();
        ctx.rect(this.offsetX, this.offsetY, this.boardWidth, this.boardHeight);
        ctx.clip();

        ctx.fillStyle = '#020617';
        ctx.fillRect(this.offsetX, this.offsetY, this.boardWidth, this.boardHeight);

        ctx.fillStyle = '#e2e8f0';
        for (let i = 0; i < this.stars.length; i++) {
            const s = this.stars[i];
            ctx.fillRect(this.offsetX + s.x, this.offsetY + s.y, s.size, s.size);
        }

        for (let i = 0; i < this.powerups.length; i++) {
            const pw = this.powerups[i];
            const px = this.offsetX + pw.x;
            const py = this.offsetY + pw.y;

            ctx.fillStyle = pw.type === 'double' ? '#f59e0b' : (pw.type === 'shield' ? '#0ea5e9' : '#22c55e');
            ctx.beginPath();
            ctx.arc(px, py, 13, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 12px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            const label = pw.type === 'double' ? '2X' : (pw.type === 'shield' ? 'S' : '+1');
            ctx.fillText(label, px, py);
        }

        ctx.fillStyle = '#38bdf8';
        for (let i = 0; i < this.bullets.length; i++) {
            const b = this.bullets[i];
            ctx.fillRect(this.offsetX + b.x - 2, this.offsetY + b.y - 8, 4, 14);
        }

        for (let i = 0; i < this.enemyBullets.length; i++) {
            const eb = this.enemyBullets[i];
            ctx.fillStyle = eb.isHeavy ? '#c084fc' : '#fb7185';
            ctx.beginPath();
            ctx.arc(this.offsetX + eb.x, this.offsetY + eb.y, eb.isHeavy ? 5.5 : 4, 0, Math.PI * 2);
            ctx.fill();
        }

        for (let i = 0; i < this.enemies.length; i++) {
            const en = this.enemies[i];
            const ex = this.offsetX + en.x;
            const ey = this.offsetY + en.y;

            ctx.fillStyle = en.type === 'heavy' ? '#a855f7' : (en.type === 'zigzag' ? '#f97316' : '#ef4444');
            ctx.beginPath();
            ctx.moveTo(ex, ey + en.radius);
            ctx.lineTo(ex - en.radius, ey - en.radius * 0.7);
            ctx.lineTo(ex + en.radius, ey - en.radius * 0.7);
            ctx.closePath();
            ctx.fill();

            if (en.type === 'heavy') {
                const hpW = 34;
                ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
                ctx.fillRect(ex - hpW / 2, ey - en.radius - 8, hpW, 4);
                ctx.fillStyle = '#e879f9';
                ctx.fillRect(ex - hpW / 2, ey - en.radius - 8, Math.floor(hpW * (en.hp / 3)), 4);
            }
        }

        this.drawBoss();

        const showShip = this.player.invulnTimer <= 0 || Math.floor(timestamp / 100) % 2 === 0;
        if (showShip && !this.gameOver) {
            const px = this.offsetX + this.player.x;
            const py = this.offsetY + this.player.y;

            ctx.fillStyle = Math.floor(timestamp / 60) % 2 === 0 ? '#f97316' : '#facc15';
            ctx.beginPath();
            ctx.moveTo(px - 6, py + 14);
            ctx.lineTo(px, py + 24 + Math.random() * 6);
            ctx.lineTo(px + 6, py + 14);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = '#f8fafc';
            ctx.beginPath();
            ctx.moveTo(px, py - 20);
            ctx.lineTo(px - 17, py + 14);
            ctx.lineTo(px, py + 8);
            ctx.lineTo(px + 17, py + 14);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = '#38bdf8';
            ctx.beginPath();
            ctx.arc(px, py - 2, 5, 0, Math.PI * 2);
            ctx.fill();

            if (this.player.shieldTimer > 0) {
                ctx.strokeStyle = '#38bdf8';
                ctx.lineWidth = 2.5;
                ctx.beginPath();
                ctx.arc(px, py, 24, 0, Math.PI * 2);
                ctx.stroke();
            }
        }

        for (let i = 0; i < this.particles.length; i++) {
            const p = this.particles[i];
            ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
            ctx.fillStyle = p.color;
            ctx.fillRect(this.offsetX + p.x, this.offsetY + p.y, p.size, p.size);
        }
        ctx.globalAlpha = 1;
        ctx.textBaseline = 'alphabetic';

        this.drawBonusTimers();

        ctx.restore();

        if (this.gameOver) {
            const boxW = 400;
            const boxH = 90;
            const boxX = (this.canvas.width - boxW) / 2;
            const boxY = (this.canvas.height - boxH) / 2;

            ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
            ctx.fillRect(boxX, boxY, boxW, boxH);

            ctx.fillStyle = '#f87171';
            ctx.font = 'bold 21px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('Корабль уничтожен! Счёт: ' + this.score, this.canvas.width / 2, boxY + 36);

            ctx.fillStyle = '#cbd5e1';
            ctx.font = '14px sans-serif';
            ctx.fillText('Нажмите Пробел или кликните, чтобы вылететь снова', this.canvas.width / 2, boxY + 66);
        }
    }

    destroy() {
        if (this.handleKeyUpBound) {
            window.removeEventListener('keyup', this.handleKeyUpBound);
        }
    }

}

registerGame({
    id: 'shooter',
    title: '🚀 Космо-шутер',
    config: {
        difficulty: 2
    },
    presets: [{
            label: 'Кадет (1)',
            values: {
                difficulty: 1
            }
        }, {
            label: 'Пилот (2)',
            values: {
                difficulty: 2
            }
        }, {
            label: 'Ас (3)',
            values: {
                difficulty: 3
            }
        }
    ],
    settingsFields: [{
            key: 'difficulty',
            label: 'Уровень сложности:',
            min: 1,
            max: 3
        }
    ],
    getSummary: function (cfg) {
        const names = new Array('', 'Кадет', 'Пилот', 'Ас');
        return 'Сложность: ' + (names[cfg.difficulty] || 'Пилот');
    },
    getRecord: function () {
        const best = Number(localStorage.getItem('shooterHighScore')) || 0;
        return 'Рекорд: ' + best;
    },
    resetRecord: function () {
        localStorage.removeItem('shooterHighScore');
    },
    create: function (canvas, ctx, onExit, cfg) {
        return new SpaceShooterGame(canvas, ctx, onExit, cfg);
    }
});
