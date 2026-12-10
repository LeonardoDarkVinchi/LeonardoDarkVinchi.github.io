// Monopoly — debt
// Исполняемые фрагменты общего runtime внутри iframe. См. README.md.

window.MonopolyModules.definePart("debt", function () {
        function enterDebtResolution(player) {
            if (game.phase !== 'DEBT_RESOLUTION') {
                game.debtPlayerId = player.id;
                game.phase = 'DEBT_RESOLUTION';
                updateCenterControls();
                openDebtResolutionModal(player);
            } else if (game.debtPlayerId !== player.id) {
                // Если второй живой игрок (Hotseat) ушёл в минус одновременно — ставим в очередь
                if (!game.debtQueue.some(item => item.playerId === player.id)) {
                    game.debtQueue.push({
                        playerId: player.id,
                        resumeCallback: null,
                        pendingRentCredit: null
                    });
                }
            } else {
                openDebtResolutionModal(player);
            }
        }

        function openDebtResolutionModal(player) {
            const deficit = Math.max(0, -player.money);
            const refundRate = game.mode === 'draft' ? 0.75 : 0.5;
            const owned = game.cells.filter(c => game.props[c.id]?.owner === player.id);

            const rowsHtml = owned.map(c => {
                const prop = game.props[c.id];
                const ind = INDUSTRIES[c.industry];
                const bCost = getBranchCost(c);
                const starGain = Math.floor(bCost * refundRate);
                const mortGain = Math.floor(c.price / 2);

                let canSellStar = prop.stars > 0;
                if (canSellStar && (game.mode === 'classic' || game.mode === 'retro' || game.mode === 'soviet' || (game.mode === 'draft' && game.draftSoldAnyBranch))) {
                    const groupCells = game.cells.filter(x => x.industry === c.industry);
                    const maxStars = Math.max(...groupCells.map(x => game.props[x.id].stars));
                    if (prop.stars < maxStars) canSellStar = false;
                }
                const canMortgage = prop.stars === 0 && prop.mortgageTurns === 0;

                const starsBadge = prop.stars === 5
                    ? `<span class="text-amber-400 font-black">★ Большая звезда</span>`
                    : prop.stars > 0
                        ? `<span class="text-amber-300 font-bold">${'★'.repeat(prop.stars)} (${prop.stars})</span>`
                        : prop.mortgageTurns > 0
                            ? `<span class="text-rose-400 font-bold">🔒 Заложено</span>`
                            : `<span class="text-slate-400">Без филиалов</span>`;

                return `
                    <div class="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[#26292e] border border-white/10">
                        <div class="min-w-0">
                            <div class="flex items-center gap-1.5">
                                <span class="w-2.5 h-2.5 rounded-xs shrink-0" style="background:${ind.color}"></span>
                                <span class="font-extrabold text-xs text-white truncate">${c.name}</span>
                            </div>
                            <div class="text-[11px] mt-0.5">${starsBadge}</div>
                        </div>
                        <div class="flex items-center gap-1.5 shrink-0">
                            ${prop.stars > 0 ? `
                                <button onclick="debtSellStar(${c.id})" ${!canSellStar ? 'disabled' : ''} class="px-2.5 py-1.5 rounded text-[11px] font-bold ${canSellStar ? 'bg-amber-600 hover:bg-amber-500 text-white' : 'bg-slate-700 text-slate-500 cursor-not-allowed'}" title="${!canSellStar ? 'Сначала продайте звезду с более застроенного поля отрасли' : 'Продать филиал'}">
                                    Продать ★ (+${formatMoney(starGain)})
                                </button>
                            ` : ''}
                            ${prop.mortgageTurns === 0 ? `
                                <button onclick="debtMortgageFirm(${c.id})" ${!canMortgage ? 'disabled' : ''} class="px-2.5 py-1.5 rounded text-[11px] font-bold ${canMortgage ? 'bg-sky-600 hover:bg-sky-500 text-white' : 'bg-slate-700 text-slate-500 cursor-not-allowed'}" title="${!canMortgage ? 'Сначала продайте все филиалы' : 'Заложить объект'}">
                                    Заложить (+${formatMoney(mortGain)})
                                </button>
                            ` : ''}
                        </div>
                    </div>
                `;
            }).join('');

            const isResolved = player.money >= 0;
            const stillHasAssets = canRaiseAnyCash(player);

            openModal(`
                <div class="p-4 ${isResolved ? 'bg-emerald-600' : 'bg-rose-600'} text-white font-extrabold text-base flex items-center justify-between">
                    <span>${isResolved ? '✅ Задолженность погашена!' : '⚠️ Недостаточно средств — Погашение долга'}</span>
                    <span class="text-xs bg-black/25 px-2.5 py-1 rounded font-mono">Баланс: ${formatMoney(player.money)}</span>
                </div>
                <div class="p-4 space-y-3 text-xs">
                    ${isResolved ? `
                        <div class="p-3 rounded-lg bg-emerald-950/70 border border-emerald-500/40 text-emerald-200 font-semibold">
                            Отлично! Вы успешно закрыли долг. Нажмите кнопку ниже, чтобы продолжить партию.
                        </div>
                        <button onclick="completeDebtResolution()" class="w-full py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm uppercase shadow-lg">
                            Продолжить игру ▶
                        </button>
                    ` : `
                        <div class="p-3 rounded-lg bg-rose-950/70 border border-rose-500/40 flex items-center justify-between">
                            <span class="text-rose-200">Необходимо погасить дефицит, продавая филиалы или закладывая объекты:</span>
                            <strong class="text-sm text-white shrink-0 ml-2">${formatMoney(deficit)}</strong>
                        </div>
                        <div class="max-h-60 overflow-y-auto space-y-1.5 pr-1">
                            ${rowsHtml || '<div class="text-slate-400 text-center py-4">У вас не осталось активов для продажи или залога.</div>'}
                        </div>
                        <div class="pt-2 border-t border-white/10 flex gap-2">
                            <button onclick="surrenderFromDebt()" class="w-full py-2.5 rounded-lg bg-slate-700 hover:bg-rose-700 text-slate-200 hover:text-white font-bold text-xs">
                                ${stillHasAssets ? '🏳️ Сдаться и объявить банкротство' : '🏳️ Зафиксировать банкротство'}
                            </button>
                        </div>
                    `}
                </div>
            `);
        }

        function debtSellStar(cellId) {
            const player = game.players[game.debtPlayerId];
            const cell = game.cells[cellId];
            const prop = game.props[cellId];
            if (!player || !prop || prop.owner !== player.id || prop.stars <= 0) return;

            if (game.mode === 'classic' || game.mode === 'retro' || game.mode === 'soviet' || (game.mode === 'draft' && game.draftSoldAnyBranch)) {
                const groupCells = game.cells.filter(c => c.industry === cell.industry);
                const maxStars = Math.max(...groupCells.map(c => game.props[c.id].stars));
                if (prop.stars < maxStars) return;
            }

            prop.stars--;
            if (game.mode === 'draft') game.draftSoldAnyBranch = true;
            const refundRate = game.mode === 'draft' ? 0.75 : 0.5;
            const gain = Math.floor(getBranchCost(cell) * refundRate);
            player.money += gain;
            sfx.cashIn();
            logEvent(`продаёт филиал «${cell.name}» для погашения долга (+${formatMoney(gain)}).`, '#fbbf24', player);
            renderBoard();
            updatePlayersStack();
            showFloatingCashDelta(player.id, gain);
            openDebtResolutionModal(player);
        }

        function debtMortgageFirm(cellId) {
            const player = game.players[game.debtPlayerId];
            const cell = game.cells[cellId];
            const prop = game.props[cellId];
            if (!player || !prop || prop.owner !== player.id || prop.stars > 0 || prop.mortgageTurns > 0) return;

            prop.mortgageTurns = GAME_MODES[game.mode].mortgageTurns;
            const gain = Math.floor(cell.price / 2);
            player.money += gain;
            sfx.cashIn();
            logEvent(`закладывает «${cell.name}» для погашения долга (+${formatMoney(gain)}).`, '#fbbf24', player);
            renderBoard();
            updatePlayersStack();
            showFloatingCashDelta(player.id, gain);
            openDebtResolutionModal(player);
        }

        function completeDebtResolution() {
            const player = game.players[game.debtPlayerId];
            if (!player || player.money < 0) return;

            if (game.pendingRentCredit) {
                const { ownerId, grossRent, ownerReceives } = game.pendingRentCredit;
                game.pendingRentCredit = null;
                const owner = game.players[ownerId];
                game.stats.totalRentTurnover += grossRent;
                game.stats.rentPaidByPlayer[player.id] = (game.stats.rentPaidByPlayer[player.id] || 0) + grossRent;
                if (owner && !owner.bankrupt) {
                    game.stats.rentCollectedByPlayer[owner.id] = (game.stats.rentCollectedByPlayer[owner.id] || 0) + ownerReceives;
                    if (ownerReceives > 0) adjustMoney(owner, ownerReceives);
                }
            }

            const cb = game.debtResumeCallback;
            game.debtPlayerId = null;
            game.debtResumeCallback = null;

            if (game.debtQueue.length > 0) {
                const nextDebt = game.debtQueue.shift();
                const nextPlayer = game.players[nextDebt.playerId];
                if (nextPlayer && !nextPlayer.bankrupt && nextPlayer.money < 0) {
                    game.debtPlayerId = nextPlayer.id;
                    game.debtResumeCallback = cb;
                    updateAllHUD();
                    openDebtResolutionModal(nextPlayer);
                    return;
                }
            }

            game.phase = 'END_TURN';
            closeModal();
            renderBoard();
            updateAllHUD();
            if (cb) cb();
        }

        function surrenderFromDebt() {
            const player = game.players[game.debtPlayerId];
            if (!player) return;

            if (game.pendingRentCredit) {
                const { ownerId, availableBefore } = game.pendingRentCredit;
                game.pendingRentCredit = null;
                const owner = game.players[ownerId];
                const taxPct = getCurrentRentTaxPercent();
                const partial = Math.floor(availableBefore * (1 - taxPct / 100));
                game.stats.totalRentTurnover += availableBefore;
                game.stats.rentPaidByPlayer[player.id] = (game.stats.rentPaidByPlayer[player.id] || 0) + availableBefore;
                if (owner && !owner.bankrupt && partial > 0) {
                    game.stats.rentCollectedByPlayer[owner.id] = (game.stats.rentCollectedByPlayer[owner.id] || 0) + partial;
                    adjustMoney(owner, partial);
                }
            }

            const cb = game.debtResumeCallback;
            game.debtPlayerId = null;
            game.debtResumeCallback = null;
            closeModal();
            bankruptPlayer(player);

            if (game.phase !== 'GAME_OVER' && game.debtQueue.length > 0) {
                const nextDebt = game.debtQueue.shift();
                const nextPlayer = game.players[nextDebt.playerId];
                if (nextPlayer && !nextPlayer.bankrupt && nextPlayer.money < 0) {
                    game.debtPlayerId = nextPlayer.id;
                    game.debtResumeCallback = cb;
                    game.phase = 'DEBT_RESOLUTION';
                    updateAllHUD();
                    openDebtResolutionModal(nextPlayer);
                    return;
                }
            }

            if (game.phase !== 'GAME_OVER' && cb) cb();
        }

        function autoLiquidate(player) {
            const owned = game.cells.filter(c => game.props[c.id]?.owner === player.id);
            const refundRate = game.mode === 'draft' ? 0.75 : 0.5;

            for (const c of owned) {
                const prop = game.props[c.id];
                while (prop.stars > 0 && player.money < 0) {
                    prop.stars--;
                    const gain = Math.floor(getBranchCost(c) * refundRate);
                    player.money += gain;
                    logEvent(`вынужденно продаёт филиал «${c.name}» (+${formatMoney(gain)}).`, '#fbbf24', player);
                }
            }
            for (const c of owned) {
                const prop = game.props[c.id];
                if (prop.mortgageTurns === 0 && prop.stars === 0 && player.money < 0) {
                    prop.mortgageTurns = GAME_MODES[game.mode].mortgageTurns;
                    const gain = Math.floor(c.price / 2);
                    player.money += gain;
                    logEvent(`закладывает «${c.name}» (+${formatMoney(gain)}).`, '#fbbf24', player);
                }
            }
            renderBoard();
        }

        function bankruptPlayer(player) {
            player.bankrupt = true;
            player.money = 0;
            if (game.mode === 'soviet') {
                triggerSovietPoster('nationalized', player.name);
                logEvent(`объявлен банкротом — активы национализированы в фонд пятилетки!`, '#f43f5e', player);
            } else {
                logEvent(`объявлен БАНКРОТОМ и выбывает из игры!`, '#f43f5e', player);
            }

            Object.values(game.props).forEach(p => {
                if (p.owner === player.id) {
                    p.owner = null;
                    p.stars = 0;
                    p.mortgageTurns = 0;
                }
            });

            renderBoard();
            const alive = game.players.filter(p => !p.bankrupt);
            if (alive.length === 1) {
                handleMatchVictory(alive[0]);
            }
        }

});

