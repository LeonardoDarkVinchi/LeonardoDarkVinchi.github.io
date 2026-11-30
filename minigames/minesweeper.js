class Minesweeper {
  constructor(canvas, ctx, onExit, config) {
    config = config || { rows: 10, cols: 10, minesCount: 15 };
    this.canvas = canvas;
    this.ctx = ctx;
    this.onExit = onExit;

    this.rows = config.rows;
    this.cols = config.cols;
    const maxMines = this.rows * this.cols - 9;
    this.minesCount = Math.min(config.minesCount, Math.max(1, maxMines));

    this.lightColors = {
      1: '#2563eb', 2: '#16a34a', 3: '#dc2626', 4: '#7c3aed',
      5: '#991b1b', 6: '#0891b2', 7: '#111827', 8: '#4b5563'
    };
    this.darkColors = {
      1: '#60a5fa', 2: '#4ade80', 3: '#f87171', 4: '#c084fc',
      5: '#fb923c', 6: '#22d3ee', 7: '#f1f5f9', 8: '#94a3b8'
    };

    this.updateLayout();
    this.reset();
  }

  updateLayout() {
    const maxW = this.canvas.width - 80;
    const maxH = this.canvas.height - 150;
    this.cellSize = Math.max(22, Math.min(42, Math.floor(Math.min(maxW / this.cols, maxH / this.rows))));

    const boardWidth = this.cols * this.cellSize;
    const boardHeight = this.rows * this.cellSize;
    this.offsetX = Math.floor((this.canvas.width - boardWidth) / 2);
    this.offsetY = Math.floor((this.canvas.height - boardHeight) / 2) + 25;
  }

  reset() {
    this.board = new Array(this.rows);
    this.gameOver = false;
    this.win = false;
    this.firstClick = true;
    this.flagsPlaced = 0;

    this.startTime = null;
    this.elapsedSeconds = 0;

    this.isMouseDown = false;
    this.pressedCell = null;

    for (let r = 0; r < this.rows; r++) {
      this.board[r] = new Array(this.cols);
      for (let c = 0; c < this.cols; c++) {
        this.board[r][c] = {
          row: r,
          col: c,
          isMine: false,
          isOpen: false,
          isFlagged: false,
          neighborMines: 0
        };
      }
    }
  }

  placeMines(safeRow, safeCol) {
    let placed = 0;
    while (placed < this.minesCount) {
      const r = Math.floor(Math.random() * this.rows);
      const c = Math.floor(Math.random() * this.cols);

      if (!this.board[r][c].isMine && !(r === safeRow && c === safeCol)) {
        this.board[r][c].isMine = true;
        placed++;
      }
    }

    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        this.board[r][c].neighborMines = this.countNeighbors(r, c);
      }
    }
  }

  countNeighbors(row, col) {
    let count = 0;
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const nr = row + dr;
        const nc = col + dc;
        if (this.inBounds(nr, nc) && this.board[nr][nc].isMine) {
          count++;
        }
      }
    }
    return count;
  }

  countNeighborFlags(row, col) {
    let count = 0;
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = row + dr;
        const nc = col + dc;
        if (this.inBounds(nr, nc) && this.board[nr][nc].isFlagged) {
          count++;
        }
      }
    }
    return count;
  }

  inBounds(r, c) {
    return r >= 0 && r < this.rows && c >= 0 && c < this.cols;
  }

  getCellAt(mx, my) {
    const col = Math.floor((mx - this.offsetX) / this.cellSize);
    const row = Math.floor((my - this.offsetY) / this.cellSize);
    if (!this.inBounds(row, col)) return null;
    return this.board[row][col];
  }

  handleMouseDown(mx, my) {
    if (this.gameOver || this.win) return;
    this.isMouseDown = true;
    this.updatePressedCell(mx, my);
  }

  handleMouseMove(mx, my) {
    if (!this.isMouseDown || this.gameOver || this.win) return;
    this.updatePressedCell(mx, my);
  }

  handleMouseUp() {
    this.isMouseDown = false;
    this.pressedCell = null;
  }

  updatePressedCell(mx, my) {
    const cell = this.getCellAt(mx, my);
    if (cell && cell.isOpen && cell.neighborMines > 0) {
      this.pressedCell = cell;
    } else {
      this.pressedCell = null;
    }
  }

  isHighlighted(r, c) {
    if (!this.pressedCell) return false;
    const cell = this.board[r][c];
    if (cell.isOpen || cell.isFlagged) return false;

    const dr = Math.abs(r - this.pressedCell.row);
    const dc = Math.abs(c - this.pressedCell.col);
    return dr <= 1 && dc <= 1 && !(dr === 0 && dc === 0);
  }

  handleLeftClick(mx, my) {
    if (this.gameOver || this.win) {
      this.reset();
      return;
    }

    const cell = this.getCellAt(mx, my);
    if (!cell || cell.isFlagged) return;

    if (cell.isOpen) {
      if (cell.neighborMines > 0) {
        this.handleChord(cell.row, cell.col);
      }
      return;
    }

    if (this.firstClick) {
      this.placeMines(cell.row, cell.col);
      this.firstClick = false;
      this.startTime = performance.now();
    }

    if (cell.isMine) {
      this.gameOver = true;
      this.revealAllMines();
      if (typeof Sound !== 'undefined') Sound.play('boom');
      return;
    }

    this.openCell(cell.row, cell.col);
    if (typeof Sound !== 'undefined') Sound.play('open');
    this.checkWin();
  }
  
  handleChord(row, col) {
    const cell = this.board[row][col];
    const flagsAround = this.countNeighborFlags(row, col);

    if (flagsAround !== cell.neighborMines) return;

    let hitMine = false;
    let openedAny = false;

    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = row + dr;
        const nc = col + dc;

        if (!this.inBounds(nr, nc)) continue;
        const neighbor = this.board[nr][nc];

        if (!neighbor.isOpen && !neighbor.isFlagged) {
          if (neighbor.isMine) {
            hitMine = true;
          } else {
            this.openCell(nr, nc);
            openedAny = true;
          }
        }
      }
    }

    if (hitMine) {
      this.gameOver = true;
      this.revealAllMines();
      if (typeof Sound !== 'undefined') Sound.play('boom');
    } else if (openedAny) {
      if (typeof Sound !== 'undefined') Sound.play('open');
      this.checkWin();
    }
  }

  handleRightClick(mx, my) {
    if (this.gameOver || this.win) return;

    const cell = this.getCellAt(mx, my);
    if (!cell) return;

    if (cell.isOpen) {
      if (cell.neighborMines > 0) {
        this.handleAutoFlag(cell.row, cell.col);
      }
      return;
    }

    cell.isFlagged = !cell.isFlagged;
    this.flagsPlaced += cell.isFlagged ? 1 : -1;
    if (typeof Sound !== 'undefined') Sound.play('flag');
  }

  handleAutoFlag(row, col) {
    const cell = this.board[row][col];
    const closedNeighbors = [];

    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = row + dr;
        const nc = col + dc;

        if (this.inBounds(nr, nc) && !this.board[nr][nc].isOpen) {
          closedNeighbors.push(this.board[nr][nc]);
        }
      }
    }

    if (closedNeighbors.length === cell.neighborMines) {
      let placedAny = false;
      for (let i = 0; i < closedNeighbors.length; i++) {
        const neighbor = closedNeighbors[i];
        if (!neighbor.isFlagged) {
          neighbor.isFlagged = true;
          this.flagsPlaced++;
          placedAny = true;
        }
      }
      if (placedAny && typeof Sound !== 'undefined') {
        Sound.play('flag');
      }
    }
  }

  openCell(row, col) {
    if (!this.inBounds(row, col)) return;
    const cell = this.board[row][col];
    if (cell.isOpen || cell.isFlagged) return;

    cell.isOpen = true;

    if (cell.neighborMines === 0) {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr !== 0 || dc !== 0) {
            this.openCell(row + dr, col + dc);
          }
        }
      }
    }
  }

  revealAllMines() {
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (this.board[r][c].isMine) {
          this.board[r][c].isOpen = true;
        }
      }
    }
  }

  checkWin() {
    let openedSafe = 0;
    const totalSafe = this.rows * this.cols - this.minesCount;

    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (this.board[r][c].isOpen && !this.board[r][c].isMine) {
          openedSafe++;
        }
      }
    }

    if (openedSafe === totalSafe) {
      this.win = true;
      if (typeof Sound !== 'undefined') Sound.play('win');

      const wins = (Number(localStorage.getItem('minesweeperWins')) || 0) + 1;
      localStorage.setItem('minesweeperWins', wins);

      const finalTime = Math.max(1, this.elapsedSeconds);
      const bestTime = Number(localStorage.getItem('minesweeperBestTime')) || 0;
      if (bestTime === 0 || finalTime < bestTime) {
        localStorage.setItem('minesweeperBestTime', finalTime);
      }
    }
  }

  draw(theme, timestamp) {
    if (this.startTime && !this.gameOver && !this.win) {
      this.elapsedSeconds = Math.floor((timestamp - this.startTime) / 1000);
    }

    const ctx = this.ctx;
    const boardWidth = this.cols * this.cellSize;
    const numberColors = theme.isDark ? this.darkColors : this.lightColors;
    const fontSize = Math.floor(this.cellSize * 0.52);

    ctx.fillStyle = theme.text;
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(
      '💣 Мины: ' + (this.minesCount - this.flagsPlaced) + '   ⏱ ' + this.elapsedSeconds + 'с',
      this.offsetX,
      this.offsetY - 15
    );

    ctx.textAlign = 'right';
    ctx.fillStyle = theme.subtext;
    ctx.font = '14px sans-serif';
    ctx.fillText('ПКМ — флаг | Esc — назад', this.offsetX + boardWidth, this.offsetY - 15);

    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const cell = this.board[r][c];
        const x = this.offsetX + c * this.cellSize;
        const y = this.offsetY + r * this.cellSize;

        if (cell.isOpen) {
          ctx.fillStyle = cell.isMine ? '#ef4444' : theme.cellOpen;
        } else if (this.isHighlighted(r, c)) {
          ctx.fillStyle = theme.isDark ? '#475569' : '#cbd5e1';
        } else {
          ctx.fillStyle = theme.cellClosed;
        }
        ctx.fillRect(x, y, this.cellSize - 2, this.cellSize - 2);

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const cx = x + (this.cellSize - 2) / 2;
        const cy = y + (this.cellSize - 2) / 2;

        if (cell.isOpen) {
          if (cell.isMine) {
            ctx.font = fontSize + 'px sans-serif';
            ctx.fillText('💣', cx, cy);
          } else if (cell.neighborMines > 0) {
            ctx.fillStyle = numberColors[cell.neighborMines];
            ctx.font = 'bold ' + fontSize + 'px sans-serif';
            ctx.fillText(cell.neighborMines, cx, cy);
          }
        } else if (cell.isFlagged) {
          ctx.font = fontSize + 'px sans-serif';
          ctx.fillText('🚩', cx, cy);
        }
      }
    }

    if (this.gameOver || this.win) {
      const boxW = 380;
      const boxH = 90;
      const boxX = (this.canvas.width - boxW) / 2;
      const boxY = (this.canvas.height - boxH) / 2;

      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.fillRect(boxX, boxY, boxW, boxH);

      ctx.fillStyle = this.win ? '#4ade80' : '#f87171';
      ctx.font = 'bold 22px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        this.win ? 'Победа за ' + this.elapsedSeconds + ' сек!' : 'Бум! Вы наткнулись на мину',
        this.canvas.width / 2,
        boxY + 36
      );

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '14px sans-serif';
      ctx.fillText('Кликните по полю, чтобы сыграть снова', this.canvas.width / 2, boxY + 66);
    }

    ctx.textBaseline = 'alphabetic';
  }
}

registerGame({
  id: 'minesweeper',
  title: '💣 Сапёр',
  config: {
    cols: 10,
    rows: 10,
    minesCount: 15
  },
  presets: [
    { label: 'Новичок (8x8)', values: { cols: 8, rows: 8, minesCount: 10 } },
    { label: 'Любитель (12x12)', values: { cols: 12, rows: 12, minesCount: 25 } },
    { label: 'Профи (16x16)', values: { cols: 16, rows: 16, minesCount: 45 } }
  ],
  settingsFields: [
    { key: 'cols', label: 'Ширина поля (столбцы):', min: 5, max: 24 },
    { key: 'rows', label: 'Высота поля (строки):', min: 5, max: 20 },
    {
      key: 'minesCount',
      label: 'Количество мин:',
      min: 1,
      max: function (cfg) { return cfg.cols * cfg.rows - 9; }
    }
  ],
  getSummary: function (cfg) {
    return 'Поле: ' + cfg.cols + 'x' + cfg.rows + '  |  Мин: ' + cfg.minesCount;
  },
  getRecord: function () {
    const wins = Number(localStorage.getItem('minesweeperWins')) || 0;
    const best = Number(localStorage.getItem('minesweeperBestTime')) || 0;
    return best > 0 ? 'Побед: ' + wins + ' | Лучшее: ' + best + 'с' : 'Побед: ' + wins;
  },
  resetRecord: function () {
    localStorage.removeItem('minesweeperWins');
    localStorage.removeItem('minesweeperBestTime');
  },
  create: function (canvas, ctx, onExit, cfg) {
    return new Minesweeper(canvas, ctx, onExit, cfg);
  }
});
