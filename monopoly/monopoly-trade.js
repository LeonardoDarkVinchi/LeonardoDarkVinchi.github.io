// Monopoly — trade
// Исполняемые фрагменты общего runtime внутри iframe. См. README.md.

window.MonopolyModules.definePart("trade", function () {
        document.getElementById('openTradeBtn').onclick = () => {
            const me = getCurrentPlayer();
            if (!me || me.isAI || me.bankrupt || !['ROLL', 'END_TURN', 'BUY_OR_AUCTION'].includes(game.phase)) return;
            const partners = game.players.filter(p => !p.bankrupt && p.id !== me.id);
            if (partners.length === 0) return;

            let partnerId = partners[0].id;
            let mySelectedProps = new Set();
            let theirSelectedProps = new Set();
            let myCashOffer = 0;
            let theirCashOffer = 0;

            const calcAssetValue = (cellIds, cash) => {
                let sum = cash;
                cellIds.forEach(cid => {
                    const c = game.cells[cid];
                    const p = game.props[cid];
                    sum += (p.mortgageTurns > 0 ? Math.floor(c.price / 2) : c.price) + p.stars * getBranchCost(c);
                });
                return sum;
            };

            const renderTradeModal = () => {
                const partner = game.players[partnerId];
                const isIndustryFreeOfStars = (ind) => game.cells.filter(x => x.industry === ind).every(x => game.props[x.id].stars === 0);
                const myProps = game.cells.filter(c => game.props[c.id]?.owner === me.id && isIndustryFreeOfStars(c.industry) && (game.mode !== 'retro' || game.props[c.id].mortgageTurns === 0));
                const theirProps = game.cells.filter(c => game.props[c.id]?.owner === partner.id && isIndustryFreeOfStars(c.industry) && (game.mode !== 'retro' || game.props[c.id].mortgageTurns === 0));

                const myTotal = calcAssetValue(mySelectedProps, myCashOffer);
                const theirTotal = calcAssetValue(theirSelectedProps, theirCashOffer);

                const maxSide = Math.max(myTotal, theirTotal);
                const minSide = Math.min(myTotal, theirTotal);
                const diffRatio = maxSide > 0 ? ((maxSide - minSide) / maxSide) * 100 : 0;
                const isBalanced = maxSide > 0 && diffRatio <= 50;

                openModal(`
                    <div class="p-4 bg-[#26292e] font-extrabold text-base flex justify-between items-center">
                        <span>🤝 Предложить договор</span>
                        <button onclick="closeModal()" class="text-slate-400 hover:text-white">✕</button>
                    </div>
                    <div class="p-4 space-y-3 text-xs">
                        <div class="flex items-center justify-between bg-[#26292e] p-2 rounded-lg">
                            <span>Партнёр по сделке:</span>
                            <select id="tradePartnerSel" class="bg-[#363a40] text-white font-bold px-2.5 py-1 rounded">
                                ${partners.map(p => `<option value="${p.id}" ${p.id === partnerId ? 'selected' : ''}>${p.name} (${formatMoney(p.money)})</option>`).join('')}
                            </select>
                        </div>

                        <div class="grid grid-cols-2 gap-3">
                            <div class="bg-[#26292e] p-2.5 rounded-lg space-y-2">
                                <div class="font-bold text-emerald-400">Вы отдаёте (${formatMoney(myTotal)})</div>
                                <input id="myCashInp" type="number" min="0" max="${me.money}" step="100" value="${myCashOffer}" class="w-full bg-[#363a40] px-2 py-1 rounded text-white font-bold" placeholder="Наличные">
                                <div class="max-h-32 overflow-y-auto space-y-1">
                                    ${myProps.map(c => `
                                        <label class="flex items-center gap-1.5 cursor-pointer p-1 rounded hover:bg-white/5">
                                            <input type="checkbox" data-side="my" value="${c.id}" ${mySelectedProps.has(c.id) ? 'checked' : ''}>
                                            <span class="w-2.5 h-2.5 rounded-xs" style="background:${INDUSTRIES[c.industry].color}"></span>
                                            <span class="truncate">${c.name}</span>
                                        </label>
                                    `).join('') || '<div class="text-slate-500">Нет доступных полей</div>'}
                                </div>
                            </div>

                            <div class="bg-[#26292e] p-2.5 rounded-lg space-y-2">
                                <div class="font-bold text-sky-400">Вы получаете (${formatMoney(theirTotal)})</div>
                                <input id="theirCashInp" type="number" min="0" max="${partner.money}" step="100" value="${theirCashOffer}" class="w-full bg-[#363a40] px-2 py-1 rounded text-white font-bold" placeholder="Наличные">
                                <div class="max-h-32 overflow-y-auto space-y-1">
                                    ${theirProps.map(c => `
                                        <label class="flex items-center gap-1.5 cursor-pointer p-1 rounded hover:bg-white/5">
                                            <input type="checkbox" data-side="their" value="${c.id}" ${theirSelectedProps.has(c.id) ? 'checked' : ''}>
                                            <span class="w-2.5 h-2.5 rounded-xs" style="background:${INDUSTRIES[c.industry].color}"></span>
                                            <span class="truncate">${c.name}</span>
                                        </label>
                                    `).join('') || '<div class="text-slate-500">Нет доступных полей</div>'}
                                </div>
                            </div>
                        </div>

                        <div class="p-2.5 rounded-lg text-center font-semibold ${isBalanced ? 'bg-emerald-950/70 text-emerald-300 border border-emerald-700/50' : 'bg-rose-950/70 text-rose-300 border border-rose-700/50'}">
                            Разница оценки активов: ${Math.round(diffRatio)}% (по правилам M1 допускается не более 50%)
                        </div>

                        <button id="sendTradeBtn" ${!isBalanced ? 'disabled' : ''} class="w-full py-2.5 rounded-lg font-extrabold ${isBalanced ? 'bg-[#f5b041] hover:bg-amber-500 text-slate-950' : 'bg-slate-700 text-slate-500 cursor-not-allowed'}">
                            Отправить предложение
                        </button>
                    </div>
                `);

                document.getElementById('tradePartnerSel').onchange = (e) => {
                    partnerId = parseInt(e.target.value, 10);
                    theirSelectedProps.clear();
                    theirCashOffer = 0;
                    renderTradeModal();
                };
                document.getElementById('myCashInp').onchange = (e) => {
                    myCashOffer = Math.max(0, Math.min(me.money, parseInt(e.target.value, 10) || 0));
                    renderTradeModal();
                };
                document.getElementById('theirCashInp').onchange = (e) => {
                    theirCashOffer = Math.max(0, Math.min(partner.money, parseInt(e.target.value, 10) || 0));
                    renderTradeModal();
                };
                document.querySelectorAll('#modalBox input[type="checkbox"]').forEach(cb => {
                    cb.onchange = () => {
                        const cid = parseInt(cb.value, 10);
                        const set = cb.dataset.side === 'my' ? mySelectedProps : theirSelectedProps;
                        if (cb.checked) set.add(cid); else set.delete(cid);
                        renderTradeModal();
                    };
                });

                let tradeSubmitted = false;
                const sendBtn = document.getElementById('sendTradeBtn');
                if (sendBtn) {
                    sendBtn.onclick = () => {
                        if (tradeSubmitted || !isBalanced) return;
                        tradeSubmitted = true;
                        sendBtn.disabled = true;

                        // Бот охотнее соглашается, если сделка даёт ему монополию
                        const partnerGetsMono = Array.from(mySelectedProps).some(cid => {
                            const ind = game.cells[cid].industry;
                            const grp = game.cells.filter(x => x.industry === ind);
                            return grp.every(x => game.props[x.id].owner === partner.id || mySelectedProps.has(x.id));
                        });
                        const tolerance = partnerGetsMono ? 1.25 : 1.12;
                        const accepts = theirTotal <= myTotal * tolerance;
                        closeModal();
                        if (accepts) {
                            sfx.tradeOffer();
                            adjustMoney(me, theirCashOffer - myCashOffer);
                            adjustMoney(partner, myCashOffer - theirCashOffer);
                            mySelectedProps.forEach(cid => { game.props[cid].owner = partner.id; });
                            theirSelectedProps.forEach(cid => { game.props[cid].owner = me.id; });
                            if (!me.isAI) {
                                Array.from(theirSelectedProps).forEach(cid => {
                                    if (hasFullIndustry(me.id, game.cells[cid].industry)) unlockAchievement('first_monopoly');
                                });
                            }
                            logEvent(`заключает успешный договор с игроком ${partner.name}!`, '#34d399', me);
                            renderBoard();
                            updateAllHUD();
                        } else {
                            logEvent(`отклоняет предложение договора от ${me.name}.`, '#f87171', partner);
                        }
                    };
                }
            };

            renderTradeModal();
        };

});

window.MonopolyModules.definePart("bot-trade", function () {
        function tryBotProposeTrade(bot) {
            if (!bot || !bot.isAI || bot.bankrupt) return false;
            if ((game.lastTradeRoundByBot[bot.id] || 0) + 3 > game.round) return false;
            const human = game.players.find(p => !p.isAI && !p.bankrupt);
            if (!human) return false;

            const isIndustryFree = (ind) => game.cells.filter(x => x.industry === ind).every(x => game.props[x.id].stars === 0);

            // Ищем отрасль, где боту не хватает 1 фирмы, и она есть у игрока
            let wantedCell = null;
            for (const indKey of Object.keys(INDUSTRIES)) {
                if (!isIndustryFree(indKey)) continue;
                const grp = game.cells.filter(c => c.industry === indKey);
                const botOwned = grp.filter(c => game.props[c.id].owner === bot.id);
                const humanOwned = grp.filter(c => game.props[c.id].owner === human.id);
                if (botOwned.length === grp.length - 1 && humanOwned.length === 1) {
                    wantedCell = humanOwned[0];
                    break;
                }
            }
            if (!wantedCell) return false;

            // Ищем фирму бота, которую он может отдать взамен (желательно нужную игроку)
            const botCandidates = game.cells.filter(c =>
                game.props[c.id]?.owner === bot.id &&
                c.industry !== wantedCell.industry &&
                isIndustryFree(c.industry)
            );
            if (botCandidates.length === 0) return false;

            botCandidates.sort((a, b) => Math.abs(a.price - wantedCell.price) - Math.abs(b.price - wantedCell.price));
            const offeredCell = botCandidates[0];
            const diff = wantedCell.price - offeredCell.price;
            const botCash = diff > 0 ? Math.min(bot.money - 800, diff) : 0;
            const humanCash = diff < 0 ? Math.min(human.money, Math.abs(diff)) : 0;

            const botVal = offeredCell.price + Math.max(0, botCash);
            const humanVal = wantedCell.price + Math.max(0, humanCash);
            const maxV = Math.max(botVal, humanVal);
            const minV = Math.min(botVal, humanVal);
            if (maxV <= 0 || ((maxV - minV) / maxV) > 0.45) return false;

            game.lastTradeRoundByBot[bot.id] = game.round;
            sfx.tradeOffer();
            openModal(`
                <div class="p-4 bg-indigo-600 text-white font-extrabold text-base flex items-center justify-between">
                    <span>🤝 Входящий договор от ${bot.name}</span>
                    <button id="declineIncomingTradeX" class="text-white/80 hover:text-white">✕</button>
                </div>
                <div class="p-4 space-y-3 text-xs">
                    <p class="text-slate-300">Игрок <strong style="color:${bot.theme.solid}">${bot.name}</strong> предлагает взаимовыгодный обмен активами:</p>
                    <div class="grid grid-cols-2 gap-2.5">
                        <div class="p-3 rounded-lg bg-[#26292e] border border-emerald-500/40">
                            <div class="text-[10px] uppercase font-bold text-emerald-400 mb-1">Вы получаете</div>
                            <div class="font-extrabold text-sm text-white">${offeredCell.name}</div>
                            ${botCash > 0 ? `<div class="text-emerald-300 font-bold mt-1">+ ${formatMoney(botCash)}</div>` : ''}
                        </div>
                        <div class="p-3 rounded-lg bg-[#26292e] border border-rose-500/40">
                            <div class="text-[10px] uppercase font-bold text-rose-400 mb-1">Вы отдаёте</div>
                            <div class="font-extrabold text-sm text-white">${wantedCell.name}</div>
                            ${humanCash > 0 ? `<div class="text-rose-300 font-bold mt-1">+ ${formatMoney(humanCash)}</div>` : ''}
                        </div>
                    </div>
                    <div class="flex gap-2 pt-1">
                        <button id="acceptIncomingTradeBtn" class="flex-1 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold">
                            ✓ Принять договор
                        </button>
                        <button id="declineIncomingTradeBtn" class="flex-1 py-2.5 rounded-lg bg-slate-600 hover:bg-slate-500 text-white font-bold">
                            ✕ Отклонить
                        </button>
                    </div>
                </div>
            `);

            const declineFn = () => {
                closeModal();
                logEvent(`отклоняет входящий договор от ${bot.name}.`, '#94a3b8', human);
                finishTurn();
            };
            document.getElementById('declineIncomingTradeX').onclick = declineFn;
            document.getElementById('declineIncomingTradeBtn').onclick = declineFn;
            document.getElementById('acceptIncomingTradeBtn').onclick = () => {
                closeModal();
                adjustMoney(human, botCash - humanCash);
                adjustMoney(bot, humanCash - botCash);
                game.props[offeredCell.id].owner = human.id;
                game.props[wantedCell.id].owner = bot.id;
                if (hasFullIndustry(human.id, offeredCell.industry)) unlockAchievement('first_monopoly');
                logEvent(`принимает договор от ${bot.name} (${offeredCell.name} ⇄ ${wantedCell.name})!`, '#34d399', human);
                renderBoard();
                updateAllHUD();
                finishTurn();
            };
            return true;
        }

});

