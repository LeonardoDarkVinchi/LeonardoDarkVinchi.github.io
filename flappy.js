class FlappyGame {
  constructor(canvas, ctx, onExit, config) {
    config = config || { speed: 4, gapSize: 150 };
    this.canvas = canvas;
    this.ctx = ctx;
    this.onExit = onExit;

    this.pipeSpeed = config.speed || 4;
    this.gapSize = config.gapSize || 150;

    this.gravity = 0.45;
    this.flapStrength = -7.8;
    this.pipeWidth = 64;
    this.pipeInterval = 240;

    this.updateLayout();
    this.reset();
  }

  updateLayout() {
    this.groundHeight = 70;
    this.playHeight = this.canvas.height - this.groundHeight;
    if (this.bird) {
      this.bird.x = Math.max(120, Math.floor(this.canvas.width * 0.28));
    }
  }

  reset() {
    this.bird = {
      x: Math.max(120, Math.floor(this.canvas.width * 0.28)),
      y: Math.floor(this.playHeight / 2),
      radius: 16,
      vy: 0
    };

    this.pipes = new Array();
    this.clouds = new Array(5);
    for (let i = 0; i < 5; i++) {
      this.clouds[i] = {
        x: Math.random() * this.canvas.width,
        y: 50 + Math.random() * 180,
        scale: 0.7 + Math.random() * 0.6,
        speed: 0.4 + Math.random() * 0.4
      };
    }

    this.groundOffset = 0;
    this.score = 0;
    this.highScore = Number(localStorage.getItem('flappyHighScore')) || 0;

    this.started = false;
    this.gameOver = false;
    this.lastFrameTime = performance.now();
  }

  flap() {
    if (this.gameOver) {
      this.reset();
      return;
    }

    if (!this.started) {
      this.started = true;
      this.spawnPipe(this.canvas.width + 120);
    }

    this.bird.vy = this.flapStrength;
    if (typeof Sound !== 'undefined') Sound.play('open');
  }

  spawnPipe(startX) {
    const minTop = 60;
    const maxTop = Math.max(minTop + 20, this.playHeight - this.gapSize - 60);
    const topHeight = Math.floor(minTop + Math.random() * (maxTop - minTop));

    this.pipes.push({
      x: startX,
      topHeight: topHeight,
      passed: false
    });
  }

  handleKeyDown(key) {
    const k = key.toLowerCase();
    if (k === ' ' || k === 'arrowup' || k === 'w' || k === 'ц' || k === 'enter') {
      this.flap();
    }
  }

  handleLeftClick() {
    this.flap();
  }

  update(dtFactor) {
    // Движение облаков работает всегда
    for (let i = 0; i < this.clouds.length; i++) {
      const c = this.clouds[i];
      c.x -= c.speed * dtFactor;
      if (c.x < -100) {
        c.x = this.canvas.width + 100;
        c.y = 50 + Math.random() * 180;
      }
    }

    if (this.gameOver) return;

    this.groundOffset = (this.groundOffset + this.pipeSpeed * dtFactor) % 40;

    // Покачивание птицы до первого прыжка
    if (!this.started) {
      this.bird.y = Math.floor(this.playHeight / 2) + Math.sin(performance.now() * 0.006) * 8;
      return;
    }

    // Физика падения
    this.bird.vy += this.gravity * dtFactor;
    this.bird.y += this.bird.vy * dtFactor;

    // Столкновение с потолком или землёй
    if (this.bird.y - this.bird.radius < 0) {
      this.bird.y = this.bird.radius;
      this.bird.vy = 0;
    }
    if (this.bird.y + this.bird.radius >= this.playHeight) {
      this.bird.y = this.playHeight - this.bird.radius;
      this.endGame();
      return;
    }

    // Спавн новых труб
    if (this.pipes.length === 0 || this.pipes[this.pipes.length - 1].x < this.canvas.width - this.pipeInterval) {
      this.spawnPipe(this.canvas.width + 60);
    }

    // Движение труб, подсчёт очков и проверка коллизий
    for (let i = this.pipes.length - 1; i >= 0; i--) {
      const p = this.pipes[i];
      p.x -= this.pipeSpeed * dtFactor;

      // Прохождение трубы
      if (!p.passed && p.x + this.pipeWidth < this.bird.x) {
        p.passed = true;
        this.score++;
        if (this.score > this.highScore) {
          this.highScore = this.score;
          localStorage.setItem('flappyHighScore', this.highScore);
        }
        if (typeof Sound !== 'undefined') Sound.play('eat');
      }

      // Проверка столкновения круга (птицы) с верхней и нижней трубой
      const withinX = this.bird.x + this.bird.radius - 3 > p.x && this.bird.x - this.bird.radius + 3 < p.x + this.pipeWidth;
      if (withinX) {
        const hitTop = this.bird.y - this.bird.radius + 3 < p.topHeight;
        const hitBottom = this.bird.y + this.bird.radius - 3 > p.topHeight + this.gapSize;
        if (hitTop || hitBottom) {
          this.endGame();
          return;
        }
      }

      if (p.x + this.pipeWidth < -50) {
        this.pipes.splice(i, 1);
      }
    }
  }

  endGame() {
    this.gameOver = true;
    if (typeof Sound !== 'undefined') Sound.play('boom');
  }

  draw(theme, timestamp) {
    timestamp = timestamp || performance.now();
    const dt = Math.min(50, timestamp - this.lastFrameTime);
    this.lastFrameTime = timestamp;
    const dtFactor = dt / 16.67;

    this.update(dtFactor);

    const ctx = this.ctx;

    // Небо (адаптируется под дневной и ночной режимы)
    ctx.fillStyle = theme.isDark ? '#0f172a' : '#bae6fd';
    ctx.fillRect(0, 0, this.canvas.width, this.playHeight);

    // Облака
    ctx.fillStyle = theme.isDark ? 'rgba(148, 163, 184, 0.15)' : 'rgba(255, 255, 255, 0.85)';
    for (let i = 0; i < this.clouds.length; i++) {
      const c = this.clouds[i];
      ctx.beginPath();
      ctx.arc(c.x, c.y, 24 * c.scale, 0, Math.PI * 2);
      ctx.arc(c.x + 22 * c.scale, c.y - 6 * c.scale, 28 * c.scale, 0, Math.PI * 2);
      ctx.arc(c.x + 46 * c.scale, c.y, 22 * c.scale, 0, Math.PI * 2);
      ctx.fill();
    }

    // Трубы
    for (let i = 0; i < this.pipes.length; i++) {
      const p = this.pipes[i];
      const bottomY = p.topHeight + this.gapSize;
      const bottomH = this.playHeight - bottomY;

      ctx.fillStyle = theme.isDark ? '#15803d' : '#22c55e';
      // Верхняя труба
      ctx.fillRect(p.x, 0, this.pipeWidth, p.topHeight);
      // Нижняя труба
      ctx.fillRect(p.x, bottomY, this.pipeWidth, bottomH);

      // Ободки труб
      ctx.fillStyle = theme.isDark ? '#166534' : '#16a34a';
      ctx.fillRect(p.x - 4, p.topHeight - 22, this.pipeWidth + 8, 22);
      ctx.fillRect(p.x - 4, bottomY, this.pipeWidth + 8, 22);
    }

    // Земля
    ctx.fillStyle = theme.isDark ? '#1e293b' : '#d97706';
    ctx.fillRect(0, this.playHeight, this.canvas.width, this.groundHeight);

    // Полоска травы на земле
    ctx.fillStyle = theme.isDark ? '#166534' : '#65a30d';
    ctx.fillRect(0, this.playHeight, this.canvas.width, 14);
    for (let gx = -this.groundOffset; gx < this.canvas.width; gx += 40) {
      ctx.fillStyle = theme.isDark ? '#14532d' : '#4d7c0f';
      ctx.fillRect(gx, this.playHeight, 20, 14);
    }

    // Птичка с наклоном по вертикальной скорости
    ctx.save();
    ctx.translate(this.bird.x, this.bird.y);
    const angle = Math.max(-0.5, Math.min(1.1, this.bird.vy * 0.07));
    ctx.rotate(angle);

    // Тело
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(0, 0, this.bird.radius, 0, Math.PI * 2);
    ctx.fill();

    // Крыло
    ctx.fillStyle = '#eab308';
    ctx.beginPath();
    ctx.ellipse(-4, 3, 9, 5, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Глаз
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(6, -5, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(8, -5, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Клюв
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(13, -2);
    ctx.lineTo(23, 2);
    ctx.lineTo(13, 6);
    ctx.closePath();
    ctx.fill();

    ctx.restore();

    // Верхняя панель счёта
    ctx.fillStyle = theme.text;
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('🐦 Счёт: ' + this.score + '   🏆 Рекорд: ' + this.highScore, 24, 44);

    ctx.fillStyle = theme.subtext;
    ctx.font = '14px sans-serif';
    ctx.fillText('Клик / Пробел — взмах | Esc — назад', 24, 68);

    // Подсказка перед стартом
    if (!this.started && !this.gameOver) {
      this.drawOverlay(
        'Готовы к полёту?',
        'Нажмите Пробел или кликните мышью, чтобы взлететь',
        '#38bdf8'
      );
    }

    // Баннер проигрыша
    if (this.gameOver) {
      this.drawOverlay(
        'Столкновение! Счёт: ' + this.score,
        'Кликните или нажмите Пробел, чтобы попробовать снова',
        '#f87171'
      );
    }
  }

  drawOverlay(title, subtitle, titleColor) {
    const ctx = this.ctx;
    const boxW = 420;
    const boxH = 90;
    const boxX = (this.canvas.width - boxW) / 2;
    const boxY = Math.floor(this.playHeight * 0.25);

    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.fillRect(boxX, boxY, boxW, boxH);

    ctx.fillStyle = titleColor;
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, this.canvas.width / 2, boxY + 36);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '14px sans-serif';
    ctx.fillText(subtitle, this.canvas.width / 2, boxY + 66);
  }
}

registerGame({
  id: 'flappy',
  title: '🐦 Flappy Bird',
  config: {
    speed: 4,
    gapSize: 150
  },
  presets: [
    { label: 'Лёгкий', values: { speed: 3, gapSize: 185 } },
    { label: 'Норма', values: { speed: 4, gapSize: 150 } },
    { label: 'Хардкор', values: { speed: 6, gapSize: 120 } }
  ],
  settingsFields: [
    { key: 'speed', label: 'Скорость полёта:', min: 2, max: 9 },
    { key: 'gapSize', label: 'Ширина просвета (px):', min: 100, max: 220 }
  ],
  getSummary: function (cfg) {
    return 'Скорость: ' + cfg.speed + '  |  Просвет: ' + cfg.gapSize + 'px';
  },
  getRecord: function () {
    const best = Number(localStorage.getItem('flappyHighScore')) || 0;
    return 'Рекорд: ' + best;
  },
  resetRecord: function () {
    localStorage.removeItem('flappyHighScore');
  },
  create: function (canvas, ctx, onExit, cfg) {
    return new FlappyGame(canvas, ctx, onExit, cfg);
  }
});
