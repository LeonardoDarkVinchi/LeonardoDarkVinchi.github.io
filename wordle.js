class WordleGame {
  constructor(canvas, ctx, onExit, config) {
    config = config || { maxAttempts: 6 };
    this.canvas = canvas;
    this.ctx = ctx;
    this.onExit = onExit;

    this.wordLength = 5;
    this.maxAttempts = config.maxAttempts || 6;

    // Словарь русских существительных из 5 букв
	this.words = new Array(
      'АРБУЗ', 'АЛМАЗ', 'АТЛАС', 'АКТЕР', 'АНГЕЛ', 'АРХИВ', 'АСТРА', 'БАГАЖ',
      'БАЛЕТ', 'БАНАН', 'БАНКА', 'БАРЖА', 'БАШНЯ', 'БЕЛКА', 'БЕРЕГ', 'БИЛЕТ',
      'БИТВА', 'БЛЮДО', 'БОЧКА', 'БРОНЯ', 'БУКВА', 'БУКЕТ', 'ВАГОН', 'ВАННА',
      'ВЕДРО', 'ВЕНОК', 'ВЕСНА', 'ВЕТЕР', 'ВЕТКА', 'ВЕЧЕР', 'ВИЛКА', 'ВИШНЯ',
      'ВОЛНА', 'ВОРОН', 'ВРЕМЯ', 'ВЫБОР', 'ГАЗОН', 'ГАРАЖ', 'ГЕРОЙ', 'ГЛИНА',
      'ГОЛОС', 'ГОРКА', 'ГОРОД', 'ГОСТЬ', 'ГРУША', 'ДВЕРЬ', 'ДИВАН', 'ДОЖДЬ',
      'ДОСКА', 'ДРАМА', 'ЕГЕРЬ', 'ЖИВОТ', 'ЗАВОД', 'ЗАЛИВ', 'ЗАМОК', 'ЗАПАХ',
      'ЗЕБРА', 'ЗЕМЛЯ', 'ЗЕРНО', 'ИГРОК', 'ИСКРА', 'КАБАН', 'КАНАЛ', 'КАПЛЯ',
      'КАРТА', 'КАТЕР', 'КНИГА', 'КОВЕР', 'КОМАР', 'КОНЕЦ', 'КОНУС', 'КОПЬЕ',
      'КОРОБ', 'КОТЕЛ', 'КОШКА', 'КРЫЛО', 'КУБОК', 'КУХНЯ', 'ЛАЗЕР', 'ЛАМПА',
      'ЛИМОН', 'ЛИНИЯ', 'ЛОДКА', 'ЛОЖКА', 'МАЙОР', 'МАСЛО', 'МЕСЯЦ', 'МЕТРО',
      'МЕЧТА', 'МИНУС', 'МОЛОТ', 'МОРОЗ', 'МОРЯК', 'МУЗЕЙ', 'МЫШКА', 'НАБОР',
      'НАРОД', 'НИТКА', 'НОМЕР', 'НОСОК', 'ОБРАЗ', 'ОКЕАН', 'ОЛЕНЬ', 'ОПЕРА',
      'ОСЕНЬ', 'ОХОТА', 'ПАКЕТ', 'ПАРУС', 'ПЕНАЛ', 'ПЕСНЯ', 'ПЕСОК', 'ПИЛОТ',
      'ПИРОГ', 'ПЛИТА', 'ПОЕЗД', 'ПОИСК', 'ПОЛЕТ', 'ПОЛКА', 'ПОРОГ', 'ПОЧТА',
      'ПРАВО', 'ПТИЦА', 'ПУЛЬТ', 'ПЧЕЛА', 'ПЯТНО', 'РАДИО', 'РАЙОН', 'РАМКА',
      'РЕЖИМ', 'РЕЛЬС', 'РЕЧКА', 'РОБОТ', 'РОМАН', 'РУКАВ', 'РУЧКА', 'РЫБАК',
      'РЫНОК', 'САЛЮТ', 'САПОГ', 'САХАР', 'СВЕЧА', 'СВЯЗЬ', 'СЕВЕР', 'СЕМЬЯ',
      'СКАЛА', 'СКЛАД', 'СЛЕЗА', 'СЛОВО', 'СМЕНА', 'СОКОЛ', 'СОСЕД', 'СПИНА',
      'СПОРТ', 'СРЕДА', 'СТАРТ', 'СТЕНА', 'СТОЛБ', 'СТРАХ', 'СУМКА', 'СЦЕНА',
      'СХЕМА', 'ТАЙНА', 'ТАНЕЦ', 'ТЕАТР', 'ТЕКСТ', 'ТЕПЛО', 'ТЕРЕМ', 'ТОВАР',
      'ТОПОР', 'ТОЧКА', 'ТРАВА', 'ТРОПА', 'ТРУБА', 'ТУМАН', 'ТЫКВА', 'УГОЛЬ',
      'УЛИЦА', 'УСПЕХ', 'ФАКЕЛ', 'ФАСАД', 'ФИНАЛ', 'ФОКУС', 'ФОРМА', 'ФРУКТ',
      'ХИМИЯ', 'ХОЛОД', 'ЦЕНТР', 'ЦИФРА', 'ЧАЙКА', 'ЧАШКА', 'ЧЕРТА', 'ЧИСЛО',
      'ШКОЛА', 'ШЛЯПА', 'ШТОРМ', 'ШУТКА', 'ЩЕНОК', 'ЩЕПКА', 'ЭКРАН', 'ЭПОХА',
      'ЮНОША', 'ЯГОДА', 'ЯКОРЬ', 'ЯСЕНЬ'
    );


    // Фильтруем строго слова длиной ровно 5 букв (и приводим Ё -> Е для удобства ввода)
    this.validWords = new Array();
    for (let i = 0; i < this.words.length; i++) {
      const w = this.words[i].replace(/Ё/g, 'Е');
      if (w.length === 5) {
        this.validWords.push(w);
      }
    }

    this.keyboardRows = new Array(
      new Array('Й', 'Ц', 'У', 'К', 'Е', 'Н', 'Г', 'Ш', 'Щ', 'З', 'Х', 'Ъ'),
      new Array('Ф', 'Ы', 'В', 'А', 'П', 'Р', 'О', 'Л', 'Д', 'Ж', 'Э'),
      new Array('ENTER', 'Я', 'Ч', 'С', 'М', 'И', 'Т', 'Ь', 'Б', 'Ю', 'DEL')
    );

    this.keyRects = new Array();
    this.updateLayout();
    this.reset();
  }

  updateLayout() {
    const availH = this.canvas.height - 260;
    this.cellSize = Math.max(36, Math.min(58, Math.floor((availH - (this.maxAttempts - 1) * 8) / this.maxAttempts)));
    this.cellGap = 8;

    this.gridWidth = this.wordLength * this.cellSize + (this.wordLength - 1) * this.cellGap;
    this.gridHeight = this.maxAttempts * this.cellSize + (this.maxAttempts - 1) * this.cellGap;

    this.gridOffsetX = Math.floor((this.canvas.width - this.gridWidth) / 2);
    this.gridOffsetY = 95;

    // Размеры экранной клавиатуры снизу
    this.keyHeight = Math.max(36, Math.min(46, Math.floor((this.canvas.height - this.gridOffsetY - this.gridHeight - 50) / 3)));
    this.keyGap = 5;
    this.keyWidth = Math.max(24, Math.min(42, Math.floor((this.canvas.width - 40 - 11 * this.keyGap) / 12)));
    this.kbOffsetY = this.gridOffsetY + this.gridHeight + 22;
  }

  reset() {
    this.targetWord = this.validWords[Math.floor(Math.random() * this.validWords.length)];
    this.attempts = new Array();
    this.currentGuess = '';
    this.letterStates = {}; // 'correct' | 'present' | 'absent'
    this.gameOver = false;
    this.won = false;
    this.toastMessage = '';
    this.toastTimer = 0;

    this.wins = Number(localStorage.getItem('wordleWins')) || 0;
    this.streak = Number(localStorage.getItem('wordleStreak')) || 0;
  }

  showToast(msg) {
    this.toastMessage = msg;
    this.toastTimer = 1800;
  }

  addLetter(ch) {
    if (this.gameOver || this.won) return;
    if (this.currentGuess.length >= this.wordLength) return;

    const clean = ch.toUpperCase().replace(/Ё/g, 'Е');
    if (clean >= 'А' && clean <= 'Я') {
      this.currentGuess += clean;
      if (typeof Sound !== 'undefined') Sound.play('open');
    }
  }

  removeLetter() {
    if (this.gameOver || this.won) return;
    if (this.currentGuess.length > 0) {
      this.currentGuess = this.currentGuess.slice(0, -1);
      if (typeof Sound !== 'undefined') Sound.play('open');
    }
  }

  submitGuess() {
    if (this.gameOver || this.won) {
      this.reset();
      return;
    }

    if (this.currentGuess.length < this.wordLength) {
      this.showToast('Введите слово из 5 букв');
      if (typeof Sound !== 'undefined') Sound.play('boom');
      return;
    }

    const guess = this.currentGuess;
    const target = this.targetWord;
    const statuses = new Array(this.wordLength).fill('absent');
    const targetUsed = new Array(this.wordLength).fill(false);

    // 1. Сначала отмечаем точные совпадения (зелёные)
    for (let i = 0; i < this.wordLength; i++) {
      if (guess[i] === target[i]) {
        statuses[i] = 'correct';
        targetUsed[i] = true;
      }
    }

    // 2. Затем отмечаем буквы на других позициях (жёлтые) с учётом оставшегося количества
    for (let i = 0; i < this.wordLength; i++) {
      if (statuses[i] === 'correct') continue;
      for (let j = 0; j < this.wordLength; j++) {
        if (!targetUsed[j] && guess[i] === target[j]) {
          statuses[i] = 'present';
          targetUsed[j] = true;
          break;
        }
      }
    }

    // Обновляем цвета на экранной клавиатуре (приоритет: correct > present > absent)
    for (let i = 0; i < this.wordLength; i++) {
      const letter = guess[i];
      const st = statuses[i];
      const prev = this.letterStates[letter];

      if (st === 'correct') {
        this.letterStates[letter] = 'correct';
      } else if (st === 'present' && prev !== 'correct') {
        this.letterStates[letter] = 'present';
      } else if (!prev) {
        this.letterStates[letter] = 'absent';
      }
    }

    this.attempts.push({ word: guess, statuses: statuses });
    this.currentGuess = '';

    if (guess === target) {
      this.won = true;
      this.wins++;
      this.streak++;
      localStorage.setItem('wordleWins', this.wins);
      localStorage.setItem('wordleStreak', this.streak);
      if (typeof Sound !== 'undefined') Sound.play('win');
    } else if (this.attempts.length >= this.maxAttempts) {
      this.gameOver = true;
      this.streak = 0;
      localStorage.setItem('wordleStreak', 0);
      if (typeof Sound !== 'undefined') Sound.play('boom');
    } else {
      if (typeof Sound !== 'undefined') Sound.play('flag');
    }
  }

  handleKeyDown(key) {
    if (this.won || this.gameOver) {
      if (key === ' ' || key === 'Enter') {
        this.reset();
      }
      return;
    }

    if (key === 'Enter') {
      this.submitGuess();
      return;
    }

    if (key === 'Backspace' || key === 'Delete') {
      this.removeLetter();
      return;
    }

    if (key.length === 1) {
      this.addLetter(key);
    }
  }

  handleLeftClick(mx, my) {
    if (this.won || this.gameOver) {
      this.reset();
      return;
    }

    // Проверка клика по экранной клавиатуре
    for (let i = 0; i < this.keyRects.length; i++) {
      const kr = this.keyRects[i];
      if (mx >= kr.x && mx <= kr.x + kr.w && my >= kr.y && my <= kr.y + kr.h) {
        if (kr.code === 'ENTER') {
          this.submitGuess();
        } else if (kr.code === 'DEL') {
          this.removeLetter();
        } else {
          this.addLetter(kr.code);
        }
        return;
      }
    }
  }

  getTileColor(status, theme) {
    if (status === 'correct') return '#16a34a';
    if (status === 'present') return '#ca8a04';
    if (status === 'absent') return theme.isDark ? '#334155' : '#64748b';
    return theme.isDark ? '#1e293b' : '#ffffff';
  }

  draw(theme, timestamp) {
    timestamp = timestamp || performance.now();
    if (!this.lastTime) this.lastTime = timestamp;
    const dt = Math.min(50, timestamp - this.lastTime);
    this.lastTime = timestamp;

    if (this.toastTimer > 0) {
      this.toastTimer = Math.max(0, this.toastTimer - dt);
    }

    const ctx = this.ctx;

	// Верхняя панель статуса в две строки по центру (без наложения)
    const centerX = this.gridOffsetX + this.gridWidth / 2;

    ctx.fillStyle = theme.text;
    ctx.font = 'bold 17px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      '🔤 Wordle   🏆 Побед: ' + this.wins + '   🔥 Серия: ' + this.streak,
      centerX,
      this.gridOffsetY - 34
    );

    ctx.fillStyle = theme.subtext;
    ctx.font = '13px sans-serif';
    ctx.fillText(
      'Клавиатура или клик | Esc — меню',
      centerX,
      this.gridOffsetY - 12
    );

    // Сетка попыток
    for (let r = 0; r < this.maxAttempts; r++) {
      for (let c = 0; c < this.wordLength; c++) {
        const x = this.gridOffsetX + c * (this.cellSize + this.cellGap);
        const y = this.gridOffsetY + r * (this.cellSize + this.cellGap);

        let letter = '';
        let status = 'empty';

        if (r < this.attempts.length) {
          letter = this.attempts[r].word[c];
          status = this.attempts[r].statuses[c];
        } else if (r === this.attempts.length && c < this.currentGuess.length) {
          letter = this.currentGuess[c];
          status = 'typing';
        }

        // Фон ячейки
        if (status === 'empty' || status === 'typing') {
          ctx.fillStyle = theme.isDark ? '#1e293b' : '#ffffff';
        } else {
          ctx.fillStyle = this.getTileColor(status, theme);
        }
        ctx.fillRect(x, y, this.cellSize, this.cellSize);

        // Рамка для пустых и набираемых ячеек
        if (status === 'empty' || status === 'typing') {
          ctx.strokeStyle = status === 'typing'
            ? (theme.isDark ? '#94a3b8' : '#475569')
            : (theme.isDark ? '#334155' : '#cbd5e1');
          ctx.lineWidth = 2;
          ctx.strokeRect(x, y, this.cellSize, this.cellSize);
        }

        // Буква в ячейке
        if (letter) {
          ctx.fillStyle = (status === 'empty' || status === 'typing') ? theme.text : '#ffffff';
          ctx.font = 'bold ' + Math.floor(this.cellSize * 0.52) + 'px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(letter, x + this.cellSize / 2, y + this.cellSize / 2 + 1);
        }
      }
    }

    // Отрисовка экранной клавиатуры
    this.keyRects = new Array();
    for (let rowIdx = 0; rowIdx < this.keyboardRows.length; rowIdx++) {
      const rowKeys = this.keyboardRows[rowIdx];
      let rowTotalWidth = 0;

      for (let k = 0; k < rowKeys.length; k++) {
        const isWide = rowKeys[k] === 'ENTER' || rowKeys[k] === 'DEL';
        rowTotalWidth += isWide ? Math.floor(this.keyWidth * 1.65) : this.keyWidth;
        if (k < rowKeys.length - 1) rowTotalWidth += this.keyGap;
      }

      let curX = Math.floor((this.canvas.width - rowTotalWidth) / 2);
      const curY = this.kbOffsetY + rowIdx * (this.keyHeight + this.keyGap);

      for (let k = 0; k < rowKeys.length; k++) {
        const code = rowKeys[k];
        const isWide = code === 'ENTER' || code === 'DEL';
        const w = isWide ? Math.floor(this.keyWidth * 1.65) : this.keyWidth;
        const h = this.keyHeight;

        this.keyRects.push({ code: code, x: curX, y: curY, w: w, h: h });

        const st = this.letterStates[code];
        if (st === 'correct') {
          ctx.fillStyle = '#16a34a';
        } else if (st === 'present') {
          ctx.fillStyle = '#ca8a04';
        } else if (st === 'absent') {
          ctx.fillStyle = theme.isDark ? '#1e293b' : '#94a3b8';
        } else {
          ctx.fillStyle = theme.isDark ? '#334155' : '#e2e8f0';
        }

        ctx.fillRect(curX, curY, w, h);

        ctx.fillStyle = st ? '#ffffff' : theme.text;
        ctx.font = 'bold ' + (isWide ? 11 : 14) + 'px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const label = code === 'DEL' ? '⌫' : (code === 'ENTER' ? 'ВВОД' : code);
        ctx.fillText(label, curX + w / 2, curY + h / 2);

        curX += w + this.keyGap;
      }
    }

    ctx.textBaseline = 'alphabetic';

    // Всплывающее уведомление (например, если введено меньше 5 букв)
    if (this.toastTimer > 0 && this.toastMessage) {
      const tw = 260;
      const th = 38;
      const tx = (this.canvas.width - tw) / 2;
      const ty = this.gridOffsetY + 12;

      ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
      ctx.fillRect(tx, ty, tw, th);

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(this.toastMessage, this.canvas.width / 2, ty + 24);
    }

    // Баннер победы
    if (this.won) {
      this.drawOverlay(
        'Отгадано с ' + this.attempts.length + ' попытки!',
        'Загаданное слово: ' + this.targetWord + ' | Кликните для нового слова',
        '#4ade80'
      );
    }

    // Баннер проигрыша
    if (this.gameOver) {
      this.drawOverlay(
        'Попытки закончились! Слово: ' + this.targetWord,
        'Кликните или нажмите Пробел для новой игры',
        '#f87171'
      );
    }
  }

  drawOverlay(title, subtitle, titleColor) {
    const ctx = this.ctx;
    const boxW = 440;
    const boxH = 90;
    const boxX = (this.canvas.width - boxW) / 2;
    const boxY = Math.floor(this.gridOffsetY + this.gridHeight / 2 - boxH / 2);

    ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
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
  id: 'wordle',
  title: '🔤 Wordle (5 букв)',
  config: {
    maxAttempts: 6
  },
  presets: [
    { label: 'Хардкор (4 попытки)', values: { maxAttempts: 4 } },
    { label: 'Классика (6 попыток)', values: { maxAttempts: 6 } },
    { label: 'Запас (8 попыток)', values: { maxAttempts: 8 } }
  ],
  settingsFields: [
    { key: 'maxAttempts', label: 'Количество попыток:', min: 4, max: 8 }
  ],
  getSummary: function (cfg) {
    return 'Попыток на угадывание: ' + cfg.maxAttempts;
  },
  getRecord: function () {
    const wins = Number(localStorage.getItem('wordleWins')) || 0;
    const streak = Number(localStorage.getItem('wordleStreak')) || 0;
    return 'Побед: ' + wins + ' | Серия: ' + streak;
  },
  resetRecord: function () {
    localStorage.removeItem('wordleWins');
    localStorage.removeItem('wordleStreak');
  },
  create: function (canvas, ctx, onExit, cfg) {
    return new WordleGame(canvas, ctx, onExit, cfg);
  }
});
