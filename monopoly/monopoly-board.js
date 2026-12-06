// Monopoly — board
// Исполняемые фрагменты общего runtime внутри iframe. См. README.md.

window.MonopolyModules.definePart("board-coordinates", function () {
        /**
         * ============================================================================
         * 11. ОТРИСОВКА ИГРОВОГО ПОЛЯ 11×11 (ЦВЕТНЫЕ РАМКИ ВЛАДЕЛЬЦЕВ И СКИНЫ)
         * ============================================================================
         */
        function getGridCoords(cellId) {
            if (cellId === 0) return { r: 1, c: 1, side: 'corner' };
            if (cellId >= 1 && cellId <= 9) return { r: 1, c: cellId + 1, side: 'top' };
            if (cellId === 10) return { r: 1, c: 11, side: 'corner' };
            if (cellId >= 11 && cellId <= 19) return { r: cellId - 9, c: 11, side: 'right' };
            if (cellId === 20) return { r: 11, c: 11, side: 'corner' };
            if (cellId >= 21 && cellId <= 29) return { r: 11, c: 31 - cellId, side: 'bottom' };
            if (cellId === 30) return { r: 11, c: 1, side: 'corner' };
            return { r: 41 - cellId, c: 1, side: 'left' };
        }

});

window.MonopolyModules.definePart("board-render", function () {
        function showCellHoverTooltip(cell) {
            const tip = document.getElementById('cellHoverTooltip');
            if (!tip) return;
            if (cell.type !== 'firm') {
                tip.innerHTML = `
                    <div class="font-extrabold text-white">${cell.name}</div>
                    <div class="text-[11px] text-slate-400 mt-0.5">${
                        cell.type === 'jackpot' ? `Призовой фонд: <strong class="text-amber-400">${formatMoney(game.jackpotPool)}</strong>` :
                        cell.type === 'tax' ? `Списание: <strong class="text-rose-400">-${formatMoney(cell.amount)}</strong>` :
                        cell.type === 'bonus' ? `Награда: <strong class="text-emerald-400">+${formatMoney(cell.amount)}</strong>` :
                        'Особое поле Monopoly One'
                    }</div>
                `;
                tip.classList.remove('hidden');
                return;
            }
            const prop = game.props[cell.id];
            const ind = INDUSTRIES[cell.industry];
            const owner = prop.owner !== null ? game.players[prop.owner] : null;
            const rentNow = calculateRent(cell);
            const bCost = getBranchCost(cell);
            tip.innerHTML = `
                <div class="flex items-center gap-1.5 mb-1">
                    <span class="w-2.5 h-2.5 rounded-xs shrink-0" style="background:${ind.color}"></span>
                    <span class="font-extrabold text-white truncate">${cell.name}</span>
                </div>
                <div class="text-[10px] text-slate-400">${game.mode === 'soviet' ? ind.sovietName : ind.name}</div>
                <div class="mt-1 space-y-0.5 text-[11px]">
                    <div class="flex justify-between gap-3">
                        <span class="text-slate-400">Владелец:</span>
                        <strong style="color:${owner ? owner.theme.solid : '#94a3b8'}">${owner ? owner.name : 'Свободно'}</strong>
                    </div>
                    <div class="flex justify-between gap-3">
                        <span class="text-slate-400">${owner ? 'Текущая рента:' : 'Цена покупки:'}</span>
                        <strong class="text-amber-300">${owner ? (prop.mortgageTurns > 0 ? 'Заложено (0)' : formatMoney(rentNow)) : formatMoney(cell.price)}</strong>
                    </div>
                    ${bCost > 0 ? `<div class="flex justify-between gap-3"><span class="text-slate-400">Филиал:</span><span class="text-slate-200 font-bold">${formatMoney(bCost)}</span></div>` : ''}
                </div>
            `;
            tip.classList.remove('hidden');
        }

        function hideCellHoverTooltip() {
            const tip = document.getElementById('cellHoverTooltip');
            if (tip) tip.classList.add('hidden');
        }

        function renderBoard() {
            const grid = document.getElementById('boardGrid');
            grid.querySelectorAll('.board-cell').forEach(el => el.remove());
            const isSoviet = game.mode === 'soviet';

            game.cells.forEach(cell => {
                const { r, c, side } = getGridCoords(cell.id);
                const el = document.createElement('div');
                el.dataset.cellId = cell.id;
                el.style.gridRow = r;
                el.style.gridColumn = c;

                const prop = game.props[cell.id];
                const isMortgaged = prop && prop.mortgageTurns > 0;
                const isSelectable = game.phase === 'SELECT_TARGET' && game.selectableTargets.some(t => t.cellId === cell.id);

                el.className = `board-cell side-${side}${isMortgaged ? ' mortgaged-cell' : ''}${isSelectable ? ' cell-selectable' : ''}`;

                if (cell.type === 'start') {
                    el.innerHTML = isSoviet
                        ? `<div class="flex flex-col items-center justify-center"><span class="text-xl sm:text-3xl">☭</span><span class="text-[7px] font-black uppercase text-red-700 mt-0.5 text-center leading-none">ЗАРПЛАТА</span></div>`
                        : `<div class="flex flex-col items-center justify-center"><span class="text-xl sm:text-3xl">🚀</span><span class="text-[8px] font-black uppercase text-slate-700 mt-0.5">СТАРТ</span></div>`;
                } else if (cell.type === 'jail') {
                    el.innerHTML = isSoviet
                        ? `<div class="w-full h-full flex flex-col items-center justify-center bg-red-50 p-1"><span class="text-lg sm:text-2xl">🕵️‍♂️</span><span class="text-[7px] font-black text-red-800 uppercase">ОБХСС</span></div>`
                        : `<div class="w-full h-full relative overflow-hidden flex flex-col justify-between p-1">
                            <div class="self-end text-sm sm:text-lg">🍩</div>
                            <div class="flex items-center gap-0.5 text-xs sm:text-base">⛓️<span class="bg-rose-600 text-white text-[8px] font-black px-1 rounded-full">1</span></div>
                        </div>`;
                } else if (cell.type === 'jackpot') {
                    el.innerHTML = isSoviet
                        ? `<div class="flex flex-col items-center justify-center"><span class="text-xl sm:text-3xl">🎱</span><span class="text-[7px] font-black uppercase text-blue-800 text-center leading-none">СПОРТЛОТО</span></div>`
                        : `<div class="flex flex-col items-center justify-center"><span class="text-xl sm:text-3xl">🎰</span><span class="text-[8px] font-black uppercase text-amber-600">JACKPOT</span></div>`;
                } else if (cell.type === 'park') {
                    el.innerHTML = `<div class="flex flex-col items-center justify-center"><span class="text-xl sm:text-3xl">🌳</span><span class="text-[8px] font-black uppercase text-emerald-700">ОТДЫХ</span></div>`;
                } else if (cell.type === 'police') {
                    el.innerHTML = isSoviet
                        ? `<div class="flex flex-col items-center justify-center"><span class="text-xl sm:text-3xl">🚨</span><span class="text-[7px] font-black uppercase text-red-700 text-center leading-none">МИЛИЦИЯ</span></div>`
                        : `<div class="flex flex-col items-center justify-center"><span class="text-xl sm:text-3xl">👮</span><span class="text-[8px] font-black uppercase text-blue-900">ПОЛИЦИЯ</span></div>`;
                } else if (cell.type === 'chance') {
                    el.innerHTML = isSoviet
                        ? `<div class="flex flex-col items-center justify-center"><span class="text-lg sm:text-2xl text-red-700">★</span><span class="text-[6.5px] font-black uppercase text-red-800">ГОСПЛАН</span></div>`
                        : `<span class="font-black text-2xl sm:text-3xl text-[#65a30d] select-none">?</span>`;
                } else if (cell.type === 'bonus') {
                    el.innerHTML = `<div class="flex flex-col items-center"><span class="text-lg sm:text-xl">🎁</span><span class="text-[8px] font-extrabold text-emerald-600">+${formatShort(cell.amount)}</span></div>`;
                } else if (cell.type === 'tax') {
                    el.innerHTML = `<div class="flex flex-col items-center"><span class="text-lg sm:text-2xl">${isSoviet ? '📕' : '💎'}</span><span class="text-[8px] font-extrabold text-rose-600">-${formatShort(cell.amount)}</span></div>`;
                } else if (cell.type === 'portal') {
                    el.innerHTML = isSoviet
                        ? `<div class="flex flex-col items-center"><span class="text-lg sm:text-2xl">🚂</span><span class="text-[6.5px] font-extrabold uppercase text-red-700">АГИТПОЕЗД</span></div>`
                        : `<div class="flex flex-col items-center"><span class="text-lg sm:text-2xl">🌀</span><span class="text-[7px] font-extrabold uppercase text-indigo-600">ПОРТАЛ</span></div>`;
                } else if (cell.type === 'firm') {
                    const ind = INDUSTRIES[cell.industry];
                    const owner = prop.owner !== null ? game.players[prop.owner] : null;
                    const tagBg = isMortgaged ? '#64748b' : (owner ? owner.theme.solid : ind.color);

                    let tagText = formatShort(cell.price);
                    if (isMortgaged) {
                        tagText = '0';
                    } else if (owner) {
                        if (cell.industry === 'gamedev') {
                            const count = game.cells.filter(x => x.industry === 'gamedev' && game.props[x.id].owner === prop.owner && game.props[x.id].mortgageTurns === 0).length;
                            tagText = `×${count >= 2 ? 100 : 40}`;
                        } else {
                            tagText = formatShort(calculateRent(cell));
                        }
                    }

                    // Звёзды филиалов (в СССР — красные звёзды!)
                    let starsHtml = '';
                    const starColor = isSoviet ? 'text-red-600' : 'text-amber-400';
                    const smallStarColor = isSoviet ? 'text-red-600' : 'text-slate-800';
                    if (prop.stars === 5) {
                        starsHtml = `<div class="stars-bar"><span class="${starColor} drop-shadow text-xs sm:text-sm">★</span></div>`;
                    } else if (prop.stars > 0) {
                        starsHtml = `<div class="stars-bar">${`<span class="${smallStarColor} text-[9px] sm:text-[11px] leading-none">★</span>`.repeat(prop.stars)}</div>`;
                    }

                    // Бейдж залога
                    const lockHtml = isMortgaged
                        ? `<div class="absolute -bottom-1.5 -right-1.5 z-20 bg-rose-600 text-white text-[9px] font-black px-1.5 py-0.2 rounded-full shadow flex items-center gap-0.5">🔒${prop.mortgageTurns === 999 ? '∞' : prop.mortgageTurns}</div>`
                        : '';

                    // Бейдж бонуса от скина по редкости (+5% … +30%)
                    let skinBadgeHtml = '';
                    if (cell.skinId && !isMortgaged) {
                        const rMeta = RARITY_META[cell.skinRarity];
                        skinBadgeHtml = `<div class="absolute top-0.5 left-0.5 z-10 px-1 rounded text-[7px] font-black text-white shadow-xs" style="background:${rMeta.color}">+${cell.skinBonusPct}%</div>`;
                    }

                    // Чёткое выделение цвета владельца на клетке (рамка + цветной уголок + тонировка)
                    let ownerHighlightStyle = '';
                    let ownerCornerDot = '';
                    if (owner && !isMortgaged) {
                        ownerHighlightStyle = `background-color: ${owner.theme.solid}2b; box-shadow: inset 0 0 0 2.5px ${owner.theme.solid};`;
                        ownerCornerDot = `<div class="absolute top-0.5 right-0.5 w-2.5 h-2.5 rounded-full border border-white shadow-xs z-10" style="background:${owner.theme.solid}" title="Владелец: ${owner.name}"></div>`;
                    }

                    const skinObj = cell.skinId ? SKIN_CATALOG.find(s => s.id === cell.skinId) : null;
                    const logoMarkup = skinObj ? skinObj.logoHtml : getBrandSvg(cell.brand);

                    el.innerHTML = `
                        <div class="w-full h-full flex items-center justify-center p-0.5" style="${ownerHighlightStyle}">
                            ${logoMarkup}
                        </div>
                        <div class="price-tag" style="background-color: ${tagBg};">${tagText}</div>
                        ${skinBadgeHtml}
                        ${ownerCornerDot}
                        ${starsHtml}
                        ${lockHtml}
                    `;
                }

                // Фишки игроков
                const pawnsHere = game.players.filter(p => !p.bankrupt && p.pos === cell.id);
                if (pawnsHere.length > 0) {
                    const pawnWrap = document.createElement('div');
                    pawnWrap.className = 'absolute inset-0 flex flex-wrap items-center justify-center gap-0.5 pointer-events-none z-20';
                    pawnsHere.forEach(p => {
                        const pawn = document.createElement('div');
                        pawn.className = 'player-pawn';
                        pawn.style.background = p.theme.grad;
                        pawn.title = `${p.name} (${p.theme.name})`;
                        pawn.textContent = p.inJail ? '⛓' : '';
                        pawnWrap.appendChild(pawn);
                    });
                    el.appendChild(pawnWrap);
                }

                el.onmouseenter = () => {
                    showCellHoverTooltip(cell);
                    if (cell.type === 'firm' && cell.industry) {
                        game.cells.forEach(other => {
                            if (other.industry === cell.industry) {
                                const targetEl = grid.querySelector(`[data-cell-id="${other.id}"]`);
                                if (targetEl) targetEl.classList.add('industry-hover-highlight');
                            }
                        });
                    }
                };
                el.onmouseleave = () => {
                    hideCellHoverTooltip();
                    grid.querySelectorAll('.industry-hover-highlight').forEach(node => node.classList.remove('industry-hover-highlight'));
                };
                el.onclick = () => {
                    if (game.phase === 'SELECT_TARGET' && isSelectable) {
                        confirmTargetSelection(cell.id);
                    } else {
                        openCellModal(cell);
                    }
                };

                grid.appendChild(el);
            });
        }

});

