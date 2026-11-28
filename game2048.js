class Game2048 {
  constructor(canvas, ctx, onExit, config) {
    config = config || { size: 4 };
    this.canvas = canvas;
    this.ctx = ctx;
    this.onExit = onExit;
    this.size = config.size || 4;

    this.tileColors = {
      2: { bg: '#eee4da', text: '#776e65' },
      4: { bg: '#ede0c8', text: '#776e65' },
      8: { bg: '#f2b179', text: '#f9f6f2' },
      16: { bg: '#f59563', text: '#f9f6f2' },
      32: { bg: '#f67c5f', text: '#f9f6f2' },
      64: { bg: '#f65e3b', text: '#f9f6f2' },
      128: { bg: '#edcf72', text: '#f9f6f2' },
      256: { bg: '#edcc61', text: '#f9f6f2' },
      512: { bg: '#edc850', text: '#f9f6f2' },
      1024: { bg: '#edc53f', text: '#f9f6f2' },
      2048: { bg: '#edc22e', text: '#f9f6f2' }
    };

    this.moveDuration = 130;
    this.popDuration = 140;

    this.dragStart = null;
    this.updateLayout();
    this.reset();
  }

  updateLayout() {
    const maxBoard = Math.min(this.canvas.width - 60, this.canvas.height - 160, 460);
    this.gap = 10;
    this.tileSize = Math.floor((maxBoard - this.gap * (this.size + 1)) / this.size);
    this.boardSize = this.tileSize * this.size + this.gap * (this.size + 1);

    this.offsetX = Math.floor((this.canvas.width - this.boardSize) / 2);
    this.offsetY = Math.floor((this.canvas.height - this.boardSize) / 2) + 25;
  }

  reset() {
    this.grid = new Array(this.size);
    for (let r = 0; r < this.size; r++) {
      this.grid[r] = new Array(this.size).fill(0);
    }

    this.visualTiles = new Array();
    this.animStartTime = performance.now();
    this.isAnimating = false;

    this.score = 0;
    this.highScore = Number(localStorage.getItem('2048HighScore_' + this.size)) || 0;
    this.gameOver = false;
    this.won = false;
    this.keepPlaying = false;

    this.spawnTile(true);
    this.spawnTile(true);
    this.syncStaticTiles();
  }

  syncStaticTiles() {
    const now = performance.now();
    this.visualTiles = new Array();
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        if (this.grid[r][c] !== 0) {
          this.visualTiles.push({
            value: this.grid[r][c],
            fromR: r,
            fromC: c,
            toR: r,
            toC: c,
            isNew: true,
            isMerged: false,
            spawnTime: now
          });
        }
      }
    }
  }

  spawnTile(skipVisual) {
    const empty = new Array();
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        if (this.grid[r][c] === 0) {
          empty.push({ r: r, c: c });
        }
      }
    }

    if (empty.length === 0) return null;
    const cell = empty[Math.floor(Math.random() * empty.length)];
    const value = Math.random() < 0.9 ? 2 : 4;
    this.grid[cell.r][cell.c] = value;

    if (!skipVisual) {
      this.visualTiles.push({
        value: value,
        fromR: cell.r,
        fromC: cell.c,
        toR: cell.r,
        toC: cell.c,
        isNew: true,
        isMerged: false,
        spawnTime: performance.now() + this.moveDuration * 0.55
      });
    }

    return { r: cell.r, c: cell.c, value: value };
  }

  move(direction) {
    if (this.gameOver) return;
    if (this.won && !this.keepPlaying) return;

    let moved = false;
    let anyMerged = false;
    let totalGained = 0;
    const nextGrid = new Array(this.size);
    for (let r = 0; r < this.size; r++) {
      nextGrid[r] = new Array(this.size).fill(0);
    }

    const animations = new Array();
    const now = performance.now();

    const getCoords = (lineIdx, posIdx) => {
      if (direction === 'left') return { r: lineIdx, c: posIdx };
      if (direction === 'right') return { r: lineIdx, c: this.size - 1 - posIdx };
      if (direction === 'up') return { r: posIdx, c: lineIdx };
      return { r: this.size - 1 - posIdx, c: lineIdx };
    };

    for (let lineIdx = 0; lineIdx < this.size; lineIdx++) {
      const items = new Array();
      for (let posIdx = 0; posIdx < this.size; posIdx++) {
        const coord = getCoords(lineIdx, posIdx);
        const val = this.grid[coord.r][coord.c];
        if (val !== 0) {
          items.push({ value: val, r: coord.r, c: coord.c, posIdx: posIdx });
        }
      }

      let targetPos = 0;
      for (let i = 0; i < items.length; i++) {
        const current = items[i];
        const dest = getCoords(lineIdx, targetPos);

        if (i + 1 < items.length && current.value === items[i + 1].value) {
          const next = items[i + 1];
          const mergedVal = current.value * 2;

          nextGrid[dest.r][dest.c] = mergedVal;
          totalGained += mergedVal;
          anyMerged = true;
          moved = true;

          if (mergedVal === 2048 && !this.won) {
            this.won = true;
          }

          animations.push({
            value: current.value,
            fromR: current.r,
            fromC: current.c,
            toR: dest.r,
            toC: dest.c,
            isNew: false,
            isMerged: false,
            isConsumed: true,
            spawnTime: now
          });

          animations.push({
            value: next.value,
            fromR: next.r,
            fromC: next.c,
            toR: dest.r,
            toC: dest.c,
            isNew: false,
            isMerged: false,
            isConsumed: true,
            spawnTime: now
          });

          animations.push({
            value: mergedVal,
            fromR: dest.r,
            fromC: dest.c,
            toR: dest.r,
            toC: dest.c,
            isNew: false,
            isMerged: true,
            spawnTime: now + this.moveDuration * 0.75
          });

          i++;
        } else {
          nextGrid[dest.r][dest.c] = current.value;
          if (current.r !== dest.r || current.c !== dest.c) {
            moved = true;
          }

          animations.push({
            value: current.value,
            fromR: current.r,
            fromC: current.c,
            toR: dest.r,
            toC: dest.c,
            isNew: false,
            isMerged: false,
            spawnTime: now
          });
        }

        targetPos++;
      }
    }

    if (moved) {
      this.grid = nextGrid;
      this.visualTiles = animations;
      this.animStartTime = now;
      this.isAnimating = true;

      this.score += totalGained;
      if (this.score > this.highScore) {
        this.highScore = this.score;
        localStorage.setItem('2048HighScore_' + this.size, this.highScore);
      }

      this.spawnTile(false);

      if (this.won && !this.keepPlaying) {
        if (typeof Sound !== 'undefined') Sound.play('win');
      } else if (anyMerged) {
        if (typeof Sound !== 'undefined') Sound.play('eat');
      } else {
        if (typeof Sound !== 'undefined') Sound.play('open');
      }

      if (!this.canMove()) {
        this.gameOver = true;
        if (typeof Sound !== 'undefined') Sound.play('boom');
      }
    }
  }
  canMove() {
    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        const val = this.grid[r][c];
        if (val === 0) return true;
        if (c + 1 < this.size && this.grid[r][c + 1] === val) return true;
        if (r + 1 < this.size && this.grid[r + 1][c] === val) return true;
      }
    }
    return false;
  }

  handleKeyDown(key) {
    const k = key.toLowerCase();

    if (this.gameOver) {
      if (k === ' ' || k === 'enter') this.reset();
      return;
    }

    if (this.won && !this.keepPlaying) {
      if (k === ' ' || k === 'enter') {
        this.keepPlaying = true;
      }
      return;
    }

    if (k === 'arrowleft' || k === 'a' || k === 'ф') this.move('left');
    else if (k === 'arrowright' || k === 'd' || k === 'в') this.move('right');
    else if (k === 'arrowup' || k === 'w' || k === 'ц') this.move('up');
    else if (k === 'arrowdown' || k === 's' || k === 'ы') this.move('down');
  }

  handleMouseDown(mx, my) {
    this.dragStart = { x: mx, y: my };
  }

  handleMouseMove(mx, my) {
    if (!this.dragStart) return;
    const dx = mx - this.dragStart.x;
    const dy = my - this.dragStart.y;
    const threshold = 35;

    if (Math.abs(dx) > threshold || Math.abs(dy) > threshold) {
      if (Math.abs(dx) > Math.abs(dy)) {
        this.move(dx > 0 ? 'right' : 'left');
      } else {
        this.move(dy > 0 ? 'down' : 'up');
      }
      this.dragStart = null;
    }
  }

  handleMouseUp() {
    this.dragStart = null;
  }

  handleLeftClick() {
    if (this.gameOver) {
      this.reset();
    } else if (this.won && !this.keepPlaying) {
      this.keepPlaying = true;
    }
  }

  easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  drawSingleTile(value, centerX, centerY, scale) {
    if (scale <= 0.01) return;
    const ctx = this.ctx;
    const size = this.tileSize * scale;
    const x = centerX - size / 2;
    const y = centerY - size / 2;

    const style = this.tileColors[value] || { bg: '#3c3a32', text: '#f9f6f2' };
    ctx.fillStyle = style.bg;

    const radius = Math.min(8, size * 0.12);
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(x, y, size, size, radius);
    } else {
      ctx.rect(x, y, size, size);
    }
    ctx.fill();

    const digits = String(value).length;
    const fontScale = digits <= 2 ? 0.44 : digits === 3 ? 0.36 : 0.28;
    ctx.fillStyle = style.text;
    ctx.font = 'bold ' + Math.max(10, Math.floor(size * fontScale)) + 'px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(value, centerX, centerY);
  }

  draw(theme, timestamp) {
    timestamp = timestamp || performance.now();
    const ctx = this.ctx;

    ctx.fillStyle = theme.text;
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('🔢 Счёт: ' + this.score + '   🏆 Рекорд: ' + this.highScore, this.offsetX, this.offsetY - 15);

    ctx.textAlign = 'right';
    ctx.fillStyle = theme.subtext;
    ctx.font = '14px sans-serif';
    ctx.fillText('Стрелки / Свайп | Esc — назад', this.offsetX + this.boardSize, this.offsetY - 15);

    ctx.fillStyle = theme.isDark ? '#1e293b' : '#bbada0';
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(this.offsetX, this.offsetY, this.boardSize, this.boardSize, 10);
    } else {
      ctx.rect(this.offsetX, this.offsetY, this.boardSize, this.boardSize);
    }
    ctx.fill();

    for (let r = 0; r < this.size; r++) {
      for (let c = 0; c < this.size; c++) {
        const x = this.offsetX + this.gap + c * (this.tileSize + this.gap);
        const y = this.offsetY + this.gap + r * (this.tileSize + this.gap);

        ctx.fillStyle = theme.isDark ? '#334155' : '#cdc1b4';
        ctx.beginPath();
        if (ctx.roundRect) {
          ctx.roundRect(x, y, this.tileSize, this.tileSize, 8);
        } else {
          ctx.rect(x, y, this.tileSize, this.tileSize);
        }
        ctx.fill();
      }
    }

    const moveElapsed = timestamp - this.animStartTime;
    const rawMoveProgress = Math.min(1, Math.max(0, moveElapsed / this.moveDuration));
    const moveProgress = this.easeOutCubic(rawMoveProgress);

    for (let i = 0; i < this.visualTiles.length; i++) {
      const tile = this.visualTiles[i];

      if (tile.isConsumed && rawMoveProgress >= 1) continue;

      const curR = tile.fromR + (tile.toR - tile.fromR) * moveProgress;
      const curC = tile.fromC + (tile.toC - tile.fromC) * moveProgress;

      const centerX = this.offsetX + this.gap + curC * (this.tileSize + this.gap) + this.tileSize / 2;
      const centerY = this.offsetY + this.gap + curR * (this.tileSize + this.gap) + this.tileSize / 2;

      let scale = 1;

      if (tile.isNew) {
        const popElapsed = timestamp - tile.spawnTime;
        if (popElapsed < 0) {
          scale = 0;
        } else {
          const p = Math.min(1, popElapsed / this.popDuration);
          scale = this.easeOutCubic(p);
        }
      } else if (tile.isMerged) {
        const mergeElapsed = timestamp - tile.spawnTime;
        if (mergeElapsed < 0) {
          scale = 0;
        } else {
          const p = Math.min(1, mergeElapsed / this.popDuration);
          scale = 1 + Math.sin(p * Math.PI) * 0.15;
        }
      }

      this.drawSingleTile(tile.value, centerX, centerY, scale);
    }

    ctx.textBaseline = 'alphabetic';

    if (this.won && !this.keepPlaying) {
      this.drawOverlay(
        'Победа! Вы собрали 2048!',
        'Кликните или нажмите Пробел, чтобы играть дальше',
        '#4ade80'
      );
    }

    if (this.gameOver) {
      this.drawOverlay(
        'Ходов больше нет! Счёт: ' + this.score,
        'Кликните по полю, чтобы начать заново',
        '#f87171'
      );
    }
  }

  drawOverlay(title, subtitle, titleColor) {
    const ctx = this.ctx;
    const boxW = Math.max(380, this.boardSize - 20);
    const boxH = 90;
    const boxX = (this.canvas.width - boxW) / 2;
    const boxY = (this.canvas.height - boxH) / 2;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.fillRect(boxX, boxY, boxW, boxH);

    ctx.fillStyle = titleColor;
    ctx.font = 'bold 21px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, this.canvas.width / 2, boxY + 36);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '14px sans-serif';
    ctx.fillText(subtitle, this.canvas.width / 2, boxY + 66);
  }
}

registerGame({
  id: '2048',
  title: '🔢 2048',
  config: {
    size: 4
  },
  presets: [
    { label: 'Мини (3x3)', values: { size: 3 } },
    { label: 'Классика (4x4)', values: { size: 4 } },
    { label: 'Большое (5x5)', values: { size: 5 } }
  ],
  settingsFields: [
    { key: 'size', label: 'Размер поля:', min: 3, max: 6 }
  ],
  getSummary: function (cfg) {
    return 'Поле: ' + cfg.size + 'x' + cfg.size;
  },
  getRecord: function () {
    let maxScore = 0;
    for (let s = 3; s <= 6; s++) {
      const val = Number(localStorage.getItem('2048HighScore_' + s)) || 0;
      if (val > maxScore) maxScore = val;
    }
    return 'Рекорд: ' + maxScore;
  },
  resetRecord: function () {
    for (let s = 3; s <= 6; s++) {
      localStorage.removeItem('2048HighScore_' + s);
    }
  },
  create: function (canvas, ctx, onExit, cfg) {
    return new Game2048(canvas, ctx, onExit, cfg);
  }
});
