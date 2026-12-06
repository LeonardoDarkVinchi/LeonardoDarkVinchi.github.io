// Monopoly — auction
// Исполняемые фрагменты общего runtime внутри iframe. См. README.md.

window.MonopolyModules.definePart("auction-purchase", function () {
        /**
         * ============================================================================
         * 14. ПОКУПКА, АУКЦИОН, ТЮРЬМА/ОБХСС И ЗАВЕРШЕНИЕ МАТЧА (РАНГ + КЕЙС)
         * ============================================================================
         */
        function handleBuyProperty() {
            if (game.phase !== 'BUY_OR_AUCTION') return;
            const player = getCurrentPlayer();
            const cell = game.cells[game.pendingCellId];
            if (player.money < cell.price) return;

            adjustMoney(player, -cell.price);
            game.props[cell.id].owner = player.id;
            game.stats.firmsBought++;
            logEvent(`приобретает «${cell.name}» за ${formatMoney(cell.price)}.`, '#34d399', player);

            if (!player.isAI && hasFullIndustry(player.id, cell.industry)) unlockAchievement('first_monopoly');
            if (game.mode === 'soviet' && hasFullIndustry(player.id, cell.industry)) {
                triggerSovietPoster('five_year_plan', player.name);
            }

            game.pendingCellId = null;
            renderBoard();
            finalizeStepOrM1(player, game.nextPhaseAfterBuy, game.pendingM1Bonus);
        }

        function handleDeclinePurchase() {
            if (game.phase !== 'BUY_OR_AUCTION') return;
            const player = getCurrentPlayer();
            const cell = game.cells[game.pendingCellId];

            if (game.mode === 'retro') {
                logEvent(`отказывается от покупки «${cell.name}» (в Ретро аукционы отключены).`, '#94a3b8', player);
                game.pendingCellId = null;
                finalizeStepOrM1(player, game.nextPhaseAfterBuy, game.pendingM1Bonus);
                return;
            }

            logEvent(`выставляет «${cell.name}» на аукцион!`, '#f5b041', player);
            startAuctionModal(cell, Math.floor(cell.price * 0.5), false);
        }

        function startAuctionModal(cell, startBid, isMortgagedAuction) {
            let currentBid = startBid;
            let highestBidder = null;
            let auctionFinished = false;
            let botBidTimeout = null;
            const bidders = game.players.filter(p => !p.bankrupt);
            const skinObj = cell.skinId ? SKIN_CATALOG.find(s => s.id === cell.skinId) : null;
            const logoMarkup = skinObj ? skinObj.logoHtml : getBrandSvg(cell.brand);

            const getBotMaxBid = (bot) => {
                const pers = BOT_PERSONALITIES[bot.personality || 'banker'];
                const groupCells = game.cells.filter(c => c.industry === cell.industry);
                const ownedInGroup = groupCells.filter(c => game.props[c.id].owner === bot.id).length;
                const completesMono = (ownedInGroup + 1) === groupCells.length;
                const mult = completesMono ? Math.max(1.35, pers.aucMult + 0.15) : pers.aucMult;
                return Math.min(bot.money - 200, Math.floor(cell.price * mult));
            };

            const renderAuction = () => {
                if (auctionFinished) return;
                const activeCur = getCurrentPlayer();
                const human = (!activeCur.isAI && !activeCur.bankrupt ? activeCur : bidders.find(p => !p.isAI && p.money >= currentBid + 100 && highestBidder?.id !== p.id)) || bidders.find(p => !p.isAI);
                const canHumanBid = human && human.money >= currentBid + 100 && highestBidder?.id !== human.id;

                openModal(`
                    <div class="p-4 bg-[#f5b041] text-slate-950 font-extrabold text-lg flex items-center justify-between">
                        <span>🔨 Аукцион: ${cell.name}</span>
                        <span class="text-xs bg-black/15 px-2 py-1 rounded">Номинал: ${formatMoney(cell.price)}</span>
                    </div>
                    <div class="p-5 space-y-4">
                        <div class="flex items-center justify-center p-4 bg-white rounded-lg">
                            ${logoMarkup}
                        </div>
                        <div class="bg-[#26292e] p-3.5 rounded-lg flex items-center justify-between">
                            <div>
                                <div class="text-xs text-slate-400">Текущая ставка</div>
                                <div class="text-2xl font-black text-[#f5b041]">${formatMoney(currentBid)}</div>
                            </div>
                            <div class="text-right">
                                <div class="text-xs text-slate-400">Лидер торгов</div>
                                <div class="text-sm font-bold" style="color:${highestBidder ? highestBidder.theme.solid : '#ffffff'}">${highestBidder ? highestBidder.name : 'Нет ставок'}</div>
                            </div>
                        </div>
                        <div class="flex gap-2">
                            ${human ? `
                                <button id="aucBidBtn" ${!canHumanBid ? 'disabled' : ''} class="flex-1 py-3 rounded-lg font-extrabold text-sm ${canHumanBid ? 'bg-emerald-600 hover:bg-emerald-500 text-white' : 'bg-slate-700 text-slate-500 cursor-not-allowed'}">
                                    Поставить ${formatMoney(currentBid + 100)}
                                </button>
                            ` : ''}
                            <button id="aucFinishBtn" class="flex-1 py-3 rounded-lg bg-slate-600 hover:bg-slate-500 font-bold text-sm text-white">
                                ${highestBidder ? 'Завершить торги' : 'Закрыть без ставок'}
                            </button>
                        </div>
                    </div>
                `);

                const bidBtn = document.getElementById('aucBidBtn');
                if (bidBtn) {
                    bidBtn.onclick = () => {
                        if (auctionFinished || !canHumanBid) return;
                        currentBid += 100;
                        highestBidder = human;
                        sfx.bid();
                        renderAuction();
                        scheduleBotBids();
                    };
                }
                document.getElementById('aucFinishBtn').onclick = finishAuction;
            };

            const scheduleBotBids = () => {
                clearTimeout(botBidTimeout);
                botBidTimeout = setTimeout(() => {
                    if (auctionFinished) return;
                    let raised = false;
                    for (const bot of bidders) {
                        if (!bot.isAI || bot.id === highestBidder?.id) continue;
                        if (currentBid + 100 <= getBotMaxBid(bot)) {
                            currentBid += 100;
                            highestBidder = bot;
                            sfx.bid();
                            raised = true;
                            break;
                        }
                    }
                    renderAuction();
                    if (raised) {
                        scheduleBotBids();
                    } else if (!bidders.some(b => !b.isAI)) {
                        setTimeout(finishAuction, 450);
                    }
                }, 420);
            };

            const finishAuction = () => {
                if (auctionFinished) return;
                auctionFinished = true;
                clearTimeout(botBidTimeout);
                closeModal();
                if (highestBidder) {
                    adjustMoney(highestBidder, -currentBid);
                    game.props[cell.id].owner = highestBidder.id;
                    if (isMortgagedAuction) game.props[cell.id].mortgageTurns = 0;
                    else game.stats.firmsBought++;
                    if (!highestBidder.isAI) {
                        unlockAchievement('auction_shark');
                        if (hasFullIndustry(highestBidder.id, cell.industry)) unlockAchievement('first_monopoly');
                    }
                    logEvent(`побеждает в аукционе за «${cell.name}» со ставкой ${formatMoney(currentBid)}!`, '#34d399', highestBidder);
                } else if (isMortgagedAuction) {
                    game.props[cell.id].owner = null;
                    game.props[cell.id].mortgageTurns = 0;
                    logEvent(`никто не выкупил заложенную «${cell.name}» — поле освобождено.`, '#94a3b8');
                }
                renderBoard();
                if (game.phase === 'BUY_OR_AUCTION') {
                    const p = getCurrentPlayer();
                    game.pendingCellId = null;
                    finalizeStepOrM1(p, game.nextPhaseAfterBuy, game.pendingM1Bonus);
                } else {
                    updateAllHUD();
                }
            };

            renderAuction();
            scheduleBotBids();
        }

});

