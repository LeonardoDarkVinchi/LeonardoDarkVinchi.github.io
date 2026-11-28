class TetrisGame {
  constructor(canvas, ctx, onExit, config) {
    config = config || { startLevel: 1 };
    this.canvas = canvas;
    this.ctx = ctx;
    this.onExit = onExit;
    this.startLevel = config.startLevel || 1;

    this.cols = 10;
    this.rows = 20;

        this.shapes = {
      I: [new Array(0,0,0,0), new Array(1,1,1,1), new Array(0,0,0,0), new Array(0,0,0,0)],
      J: [new Array(1,0,0), new Array(1,1,1), new Array(0,0,0)],
      L: [new Array(0,0,1), new Array(1,1,1), new Array(0,0,0)],
      O: [new Array(1,1), new Array(1,1)],
      S: [new Array(0,1,1), new Array(1,1,0), new Array(0,0,0)],
      T: [new Array(0,1,0), new Array(1,1,1), new Array(0,0,0)],
      Z: [new Array(1,1,0), new Array(0,1,1), new Array(0,0,0)]
    };


    this.colors = {
      I: '#06b6d4',
      J: '#3b82f6',
      L: '#f97316',
      O: '#eab308',
      S: '#22c55e',
      T: '#a855f7',
      Z: '#ef4444'
    };

    this.pieceKeys = ['I', 'J', 'L', 'O', 'S', 'T', 'Z'];

    this.updateLayout();
    this.reset();
  }

  updateLayout() {
    const maxH = this.canvas.height - 130;
    const maxW = this.canvas.width - 240;
    this.cellSize = Math.max(18, Math.min(32, Math.floor(Math.min(maxH / this.rows, maxW / this.cols))));

    this.boardWidth = this.cols * this.cellSize;
    this.boardHeight = this.rows * this.cellSize;

    const totalWidth = this.boardWidth + 150;
    this.offsetX = Math.floor((this.canvas.width - totalWidth) / 2);
    this.offsetY = Math.floor((this.canvas.height - this.boardHeight) / 2) + 20;
  }

  reset() {
    this.board = new Array(this.rows);
    for (let r = 0; r < this.rows; r++) {
      this.board[r] = new Array(this.cols).fill(null);
    }

    this.score = 0;
    this.highScore = Number(localStorage.getItem('tetrisHighScore')) || 0;
    this.lines = 0;
    this.level = this.startLevel;

    this.gameOver = false;
    this.isPaused = false;
    this.lastDropTime = performance.now();

    this.nextPiece = this.createRandomPiece();
    this.spawnPiece();
  }

  createRandomPiece() {
    const type = this.pieceKeys[Math.floor(Math.random() * this.pieceKeys.length)];
    const src = this.shapes[type];
    const matrix = new Array(src.length);
    for (let r = 0; r < src.length; r++) {
      matrix[r] = src[r].slice();
    }
    return {
      type: type,
      matrix: matrix,
      x: Math.floor((this.cols - matrix[0].length) / 2),
      y: 0
    };
  }

  spawnPiece() {
    this.current = this.nextPiece;
    this.nextPiece = this.createRandomPiece();

    if (this.collides(this.current.matrix, this.current.x, this.current.y)) {
      this.gameOver = true;
      if (typeof Sound !== 'undefined') Sound.play('boom');
    }
  }

  collides(matrix, offsetX, offsetY) {
    for (let r = 0; r < matrix.length; r++) {
      for (let c = 0; c < matrix[r].length; c++) {
        if (!matrix[r][c]) continue;
        const nx = offsetX + c;
        const ny = offsetY + r;

        if (nx < 0 || nx >= this.cols || ny >= this.rows) return true;
        if (ny >= 0 && this.board[ny][nx] !== null) return true;
      }
    }
    return false;
  }

  rotateMatrix(matrix) {
    const N = matrix.length;
    const rotated = new Array(N);
    for (let r = 0; r < N; r++) {
      rotated[r] = new Array(N).fill(0);
    }
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        rotated[c][N - 1 - r] = matrix[r][c];
      }
    }
    return rotated;
  }

  rotatePiece() {
    const rotated = this.rotateMatrix(this.current.matrix);
    const kicks = [0, -1, 1, -2, 2];

    for (let i = 0; i < kicks.length; i++) {
      const kickX = this.current.x + kicks[i];
      if (!this.collides(rotated, kickX, this.current.y)) {
        this.current.matrix = rotated;
        this.current.x = kickX;
        if (typeof Sound !== 'undefined') Sound.play('open');
        return;
      }
    }
  }

  moveHorizontal(dir) {
    const nx = this.current.x + dir;
    if (!this.collides(this.current.matrix, nx, this.current.y)) {
      this.current.x = nx;
    }
  }

  dropOne() {
    if (!this.collides(this.current.matrix, this.current.x, this.current.y + 1)) {
      this.current.y++;
      return true;
    } else {
      this.lockPiece();
      return false;
    }
  }

  hardDrop() {
    let dropped = 0;
    while (!this.collides(this.current.matrix, this.current.x, this.current.y + 1)) {
      this.current.y++;
      dropped++;
    }
    this.score += dropped * 2;
    this.updateHighScore();
    this.lockPiece();
  }
  lockPiece() {
    const m = this.current.matrix;
    for (let r = 0; r < m.length; r++) {
      for (let c = 0; c < m[r].length; c++) {
        if (!m[r][c]) continue;
        const bx = this.current.x + c;
        const by = this.current.y + r;

        if (by < 0) {
          this.gameOver = true;
          if (typeof Sound !== 'undefined') Sound.play('boom');
          return;
        }
        this.board[by][bx] = this.current.type;
      }
    }

    if (typeof Sound !== 'undefined') Sound.play('flag');
    this.clearLines();
    this.spawnPiece();
  }

  clearLines() {
    let linesCleared = 0;

    for (let r = this.rows - 1; r >= 0; r--) {
      let full = true;
      for (let c = 0; c < this.cols; c++) {
        if (this.board[r][c] === null) {
          full = false;
          break;
        }
      }

      if (full) {
        this.board.splice(r, 1);
        this.board.unshift(new Array(this.cols).fill(null));
        linesCleared++;
        r++;
      }
    }

    if (linesCleared > 0) {
      const linePoints = new Array(0, 100, 300, 500, 800);
      this.score += (linePoints[linesCleared] || 800) * this.level;
      this.lines += linesCleared;
      this.level = this.startLevel + Math.floor(this.lines / 10);
      this.updateHighScore();

      if (typeof Sound !== 'undefined') {
        Sound.play(linesCleared >= 4 ? 'win' : 'eat');
      }
    }
  }

  updateHighScore() {
    if (this.score > this.highScore) {
      this.highScore = this.score;
      localStorage.setItem('tetrisHighScore', this.highScore);
    }
  }

  getDropInterval() {
    return Math.max(90, 750 - (this.level - 1) * 60);
  }

  getGhostY() {
    let ghostY = this.current.y;
    while (!this.collides(this.current.matrix, this.current.x, ghostY + 1)) {
      ghostY++;
    }
    return ghostY;
  }

  handleKeyDown(key) {
    const k = key.toLowerCase();

    if (this.gameOver) {
      if (k === ' ' || k === 'enter') this.reset();
      return;
    }

    if (k === 'p' || k === 'з') {
      this.isPaused = !this.isPaused;
      return;
    }

    if (this.isPaused) return;

    if (k === 'arrowleft' || k === 'a' || k === 'ф') {
      this.moveHorizontal(-1);
    } else if (k === 'arrowright' || k === 'd' || k === 'в') {
      this.moveHorizontal(1);
    } else if (k === 'arrowdown' || k === 's' || k === 'ы') {
      if (this.dropOne()) {
        this.score += 1;
        this.updateHighScore();
      }
    } else if (k === 'arrowup' || k === 'w' || k === 'ц') {
      this.rotatePiece();
    } else if (k === ' ') {
      this.hardDrop();
    }
  }

  handleLeftClick() {
    if (this.gameOver) {
      this.reset();
    }
  }

  update(timestamp) {
    if (this.gameOver || this.isPaused) return;

    if (timestamp - this.lastDropTime >= this.getDropInterval()) {
      this.lastDropTime = timestamp;
      this.dropOne();
    }
  }

  drawBlock(x, y, color, alpha) {
    const ctx = this.ctx;
    ctx.save();
    ctx.globalAlpha = alpha !== undefined ? alpha : 1;
    ctx.fillStyle = color;
    ctx.fillRect(x + 1, y + 1, this.cellSize - 2, this.cellSize - 2);
    ctx.restore();
  }

  draw(theme, timestamp) {
    this.update(timestamp || performance.now());

    const ctx = this.ctx;

    ctx.fillStyle = theme.subtext;
    ctx.font = '13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      '← → — сдвиг | ↑ — поворот | ↓ — ускорить | Пробел — сброс | Esc — меню',
      this.canvas.width / 2,
      this.offsetY - 14
    );

    // Фон стакана
    ctx.fillStyle = theme.isDark ? '#1e293b' : '#e2e8f0';
    ctx.fillRect(this.offsetX, this.offsetY, this.boardWidth, this.boardHeight);

    // Сетка стакана
    ctx.strokeStyle = theme.isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.05)';
    ctx.lineWidth = 1;
    for (let r = 0; r <= this.rows; r++) {
      ctx.beginPath();
      ctx.moveTo(this.offsetX, this.offsetY + r * this.cellSize);
      ctx.lineTo(this.offsetX + this.boardWidth, this.offsetY + r * this.cellSize);
      ctx.stroke();
    }
    for (let c = 0; c <= this.cols; c++) {
      ctx.beginPath();
      ctx.moveTo(this.offsetX + c * this.cellSize, this.offsetY);
      ctx.lineTo(this.offsetX + c * this.cellSize, this.offsetY + this.boardHeight);
      ctx.stroke();
    }

    // Зафиксированные блоки
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const cellType = this.board[r][c];
        if (cellType) {
          this.drawBlock(
            this.offsetX + c * this.cellSize,
            this.offsetY + r * this.cellSize,
            this.colors[cellType],
            1
          );
        }
      }
    }

    if (!this.gameOver && this.current) {
      const m = this.current.matrix;
      const color = this.colors[this.current.type];

      // Тень приземления (Ghost piece)
      const ghostY = this.getGhostY();
      for (let r = 0; r < m.length; r++) {
        for (let c = 0; c < m[r].length; c++) {
          if (!m[r][c]) continue;
          const gy = ghostY + r;
          if (gy >= 0) {
            this.drawBlock(
              this.offsetX + (this.current.x + c) * this.cellSize,
              this.offsetY + gy * this.cellSize,
              color,
              0.22
            );
          }
        }
      }

      // Текущая падающая фигура
      for (let r = 0; r < m.length; r++) {
        for (let c = 0; c < m[r].length; c++) {
          if (!m[r][c]) continue;
          const py = this.current.y + r;
          if (py >= 0) {
            this.drawBlock(
              this.offsetX + (this.current.x + c) * this.cellSize,
              this.offsetY + py * this.cellSize,
              color,
              1
            );
          }
        }
      }
    }

    // Боковая панель информации справа
    const sideX = this.offsetX + this.boardWidth + 24;
    let sideY = this.offsetY + 20;

    ctx.fillStyle = theme.text;
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Следующая:', sideX, sideY);

    if (this.nextPiece) {
      const nm = this.nextPiece.matrix;
      const nColor = this.colors[this.nextPiece.type];
      const previewSize = Math.floor(this.cellSize * 0.75);

      for (let r = 0; r < nm.length; r++) {
        for (let c = 0; c < nm[r].length; c++) {
          if (nm[r][c]) {
            ctx.fillStyle = nColor;
            ctx.fillRect(
              sideX + c * previewSize,
              sideY + 14 + r * previewSize,
              previewSize - 2,
              previewSize - 2
            );
          }
        }
      }
    }

    sideY += 125;
    const stats = [
      { label: 'Счёт', val: this.score },
      { label: 'Рекорд', val: this.highScore },
      { label: 'Уровень', val: this.level },
      { label: 'Линии', val: this.lines }
    ];

    for (let i = 0; i < stats.length; i++) {
      ctx.fillStyle = theme.subtext;
      ctx.font = '13px sans-serif';
      ctx.fillText(stats[i].label, sideX, sideY);

      ctx.fillStyle = theme.text;
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText(stats[i].val, sideX, sideY + 22);
      sideY += 54;
    }

    if (this.isPaused && !this.gameOver) {
      this.drawOverlay('Пауза', 'Нажмите P, чтобы продолжить', '#60a5fa');
    }

    if (this.gameOver) {
      this.drawOverlay(
        'Игра окончена! Счёт: ' + this.score,
        'Нажмите Пробел или кликните, чтобы сыграть снова',
        '#f87171'
      );
    }
  }

  drawOverlay(title, subtitle, titleColor) {
    const ctx = this.ctx;
    const boxW = 400;
    const boxH = 90;
    const boxX = (this.canvas.width - boxW) / 2;
    const boxY = (this.canvas.height - boxH) / 2;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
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
  id: 'tetris',
  title: '🧱 Тетрис',
  config: {
    startLevel: 1
  },
  presets: [
    { label: 'Новичок (1 ур.)', values: { startLevel: 1 } },
    { label: 'Быстрый (5 ур.)', values: { startLevel: 5 } },
    { label: 'Мастер (9 ур.)', values: { startLevel: 9 } }
  ],
  settingsFields: [
    { key: 'startLevel', label: 'Начальный уровень:', min: 1, max: 12 }
  ],
  getSummary: function (cfg) {
    return 'Начальный уровень: ' + cfg.startLevel;
  },
  getRecord: function () {
    const best = Number(localStorage.getItem('tetrisHighScore')) || 0;
    return 'Рекорд: ' + best;
  },
  resetRecord: function () {
    localStorage.removeItem('tetrisHighScore');
  },
  create: function (canvas, ctx, onExit, cfg) {
    return new TetrisGame(canvas, ctx, onExit, cfg);
  }
});
