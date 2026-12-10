// Monopoly — analytics
// Исполняемые фрагменты общего runtime внутри iframe. См. README.md.

window.MonopolyModules.definePart("analytics", function () {
        document.getElementById('openAnalyticsBtn').onclick = openAnalyticsModal;

        function computeRollDangerStats(player) {
            if (!player || player.bankrupt) return { dangerPct: 0, expectedLoss: 0, worstCell: null, worstRent: 0 };
            // Распределение вероятностей броска 2d6 (из 36 комбинаций)
            const ways2d6 = { 2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 7: 6, 8: 5, 9: 4, 10: 3, 11: 2, 12: 1 };
            let dangerWays = 0;
            let weightedLoss = 0;
            let worstCell = null;
            let worstRent = 0;

            for (let steps = 2; steps <= 12; steps++) {
                const w = ways2d6[steps];
                const cid = (player.pos + steps) % 40;
                const cell = game.cells[cid];
                if (cell.type === 'firm') {
                    const prop = game.props[cid];
                    if (prop && prop.owner !== null && prop.owner !== player.id && prop.mortgageTurns === 0) {
                        const rent = calculateRent(cell);
                        dangerWays += w;
                        weightedLoss += (w / 36) * rent;
                        if (rent > worstRent) {
                            worstRent = rent;
                            worstCell = cell;
                        }
                    }
                } else if (cell.type === 'tax') {
                    dangerWays += w;
                    weightedLoss += (w / 36) * cell.amount;
                    if (cell.amount > worstRent) {
                        worstRent = cell.amount;
                        worstCell = cell;
                    }
                }
            }
            return {
                dangerPct: Math.round((dangerWays / 36) * 100),
                expectedLoss: Math.round(weightedLoss),
                worstCell,
                worstRent
            };
        }

        function openAnalyticsModal() {
            const human = game.players.find(p => !p.isAI) || getCurrentPlayer();
            const danger = computeRollDangerStats(human);

            const playersSummaryHtml = game.players.map(p => {
                const wealth = calculatePlayerTotalWealth(p);
                const ownedFirms = game.cells.filter(c => game.props[c.id]?.owner === p.id);
                const maxRent = ownedFirms.reduce((mx, c) => Math.max(mx, calculateRent(c)), 0);
                return `
                    <div class="p-2.5 rounded-lg bg-[#26292e] border ${p.bankrupt ? 'border-white/5 opacity-45' : 'border-white/10'} flex items-center justify-between gap-2">
                        <div class="flex items-center gap-2 min-w-0">
                            <span class="w-3 h-3 rounded-full shrink-0" style="background:${p.theme.solid}"></span>
                            <div class="min-w-0">
                                <div class="font-extrabold text-xs text-white truncate">${p.name} ${p.bankrupt ? '(Банкрот)' : ''}</div>
                                <div class="text-[10px] text-slate-400">Фирм: ${ownedFirms.length} • Макс. рента: <strong class="text-amber-300">${formatMoney(maxRent)}</strong></div>
                            </div>
                        </div>
                        <div class="text-right shrink-0">
                            <div class="font-black text-xs text-emerald-400">${formatMoney(wealth)}</div>
                            <div class="text-[10px] text-slate-400">Кэш: ${formatMoney(p.money)}</div>
                        </div>
                    </div>
                `;
            }).join('');

            const industriesHtml = Object.entries(INDUSTRIES).map(([indKey, indMeta]) => {
                const grp = game.cells.filter(c => c.industry === indKey);
                if (grp.length === 0) return '';
                const dots = grp.map(c => {
                    const pr = game.props[c.id];
                    const ow = pr.owner !== null ? game.players[pr.owner] : null;
                    const bg = ow ? ow.theme.solid : '#475569';
                    const starsTxt = pr.stars > 0 ? `★${pr.stars}` : (pr.mortgageTurns > 0 ? '🔒' : '');
                    return `
                        <span class="px-1.5 py-0.5 rounded text-[10px] font-bold text-white flex items-center gap-1" style="background:${bg}" title="${c.name}${ow ? ' — ' + ow.name : ' — Свободно'}">
                            <span class="truncate max-w-[68px]">${c.name}</span>
                            ${starsTxt ? `<span class="text-[9px] bg-black/30 px-1 rounded">${starsTxt}</span>` : ''}
                        </span>
                    `;
                }).join('');
                return `
                    <div class="flex flex-wrap items-center justify-between gap-1.5 p-2 rounded-lg bg-[#26292e] border border-white/5">
                        <div class="flex items-center gap-1.5 text-[11px] font-extrabold text-slate-200">
                            <span class="w-2.5 h-2.5 rounded-xs" style="background:${indMeta.color}"></span>
                            <span>${game.mode === 'soviet' ? indMeta.sovietName : indMeta.name}</span>
                        </div>
                        <div class="flex flex-wrap gap-1">${dots}</div>
                    </div>
                `;
            }).join('');

            openModal(`
                <div class="p-4 bg-[#26292e] font-extrabold text-base flex items-center justify-between">
                    <span>📊 Портфель активов и аналитика партии</span>
                    <button onclick="closeModal()" class="text-slate-400 hover:text-white">✕</button>
                </div>
                <div class="p-4 bg-[#1e2125] space-y-3.5 max-h-[75vh] overflow-y-auto text-xs">
                    <!-- Калькулятор риска следующего броска -->
                    <div class="p-3 rounded-xl bg-gradient-to-r from-slate-900 to-indigo-950/70 border border-indigo-400/40 flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <div class="text-[10px] font-black uppercase tracking-wider text-indigo-300">🎲 Риск следующего броска (${human.name})</div>
                            <div class="text-xs text-slate-200 mt-0.5">
                                Шанс попасть на платное поле: <strong class="${danger.dangerPct >= 45 ? 'text-rose-400' : 'text-amber-300'}">${danger.dangerPct}%</strong> • Ожидаемый расход: <strong>${formatMoney(danger.expectedLoss)}</strong>
                            </div>
                        </div>
                        ${danger.worstCell ? `
                            <div class="px-2.5 py-1.5 rounded-lg bg-rose-950/70 border border-rose-500/40 text-right">
                                <div class="text-[9px] text-rose-300 uppercase font-bold">Главная угроза впереди</div>
                                <div class="font-extrabold text-white">${danger.worstCell.name} (-${formatMoney(danger.worstRent)})</div>
                            </div>
                        ` : `<span class="text-emerald-400 font-bold">Впереди безопасный сектор ✓</span>`}
                    </div>

                    <!-- Капитал игроков -->
                    <div class="space-y-1.5">
                        <div class="text-[10px] font-black uppercase tracking-wider text-slate-400">Чистый капитал участников</div>
                        ${playersSummaryHtml}
                    </div>

                    <!-- Карта отраслей -->
                    <div class="space-y-1.5">
                        <div class="text-[10px] font-black uppercase tracking-wider text-slate-400">Распределение отраслей и монополий</div>
                        ${industriesHtml}
                    </div>
                </div>
            `);
        }

});

