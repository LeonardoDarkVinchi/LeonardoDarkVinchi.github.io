class SpiderGame extends BaseCardGame {
    constructor(canvas, ctx, onExit, config) {
        super(canvas, ctx, onExit);

        this.suitsMode = (config && typeof config.suitsMode === 'number') ? config.suitsMode : 1;
        this.recordKey = 'spiderWins_' + this.suitsMode;
        this.wins = parseInt(localStorage.getItem(this.recordKey) || '0', 10);

        this.updateLayout();
        this.resetGame();
    }

    updateLayout() {
        const availW = Math.min(920, this.canvas.width - 32);
        const gap = 10;
        this.cardW = Math.max(44, Math.min(78, Math.floor((availW - gap * 9) / 10)));
        this.cardH = Math.round(this.cardW * 1.38);
        this.colGap = Math.max(6, Math.floor((availW - this.cardW * 10) / 9));
        this.boardW = this.cardW * 10 + this.colGap * 9;
        this.boardX = Math.floor((this.canvas.width - this.boardW) / 2);

        this.topRowY = 88;
        this.tableauY = this.topRowY + this.cardH + 22;
        this.faceDownOffset = Math.max(12, Math.round(this.cardH * 0.14));
        this.faceUpOffset = Math.max(20, Math.round(this.cardH * 0.23));
    }

    resetGame() {
        // Формируем 104 карты в зависимости от выбранного числа мастей (1, 2 или 4)
        let deck = [];
        if (this.suitsMode === 1) {
            deck = window.CardEngine.createShuffledDeck(8, [0]);
        } else if (this.suitsMode === 2) {
            deck = window.CardEngine.createShuffledDeck(4, [0, 1]);
        } else {
            deck = window.CardEngine.createShuffledDeck(2, [0, 1, 2, 3]);
        }

        this.tableau = new Array();
        for (let col = 0; col < 10; col++) {
            const pile = new Array();
            const count = col < 4 ? 6 : 5;
            for (let r = 0; r < count; r++) {
                const card = deck.pop();
                card.faceUp = (r === count - 1);
                pile.push(card);
            }
            this.tableau.push(pile);
        }

        this.stock = deck; // Оставшиеся 50 карт (5 раздач по 10 карт)
        this.completedSuits = new Array(); // Собранные последовательности K..A (всего 8)

        this.score = 500;
        this.moves = 0;
        this.history = new Array();
        this.selected = null;
        this.dragState = null;
        this.notice = null;
        this.isWon = false;
        this.flyingCards = [];
        this.pendingFlights = [];
        this.flightSpawnTimer = 0;
    }

    saveHistory() {
        this.history.push({
            stock: this.stock.map(function (c) {
                return Object.assign({}, c);
            }),
            tableau: this.tableau.map(function (col) {
                return col.map(function (c) {
                    return Object.assign({}, c);
                });
            }),
            completedSuits: this.completedSuits.slice(),
            score: this.score,
            moves: this.moves
        });
        if (this.history.length > 40)
            this.history.shift();
    }

    undoMove() {
        if (this.flyingCards.length > 0 || this.pendingFlights.length > 0)
            return;

        if (this.history.length === 0 || this.isWon)
            return;
        const prev = this.history.pop();
        this.stock = prev.stock;
        this.tableau = prev.tableau;
        this.completedSuits = prev.completedSuits;
        this.score = prev.score;
        this.moves = prev.moves;
        this.selected = null;
        this.dragState = null;
    }

    // Проверяет, что все карты в срезе одной масти и идут строго по убыванию (на 1 ранг ниже)
    isSameSuitRun(cards) {
        for (let i = 0; i < cards.length - 1; i++) {
            if (!cards[i].faceUp || !cards[i + 1].faceUp)
                return false;
            if (cards[i].suit !== cards[i + 1].suit)
                return false;
            if (cards[i].rank !== cards[i + 1].rank + 1)
                return false;
        }
        return cards[0].faceUp;
    }

    canMoveToTableau(movingCards, targetCol) {
        if (!this.isSameSuitRun(movingCards))
            return false;
        const pile = this.tableau[targetCol];
        if (pile.length === 0)
            return true; // На пустой столбец можно класть любую карту/последовательность
        const top = pile[pile.length - 1];
        return top.faceUp && movingCards[0].rank === top.rank - 1;
    }

    revealTopCards() {
        for (let c = 0; c < 10; c++) {
            const pile = this.tableau[c];
            if (pile.length > 0 && !pile[pile.length - 1].faceUp) {
                pile[pile.length - 1].faceUp = true;
            }
        }
    }

    // Проверяет все столбцы на наличие собранной последовательности от Короля (13) до Туза (1) одной масти
    checkCompletedSequences() {
        let foundAny = false;
        for (let c = 0; c < 10; c++) {
            const pile = this.tableau[c];
            if (pile.length < 13)
                continue;

            const startIdx = pile.length - 13;
            const slice = pile.slice(startIdx);
            if (slice[0].rank === 13 && this.isSameSuitRun(slice)) {
                const suitId = slice[0].suit;
                // Слот назначения в верхнем ряду (с учётом уже собранных и находящихся в полёте мастей)
                const targetSlot = this.completedSuits.length + this.pendingFlights.filter(function (p) {
                    return p.isLastInSet;
                }).length;
                const endX = this.boardX + targetSlot * Math.round(this.cardW * 0.45);
                const endY = this.topRowY;

                const startX = this.boardX + c * (this.cardW + this.colGap);
                let baseStartY = this.tableauY;
                for (let i = 0; i < startIdx; i++) {
                    baseStartY += pile[i].faceUp ? this.faceUpOffset : this.faceDownOffset;
                }

                // Запускаем карты в полёт от Туза (нижняя) до Короля (верхняя) с шагом 45 мс
                for (let k = 12; k >= 0; k--) {
                    const cardObj = slice[k];
                    this.pendingFlights.push({
                        card: cardObj,
                        suitId: suitId,
                        isLastInSet: (k === 0), // Король летит последним и фиксирует собранную масть
                        startX: startX,
                        startY: baseStartY + k * this.faceUpOffset,
                        endX: endX,
                        endY: endY
                    });
                }

                pile.splice(startIdx, 13);
                this.score += 100;
                foundAny = true;
            }
        }

        if (foundAny) {
            this.revealTopCards();
            this.flightSpawnTimer = 0;
        }
    }

    updateAnimations(dt) {
        // 1. Поочерёдный запуск карт из очереди в полёт
        if (this.pendingFlights.length > 0) {
            this.flightSpawnTimer -= dt;
            if (this.flightSpawnTimer <= 0) {
                const item = this.pendingFlights.shift();
                item.progress = 0;
                this.flyingCards.push(item);
                if (item.kind === 'deal' && typeof Sound !== 'undefined') {
                    Sound.play('open');
                }
                this.flightSpawnTimer = item.kind === 'deal' ? 55 : 45;
            }
        }

        // 2. Обновление полёта карт
        for (let i = this.flyingCards.length - 1; i >= 0; i--) {
            const fc = this.flyingCards[i];
            fc.progress += dt / (fc.kind === 'deal' ? 210 : 240);

            if (fc.progress >= 1) {
                this.flyingCards.splice(i, 1);

                if (fc.kind === 'deal') {
                    // Карта долетела до своего столбца
                    this.tableau[fc.targetCol].push(fc.card);
                    if (fc.isLastInDeal) {
                        this.checkCompletedSequences();
                    }
                } else {
                    // Карта долетела в верхний слот собранной масти
                    if (typeof Sound !== 'undefined')
                        Sound.play('eat');
                    if (fc.isLastInSet) {
                        this.completedSuits.push(fc.suitId);
                        if (this.completedSuits.length === 8 && !this.isWon) {
                            this.isWon = true;
                            this.wins++;
                            localStorage.setItem(this.recordKey, String(this.wins));
                            if (typeof Sound !== 'undefined')
                                Sound.play('win');
                        }
                    }
                }
            }
        }
    }

    dealRowFromStock() {
        if (this.isWon || this.stock.length === 0)
            return;
        if (this.flyingCards.length > 0 || this.pendingFlights.length > 0)
            return;

        if (this.tableau.some(function (col) {
                return col.length === 0;
            })) {
            this.notice = {
                text: '⚠️ Заполните все пустые столбцы перед раздачей нового ряда!',
                timer: 1800
            };
            if (typeof Sound !== 'undefined')
                Sound.play('flag');
            return;
        }

        this.saveHistory();
        this.selected = null;

        const dealsLeft = Math.ceil(this.stock.length / 10);
        const startX = this.boardX + this.boardW - this.cardW - (dealsLeft - 1) * 14;
        const startY = this.topRowY;

        for (let c = 0; c < 10; c++) {
            if (this.stock.length === 0)
                break;
            const card = this.stock.pop();
            card.faceUp = true;

            // Вычисляем целевую позицию низа c-го столбца
            const pile = this.tableau[c];
            const endX = this.boardX + c * (this.cardW + this.colGap);
            let endY = this.tableauY;
            for (let i = 0; i < pile.length; i++) {
                endY += pile[i].faceUp ? this.faceUpOffset : this.faceDownOffset;
            }

            this.pendingFlights.push({
                kind: 'deal',
                card: card,
                targetCol: c,
                isLastInDeal: (c === 9 || this.stock.length === 0),
                startX: startX,
                startY: startY,
                endX: endX,
                endY: endY
            });
        }

        this.moves++;
        this.score = Math.max(0, this.score - 1);
        this.flightSpawnTimer = 0;
    }

    executeMove(sourceCol, sourceIndex, targetCol) {
        if (sourceCol === targetCol)
            return false;
        const srcPile = this.tableau[sourceCol];
        if (sourceIndex < 0 || sourceIndex >= srcPile.length)
            return false;

        const movingCards = srcPile.slice(sourceIndex);
        if (!this.canMoveToTableau(movingCards, targetCol))
            return false;

        this.saveHistory();
        srcPile.splice(sourceIndex, movingCards.length);
        for (let i = 0; i < movingCards.length; i++) {
            this.tableau[targetCol].push(movingCards[i]);
        }

        this.revealTopCards();
        this.moves++;
        this.score = Math.max(0, this.score - 1);
        if (typeof Sound !== 'undefined')
            Sound.play('open');
        this.checkCompletedSequences();
        return true;
    }
    hitTest(mx, my) {
        // 1. Резервная колода (справа вверху)
        const dealsLeft = Math.ceil(this.stock.length / 10);
        if (dealsLeft > 0) {
            const rightEdge = this.boardX + this.boardW;
            const leftEdge = rightEdge - this.cardW - (dealsLeft - 1) * 14;
            if (mx >= leftEdge && mx <= rightEdge && my >= this.topRowY && my <= this.topRowY + this.cardH) {
                return {
                    zone: 'stock'
                };
            }
        }

        // 2. 10 игровых столбцов
        for (let c = 0; c < 10; c++) {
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

    onDragStart(mx, my) {
        if (this.flyingCards.length > 0 || this.pendingFlights.length > 0)
            return null;

        const hit = this.hitTest(mx, my);
        if (!hit || hit.zone !== 'tableau' || hit.index < 0)
            return null;

        const slice = this.tableau[hit.col].slice(hit.index);
        if (!this.isSameSuitRun(slice))
            return null;

        let curY = this.tableauY;
        for (let i = 0; i < hit.index; i++) {
            curY += this.tableau[hit.col][i].faceUp ? this.faceUpOffset : this.faceDownOffset;
        }

        return {
            source: {
                col: hit.col,
                index: hit.index
            },
            cards: slice,
            cardX: this.boardX + hit.col * (this.cardW + this.colGap),
            cardY: curY
        };
    }

    onDragDrop(ds, mx, my) {
        if (my < this.tableauY - 20)
            return;
        for (let c = 0; c < 10; c++) {
            const tx = this.boardX + c * (this.cardW + this.colGap);
            if (mx >= tx - 8 && mx <= tx + this.cardW + 8) {
                this.executeMove(ds.source.col, ds.source.index, c);
                return;
            }
        }
    }

    onBoardClick(mx, my) {
        if (this.flyingCards.length > 0 || this.pendingFlights.length > 0)
            return;

        const hit = this.hitTest(mx, my);
        if (!hit) {
            this.selected = null;
            return;
        }

        if (hit.zone === 'stock') {
            this.dealRowFromStock();
            return;
        }

        if (this.selected) {
            if (this.executeMove(this.selected.col, this.selected.index, hit.col)) {
                this.selected = null;
                return;
            }
        }

        if (hit.zone === 'tableau' && hit.index >= 0) {
            const slice = this.tableau[hit.col].slice(hit.index);
            if (this.isSameSuitRun(slice)) {
                this.selected = {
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

    handleKeyDown(key) {
        const k = key.toLowerCase();
        if (k === 'z' || k === 'я')
            this.undoMove();
        else if (k === ' ')
            this.dealRowFromStock();
    }

    draw(theme, timestamp) {
        timestamp = timestamp || performance.now();
        if (!this.lastTime)
            this.lastTime = timestamp;
        const dt = Math.min(50, timestamp - this.lastTime);
        this.lastTime = timestamp;

        this.updateAnimations(dt);

        const ctx = this.ctx;
        const cx = this.canvas.width / 2;
        const CE = window.CardEngine;
        this.buttons = new Array();

        ctx.fillStyle = theme.text;
        ctx.font = 'bold 24px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🕷️ Пасьянс «Паук»', cx, 36);

        ctx.fillStyle = theme.subtext;
        ctx.font = 'bold 14px sans-serif';
        const modeStr = this.suitsMode === 1 ? '1 масть' : (this.suitsMode === 2 ? '2 масти' : '4 масти');
        ctx.fillText(
            modeStr + '   |   Очки: ' + this.score + '   |   Ходов: ' + this.moves + '   |   Собрано: ' + this.completedSuits.length + '/8',
            cx,
            62);

        if (this.notice) {
            this.notice.timer -= 16;
            if (this.notice.timer <= 0) {
                this.notice = null;
            } else {
                ctx.fillStyle = '#f59e0b';
                ctx.font = 'bold 13px sans-serif';
                ctx.fillText(this.notice.text, cx, this.topRowY - 10);
            }
        }

        // 1. Слева вверху: 8 слотов для собранных мастей (K..A)
        for (let i = 0; i < 8; i++) {
            const sx = this.boardX + i * Math.round(this.cardW * 0.45);
            if (i < this.completedSuits.length) {
                const suitIdx = this.completedSuits[i];
                CE.drawCard(ctx, {
                    suit: suitIdx,
                    rank: 13,
                    faceUp: true
                }, sx, this.topRowY, this.cardW, this.cardH, false);
            } else if (i === 0 && this.completedSuits.length === 0) {
                CE.drawCardSlot(ctx, sx, this.topRowY, this.cardW, this.cardH, 'K..A', theme);
            }
        }

        // 2. Справа вверху: резервная колода (стопка из 5 раздач веером)
        const dealsLeft = Math.ceil(this.stock.length / 10);
        if (dealsLeft > 0) {
            for (let d = 0; d < dealsLeft; d++) {
                const dx = this.boardX + this.boardW - this.cardW - (dealsLeft - 1 - d) * 14;
                CE.drawCard(ctx, {
                    faceUp: false
                }, dx, this.topRowY, this.cardW, this.cardH, false);
            }
        } else {
            CE.drawCardSlot(ctx, this.boardX + this.boardW - this.cardW, this.topRowY, this.cardW, this.cardH, '✓', theme);
        }

        // 3. 10 игровых столбцов
        for (let c = 0; c < 10; c++) {
            const tx = this.boardX + c * (this.cardW + this.colGap);
            const pile = this.tableau[c];
            CE.drawCardSlot(ctx, tx, this.tableauY, this.cardW, this.cardH, '', theme);

            const isDraggingFromCol = this.dragState && this.dragState.isDragging && this.dragState.source.col === c;
            const limitIdx = isDraggingFromCol ? this.dragState.source.index : pile.length;

            let curY = this.tableauY;
            for (let i = 0; i < limitIdx; i++) {
                const card = pile[i];
                const isSel = this.selected && this.selected.col === c && i >= this.selected.index;
                CE.drawCard(ctx, card, tx, curY, this.cardW, this.cardH, isSel);
                curY += card.faceUp ? this.faceUpOffset : this.faceDownOffset;
            }
        }

        // 4. Перетаскиваемая стопка поверх стола
        this.renderDraggedCards();
        // 4.5. Летящие карты при сборе полной масти (K..A)
        for (let i = 0; i < this.flyingCards.length; i++) {
            const fc = this.flyingCards[i];
            const t = Math.min(1, fc.progress);
            const easeT = 1 - Math.pow(1 - t, 3);
            const curX = fc.startX + (fc.endX - fc.startX) * easeT;
            const curY = fc.startY + (fc.endY - fc.startY) * easeT;
            CE.drawCard(ctx, fc.card, curX, curY, this.cardW, this.cardH, false);
        }

        // 5. Нижняя панель кнопок
        this.renderFooterButtons(theme);

        // 6. Экран победы
        if (this.isWon) {
            ctx.fillStyle = 'rgba(2, 6, 23, 0.78)';
            ctx.fillRect(this.boardX, this.topRowY, this.boardW, this.canvas.height - this.topRowY - 72);

            ctx.fillStyle = '#4ade80';
            ctx.font = 'bold 30px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('🏆 Паук побеждён!', cx, this.canvas.height / 2 - 24);

            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 16px sans-serif';
            ctx.fillText('Итоговый счёт: ' + this.score + '  |  Побед в режиме: ' + this.wins, cx, this.canvas.height / 2 + 12);

            ctx.fillStyle = '#3b82f6';
            ctx.fillRect(cx - 105, this.canvas.height / 2 + 38, 210, 42);
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 15px sans-serif';
            ctx.textBaseline = 'middle';
            ctx.fillText('Сыграть ещё раз', cx, this.canvas.height / 2 + 59);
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
    id: 'solitaire_spider',
    title: '🕷️ Паук',
    config: {
        suitsMode: 1
    },
    presets: new Array({
        label: '🕷️ 1 масть (Легко)',
        values: {
            suitsMode: 1
        }
    }, {
        label: '🕷️🕷️ 2 масти (Средне)',
        values: {
            suitsMode: 2
        }
    }, {
        label: '🔥 4 масти (Сложно)',
        values: {
            suitsMode: 4
        }
    }),
    settingsFields: new Array(),
    getSummary: function (cfg) {
        if (cfg.suitsMode === 4)
            return 'Хардкор: все 4 масти (104 карты)';
        if (cfg.suitsMode === 2)
            return 'Средняя сложность: 2 масти (Пики и Черви)';
        return 'Классика для отдыха: 1 масть (Пики)';
    },
    getRecord: function () {
        const w1 = localStorage.getItem('spiderWins_1') || '0';
        const w2 = localStorage.getItem('spiderWins_2') || '0';
        const w4 = localStorage.getItem('spiderWins_4') || '0';
        return 'Побед (1/2/4 м.): ' + w1 + ' / ' + w2 + ' / ' + w4;
    },
    resetRecord: function () {
        localStorage.removeItem('spiderWins_1');
        localStorage.removeItem('spiderWins_2');
        localStorage.removeItem('spiderWins_4');
    },
    create: function (canvas, ctx, onExit, config) {
        return new SpiderGame(canvas, ctx, onExit, config);
    }
});
