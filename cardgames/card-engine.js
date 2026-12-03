window.CardEngine = {
    suits: new Array({
        id: 'spades',
        symbol: '♠',
        color: '#0f172a',
        isRed: false
    }, {
        id: 'hearts',
        symbol: '♥',
        color: '#dc2626',
        isRed: true
    }, {
        id: 'clubs',
        symbol: '♣',
        color: '#0f172a',
        isRed: false
    }, {
        id: 'diamonds',
        symbol: '♦',
        color: '#dc2626',
        isRed: true
    }),
    ranks: new Array('', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'),

    // Создаёт и тасует колоду (поддерживает 1 или 2 колоды, а также выбор мастей для "Паука")
    createShuffledDeck: function (decksCount, customSuits) {
        const count = decksCount || 1;
        const suitList = (customSuits && customSuits.length > 0) ? customSuits : [0, 1, 2, 3];
        const deck = new Array();

        for (let d = 0; d < count; d++) {
            for (let s = 0; s < suitList.length; s++) {
                for (let r = 1; r <= 13; r++) {
                    deck.push({
                        suit: suitList[s],
                        rank: r,
                        faceUp: false
                    });
                }
            }
        }

        for (let i = deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = deck[i];
            deck[i] = deck[j];
            deck[j] = tmp;
        }
        return deck;
    },

    drawCardSlot: function (ctx, x, y, w, h, label, theme) {
        ctx.strokeStyle = theme.isDark ? 'rgba(148, 163, 184, 0.35)' : 'rgba(71, 85, 105, 0.35)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function')
            ctx.roundRect(x, y, w, h, 8);
        else
            ctx.rect(x, y, w, h);
        ctx.stroke();

        if (label) {
            ctx.fillStyle = theme.isDark ? 'rgba(148, 163, 184, 0.3)' : 'rgba(71, 85, 105, 0.3)';
            ctx.font = 'bold ' + Math.max(16, Math.round(w * 0.28)) + 'px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(label, x + w / 2, y + h / 2);
            ctx.textBaseline = 'alphabetic';
        }
    },

    drawCard: function (ctx, card, x, y, w, h, isSelected) {
        ctx.save();
        ctx.shadowColor = 'rgba(2, 6, 23, 0.35)';
        ctx.shadowBlur = 6;
        ctx.shadowOffsetY = 2;

        if (!card.faceUp) {
            ctx.fillStyle = '#1d4ed8';
            ctx.beginPath();
            if (typeof ctx.roundRect === 'function')
                ctx.roundRect(x, y, w, h, 8);
            else
                ctx.rect(x, y, w, h);
            ctx.fill();
            ctx.restore();

            ctx.strokeStyle = '#93c5fd';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(x + 4, y + 4, w - 8, h - 8);
            ctx.fillStyle = 'rgba(147, 197, 253, 0.25)';
            ctx.fillRect(x + 8, y + 8, w - 16, h - 16);
            return;
        }

        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function')
            ctx.roundRect(x, y, w, h, 8);
        else
            ctx.rect(x, y, w, h);
        ctx.fill();
        ctx.restore();

        ctx.strokeStyle = isSelected ? '#facc15' : '#cbd5e1';
        ctx.lineWidth = isSelected ? 3 : 1.2;
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function')
            ctx.roundRect(x, y, w, h, 8);
        else
            ctx.rect(x, y, w, h);
        ctx.stroke();

        const suitInfo = this.suits[card.suit];
        const rankStr = this.ranks[card.rank];

        ctx.fillStyle = suitInfo.color;
        ctx.font = 'bold ' + Math.max(12, Math.round(w * 0.21)) + 'px sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(rankStr + suitInfo.symbol, x + 6, y + 5);

        ctx.font = Math.max(20, Math.round(w * 0.44)) + 'px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(suitInfo.symbol, x + w / 2, y + h * 0.54);
        ctx.textBaseline = 'alphabetic';
    }
};

// Базовый класс для всех пасьянсов и карточных игр
class BaseCardGame {
    constructor(canvas, ctx, onExit) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.onExit = onExit;

        this.buttons = new Array();
        this.history = new Array();
        this.selected = null;
        this.dragState = null;
        this.justFinishedDrag = false;
        this.isWon = false;
        this.moves = 0;

        this.onMouseDownBound = (e) => {
            if (e.button === 0) {
                const pos = this.getCanvasCoords(e);
                this.handleMouseDown(pos.x, pos.y);
            }
        };
        this.onMouseMoveBound = (e) => {
            const pos = this.getCanvasCoords(e);
            this.handleMouseMove(pos.x, pos.y);
        };
        this.onMouseUpBound = (e) => {
            if (e.button === 0) {
                const pos = this.getCanvasCoords(e);
                this.handleMouseUp(pos.x, pos.y);
            }
        };

        this.canvas.addEventListener('mousedown', this.onMouseDownBound);
        window.addEventListener('mousemove', this.onMouseMoveBound);
        window.addEventListener('mouseup', this.onMouseUpBound);
    }

    destroy() {
        this.canvas.removeEventListener('mousedown', this.onMouseDownBound);
        window.removeEventListener('mousemove', this.onMouseMoveBound);
        window.removeEventListener('mouseup', this.onMouseUpBound);
    }

    getCanvasCoords(e) {
        const rect = this.canvas.getBoundingClientRect();
        return {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        };
    }

    handleMouseDown(mx, my) {
        if (this.isWon || typeof this.onDragStart !== 'function')
            return;
        const dragInfo = this.onDragStart(mx, my);
        if (dragInfo && dragInfo.cards && dragInfo.cards.length > 0) {
            this.dragState = {
                source: dragInfo.source,
                cards: dragInfo.cards,
                startX: mx,
                startY: my,
                x: mx,
                y: my,
                offsetX: mx - dragInfo.cardX,
                offsetY: my - dragInfo.cardY,
                isDragging: false
            };
        }
    }

    handleMouseMove(mx, my) {
        if (!this.dragState)
            return;
        this.dragState.x = mx;
        this.dragState.y = my;
        if (!this.dragState.isDragging && Math.hypot(mx - this.dragState.startX, my - this.dragState.startY) >= 5) {
            this.dragState.isDragging = true;
            this.selected = null;
        }
    }

    handleMouseUp(mx, my) {
        if (!this.dragState)
            return;
        const ds = this.dragState;
        this.dragState = null;

        if (ds.isDragging) {
            this.justFinishedDrag = true;
            setTimeout(() => {
                this.justFinishedDrag = false;
            }, 60);
            const finalX = typeof mx === 'number' ? mx : ds.x;
            const finalY = typeof my === 'number' ? my : ds.y;
            if (typeof this.onDragDrop === 'function') {
                this.onDragDrop(ds, finalX, finalY);
            }
        }
    }

    handleLeftClick(mx, my) {
        if (this.justFinishedDrag) {
            this.justFinishedDrag = false;
            return;
        }
        for (let i = 0; i < this.buttons.length; i++) {
            const b = this.buttons[i];
            if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) {
                if (typeof Sound !== 'undefined')
                    Sound.play('click');
                b.onClick();
                return;
            }
        }
        if (!this.isWon && typeof this.onBoardClick === 'function') {
            this.onBoardClick(mx, my);
        }
    }

    handleRightClick(mx, my) {
        if (!this.isWon && typeof this.onBoardRightClick === 'function') {
            this.onBoardRightClick(mx, my);
        }
    }

    renderDraggedCards() {
        if (!this.dragState || !this.dragState.isDragging)
            return;
        const ds = this.dragState;
        const drawX = ds.x - ds.offsetX;
        let drawY = ds.y - ds.offsetY;
        const stepY = this.faceUpOffset || 22;

        for (let i = 0; i < ds.cards.length; i++) {
            window.CardEngine.drawCard(this.ctx, ds.cards[i], drawX, drawY, this.cardW, this.cardH, true);
            drawY += stepY;
        }
    }

    renderFooterButtons(theme, extraButtons) {
        const ctx = this.ctx;
        const cx = this.canvas.width / 2;
        const footerY = this.canvas.height - 56;

        const list = new Array({
            label: '🔄 Новая игра',
            variant: 'primary',
            onClick: () => {
                this.resetGame();
            }
        });

        if (typeof this.undoMove === 'function') {
            const canUndo = this.history.length > 0 && !this.isWon;
            list.push({
                label: '↩️ Отмена [Z]',
                variant: canUndo ? 'secondary' : 'disabled',
                onClick: canUndo ? () => {
                    this.undoMove();
                }
                 : null
            });
        }

        if (extraButtons && extraButtons.length > 0) {
            for (let i = 0; i < extraButtons.length; i++)
                list.push(extraButtons[i]);
        }

        list.push({
            label: '← В меню',
            variant: 'secondary',
            onClick: () => {
                if (typeof this.onExit === 'function')
                    this.onExit();
            }
        });

        const btnW = 148;
        const gap = 10;
        const totalW = list.length * btnW + (list.length - 1) * gap;
        let curX = Math.floor(cx - totalW / 2);

        ctx.font = 'bold 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        for (let i = 0; i < list.length; i++) {
            const btn = list[i];
            ctx.fillStyle = btn.variant === 'primary' ? theme.btnBg :
                (btn.variant === 'success' ? '#16a34a' :
                    (btn.variant === 'disabled' ? theme.cardBg : theme.secBtnBg));
            ctx.fillRect(curX, footerY, btnW, 38);

            ctx.fillStyle = (btn.variant === 'primary' || btn.variant === 'success') ? '#ffffff' :
            (btn.variant === 'disabled' ? theme.subtext : theme.secBtnText);
            ctx.fillText(btn.label, curX + btnW / 2, footerY + 19);

            if (btn.onClick) {
                this.buttons.push({
                    x: curX,
                    y: footerY,
                    w: btnW,
                    h: 38,
                    onClick: btn.onClick
                });
            }
            curX += btnW + gap;
        }
        ctx.textBaseline = 'alphabetic';
    }
}
