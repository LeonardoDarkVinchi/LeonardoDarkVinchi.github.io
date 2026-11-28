class SnakeGame {
  constructor(canvas, ctx, onExit) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.onExit = onExit;

    this.cols = 20;
    this.rows = 20;

    this.updateLayout();
    this.reset();
  }

  updateLayout() {
    const maxW = this.canvas.width - 80;
    const maxH = this.canvas.height - 150;
    this.cellSize = Math.max(18, Math.min(34, Math.floor(Math.min(maxW / this.cols, maxH / this.rows))));

    const boardWidth = this.cols * this.cellSize;
    const boardHeight = this.rows * this.cellSize;
    this.offsetX = Math.floor((this.canvas.width - boardWidth) / 2);
    this.offsetY = Math.floor((this.canvas.height - boardHeight) / 2) + 25;
  }

  reset() {
    const startX = Math.floor(this.cols / 2);
    const startY = Math.floor(this.rows / 2);

    this.snake = new Array(3);
    this.snake[0] = { x: startX, y: startY };
    this.snake[1] = { x: startX - 1, y: startY };
    this.snake[2] = { x: startX - 2, y: startY };

    this.direction = { x: 1, y: 0 };
    this.nextDirection = { x: 1, y: 0 };

    this.score = 0;
    this.highScore = Number(localStorage.getItem('snakeHighScore')) || 0;
    this.gameOver = false;
    this.isPaused = false;

    this.moveInterval = 130;
    this.lastMoveTime = 0;

    this.spawnFood();
  }

  spawnFood() {
    while (true) {
      const fx = Math.floor(Math.random() * this.cols);
      const fy = Math.floor(Math.random() * this.rows);

      const onSnake = this.snake.some(function (seg) {
        return seg.x === fx && seg.y === fy;
      });
      if (!onSnake) {
        this.food = { x: fx, y: fy };
        break;
      }
    }
  }

  handleKeyDown(key) {
    if (this.gameOver) {
      if (key === ' ' || key === 'Enter') {
        this.reset();
      }
      return;
    }

    if (key === ' ' || key === 'p' || key === 'P' || key === 'з' || key === 'З') {
      this.isPaused = !this.isPaused;
      return;
    }

    const k = key.toLowerCase();

    if ((k === 'arrowup' || k === 'w' || k === 'ц') && this.direction.y === 0) {
      this.nextDirection = { x: 0, y: -1 };
    } else if ((k === 'arrowdown' || k === 's' || k === 'ы') && this.direction.y === 0) {
      this.nextDirection = { x: 0, y: 1 };
    } else if ((k === 'arrowleft' || k === 'a' || k === 'ф') && this.direction.x === 0) {
      this.nextDirection = { x: -1, y: 0 };
    } else if ((k === 'arrowright' || k === 'd' || k === 'в') && this.direction.x === 0) {
      this.nextDirection = { x: 1, y: 0 };
    }
  }

  handleLeftClick() {
    if (this.gameOver) {
      this.reset();
    }
  }

  update(timestamp) {
    if (this.gameOver || this.isPaused) return;

    if (timestamp - this.lastMoveTime < this.moveInterval) return;
    this.lastMoveTime = timestamp;

    this.direction = this.nextDirection;

    const head = this.snake[0];
    const newHead = {
      x: head.x + this.direction.x,
      y: head.y + this.direction.y
    };

    if (
      newHead.x < 0 ||
      newHead.x >= this.cols ||
      newHead.y < 0 ||
      newHead.y >= this.rows
    ) {
      this.endGame();
      return;
    }

    if (this.snake.some(function (seg) { return seg.x === newHead.x && seg.y === newHead.y; })) {
      this.endGame();
      return;
    }

    this.snake.unshift(newHead);

    if (newHead.x === this.food.x && newHead.y === this.food.y) {
      this.score += 10;
      if (this.score > this.highScore) {
        this.highScore = this.score;
        localStorage.setItem('snakeHighScore', this.highScore);
      }
      if (typeof Sound !== 'undefined') Sound.play('eat');
      this.moveInterval = Math.max(60, this.moveInterval - 2);
      this.spawnFood();
    } else {
      this.snake.pop();
    }
  }

  endGame() {
    this.gameOver = true;
    if (typeof Sound !== 'undefined') Sound.play('boom');
  }

  draw(theme, timestamp) {
    this.update(timestamp || performance.now());

    const ctx = this.ctx;
    const boardWidth = this.cols * this.cellSize;
    const boardHeight = this.rows * this.cellSize;

    ctx.fillStyle = theme.text;
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('🍎 Счёт: ' + this.score + '   🏆 Рекорд: ' + this.highScore, this.offsetX, this.offsetY - 15);

    ctx.textAlign = 'right';
    ctx.fillStyle = theme.subtext;
    ctx.font = '14px sans-serif';
    ctx.fillText('WASD / Стрелки | Пробел — пауза | Esc — меню', this.offsetX + boardWidth, this.offsetY - 15);

    ctx.fillStyle = theme.isDark ? '#1e293b' : '#e2e8f0';
    ctx.fillRect(this.offsetX, this.offsetY, boardWidth, boardHeight);

    ctx.strokeStyle = theme.isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.05)';
    ctx.lineWidth = 1;
    for (let r = 0; r <= this.rows; r++) {
      ctx.beginPath();
      ctx.moveTo(this.offsetX, this.offsetY + r * this.cellSize);
      ctx.lineTo(this.offsetX + boardWidth, this.offsetY + r * this.cellSize);
      ctx.stroke();
    }
    for (let c = 0; c <= this.cols; c++) {
      ctx.beginPath();
      ctx.moveTo(this.offsetX + c * this.cellSize, this.offsetY);
      ctx.lineTo(this.offsetX + c * this.cellSize, this.offsetY + boardHeight);
      ctx.stroke();
    }

    const foodX = this.offsetX + this.food.x * this.cellSize + this.cellSize / 2;
    const foodY = this.offsetY + this.food.y * this.cellSize + this.cellSize / 2;
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(foodX, foodY, this.cellSize * 0.36, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < this.snake.length; i++) {
      const seg = this.snake[i];
      const x = this.offsetX + seg.x * this.cellSize;
      const y = this.offsetY + seg.y * this.cellSize;

      ctx.fillStyle = i === 0 ? '#16a34a' : '#22c55e';
      ctx.fillRect(x + 1, y + 1, this.cellSize - 2, this.cellSize - 2);
    }

    if (this.isPaused && !this.gameOver) {
      this.drawOverlay('Пауза', 'Нажмите Пробел, чтобы продолжить', '#60a5fa');
    }

    if (this.gameOver) {
      this.drawOverlay(
        'Игра окончена! Счёт: ' + this.score,
        'Нажмите Пробел или кликните, чтобы начать заново',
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
  id: 'snake',
  title: '🐍 Змейка',
  getRecord: function () {
    const best = Number(localStorage.getItem('snakeHighScore')) || 0;
    return 'Рекорд: ' + best;
  },
  resetRecord: function () {
    localStorage.removeItem('snakeHighScore');
  },
  create: function (canvas, ctx, onExit) {
    return new SnakeGame(canvas, ctx, onExit);
  }
});
