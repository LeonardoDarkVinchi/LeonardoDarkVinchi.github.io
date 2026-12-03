class WordleGame {
    constructor(canvas, ctx, onExit, config) {
        config = config || {
            maxAttempts: 6,
            checkDictionary: true
        };
        this.canvas = canvas;
        this.ctx = ctx;
        this.onExit = onExit;

        this.wordLength = 5;
        this.maxAttempts = config.maxAttempts || 6;
        this.checkDictionary = config.checkDictionary !== false;

        // Берём словарь из внешнего файла wordle-dict.js (с резервным списком на случай ошибки загрузки)
        if (window.WORDLE_DICT && window.WORDLE_DICT.targets && window.WORDLE_DICT.targets.length > 0) {
            this.validWords = window.WORDLE_DICT.targets;
            this.allowedWords = window.WORDLE_DICT.allowedSet;
            console.log('[Wordle] Загружен внешний словарь. Слов для проверки:', this.allowedWords.size);
        } else {
            console.warn('[Wordle] Внешний словарь window.WORDLE_DICT не найден! Работает резервный список из 8 слов.');
            this.validWords = ['АРБУЗ', 'БЕРЕГ', 'ВЕТЕР', 'ГОРОД', 'ЗЕМЛЯ', 'ОКЕАН', 'ПОЕЗД', 'СЛОВО'];
            this.allowedWords = new Set(this.validWords);
        }

        this.usedTargets = new Set(); // Чтобы слова не повторялись подряд в одной сессии

        this.keyboardRows = [
            ['Й', 'Ц', 'У', 'К', 'Е', 'Н', 'Г', 'Ш', 'Щ', 'З', 'Х', 'Ъ'],
            ['Ф', 'Ы', 'В', 'А', 'П', 'Р', 'О', 'Л', 'Д', 'Ж', 'Э'],
            ['ENTER', 'Я', 'Ч', 'С', 'М', 'И', 'Т', 'Ь', 'Б', 'Ю', 'DEL']
        ];

        this.keyRects = [];
        this.shareBtnRect = null;
        this.updateLayout();
        this.reset();
    }

    updateLayout() {
        // 1. Считаем размеры сетки
        const availH = this.canvas.height - 260;
        this.cellGap = 8;
        this.cellSize = Math.max(36, Math.min(58, Math.floor((availH - (this.maxAttempts - 1) * this.cellGap) / this.maxAttempts)));

        this.gridWidth = this.wordLength * this.cellSize + (this.wordLength - 1) * this.cellGap;
        this.gridHeight = this.maxAttempts * this.cellSize + (this.maxAttempts - 1) * this.cellGap;

        // 2. Считаем размеры экранной клавиатуры
        this.keyGap = 5;
        this.keyHeight = Math.max(36, Math.min(46, Math.floor((this.canvas.height - this.gridHeight - 145) / 3)));
        this.keyWidth = Math.max(24, Math.min(42, Math.floor((this.canvas.width - 40 - 11 * this.keyGap) / 12)));
        const kbHeight = 3 * this.keyHeight + 2 * this.keyGap;

        // 3. Центрируем весь блок по вертикали (шапка 55px + сетка + отступ 22px + клавиатура)
        const headerHeight = 55;
        const gridToKbGap = 22;
        const totalContentHeight = headerHeight + this.gridHeight + gridToKbGap + kbHeight;

        const startY = Math.max(15, Math.floor((this.canvas.height - totalContentHeight) / 2));

        this.gridOffsetX = Math.floor((this.canvas.width - this.gridWidth) / 2);
        this.gridOffsetY = startY + headerHeight;
        this.kbOffsetY = this.gridOffsetY + this.gridHeight + gridToKbGap;
    }

    reset() {
        // Выбираем слово, которое ещё не выпадало в этой сессии
        let pool = this.validWords.filter(w => !this.usedTargets.has(w));
        if (pool.length === 0) {
            this.usedTargets.clear();
            pool = this.validWords;
        }
        this.targetWord = pool[Math.floor(Math.random() * pool.length)];
        this.usedTargets.add(this.targetWord);

        this.attempts = [];
        this.currentGuess = '';
        this.letterStates = {};
        this.gameOver = false;
        this.won = false;
        this.toastMessage = '';
        this.toastTimer = 0;
        this.shareBtnRect = null;

        // Параметры анимаций
        this.shakeTimer = 0;
        this.popIndex = -1;
        this.popTimer = 0;
        this.flipRow = -1;
        this.flipTimer = 0;

        this.wins = Number(localStorage.getItem('wordleWins')) || 0;
        this.streak = Number(localStorage.getItem('wordleStreak')) || 0;
    }

    showToast(msg) {
        this.toastMessage = msg;
        this.toastTimer = 1800;
    }

    triggerShake() {
        this.shakeTimer = 420;
    }

    addLetter(ch) {
        if (this.gameOver || this.won)
            return;
        if (this.currentGuess.length >= this.wordLength)
            return;

        // Карта соответствия английской раскладки русской (на случай если игрок забыл переключить язык)
        const enToRu = {
            Q: 'Й',
            W: 'Ц',
            E: 'У',
            R: 'К',
            T: 'Е',
            Y: 'Н',
            U: 'Г',
            I: 'Ш',
            O: 'Щ',
            P: 'З',
            '[': 'Х',
            ']': 'Ъ',
            A: 'Ф',
            S: 'Ы',
            D: 'В',
            F: 'А',
            G: 'П',
            H: 'Р',
            J: 'О',
            K: 'Л',
            L: 'Д',
            ';': 'Ж',
            "'": 'Э',
            Z: 'Я',
            X: 'Ч',
            C: 'С',
            V: 'М',
            B: 'И',
            N: 'Т',
            M: 'Ь',
            ',': 'Б',
            '.': 'Ю',
            '`': 'Е'
        };

        let clean = ch.toUpperCase().replace(/Ё/g, 'Е');
        if (enToRu[clean]) {
            clean = enToRu[clean];
        }

        if (clean >= 'А' && clean <= 'Я') {
            this.popIndex = this.currentGuess.length;
            this.popTimer = 110;
            this.currentGuess += clean;
            if (typeof Sound !== 'undefined')
                Sound.play('open');
        }
    }

    handleKeyDown(keyOrEvent) {
        // Поддерживаем как передачу строки (e.key), так и самого объекта события KeyboardEvent
        const key = typeof keyOrEvent === 'string' ? keyOrEvent : (keyOrEvent && keyOrEvent.key);
        if (!key)
            return;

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

    removeLetter() {
        if (this.gameOver || this.won)
            return;
        if (this.currentGuess.length > 0) {
            this.currentGuess = this.currentGuess.slice(0, -1);
            if (typeof Sound !== 'undefined')
                Sound.play('open');
        }
    }

    submitGuess() {
        if (this.gameOver || this.won) {
            this.reset();
            return;
        }

        if (this.currentGuess.length < this.wordLength) {
            this.showToast('Введите слово из 5 букв');
            this.triggerShake();
            if (typeof Sound !== 'undefined')
                Sound.play('boom');
            return;
        }

        // Проверка по словарю
        if (this.checkDictionary && !this.allowedWords.has(this.currentGuess)) {
            this.showToast('Слова нет в словаре');
            this.triggerShake();
            if (typeof Sound !== 'undefined')
                Sound.play('boom');
            return;
        }

        const guess = this.currentGuess;
        const target = this.targetWord;
        const statuses = new Array(this.wordLength).fill('absent');
        const targetUsed = new Array(this.wordLength).fill(false);

        for (let i = 0; i < this.wordLength; i++) {
            if (guess[i] === target[i]) {
                statuses[i] = 'correct';
                targetUsed[i] = true;
            }
        }

        for (let i = 0; i < this.wordLength; i++) {
            if (statuses[i] === 'correct')
                continue;
            for (let j = 0; j < this.wordLength; j++) {
                if (!targetUsed[j] && guess[i] === target[j]) {
                    statuses[i] = 'present';
                    targetUsed[j] = true;
                    break;
                }
            }
        }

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

        this.flipRow = this.attempts.length;
        this.flipTimer = 650;

        this.attempts.push({
            word: guess,
            statuses: statuses
        });
        this.currentGuess = '';

        if (guess === target) {
            this.won = true;
            this.wins++;
            this.streak++;
            localStorage.setItem('wordleWins', this.wins);
            localStorage.setItem('wordleStreak', this.streak);
            if (typeof Sound !== 'undefined')
                Sound.play('win');
        } else if (this.attempts.length >= this.maxAttempts) {
            this.gameOver = true;
            this.streak = 0;
            localStorage.setItem('wordleStreak', 0);
            if (typeof Sound !== 'undefined')
                Sound.play('boom');
        } else {
            if (typeof Sound !== 'undefined')
                Sound.play('flag');
        }
    }

    copyShareResult() {
        const header = `Wordle (5 букв) ${this.won ? this.attempts.length : 'X'}/${this.maxAttempts}\n\n`;
        const grid = this.attempts.map(att =>
                att.statuses.map(st => {
                    if (st === 'correct')
                        return '🟩';
                    if (st === 'present')
                        return '🟨';
                    return '⬛';
                }).join('')).join('\n');

        const text = header + grid;
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(() => {
                this.showToast('Результат скопирован!');
            }).catch(() => {
                this.showToast('Не удалось скопировать');
            });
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
            // Проверяем клик по кнопке "Поделиться"
            if (this.shareBtnRect) {
                const b = this.shareBtnRect;
                if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) {
                    this.copyShareResult();
                    return;
                }
            }
            this.reset();
            return;
        }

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
        if (status === 'correct')
            return '#16a34a';
        if (status === 'present')
            return '#ca8a04';
        if (status === 'absent')
            return theme.isDark ? '#334155' : '#64748b';
        return theme.isDark ? '#1e293b' : '#ffffff';
    }

    drawRoundedRect(ctx, x, y, w, h, r) {
        ctx.beginPath();
        if (ctx.roundRect) {
            ctx.roundRect(x, y, w, h, r);
        } else {
            ctx.rect(x, y, w, h);
        }
    }

    draw(theme, timestamp) {
        timestamp = timestamp || performance.now();
        if (!this.lastTime)
            this.lastTime = timestamp;
        const dt = Math.min(50, timestamp - this.lastTime);
        this.lastTime = timestamp;

        if (this.toastTimer > 0)
            this.toastTimer = Math.max(0, this.toastTimer - dt);
        if (this.shakeTimer > 0)
            this.shakeTimer = Math.max(0, this.shakeTimer - dt);
        if (this.popTimer > 0)
            this.popTimer = Math.max(0, this.popTimer - dt);
        if (this.flipTimer > 0)
            this.flipTimer = Math.max(0, this.flipTimer - dt);

        const ctx = this.ctx;
        const centerX = this.gridOffsetX + this.gridWidth / 2;

        // Шапка
        ctx.fillStyle = theme.text;
        ctx.font = 'bold 17px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(
            '🔤 Wordle   🏆 Побед: ' + this.wins + '   🔥 Серия: ' + this.streak,
            centerX,
            this.gridOffsetY - 34);

        ctx.fillStyle = theme.subtext;
        ctx.font = '13px sans-serif';
        ctx.fillText(
            'Клавиатура или клик | Esc — меню',
            centerX,
            this.gridOffsetY - 12);

        // Смещение по X для тряски активной строки при ошибке
        const shakeOffsetX = this.shakeTimer > 0
             ? Math.sin((this.shakeTimer / 420) * Math.PI * 6) * 7
             : 0;

        // Сетка попыток
        for (let r = 0; r < this.maxAttempts; r++) {
            const isCurrentRow = r === this.attempts.length;
            const rowOffsetX = isCurrentRow ? shakeOffsetX : 0;

            for (let c = 0; c < this.wordLength; c++) {
                const baseX = this.gridOffsetX + c * (this.cellSize + this.cellGap) + rowOffsetX;
                const baseY = this.gridOffsetY + r * (this.cellSize + this.cellGap);

                let letter = '';
                let status = 'empty';
                if (r < this.attempts.length) {
                    letter = this.attempts[r].word[c];
                    status = this.attempts[r].statuses[c];
                } else if (isCurrentRow && c < this.currentGuess.length) {
                    letter = this.currentGuess[c];
                    status = 'typing';
                }
                // Расчёт масштаба для анимаций Pop и Flip
                let scaleX = 1;
                let scaleY = 1;
                let showRevealedColor = (status !== 'empty' && status !== 'typing');
                // Анимация "поп" при вводе буквы
                if (isCurrentRow && c === this.popIndex && this.popTimer > 0) {
                    const p = Math.sin((this.popTimer / 110) * Math.PI);
                    scaleX = 1 + p * 0.12;
                    scaleY = 1 + p * 0.12;
                }
                // Анимация переворота плиток после отправки слова
                if (r === this.flipRow && this.flipTimer > 0) {
                    const elapsed = 650 - this.flipTimer;
                    const cellStart = c * 85;
                    const cellDur = 280;
                    if (elapsed < cellStart) {
                        showRevealedColor = false;
                    } else if (elapsed < cellStart + cellDur) {
                        const progress = (elapsed - cellStart) / cellDur;
                        scaleY = Math.abs(Math.cos(progress * Math.PI));
                        showRevealedColor = progress >= 0.5;
                    }
                }
                ctx.save();
                ctx.translate(baseX + this.cellSize / 2, baseY + this.cellSize / 2);
                ctx.scale(scaleX, scaleY);
                const half = this.cellSize / 2;
                this.drawRoundedRect(ctx, -half, -half, this.cellSize, this.cellSize, 7);
                if (!showRevealedColor) {
                    ctx.fillStyle = theme.isDark ? '#1e293b' : '#ffffff';
                    ctx.fill();
                    ctx.strokeStyle = status === 'typing'
                         ? (theme.isDark ? '#94a3b8' : '#475569')
                         : (theme.isDark ? '#334155' : '#cbd5e1');
                    ctx.lineWidth = 2;
                    ctx.stroke();
                } else {
                    ctx.fillStyle = this.getTileColor(status, theme);
                    ctx.fill();
                }
                if (letter) {
                    ctx.fillStyle = !showRevealedColor ? theme.text : '#ffffff';
                    ctx.font = 'bold ' + Math.floor(this.cellSize * 0.52) + 'px sans-serif';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(letter, 0, 1);
                }
                ctx.restore();
            }
        }
        // Экранная клавиатура
        this.keyRects = [];
        for (let rowIdx = 0; rowIdx < this.keyboardRows.length; rowIdx++) {
            const rowKeys = this.keyboardRows[rowIdx];
            let rowTotalWidth = 0;
            for (let k = 0; k < rowKeys.length; k++) {
                const isWide = rowKeys[k] === 'ENTER' || rowKeys[k] === 'DEL';
                rowTotalWidth += isWide ? Math.floor(this.keyWidth * 1.65) : this.keyWidth;
                if (k < rowKeys.length - 1)
                    rowTotalWidth += this.keyGap;
            }
            let curX = Math.floor((this.canvas.width - rowTotalWidth) / 2);
            const curY = this.kbOffsetY + rowIdx * (this.keyHeight + this.keyGap);
            for (let k = 0; k < rowKeys.length; k++) {
                const code = rowKeys[k];
                const isWide = code === 'ENTER' || code === 'DEL';
                const w = isWide ? Math.floor(this.keyWidth * 1.65) : this.keyWidth;
                const h = this.keyHeight;
                this.keyRects.push({
                    code: code,
                    x: curX,
                    y: curY,
                    w: w,
                    h: h
                });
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
                this.drawRoundedRect(ctx, curX, curY, w, h, 5);
                ctx.fill();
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
        // Баннеры конца игры (рисуем до тоста, чтобы тост "Скопировано!" отображался поверх)
        if (this.won && this.flipTimer === 0) {
            this.drawOverlay(
                'Отгадано с ' + this.attempts.length + ' попытки!',
                'Слово: ' + this.targetWord + ' | Кликните для новой игры',
                '#4ade80');
        } else if (this.gameOver && this.flipTimer === 0) {
            this.drawOverlay(
                'Попытки закончились! Слово: ' + this.targetWord,
                'Кликните или нажмите Пробел для новой игры',
                '#f87171');
        }
        // Всплывающее уведомление
        if (this.toastTimer > 0 && this.toastMessage) {
            const tw = 260;
            const th = 38;
            const tx = (this.canvas.width - tw) / 2;
            const ty = this.gridOffsetY + 12;
            this.drawRoundedRect(ctx, tx, ty, tw, th, 8);
            ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
            ctx.fill();
            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 14px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(this.toastMessage, this.canvas.width / 2, ty + 24);
        }
    }
    drawOverlay(title, subtitle, titleColor) {
        const ctx = this.ctx;
        const boxW = 440;
        const boxH = 126;
        const boxX = (this.canvas.width - boxW) / 2;
        const boxY = Math.floor(this.gridOffsetY + this.gridHeight / 2 - boxH / 2);
        this.drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 12);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = titleColor;
        ctx.font = 'bold 19px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(title, this.canvas.width / 2, boxY + 34);
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '13px sans-serif';
        ctx.fillText(subtitle, this.canvas.width / 2, boxY + 60);
        // Кнопка "Поделиться"
        const btnW = 190;
        const btnH = 34;
        const btnX = (this.canvas.width - btnW) / 2;
        const btnY = boxY + 76;
        this.shareBtnRect = {
            x: btnX,
            y: btnY,
            w: btnW,
            h: btnH
        };
        this.drawRoundedRect(ctx, btnX, btnY, btnW, btnH, 7);
        ctx.fillStyle = '#2563eb';
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 13px sans-serif';
        ctx.fillText('📋 Поделиться сеткой', this.canvas.width / 2, btnY + 22);
    }
}
registerGame({
    id: 'wordle',
    title: '🔤 Wordle (5 букв)',
    config: {
        maxAttempts: 6,
        checkDictionary: true
    },
    presets: [{
            label: 'Хардкор (4 попытки)',
            values: {
                maxAttempts: 4,
                checkDictionary: 1
            }
        }, {
            label: 'Классика (6 попыток)',
            values: {
                maxAttempts: 6,
                checkDictionary: 1
            }
        }, {
            label: 'Свободный ввод',
            values: {
                maxAttempts: 6,
                checkDictionary: 0
            }
        }
    ],
    settingsFields: [{
            key: 'maxAttempts',
            label: 'Количество попыток:',
            min: 4,
            max: 8
        }, {
            key: 'checkDictionary',
            label: 'Проверка по словарю:',
            type: 'toggle',
            offLabel: 'Выкл',
            onLabel: 'Вкл'
        }
    ],
    getSummary: function (cfg) {
        return 'Попыток: ' + cfg.maxAttempts + (cfg.checkDictionary ? ' | Проверка слов' : ' | Без проверки');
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
