class PacmanGame {
  constructor(canvas, ctx, onExit, config) {
    config = config || { ghostsCount: 3 };
    this.canvas = canvas;
    this.ctx = ctx;
    this.onExit = onExit;

    this.ghostsCount = config.ghostsCount || 3;
    this.cols = 19;
    this.rows = 19;

    // '#' - стена, '.' - точка, 'o' - энерджайзер, 'P' - Пакман, 'G' - база призраков, ' ' - пусто
    this.baseMap = new Array(
      '###################',
      '#o.......#.......o#',
      '#.##.###.#.###.##.#',
      '#.................#',
      '#.##.#.#####.#.##.#',
      '#....#...#...#....#',
      '####.### # ###.####',
      '   #.#   G   #.#   ',
      '####.# ## ## #.####',
      '    .  #   #  .    ',
      '####.# ##### #.####',
      '   #.#       #.#   ',
      '####.# ##### #.####',
      '#........#........#',
      '#.##.###.#.###.##.#',
      '#o.#.....P.....#.o#',
      '##.#.#.#####.#.#.##',
      '#....#...#...#....#',
      '###################'
    );

    this.ghostColors = new Array('#ef4444', '#f472b6', '#22d3ee', '#fb923c');

    this.updateLayout();
    this.resetFullGame();
  }

  updateLayout() {
    const maxW = this.canvas.width - 80;
    const maxH = this.canvas.height - 140;
    this.cellSize = Math.max(18, Math.min(34, Math.floor(Math.min(maxW / this.cols, maxH / this.rows))));

    this.boardWidth = this.cols * this.cellSize;
    this.boardHeight = this.rows * this.cellSize;
    this.offsetX = Math.floor((this.canvas.width - this.boardWidth) / 2);
    this.offsetY = Math.floor((this.canvas.height - this.boardHeight) / 2) + 25;
  }

  resetFullGame() {
    this.score = 0;
    this.highScore = Number(localStorage.getItem('pacmanHighScore')) || 0;
    this.lives = 3;
    this.level = 1;
    this.gameOver = false;
    this.loadLevel();
  }

  loadLevel() {
    this.grid = new Array(this.rows);
    this.dotsLeft = 0;
    this.frightTimer = 0;
    this.ghostSpawn = { x: 9, y: 7 };
    this.playerSpawn = { x: 9, y: 15 };

    for (let r = 0; r < this.rows; r++) {
      this.grid[r] = new Array(this.cols);
      for (let c = 0; c < this.cols; c++) {
        const ch = this.baseMap[r][c];
        if (ch === 'P') {
          this.playerSpawn = { x: c, y: r };
          this.grid[r][c] = ' ';
        } else if (ch === 'G') {
          this.ghostSpawn = { x: c, y: r };
          this.grid[r][c] = ' ';
        } else {
          if (ch === '.' || ch === 'o') this.dotsLeft++;
          this.grid[r][c] = ch;
        }
      }
    }

    this.resetPositions();
  }

  resetPositions() {
    this.player = {
      x: this.playerSpawn.x,
      y: this.playerSpawn.y,
      dirX: 0,
      dirY: 0,
      nextDirX: 0,
      nextDirY: 0,
      moveTimer: 0
    };

    this.ghosts = new Array(this.ghostsCount);
    for (let i = 0; i < this.ghostsCount; i++) {
      const offset = (i % 3) - 1;
      this.ghosts[i] = {
        x: this.ghostSpawn.x + offset,
        y: this.ghostSpawn.y,
        dirX: i % 2 === 0 ? 1 : -1,
        dirY: 0,
        color: this.ghostColors[i % this.ghostColors.length],
        moveTimer: 0
      };
    }
  }

  wrapX(x) {
    if (x < 0) return this.cols - 1;
    if (x >= this.cols) return 0;
    return x;
  }

  isWall(x, y) {
    if (y < 0 || y >= this.rows) return true;
    const wx = this.wrapX(x);
    return this.grid[y][wx] === '#';
  }

  handleKeyDown(key) {
    const k = key.toLowerCase();

    if (this.gameOver) {
      if (k === ' ' || k === 'enter') {
        this.resetFullGame();
      }
      return;
    }

    if (k === 'arrowleft' || k === 'a' || k === 'ф') {
      this.player.nextDirX = -1;
      this.player.nextDirY = 0;
    } else if (k === 'arrowright' || k === 'd' || k === 'в') {
      this.player.nextDirX = 1;
      this.player.nextDirY = 0;
    } else if (k === 'arrowup' || k === 'w' || k === 'ц') {
      this.player.nextDirX = 0;
      this.player.nextDirY = -1;
    } else if (k === 'arrowdown' || k === 's' || k === 'ы') {
      this.player.nextDirX = 0;
      this.player.nextDirY = 1;
    }
  }

  handleLeftClick() {
    if (this.gameOver) {
      this.resetFullGame();
    }
  }

  addScore(pts) {
    this.score += pts;
    if (this.score > this.highScore) {
      this.highScore = this.score;
      localStorage.setItem('pacmanHighScore', this.highScore);
    }
  }

  updatePlayer(dt) {
    this.player.moveTimer += dt;
    const speed = Math.max(95, 145 - (this.level - 1) * 8);
    if (this.player.moveTimer < speed) return;
    this.player.moveTimer = 0;

    // Проверяем буферизированный поворот
    if (this.player.nextDirX !== 0 || this.player.nextDirY !== 0) {
      if (!this.isWall(this.player.x + this.player.nextDirX, this.player.y + this.player.nextDirY)) {
        this.player.dirX = this.player.nextDirX;
        this.player.dirY = this.player.nextDirY;
      }
    }

    // Двигаемся в текущем направлении
    if (this.player.dirX !== 0 || this.player.dirY !== 0) {
      const nx = this.wrapX(this.player.x + this.player.dirX);
      const ny = this.player.y + this.player.dirY;

      if (!this.isWall(nx, ny)) {
        this.player.x = nx;
        this.player.y = ny;

        const cell = this.grid[ny][nx];
        if (cell === '.') {
          this.grid[ny][nx] = ' ';
          this.dotsLeft--;
          this.addScore(10);
          if (typeof Sound !== 'undefined') Sound.play('open');
        } else if (cell === 'o') {
          this.grid[ny][nx] = ' ';
          this.dotsLeft--;
          this.addScore(50);
          this.frightTimer = 7000;
          if (typeof Sound !== 'undefined') Sound.play('eat');
        }

        if (this.dotsLeft <= 0) {
          this.level++;
          this.addScore(300);
          if (typeof Sound !== 'undefined') Sound.play('win');
          this.loadLevel();
        }
      }
    }
  }

  updateGhosts(dt) {
    if (this.frightTimer > 0) {
      this.frightTimer = Math.max(0, this.frightTimer - dt);
    }

    const baseSpeed = this.frightTimer > 0 ? 220 : Math.max(120, 175 - (this.level - 1) * 8);

    for (let i = 0; i < this.ghosts.length; i++) {
      const g = this.ghosts[i];
      g.moveTimer += dt;
      if (g.moveTimer < baseSpeed) continue;
      g.moveTimer = 0;

      const dirs = new Array(
        { dx: 1, dy: 0 },
        { dx: -1, dy: 0 },
        { dx: 0, dy: 1 },
        { dx: 0, dy: -1 }
      );

      // Собираем доступные направления (стараемся не разворачиваться назад на 180 градусов)
      const validDirs = new Array();
      for (let d = 0; d < dirs.length; d++) {
        const candidate = dirs[d];
        const isOpposite = candidate.dx === -g.dirX && candidate.dy === -g.dirY;
        if (!isOpposite && !this.isWall(g.x + candidate.dx, g.y + candidate.dy)) {
          validDirs.push(candidate);
        }
      }

      // Если тупик — разрешаем разворот
      if (validDirs.length === 0) {
        for (let d = 0; d < dirs.length; d++) {
          const candidate = dirs[d];
          if (!this.isWall(g.x + candidate.dx, g.y + candidate.dy)) {
            validDirs.push(candidate);
          }
        }
      }

      if (validDirs.length > 0) {
        let chosen = validDirs;

        // В обычном режиме с вероятностью 65% призрак выбирает направление ближе к Пакману
        // В режиме страха (frightTimer > 0) наоборот убегает дальше
        if (Math.random() < 0.65) {
          let bestScore = this.frightTimer > 0 ? -999999 : 999999;

          for (let v = 0; v < validDirs.length; v++) {
            const vd = validDirs[v];
            const tx = this.wrapX(g.x + vd.dx);
            const ty = g.y + vd.dy;
            const dist = Math.abs(tx - this.player.x) + Math.abs(ty - this.player.y);

            if (this.frightTimer > 0) {
              if (dist > bestScore) {
                bestScore = dist;
                chosen = vd;
              }
            } else {
              if (dist < bestScore) {
                bestScore = dist;
                chosen = vd;
              }
            }
          }
        } else {
          chosen = validDirs[Math.floor(Math.random() * validDirs.length)];
        }

        g.dirX = chosen.dx;
        g.dirY = chosen.dy;
        g.x = this.wrapX(g.x + g.dirX);
        g.y = g.y + g.dirY;
      }
    }
  }

  checkCollisions() {
    for (let i = 0; i < this.ghosts.length; i++) {
      const g = this.ghosts[i];
      if (g.x === this.player.x && g.y === this.player.y) {
        if (this.frightTimer > 0) {
          // Съедаем испуганного призрака
          this.addScore(200);
          if (typeof Sound !== 'undefined') Sound.play('win');
          g.x = this.ghostSpawn.x;
          g.y = this.ghostSpawn.y;
        } else {
          // Теряем жизнь
          if (typeof Sound !== 'undefined') Sound.play('boom');
          this.lives--;
          if (this.lives <= 0) {
            this.gameOver = true;
          } else {
            this.resetPositions();
          }
          return;
        }
      }
    }
  }

  drawGhost(g, timestamp) {
    const ctx = this.ctx;
    const s = this.cellSize;
    const cx = this.offsetX + g.x * s + s / 2;
    const cy = this.offsetY + g.y * s + s / 2;
    const r = s * 0.38;

    let bodyColor = g.color;
    if (this.frightTimer > 0) {
      // Мигание перед окончанием действия энерджайзера
      if (this.frightTimer < 2000 && Math.floor(timestamp / 200) % 2 === 0) {
        bodyColor = '#f8fafc';
      } else {
        bodyColor = '#2563eb';
      }
    }

    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.arc(cx, cy - r * 0.15, r, Math.PI, 0, false);
    ctx.lineTo(cx + r, cy + r * 0.85);
    ctx.lineTo(cx + r * 0.33, cy + r * 0.55);
    ctx.lineTo(cx, cy + r * 0.85);
    ctx.lineTo(cx - r * 0.33, cy + r * 0.55);
    ctx.lineTo(cx - r, cy + r * 0.85);
    ctx.closePath();
    ctx.fill();

    // Глаза призрака
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx - r * 0.35, cy - r * 0.2, r * 0.26, 0, Math.PI * 2);
    ctx.arc(cx + r * 0.35, cy - r * 0.2, r * 0.26, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(cx - r * 0.35 + g.dirX * 1.5, cy - r * 0.2 + g.dirY * 1.5, r * 0.13, 0, Math.PI * 2);
    ctx.arc(cx + r * 0.35 + g.dirX * 1.5, cy - r * 0.2 + g.dirY * 1.5, r * 0.13, 0, Math.PI * 2);
    ctx.fill();
  }

  draw(theme, timestamp) {
    timestamp = timestamp || performance.now();
    if (!this.lastTime) this.lastTime = timestamp;
    const dt = Math.min(50, timestamp - this.lastTime);
    this.lastTime = timestamp;

    if (!this.gameOver) {
      this.updatePlayer(dt);
      this.checkCollisions();
      if (!this.gameOver) {
        this.updateGhosts(dt);
        this.checkCollisions();
      }
    }

    const ctx = this.ctx;

    // Верхняя панель статуса
    ctx.fillStyle = theme.text;
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(
      '🟡 Ур. ' + this.level +
      '   ❤️ ' + this.lives +
      '   🍒 Счёт: ' + this.score +
      '   🏆 ' + this.highScore,
      this.offsetX,
      this.offsetY - 15
    );

    ctx.textAlign = 'right';
    ctx.fillStyle = theme.subtext;
    ctx.font = '13px sans-serif';
    ctx.fillText('WASD / Стрелки | Esc — меню', this.offsetX + this.boardWidth, this.offsetY - 15);

    // Фон лабиринта
    ctx.fillStyle = theme.isDark ? '#020617' : '#0f172a';
    ctx.fillRect(this.offsetX, this.offsetY, this.boardWidth, this.boardHeight);

    // Отрисовка стен, точек и энерджайзеров
    const s = this.cellSize;
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const cell = this.grid[r][c];
        const x = this.offsetX + c * s;
        const y = this.offsetY + r * s;

        if (cell === '#') {
          ctx.fillStyle = theme.isDark ? '#1d4ed8' : '#2563eb';
          ctx.fillRect(x + 1, y + 1, s - 2, s - 2);
        } else if (cell === '.') {
          ctx.fillStyle = '#fde68a';
          ctx.beginPath();
          ctx.arc(x + s / 2, y + s / 2, Math.max(2, s * 0.1), 0, Math.PI * 2);
          ctx.fill();
        } else if (cell === 'o') {
          const pulse = 0.22 + Math.sin(timestamp * 0.008) * 0.05;
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(x + s / 2, y + s / 2, s * pulse, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Отрисовка Пакмана с анимированным ртом
    const px = this.offsetX + this.player.x * s + s / 2;
    const py = this.offsetY + this.player.y * s + s / 2;
    const isMoving = this.player.dirX !== 0 || this.player.dirY !== 0;
    const mouthAngle = isMoving ? Math.abs(Math.sin(timestamp * 0.015)) * 0.65 : 0.25;

    let baseAngle = 0;
    if (this.player.dirX === -1) baseAngle = Math.PI;
    else if (this.player.dirY === -1) baseAngle = -Math.PI / 2;
    else if (this.player.dirY === 1) baseAngle = Math.PI / 2;

    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.arc(px, py, s * 0.4, baseAngle + mouthAngle, baseAngle + Math.PI * 2 - mouthAngle);
    ctx.closePath();
    ctx.fill();

    // Отрисовка призраков
    for (let i = 0; i < this.ghosts.length; i++) {
      this.drawGhost(this.ghosts[i], timestamp);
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
}

registerGame({
  id: 'pacman',
  title: '🟡 Пакман',
  config: {
    ghostsCount: 3
  },
  presets: [
    { label: 'Легко (2 призрака)', values: { ghostsCount: 2 } },
    { label: 'Норма (3 призрака)', values: { ghostsCount: 3 } },
    { label: 'Сложно (4 призрака)', values: { ghostsCount: 4 } }
  ],
  settingsFields: [
    { key: 'ghostsCount', label: 'Количество призраков:', min: 1, max: 4 }
  ],
  getSummary: function (cfg) {
    return 'Призраков в лабиринте: ' + cfg.ghostsCount;
  },
  getRecord: function () {
    const best = Number(localStorage.getItem('pacmanHighScore')) || 0;
    return 'Рекорд: ' + best;
  },
  resetRecord: function () {
    localStorage.removeItem('pacmanHighScore');
  },
  create: function (canvas, ctx, onExit, cfg) {
    return new PacmanGame(canvas, ctx, onExit, cfg);
  }
});
