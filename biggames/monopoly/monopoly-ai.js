// Monopoly — ai
// Исполняемые фрагменты общего runtime внутри iframe. См. README.md.

window.MonopolyModules.definePart("ai", function () {
        /**
         * ============================================================================
         * 17. ИНТЕЛЛЕКТ БОТОВ (ИИ) И ОБНОВЛЕНИЕ HUD (ЯРКИЙ ЦВЕТ ИГРОКА И РАНГ)
         * ============================================================================
         */
        function scheduleAI() {
            const p = getCurrentPlayer();
            if (!p || !p.isAI || p.bankrupt || game.phase === 'GAME_OVER') return;

            if (game.phase === 'ROLL') {
                setTimeout(() => {
                    if (getCurrentPlayer().id !== p.id || game.phase !== 'ROLL') return;
                    if (p.inJail && p.money >= 2500 && game.round > 10) {
                        payJailBail();
                    }
                    rollDice();
                }, 850);
            } else if (game.phase === 'END_TURN') {
                setTimeout(() => {
                    if (getCurrentPlayer().id !== p.id || game.phase !== 'END_TURN') return;
                    aiManageAssets(p);
                    if (tryBotProposeTrade(p)) return;
                    finishTurn();
                }, 750);
            }
        }

        function aiDecideBuyOrAuction(player, cell) {
            if (game.phase !== 'BUY_OR_AUCTION' || getCurrentPlayer().id !== player.id) return;
            const pers = BOT_PERSONALITIES[player.personality || 'banker'];
            const groupCells = game.cells.filter(c => c.industry === cell.industry);
            const myInGroup = groupCells.filter(c => game.props[c.id].owner === player.id).length;
            const completes = (myInGroup + 1) === groupCells.length;

            if (player.money >= cell.price && (player.money - cell.price >= pers.buyReserve || completes)) {
                handleBuyProperty();
            } else {
                handleDeclinePurchase();
            }
        }

        function aiManageAssets(player) {
            const pers = BOT_PERSONALITIES[player.personality || 'banker'];
            game.cells.forEach(c => {
                const prop = game.props[c.id];
                if (prop && prop.owner === player.id && prop.mortgageTurns > 0) {
                    const cost = Math.ceil((c.price / 2) * 1.1);
                    if (player.money - cost >= pers.buildReserve) toggleMortgage(c.id);
                }
            });

            let built = true;
            while (built) {
                built = false;
                for (const c of game.cells) {
                    if (canBuildBranch(player.id, c) && player.money - getBranchCost(c) >= pers.buildReserve) {
                        buildBranch(c.id);
                        built = true;
                    }
                }
            }
        }

});

