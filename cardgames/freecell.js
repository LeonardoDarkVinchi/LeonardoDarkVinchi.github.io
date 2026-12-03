class FreeCellGame extends BaseCardGame {
    constructor(canvas, ctx, onExit, config) {
        super(canvas, ctx, onExit);

        this.freeCellCount = (config && config.hardMode === 1) ? 2 : 4;
        this.recordKey = this.freeCellCount === 2 ? 'freecellWinsHard' : 'freecellWinsNorm';
        this.wins = parseInt(localStorage.getItem(this.recordKey) || '0', 10);

        this.updateLayout();
        this.resetGame();
    }

    updateLayout() {
        const availW = Math.min(860, this.canvas.width - 36);
        const gap = 12;
        this.cardW = Math.max(50, Math.min(88, Math.floor((availW - gap * 7) / 8)));
        this.cardH = Math.round(this.cardW * 1.38);
        this.colGap = Math.max(8, Math.floor((availW - this.cardW * 8) / 7));
        this.boardW = this.cardW * 8 + this.colGap * 7;
        this.boardX = Math.floor((this.canvas.width - this.boardW) / 2);

        this.topRowY = 90;
        this.tableauY = this.topRowY + this.cardH + 24;
        this.faceUpOffset = Math.max(20, Math.round(this.cardH * 0.24));
    }

    resetGame() {
        const deck = window.CardEngine.createShuffledDeck(1);
        this.notice = null;

        this.freeCells = new Array(this.freeCellCount).fill(null);
        this.foundations = new Array(new Array(), new Array(), new Array(), new Array());
        this.tableau = new Array();

        for (let c = 0; c < 8; c++) {
            this.tableau.push(new Array());
        }

        // Раздаём все 52 карты лицом вверх в 8 столбцов (по 7 в первые 4 и по 6 в остальные 4)
        let colIdx = 0;
        while (deck.length > 0) {
            const card = deck.pop();
            card.faceUp = true;
            this.tableau[colIdx].push(card);
            colIdx = (colIdx + 1) % 8;
        }

        this.moves = 0;
        this.history = new Array();
        this.selected = null;
        this.dragState = null;
        this.isWon = false;
        this.autoCollecting = false;
        this.autoTimer = 0;
        this.flyingCards = new Array();
    }

    saveHistory() {
        this.history.push({
            freeCells: this.freeCells.map(function (c) {
                return c ? Object.assign({}, c) : null;
            }),
            foundations: this.foundations.map(function (f) {
                return f.map(function (c) {
                    return Object.assign({}, c);
                });
            }),
            tableau: this.tableau.map(function (col) {
                return col.map(function (c) {
                    return Object.assign({}, c);
                });
            }),
            moves: this.moves
        });
        if (this.history.length > 40)
            this.history.shift();
    }

    undoMove() {
        if (this.history.length === 0 || this.isWon || this.autoCollecting || this.flyingCards.length > 0)
            return;
        const prev = this.history.pop();
        this.freeCells = prev.freeCells;
        this.foundations = prev.foundations;
        this.tableau = prev.tableau;
        this.moves = prev.moves;
        this.selected = null;
        this.dragState = null;
    }

    // Проверяет, является ли срез столбца правильной убывающей чередующейся стопкой
    isValidRun(cards) {
        const suits = window.CardEngine.suits;
        for (let i = 0; i < cards.length - 1; i++) {
            const curr = cards[i];
            const next = cards[i + 1];
            if (suits[curr.suit].isRed === suits[next.suit].isRed)
                return false;
            if (curr.rank !== next.rank + 1)
                return false;
        }
        return true;
    }

    // Максимальное число карт, которое можно перенести одним «суперходом»
    getMaxMovableCards(targetIsEmptyCol) {
        let emptyCells = 0;
        for (let i = 0; i < this.freeCells.length; i++) {
            if (this.freeCells[i] === null)
                emptyCells++;
        }
        let emptyCols = 0;
        for (let c = 0; c < 8; c++) {
            if (this.tableau[c].length === 0)
                emptyCols++;
        }
        if (targetIsEmptyCol && emptyCols > 0)
            emptyCols--;
        return (1 + emptyCells) * Math.pow(2, emptyCols);
    }

    canMoveToFoundation(card, fIdx) {
        let topCard = null;
        if (this.flyingCards && this.flyingCards.length > 0) {
            for (let i = this.flyingCards.length - 1; i >= 0; i--) {
                if (this.flyingCards[i].targetFoundation === fIdx) {
                    topCard = this.flyingCards[i].card;
                    break;
                }
            }
        }

        if (!topCard) {
            const pile = this.foundations[fIdx];
            if (pile.length === 0)
                return card.rank === 1;
            topCard = pile[pile.length - 1];
        }

        return topCard.suit === card.suit && card.rank === topCard.rank + 1;
    }

    canMoveToTableau(cards, colIdx) {
        if (!this.isValidRun(cards))
            return false;
        const pile = this.tableau[colIdx];
        const targetIsEmpty = pile.length === 0;
        if (cards.length > this.getMaxMovableCards(targetIsEmpty))
            return false;

        if (targetIsEmpty)
            return true; // В FreeCell на пустой столбец можно положить любую карту/стопку!
        const top = pile[pile.length - 1];
        const suits = window.CardEngine.suits;
        return suits[cards[0].suit].isRed !== suits[top.suit].isRed && cards[0].rank === top.rank - 1;
    }

    checkWin() {
        const total = this.foundations[0].length + this.foundations[1].length +
            this.foundations[2].length + this.foundations[3].length;
        if (total === 52 && !this.isWon) {
            this.isWon = true;
            this.wins++;
            localStorage.setItem(this.recordKey, String(this.wins));
            if (typeof Sound !== 'undefined')
                Sound.play('win');
        }
    }

    canAutoComplete() {
        if (this.isWon || this.autoCollecting || (this.flyingCards && this.flyingCards.length > 0))
            return false;
        for (let c = 0; c < 8; c++) {
            const pile = this.tableau[c];
            for (let i = 0; i < pile.length - 1; i++) {
                if (pile[i].rank < pile[i + 1].rank)
                    return false;
            }
        }
        return true;
    }

    runAutoComplete() {
        if (!this.canAutoComplete() || this.autoCollecting)
            return;
        this.saveHistory();
        this.selected = null;
        this.autoCollecting = true;
        this.autoTimer = 0;
    }

    launchNextAutoCard() {
        // 1. Сначала проверяем карты в свободных ячейках (freeCells)
        for (let i = 0; i < this.freeCells.length; i++) {
            const card = this.freeCells[i];
            if (!card)
                continue;

            for (let f = 0; f < 4; f++) {
                if (this.canMoveToFoundation(card, f)) {
                    const startX = this.boardX + i * (this.cardW + this.colGap);
                    const startY = this.topRowY;
                    const endX = this.boardX + (4 + f) * (this.cardW + this.colGap);
                    const endY = this.topRowY;

                    this.freeCells[i] = null;
                    this.moves++;
                    this.flyingCards.push({
                        card: card,
                        targetFoundation: f,
                        startX: startX,
                        startY: startY,
                        endX: endX,
                        endY: endY,
                        progress: 0
                    });
                    return true;
                }
            }
        }

        // 2. Затем проверяем верхние карты всех 8 игровых столбцов
        for (let c = 0; c < 8; c++) {
            const pile = this.tableau[c];
            if (pile.length === 0)
                continue;
            const top = pile[pile.length - 1];

            for (let f = 0; f < 4; f++) {
                if (this.canMoveToFoundation(top, f)) {
                    const startX = this.boardX + c * (this.cardW + this.colGap);
                    const startY = this.tableauY + (pile.length - 1) * this.faceUpOffset;
                    const endX = this.boardX + (4 + f) * (this.cardW + this.colGap);
                    const endY = this.topRowY;

                    const card = pile.pop();
                    this.moves++;
                    this.flyingCards.push({
                        card: card,
                        targetFoundation: f,
                        startX: startX,
                        startY: startY,
                        endX: endX,
                        endY: endY,
                        progress: 0
                    });
                    return true;
                }
            }
        }

        return false;
    }

    updateAutoAnimations(dt) {
        if (this.autoCollecting) {
            this.autoTimer -= dt;
            if (this.autoTimer <= 0) {
                const launched = this.launchNextAutoCard();
                if (launched) {
                    this.autoTimer = 75;
                } else if (this.flyingCards.length === 0) {
                    this.autoCollecting = false;
                }
            }
        }

        for (let i = this.flyingCards.length - 1; i >= 0; i--) {
            const fc = this.flyingCards[i];
            fc.progress += dt / 230;

            if (fc.progress >= 1) {
                this.foundations[fc.targetFoundation].push(fc.card);
                this.flyingCards.splice(i, 1);
                if (typeof Sound !== 'undefined')
                    Sound.play('eat');
                this.checkWin();
            }
        }
    }

    tryAutoSend(source) {
        let card = null;
        if (source.zone === 'freecell') {
            card = this.freeCells[source.col];
        } else if (source.zone === 'tableau') {
            const pile = this.tableau[source.col];
            if (pile.length > 0 && source.index === pile.length - 1)
                card = pile[pile.length - 1];
        }
        if (!card)
            return false;

        // 1. Сначала пробуем отправить в «дом» (Foundation)
        for (let f = 0; f < 4; f++) {
            if (this.canMoveToFoundation(card, f)) {
                this.saveHistory();
                if (source.zone === 'freecell')
                    this.freeCells[source.col] = null;
                else
                    this.tableau[source.col].pop();
                this.foundations[f].push(card);
                this.moves++;
                this.selected = null;
                if (typeof Sound !== 'undefined')
                    Sound.play('eat');
                this.checkWin();
                return true;
            }
        }

        // 2. Если карта со стола и в дом нельзя — отправляем в свободную ячейку
        if (source.zone === 'tableau') {
            for (let i = 0; i < this.freeCells.length; i++) {
                if (this.freeCells[i] === null) {
                    this.saveHistory();
                    this.freeCells[i] = this.tableau[source.col].pop();
                    this.moves++;
                    this.selected = null;
                    if (typeof Sound !== 'undefined')
                        Sound.play('open');
                    return true;
                }
            }
        }
        return false;
    }

    executeMove(source, target) {
        let movingCards = new Array();
        if (source.zone === 'freecell' && this.freeCells[source.col]) {
            movingCards.push(this.freeCells[source.col]);
        } else if (source.zone === 'foundation' && this.foundations[source.col].length > 0) {
            movingCards.push(this.foundations[source.col][this.foundations[source.col].length - 1]);
        } else if (source.zone === 'tableau') {
            movingCards = this.tableau[source.col].slice(source.index);
        }
        if (movingCards.length === 0)
            return false;

        if (target.zone === 'freecell') {
            if (movingCards.length !== 1 || this.freeCells[target.col] !== null)
                return false;
            this.saveHistory();
            this.removeFromSource(source, 1);
            this.freeCells[target.col] = movingCards[0];
            this.moves++;
            if (typeof Sound !== 'undefined')
                Sound.play('open');
            return true;
        }

        if (target.zone === 'foundation') {
            if (movingCards.length !== 1 || !this.canMoveToFoundation(movingCards[0], target.col))
                return false;
            this.saveHistory();
            this.removeFromSource(source, 1);
            this.foundations[target.col].push(movingCards[0]);
            this.moves++;
            if (typeof Sound !== 'undefined')
                Sound.play('eat');
            this.checkWin();
            return true;
        }

        if (target.zone === 'tableau') {
            if (source.zone === 'tableau' && source.col === target.col)
                return false;
            if (!this.canMoveToTableau(movingCards, target.col))
                return false;
            this.saveHistory();
            this.removeFromSource(source, movingCards.length);
            for (let i = 0; i < movingCards.length; i++)
                this.tableau[target.col].push(movingCards[i]);
            this.moves++;
            if (typeof Sound !== 'undefined')
                Sound.play('open');
            return true;
        }

        return false;
    }

    removeFromSource(source, count) {
        if (source.zone === 'freecell')
            this.freeCells[source.col] = null;
        else if (source.zone === 'foundation')
            this.foundations[source.col].pop();
        else if (source.zone === 'tableau')
            this.tableau[source.col].splice(this.tableau[source.col].length - count, count);
    }

    hitTest(mx, my) {
        // 1. Свободные ячейки слева
        for (let i = 0; i < this.freeCells.length; i++) {
            const fx = this.boardX + i * (this.cardW + this.colGap);
            if (mx >= fx && mx <= fx + this.cardW && my >= this.topRowY && my <= this.topRowY + this.cardH) {
                return {
                    zone: 'freecell',
                    col: i
                };
            }
        }

        // 2. Базовые стопки мастей справа (слоты 4..7)
        for (let f = 0; f < 4; f++) {
            const fx = this.boardX + (4 + f) * (this.cardW + this.colGap);
            if (mx >= fx && mx <= fx + this.cardW && my >= this.topRowY && my <= this.topRowY + this.cardH) {
                return {
                    zone: 'foundation',
                    col: f
                };
            }
        }

        // 3. 8 игровых столбцов
        for (let c = 0; c < 8; c++) {
            const tx = this.boardX + c * (this.cardW + this.colGap);
            if (mx < tx || mx > tx + this.cardW || my < this.tableauY)
                continue;
            const pile = this.tableau[c];
            if (pile.length === 0) {
                if (my <= this.tableauY + this.cardH)
                    return {
                        zone: 'tableau',
                        col: c,
                        index: -1
                    };
                continue;
            }
            let curY = this.tableauY;
            for (let i = 0; i < pile.length; i++) {
                const isLast = i === pile.length - 1;
                if (my >= curY && my <= (isLast ? curY + this.cardH : curY + this.faceUpOffset)) {
                    return {
                        zone: 'tableau',
                        col: c,
                        index: i
                    };
                }
                curY += this.faceUpOffset;
            }
        }
        return null;
    }
    onDragStart(mx, my) {
        if (this.autoCollecting || this.flyingCards.length > 0)
            return null; // (в onBoardClick просто return;)
        const hit = this.hitTest(mx, my);
        if (!hit)
            return null;
        if (hit.zone === 'freecell' && this.freeCells[hit.col]) {
            return {
                source: {
                    zone: 'freecell',
                    col: hit.col
                },
                cards: new Array(this.freeCells[hit.col]),
                cardX: this.boardX + hit.col * (this.cardW + this.colGap),
                cardY: this.topRowY
            };
        }
        if (hit.zone === 'foundation' && this.foundations[hit.col].length > 0) {
            return {
                source: {
                    zone: 'foundation',
                    col: hit.col
                },
                cards: new Array(this.foundations[hit.col][this.foundations[hit.col].length - 1]),
                cardX: this.boardX + (4 + hit.col) * (this.cardW + this.colGap),
                cardY: this.topRowY
            };
        }
        if (hit.zone === 'tableau' && hit.index >= 0) {
            const slice = this.tableau[hit.col].slice(hit.index);
            if (!this.isValidRun(slice))
                return null;

            const maxCards = this.getMaxMovableCards(false);
            if (slice.length > maxCards) {
                this.notice = {
                    text: '⚠️ Для переноса ' + slice.length + ' карт нужно больше свободных ячеек (сейчас макс. ' + maxCards + ')',
                    timer: 1800
                };
                if (typeof Sound !== 'undefined')
                    Sound.play('flag');
                return null;
            }

            return {
                source: {
                    zone: 'tableau',
                    col: hit.col,
                    index: hit.index
                },
                cards: slice,
                cardX: this.boardX + hit.col * (this.cardW + this.colGap),
                cardY: this.tableauY + hit.index * this.faceUpOffset
            };
        }
        return null;
    }
    onDragDrop(ds, mx, my) {
        if (my >= this.topRowY - 12 && my <= this.topRowY + this.cardH + 12) {
            if (ds.cards.length === 1) {
                for (let i = 0; i < this.freeCells.length; i++) {
                    const fx = this.boardX + i * (this.cardW + this.colGap);
                    if (mx >= fx - 10 && mx <= fx + this.cardW + 10) {
                        this.executeMove(ds.source, {
                            zone: 'freecell',
                            col: i
                        });
                        return;
                    }
                }
                for (let f = 0; f < 4; f++) {
                    const fx = this.boardX + (4 + f) * (this.cardW + this.colGap);
                    if (mx >= fx - 10 && mx <= fx + this.cardW + 10) {
                        this.executeMove(ds.source, {
                            zone: 'foundation',
                            col: f
                        });
                        return;
                    }
                }
            }
        }
        if (my >= this.tableauY - 20) {
            for (let c = 0; c < 8; c++) {
                const tx = this.boardX + c * (this.cardW + this.colGap);
                if (mx >= tx - 8 && mx <= tx + this.cardW + 8) {
                    this.executeMove(ds.source, {
                        zone: 'tableau',
                        col: c
                    });
                    return;
                }
            }
        }
    }
    onBoardClick(mx, my) {
        if (this.autoCollecting || this.flyingCards.length > 0)
            return;

        const hit = this.hitTest(mx, my);
        if (!hit) {
            this.selected = null;
            return;
        }
        const now = performance.now();
        if (this.lastClickInfo && now - this.lastClickInfo.time < 340 &&
            this.lastClickInfo.zone === hit.zone && this.lastClickInfo.col === hit.col && this.lastClickInfo.index === hit.index) {
            this.lastClickInfo = null;
            if (this.tryAutoSend(hit))
                return;
        }
        this.lastClickInfo = {
            time: now,
            zone: hit.zone,
            col: hit.col,
            index: hit.index
        };
        if (this.selected && this.executeMove(this.selected, hit)) {
            this.selected = null;
            return;
        }
        if (hit.zone === 'freecell' && this.freeCells[hit.col]) {
            this.selected = {
                zone: 'freecell',
                col: hit.col
            };
        } else if (hit.zone === 'foundation' && this.foundations[hit.col].length > 0) {
            this.selected = {
                zone: 'foundation',
                col: hit.col
            };
        } else if (hit.zone === 'tableau' && hit.index >= 0) {
            const slice = this.tableau[hit.col].slice(hit.index);
            if (this.isValidRun(slice) && slice.length <= this.getMaxMovableCards(false)) {
                this.selected = {
                    zone: 'tableau',
                    col: hit.col,
                    index: hit.index
                };
            } else {
                this.selected = null;
            }
        } else {
            this.selected = null;
        }
    }
    onBoardRightClick(mx, my) {
        const hit = this.hitTest(mx, my);
        if (hit && (hit.zone === 'freecell' || hit.zone === 'tableau')) {
            this.tryAutoSend(hit);
        }
    }
    handleKeyDown(key) {
        const k = key.toLowerCase();
        if (k === 'z' || k === 'я')
            this.undoMove();
    }
    draw(theme, timestamp) {
        timestamp = timestamp || performance.now();
        if (!this.lastTime)
            this.lastTime = timestamp;
        const dt = Math.min(50, timestamp - this.lastTime);
        this.lastTime = timestamp;

        this.updateAutoAnimations(dt);

        const ctx = this.ctx;
        const cx = this.canvas.width / 2;
        const CE = window.CardEngine;
        this.buttons = new Array();
        ctx.fillStyle = theme.text;
        ctx.font = 'bold 24px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🏰 Солитёр (FreeCell)', cx, 36);
        ctx.fillStyle = theme.subtext;
        ctx.font = 'bold 14px sans-serif';
        const maxMove = this.getMaxMovableCards(false);
        ctx.fillText('Ходов: ' + this.moves + '   |   Макс. стопка: ' + maxMove + '   |   Побед: ' + this.wins, cx, 62);
        // 1. Свободные ячейки (слева)
        for (let i = 0; i < this.freeCells.length; i++) {
            const fx = this.boardX + i * (this.cardW + this.colGap);
            const card = this.freeCells[i];
            const isDraggingFromHere = this.dragState && this.dragState.isDragging &&
                this.dragState.source.zone === 'freecell' && this.dragState.source.col === i;
            CE.drawCardSlot(ctx, fx, this.topRowY, this.cardW, this.cardH, '🆓', theme);
            if (card && !isDraggingFromHere) {
                const isSel = this.selected && this.selected.zone === 'freecell' && this.selected.col === i;
                CE.drawCard(ctx, card, fx, this.topRowY, this.cardW, this.cardH, isSel);
            }
        }
        // 2. Базовые стопки мастей (справа)
        for (let f = 0; f < 4; f++) {
            const fx = this.boardX + (4 + f) * (this.cardW + this.colGap);
            const pile = this.foundations[f];
            const isDraggingFromHere = this.dragState && this.dragState.isDragging &&
                this.dragState.source.zone === 'foundation' && this.dragState.source.col === f;
            const visibleLen = isDraggingFromHere ? (pile.length - 1) : pile.length;
            CE.drawCardSlot(ctx, fx, this.topRowY, this.cardW, this.cardH, CE.suits[f].symbol, theme);
            if (visibleLen > 0) {
                const isSel = !isDraggingFromHere && this.selected && this.selected.zone === 'foundation' && this.selected.col === f;
                CE.drawCard(ctx, pile[visibleLen - 1], fx, this.topRowY, this.cardW, this.cardH, isSel);
            }
        }
        // 3. 8 игровых столбцов
        for (let c = 0; c < 8; c++) {
            const tx = this.boardX + c * (this.cardW + this.colGap);
            const pile = this.tableau[c];
            CE.drawCardSlot(ctx, tx, this.tableauY, this.cardW, this.cardH, '', theme);
            const isDraggingFromCol = this.dragState && this.dragState.isDragging &&
                this.dragState.source.zone === 'tableau' && this.dragState.source.col === c;
            const limitIdx = isDraggingFromCol ? this.dragState.source.index : pile.length;
            let curY = this.tableauY;
            for (let i = 0; i < limitIdx; i++) {
                const isSel = this.selected && this.selected.zone === 'tableau' &&
                    this.selected.col === c && i >= this.selected.index;
                CE.drawCard(ctx, pile[i], tx, curY, this.cardW, this.cardH, isSel);
                curY += this.faceUpOffset;
            }
        }
        // 4. Перетаскиваемые карты поверх стола
        this.renderDraggedCards();
        if (this.notice) {
            this.notice.timer -= 10;
            if (this.notice.timer <= 0) {
                this.notice = null;
            } else {
                ctx.fillStyle = '#f59e0b';
                ctx.font = 'bold 13px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(this.notice.text, cx, this.topRowY - 12);
            }
        }
        // 4.5. Отрисовка летящих карт при автосборе
        for (let i = 0; i < this.flyingCards.length; i++) {
            const fc = this.flyingCards[i];
            const t = Math.min(1, fc.progress);
            const easeT = 1 - Math.pow(1 - t, 3);
            const curX = fc.startX + (fc.endX - fc.startX) * easeT;
            const curY = fc.startY + (fc.endY - fc.startY) * easeT;
            CE.drawCard(ctx, fc.card, curX, curY, this.cardW, this.cardH, false);
        }

        // 5. Нижняя панель кнопок
        const extraBtns = new Array();
        if (this.canAutoComplete()) {
            extraBtns.push({
                label: '✨ Автосбор',
                variant: 'success',
                onClick: () => {
                    this.runAutoComplete();
                }
            });
        }
        this.renderFooterButtons(theme, extraBtns);
        // 6. Экран победы
        if (this.isWon) {
            ctx.fillStyle = 'rgba(2, 6, 23, 0.78)';
            ctx.fillRect(this.boardX, this.topRowY, this.boardW, this.canvas.height - this.topRowY - 72);
            ctx.fillStyle = '#4ade80';
            ctx.font = 'bold 30px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('🏆 Солитёр пройден!', cx, this.canvas.height / 2 - 24);
            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 16px sans-serif';
            ctx.fillText('Сделано ходов: ' + this.moves + '  |  Всего побед: ' + this.wins, cx, this.canvas.height / 2 + 12);
            ctx.fillStyle = '#3b82f6';
            ctx.fillRect(cx - 105, this.canvas.height / 2 + 38, 210, 42);
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 15px sans-serif';
            ctx.textBaseline = 'middle';
            ctx.fillText('Новая партия', cx, this.canvas.height / 2 + 59);
            ctx.textBaseline = 'alphabetic';
            this.buttons.push({
                x: cx - 105,
                y: this.canvas.height / 2 + 38,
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
    id: 'solitaire_freecell',
    title: '🏰 Солитёр',
    config: {
        hardMode: 0
    },
    presets: new Array({
        label: '🏰 Классика (4 яч.)',
        values: {
            hardMode: 0
        }
    }, {
        label: '🔥 Сложный (2 яч.)',
        values: {
            hardMode: 1
        }
    }),
    settingsFields: new Array(),
    getSummary: function (cfg) {
        return cfg.hardMode === 1 ? 'Усложнённый режим: только 2 свободные ячейки' : 'Классический FreeCell: 4 свободные ячейки';
    },
    getRecord: function () {
        const wNorm = localStorage.getItem('freecellWinsNorm') || '0';
        const wHard = localStorage.getItem('freecellWinsHard') || '0';
        return 'Побед (4 яч.): ' + wNorm + ' | (2 яч.): ' + wHard;
    },
    resetRecord: function () {
        localStorage.removeItem('freecellWinsNorm');
        localStorage.removeItem('freecellWinsHard');
    },
    create: function (canvas, ctx, onExit, config) {
        return new FreeCellGame(canvas, ctx, onExit, config);
    }
});
