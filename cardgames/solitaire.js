class SolitaireGame extends BaseCardGame {
    constructor(canvas, ctx, onExit, config) {
        super(canvas, ctx, onExit);

        this.drawCount = (config && config.drawThree === 1) ? 3 : 1;
        this.recordKey = this.drawCount === 3 ? 'solitaireWins3' : 'solitaireWins1';
        this.wins = parseInt(localStorage.getItem(this.recordKey) || '0', 10);

        this.updateLayout();
        this.resetGame();
    }

    updateLayout() {
        const availW = Math.min(820, this.canvas.width - 36);
        const gap = 14;
        this.cardW = Math.max(52, Math.min(92, Math.floor((availW - gap * 6) / 7)));
        this.cardH = Math.round(this.cardW * 1.38);
        this.colGap = Math.max(8, Math.floor((availW - this.cardW * 7) / 6));
        this.boardW = this.cardW * 7 + this.colGap * 6;
        this.boardX = Math.floor((this.canvas.width - this.boardW) / 2);

        this.topRowY = 92;
        this.tableauY = this.topRowY + this.cardH + 26;
        this.faceDownOffset = Math.max(14, Math.round(this.cardH * 0.16));
        this.faceUpOffset = Math.max(22, Math.round(this.cardH * 0.25));
    }

    resetGame() {
        const deck = window.CardEngine.createShuffledDeck(1);

        this.tableau = new Array();
        for (let col = 0; col < 7; col++) {
            const pile = new Array();
            for (let row = 0; row <= col; row++) {
                const card = deck.pop();
                card.faceUp = (row === col);
                pile.push(card);
            }
            this.tableau.push(pile);
        }

        this.stock = deck;
        this.waste = new Array();
        this.foundations = new Array(new Array(), new Array(), new Array(), new Array());

        this.moves = 0;
        this.history = new Array();
        this.selected = null;
        this.dragState = null;
        this.isWon = false;
        this.autoCollecting = false;
        this.autoTimer = 0;
        this.flyingCards = [];
    }

    saveHistory() {
        this.history.push({
            stock: this.stock.map(function (c) {
                return Object.assign({}, c);
            }),
            waste: this.waste.map(function (c) {
                return Object.assign({}, c);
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
        this.stock = prev.stock;
        this.waste = prev.waste;
        this.foundations = prev.foundations;
        this.tableau = prev.tableau;
        this.moves = prev.moves;
        this.selected = null;
        this.dragState = null;
    }

    drawFromStock() {
        if (this.isWon)
            return;
        this.saveHistory();
        this.selected = null;

        if (this.stock.length === 0) {
            if (this.waste.length === 0) {
                this.history.pop();
                return;
            }
            while (this.waste.length > 0) {
                const c = this.waste.pop();
                c.faceUp = false;
                this.stock.push(c);
            }
            this.moves++;
            if (typeof Sound !== 'undefined')
                Sound.play('open');
            return;
        }

        const count = Math.min(this.drawCount, this.stock.length);
        for (let i = 0; i < count; i++) {
            const card = this.stock.pop();
            card.faceUp = true;
            this.waste.push(card);
        }
        this.moves++;
        if (typeof Sound !== 'undefined')
            Sound.play('open');
    }

    canMoveToFoundation(card, fIdx) {
        // Проверяем, не летит ли прямо сейчас карта в эту же стопку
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

    canMoveToTableau(card, colIdx) {
        const pile = this.tableau[colIdx];
        if (pile.length === 0)
            return card.rank === 13;
        const top = pile[pile.length - 1];
        if (!top.faceUp)
            return false;
        const suits = window.CardEngine.suits;
        return suits[card.suit].isRed !== suits[top.suit].isRed && card.rank === top.rank - 1;
    }

    revealTopCards() {
        for (let c = 0; c < 7; c++) {
            const pile = this.tableau[c];
            if (pile.length > 0 && !pile[pile.length - 1].faceUp) {
                pile[pile.length - 1].faceUp = true;
            }
        }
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
        if (this.autoCollecting || this.flyingCards.length > 0)
            return false;
        if (this.isWon || this.stock.length > 0 || this.waste.length > 0)
            return false;
        for (let c = 0; c < 7; c++) {
            for (let i = 0; i < this.tableau[c].length; i++) {
                if (!this.tableau[c][i].faceUp)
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
        for (let c = 0; c < 7; c++) {
            const pile = this.tableau[c];
            if (pile.length === 0)
                continue;
            const top = pile[pile.length - 1];

            for (let f = 0; f < 4; f++) {
                if (this.canMoveToFoundation(top, f)) {
                    // Вычисляем точные экранные координаты старта (в столбце) и финиша (в доме)
                    const startX = this.boardX + c * (this.cardW + this.colGap);
                    let startY = this.tableauY;
                    for (let i = 0; i < pile.length - 1; i++) {
                        startY += pile[i].faceUp ? this.faceUpOffset : this.faceDownOffset;
                    }

                    const endX = this.boardX + (3 + f) * (this.cardW + this.colGap);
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
        // 1. Запуск следующей карты каждые 75 мс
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

        // 2. Обновление полёта карт в «дом»
        for (let i = this.flyingCards.length - 1; i >= 0; i--) {
            const fc = this.flyingCards[i];
            fc.progress += dt / 230; // 230 мс на плавный перелёт одной карты

            if (fc.progress >= 1) {
                this.foundations[fc.targetFoundation].push(fc.card);
                this.flyingCards.splice(i, 1);
                if (typeof Sound !== 'undefined')
                    Sound.play('eat');
                this.checkWin();
            }
        }
    }

    tryAutoSendToFoundation(source) {
        let card = null;
        if (source.zone === 'waste' && this.waste.length > 0) {
            card = this.waste[this.waste.length - 1];
        } else if (source.zone === 'tableau') {
            const pile = this.tableau[source.col];
            if (pile.length > 0 && source.index === pile.length - 1)
                card = pile[pile.length - 1];
        }
        if (!card)
            return false;

        for (let f = 0; f < 4; f++) {
            if (this.canMoveToFoundation(card, f)) {
                this.saveHistory();
                if (source.zone === 'waste')
                    this.waste.pop();
                else
                    this.tableau[source.col].pop();
                this.foundations[f].push(card);
                this.revealTopCards();
                this.moves++;
                this.selected = null;
                if (typeof Sound !== 'undefined')
                    Sound.play('eat');
                this.checkWin();
                return true;
            }
        }
        return false;
    }

    executeMove(source, target) {
        let movingCards = new Array();
        if (source.zone === 'waste' && this.waste.length > 0) {
            movingCards.push(this.waste[this.waste.length - 1]);
        } else if (source.zone === 'foundation' && this.foundations[source.col].length > 0) {
            movingCards.push(this.foundations[source.col][this.foundations[source.col].length - 1]);
        } else if (source.zone === 'tableau') {
            movingCards = this.tableau[source.col].slice(source.index);
        }
        if (movingCards.length === 0)
            return false;

        if (target.zone === 'foundation') {
            if (movingCards.length !== 1 || !this.canMoveToFoundation(movingCards[0], target.col))
                return false;
            this.saveHistory();
            this.removeFromSource(source, 1);
            this.foundations[target.col].push(movingCards[0]);
            this.revealTopCards();
            this.moves++;
            if (typeof Sound !== 'undefined')
                Sound.play('eat');
            this.checkWin();
            return true;
        }

        if (target.zone === 'tableau') {
            if (source.zone === 'tableau' && source.col === target.col)
                return false;
            if (!this.canMoveToTableau(movingCards[0], target.col))
                return false;
            this.saveHistory();
            this.removeFromSource(source, movingCards.length);
            for (let i = 0; i < movingCards.length; i++)
                this.tableau[target.col].push(movingCards[i]);
            this.revealTopCards();
            this.moves++;
            if (typeof Sound !== 'undefined')
                Sound.play('open');
            return true;
        }
        return false;
    }

    removeFromSource(source, count) {
        if (source.zone === 'waste')
            this.waste.pop();
        else if (source.zone === 'foundation')
            this.foundations[source.col].pop();
        else if (source.zone === 'tableau')
            this.tableau[source.col].splice(this.tableau[source.col].length - count, count);
    }

    hitTest(mx, my) {
        if (mx >= this.boardX && mx <= this.boardX + this.cardW && my >= this.topRowY && my <= this.topRowY + this.cardH) {
            return {
                zone: 'stock'
            };
        }
        const wasteX = this.boardX + this.cardW + this.colGap;
        const wasteSpread = this.drawCount === 3 ? Math.min(2, Math.max(0, this.waste.length - 1)) * 18 : 0;
        if (mx >= wasteX && mx <= wasteX + this.cardW + wasteSpread && my >= this.topRowY && my <= this.topRowY + this.cardH) {
            return {
                zone: 'waste'
            };
        }
        for (let f = 0; f < 4; f++) {
            const fx = this.boardX + (3 + f) * (this.cardW + this.colGap);
            if (mx >= fx && mx <= fx + this.cardW && my >= this.topRowY && my <= this.topRowY + this.cardH) {
                return {
                    zone: 'foundation',
                    col: f
                };
            }
        }
        for (let c = 0; c < 7; c++) {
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
                const step = pile[i].faceUp ? this.faceUpOffset : this.faceDownOffset;
                if (my >= curY && my <= (isLast ? curY + this.cardH : curY + step)) {
                    return {
                        zone: 'tableau',
                        col: c,
                        index: i
                    };
                }
                curY += step;
            }
        }
        return null;
    }

    // Хуки базового движка BaseCardGame
    onDragStart(mx, my) {
        if (this.autoCollecting || this.flyingCards.length > 0)
            return null; // (в onBoardClick просто return;)

        const hit = this.hitTest(mx, my);
        if (!hit)
            return null;

        if (hit.zone === 'waste' && this.waste.length > 0) {
            const wasteX = this.boardX + this.cardW + this.colGap;
            const showCount = this.drawCount === 3 ? Math.min(3, this.waste.length) : 1;
            return {
                source: {
                    zone: 'waste'
                },
                cards: new Array(this.waste[this.waste.length - 1]),
                cardX: wasteX + Math.max(0, showCount - 1) * 18,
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
                cardX: this.boardX + (3 + hit.col) * (this.cardW + this.colGap),
                cardY: this.topRowY
            };
        }
        if (hit.zone === 'tableau' && hit.index >= 0 && this.tableau[hit.col][hit.index].faceUp) {
            let curY = this.tableauY;
            for (let i = 0; i < hit.index; i++) {
                curY += this.tableau[hit.col][i].faceUp ? this.faceUpOffset : this.faceDownOffset;
            }
            return {
                source: {
                    zone: 'tableau',
                    col: hit.col,
                    index: hit.index
                },
                cards: this.tableau[hit.col].slice(hit.index),
                cardX: this.boardX + hit.col * (this.cardW + this.colGap),
                cardY: curY
            };
        }
        return null;
    }
    onDragDrop(ds, mx, my) {
        if (ds.cards.length === 1 && my >= this.topRowY - 12 && my <= this.topRowY + this.cardH + 12) {
            for (let f = 0; f < 4; f++) {
                const fx = this.boardX + (3 + f) * (this.cardW + this.colGap);
                if (mx >= fx - 12 && mx <= fx + this.cardW + 12) {
                    this.executeMove(ds.source, {
                        zone: 'foundation',
                        col: f
                    });
                    return;
                }
            }
        }
        if (my >= this.tableauY - 20) {
            for (let c = 0; c < 7; c++) {
                const tx = this.boardX + c * (this.cardW + this.colGap);
                if (mx >= tx - 10 && mx <= tx + this.cardW + 10) {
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
            return null; // (в onBoardClick просто return;)

        const hit = this.hitTest(mx, my);
        if (!hit) {
            this.selected = null;
            return;
        }
        if (hit.zone === 'stock') {
            this.drawFromStock();
            return;
        }
        const now = performance.now();
        if (this.lastClickInfo && now - this.lastClickInfo.time < 340 &&
            this.lastClickInfo.zone === hit.zone && this.lastClickInfo.col === hit.col && this.lastClickInfo.index === hit.index) {
            this.lastClickInfo = null;
            if (this.tryAutoSendToFoundation(hit))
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
        if (hit.zone === 'waste' && this.waste.length > 0)
            this.selected = {
                zone: 'waste'
            };
        else if (hit.zone === 'foundation' && this.foundations[hit.col].length > 0)
            this.selected = {
                zone: 'foundation',
                col: hit.col
            };
        else if (hit.zone === 'tableau' && hit.index >= 0 && this.tableau[hit.col][hit.index].faceUp) {
            this.selected = {
                zone: 'tableau',
                col: hit.col,
                index: hit.index
            };
        } else {
            this.selected = null;
        }
    }
    onBoardRightClick(mx, my) {
        const hit = this.hitTest(mx, my);
        if (hit && (hit.zone === 'waste' || hit.zone === 'tableau')) {
            this.tryAutoSendToFoundation(hit);
        }
    }
    handleKeyDown(key) {
        const k = key.toLowerCase();
        if (k === 'z' || k === 'я')
            this.undoMove();
        else if (k === ' ')
            this.drawFromStock();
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
        ctx.fillText('🃏 Пасьянс «Косынка»', cx, 36);
        ctx.fillStyle = theme.subtext;
        ctx.font = 'bold 14px sans-serif';
        const modeLabel = this.drawCount === 3 ? 'По 3 карты' : 'По 1 карте';
        ctx.fillText(modeLabel + '   |   Ходов: ' + this.moves + '   |   Побед: ' + this.wins, cx, 62);
        // 1. Колода
        if (this.stock.length > 0) {
            CE.drawCard(ctx, {
                faceUp: false
            }, this.boardX, this.topRowY, this.cardW, this.cardH, false);
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 13px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(String(this.stock.length), this.boardX + this.cardW / 2, this.topRowY + this.cardH - 10);
        } else {
            CE.drawCardSlot(ctx, this.boardX, this.topRowY, this.cardW, this.cardH, '↻', theme);
        }
        // 2. Сброс
        const wasteX = this.boardX + this.cardW + this.colGap;
        CE.drawCardSlot(ctx, wasteX, this.topRowY, this.cardW, this.cardH, '', theme);
        const isDraggingWaste = this.dragState && this.dragState.isDragging && this.dragState.source.zone === 'waste';
        const visibleWasteLen = isDraggingWaste ? (this.waste.length - 1) : this.waste.length;
        if (visibleWasteLen > 0) {
            const showCount = this.drawCount === 3 ? Math.min(3, visibleWasteLen) : 1;
            const startIdx = visibleWasteLen - showCount;
            for (let i = 0; i < showCount; i++) {
                const card = this.waste[startIdx + i];
                const isTop = (startIdx + i) === visibleWasteLen - 1;
                const isSel = !isDraggingWaste && isTop && this.selected && this.selected.zone === 'waste';
                CE.drawCard(ctx, card, wasteX + i * 18, this.topRowY, this.cardW, this.cardH, isSel);
            }
        }
        // 3. Базовые стопки мастей
        for (let f = 0; f < 4; f++) {
            const fx = this.boardX + (3 + f) * (this.cardW + this.colGap);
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
        // 4. Игровые столбцы
        for (let c = 0; c < 7; c++) {
            const tx = this.boardX + c * (this.cardW + this.colGap);
            const pile = this.tableau[c];
            CE.drawCardSlot(ctx, tx, this.tableauY, this.cardW, this.cardH, 'K', theme);
            const isDraggingFromCol = this.dragState && this.dragState.isDragging &&
                this.dragState.source.zone === 'tableau' && this.dragState.source.col === c;
            const limitIdx = isDraggingFromCol ? this.dragState.source.index : pile.length;
            let curY = this.tableauY;
            for (let i = 0; i < limitIdx; i++) {
                const card = pile[i];
                const isSel = this.selected && this.selected.zone === 'tableau' &&
                    this.selected.col === c && i >= this.selected.index;
                CE.drawCard(ctx, card, tx, curY, this.cardW, this.cardH, isSel);
                curY += card.faceUp ? this.faceUpOffset : this.faceDownOffset;
            }
        }
        // 5. Перетаскиваемая стопка поверх стола
        this.renderDraggedCards();
        // 5.5. Отрисовка летящих карт при автосборе
        for (let i = 0; i < this.flyingCards.length; i++) {
            const fc = this.flyingCards[i];
            const t = Math.min(1, fc.progress);
            const easeT = 1 - Math.pow(1 - t, 3);
            const curX = fc.startX + (fc.endX - fc.startX) * easeT;
            const curY = fc.startY + (fc.endY - fc.startY) * easeT;
            CE.drawCard(ctx, fc.card, curX, curY, this.cardW, this.cardH, false);
        }
        // 6. Нижние кнопки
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
        // 7. Экран победы
        if (this.isWon) {
            ctx.fillStyle = 'rgba(2, 6, 23, 0.78)';
            ctx.fillRect(this.boardX, this.topRowY, this.boardW, this.canvas.height - this.topRowY - 72);
            ctx.fillStyle = '#4ade80';
            ctx.font = 'bold 30px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('🏆 Пасьянс сошёлся!', cx, this.canvas.height / 2 - 24);
            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 16px sans-serif';
            ctx.fillText('Сделано ходов: ' + this.moves + '  |  Всего побед: ' + this.wins, cx, this.canvas.height / 2 + 12);
            ctx.fillStyle = '#3b82f6';
            ctx.fillRect(cx - 105, this.canvas.height / 2 + 38, 210, 42);
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 15px sans-serif';
            ctx.textBaseline = 'middle';
            ctx.fillText('Разложить заново', cx, this.canvas.height / 2 + 59);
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
    id: 'solitaire_klondike',
    title: '🃏 Косынка',
    config: {
        drawThree: 0
    },
    presets: new Array({
        label: '1️⃣ По 1 карте',
        values: {
            drawThree: 0
        }
    }, {
        label: '3️⃣ По 3 карты',
        values: {
            drawThree: 1
        }
    }),
    settingsFields: new Array(),
    getSummary: function (cfg) {
        return cfg.drawThree === 1 ? 'Сложный режим: раздача по 3 карты' : 'Классика: раздача по 1 карте';
    },
    getRecord: function () {
        const w1 = localStorage.getItem('solitaireWins1') || '0';
        const w3 = localStorage.getItem('solitaireWins3') || '0';
        return 'Побед (1 к.): ' + w1 + ' | (3 к.): ' + w3;
    },
    resetRecord: function () {
        localStorage.removeItem('solitaireWins1');
        localStorage.removeItem('solitaireWins3');
    },
    create: function (canvas, ctx, onExit, config) {
        return new SolitaireGame(canvas, ctx, onExit, config);
    }
});
