// Monopoly — economy
// Исполняемые фрагменты общего runtime внутри iframe. См. README.md.

window.MonopolyModules.definePart("rent", function () {
        function getBranchCost(cell) {
            if (game.mode === 'retro') {
                if (cell.industry === 'web') return 1000;
                if (cell.industry === 'airlines') return 1500;
                if (cell.industry === 'hotels') return 2000;
            }
            return INDUSTRIES[cell.industry]?.branchCost || 0;
        }

        function calculateRent(cell) {
            const prop = game.props[cell.id];
            if (!prop || prop.owner === null || prop.mortgageTurns > 0) return 0;

            let baseRent = 0;

            if (cell.industry === 'auto') {
                const count = game.cells.filter(c =>
                    c.industry === 'auto' &&
                    game.props[c.id].owner === prop.owner &&
                    (game.mode !== 'retro' || game.props[c.id].mortgageTurns === 0)
                ).length;
                baseRent = cell.rent[Math.max(0, count - 1)];
            } else if (cell.industry === 'gamedev') {
                const count = game.cells.filter(c =>
                    c.industry === 'gamedev' &&
                    game.props[c.id].owner === prop.owner &&
                    game.props[c.id].mortgageTurns === 0
                ).length;
                const sum = (game.dice[0] || 3) + (game.dice[1] || 4);
                baseRent = sum * (count >= 2 ? 100 : 40);
            } else if (prop.stars > 0) {
                baseRent = cell.rent[prop.stars];
            } else {
                const isMono = hasFullIndustry(prop.owner, cell.industry);
                baseRent = isMono ? cell.rent[0] * 2 : cell.rent[0];
            }

            // Постоянный бонус ренты от экипированного скина по редкости (+5% … +30%)
            if (cell.skinBonusPct) {
                baseRent = Math.round(baseRent * (1 + cell.skinBonusPct / 100));
            }

            return baseRent;
        }

        function hasFullIndustry(playerIdx, industry) {
            if (game.mode === 'shuffle') return true;
            const groupCells = game.cells.filter(c => c.industry === industry);
            return groupCells.every(c => game.props[c.id].owner === playerIdx && game.props[c.id].mortgageTurns === 0);
        }

});

window.MonopolyModules.definePart("cash", function () {
        function showFloatingCashDelta(playerId, delta) {
            if (!delta) return;
            const card = document.querySelector(`[data-player-card-id="${playerId}"]`);
            if (!card) return;
            const badge = document.createElement('div');
            badge.className = `cash-delta-float ${delta > 0 ? 'bg-emerald-500 text-slate-950' : 'bg-rose-600 text-white'}`;
            badge.textContent = `${delta > 0 ? '+' : '-'}${formatMoney(Math.abs(delta))}`;
            card.appendChild(badge);
            setTimeout(() => badge.remove(), 1480);
        }

        function canRaiseAnyCash(player) {
            const owned = game.cells.filter(c => game.props[c.id]?.owner === player.id);
            return owned.some(c => {
                const p = game.props[c.id];
                return p.stars > 0 || p.mortgageTurns === 0;
            });
        }

        function adjustMoney(player, delta) {
            if (delta > 0) sfx.cashIn();
            if (delta < 0) sfx.cashOut();
            player.money += delta;
            if (typeof player.minMoneySeen !== 'number' || player.money < player.minMoneySeen) {
                player.minMoneySeen = player.money;
            }
            if (!player.isAI && player.money > 0 && calculatePlayerTotalWealth(player) >= 50000) {
                unlockAchievement('tycoon_50k');
            }
            updatePlayersStack();
            showFloatingCashDelta(player.id, delta);

            if (player.money < 0 && !player.bankrupt) {
                if (player.isAI) {
                    autoLiquidate(player);
                    if (player.money < 0 && !player.bankrupt) bankruptPlayer(player);
                    updatePlayersStack();
                } else {
                    // Для живого игрока НЕ продаём звёзды автоматически — даём выбрать самому!
                    if (!canRaiseAnyCash(player)) {
                        bankruptPlayer(player);
                    } else {
                        enterDebtResolution(player);
                    }
                }
            }
        }

});

window.MonopolyModules.definePart("wealth", function () {
        function calculatePlayerTotalWealth(player) {
            let total = Math.max(0, player.money);
            game.cells.forEach(c => {
                const p = game.props[c.id];
                if (p && p.owner === player.id) {
                    total += (p.mortgageTurns > 0 ? Math.floor(c.price / 2) : c.price);
                    total += p.stars * getBranchCost(c);
                }
            });
            return total;
        }

});

window.MonopolyModules.definePart("property-assets", function () {
        /**
         * ============================================================================
         * 15. КАРТОЧКА ФИРМЫ, ПОСТРОЙКА ФИЛИАЛОВ, КРЕДИТ/ССУДА И ДОГОВОР
         * ============================================================================
         */
        function canBuildBranch(playerIdx, cell) {
            if (cell.type !== 'firm' || !INDUSTRIES[cell.industry].branchCost) return false;
            const prop = game.props[cell.id];
            if (!prop || prop.owner !== playerIdx || prop.mortgageTurns > 0 || prop.stars >= 5) return false;
            if (!hasFullIndustry(playerIdx, cell.industry)) return false;

            const player = game.players[playerIdx];
            const cost = getBranchCost(cell);
            if (player.money < cost) return false;

            const unlimitedInTurn =
                game.mode === 'fast' ||
                game.mode === 'shuffle' ||
                (game.mode === 'draft' && !game.draftSoldAnyBranch);

            if (!unlimitedInTurn) {
                if (game.builtThisTurnInGroup[cell.industry]) return false;
                const groupCells = game.cells.filter(c => c.industry === cell.industry);
                const minStars = Math.min(...groupCells.map(c => game.props[c.id].stars));
                if (prop.stars > minStars) return false;
            }

            return true;
        }

        function buildBranch(cellId) {
            const cell = game.cells[cellId];
            const player = getCurrentPlayer();
            if (!canBuildBranch(player.id, cell)) return;

            const cost = getBranchCost(cell);
            adjustMoney(player, -cost);
            game.props[cellId].stars++;
            game.stats.branchesBuilt++;
            game.builtThisTurnInGroup[cell.industry] = true;
            sfx.build();

            if (game.mode === 'soviet' && game.props[cellId].stars === 5) {
                triggerSovietPoster('five_year_plan', player.name);
            }

            logEvent(`строит филиал компании ${cell.name}. Аренда возрастает!`, '#34d399', player);
            renderBoard();
            openCellModal(cell);
        }

        function sellBranch(cellId) {
            const cell = game.cells[cellId];
            const player = getCurrentPlayer();
            const prop = game.props[cellId];
            if (!prop || prop.owner !== player.id || prop.stars <= 0) return;

            if (game.mode === 'classic' || game.mode === 'retro' || game.mode === 'soviet' || (game.mode === 'draft' && game.draftSoldAnyBranch)) {
                const groupCells = game.cells.filter(c => c.industry === cell.industry);
                const maxStars = Math.max(...groupCells.map(c => game.props[c.id].stars));
                if (prop.stars < maxStars) return;
            }

            prop.stars--;
            if (game.mode === 'draft') game.draftSoldAnyBranch = true;
            const refundRate = game.mode === 'draft' ? 0.75 : 0.5;
            const gain = Math.floor(getBranchCost(cell) * refundRate);
            adjustMoney(player, gain);

            logEvent(`продаёт филиал «${cell.name}» за +${formatMoney(gain)}.`, '#fbbf24', player);
            renderBoard();
            openCellModal(cell);
        }

        function toggleMortgage(cellId) {
            const cell = game.cells[cellId];
            const player = getCurrentPlayer();
            const prop = game.props[cellId];
            if (!prop || prop.owner !== player.id || prop.stars > 0) return;

            if (prop.mortgageTurns === 0) {
                prop.mortgageTurns = GAME_MODES[game.mode].mortgageTurns;
                const gain = Math.floor(cell.price / 2);
                adjustMoney(player, gain);
                logEvent(`закладывает «${cell.name}» за +${formatMoney(gain)}.`, '#fbbf24', player);
            } else {
                const cost = Math.ceil((cell.price / 2) * 1.1);
                if (player.money < cost) return;
                prop.mortgageTurns = 0;
                adjustMoney(player, -cost);
                logEvent(`выкупает из залога «${cell.name}» за ${formatMoney(cost)}.`, '#34d399', player);
            }
            renderBoard();
            openCellModal(cell);
        }

});

