// Monopoly — credit
// Исполняемые фрагменты общего runtime внутри iframe. См. README.md.

window.MonopolyModules.definePart("credit", function () {
        document.getElementById('openCreditBtn').onclick = () => {
            const p = getCurrentPlayer();
            if (!p || p.isAI || p.bankrupt || !['ROLL', 'END_TURN', 'BUY_OR_AUCTION'].includes(game.phase)) return;

            const isSoviet = game.mode === 'soviet';
            const minRound = (game.mode === 'fast' || game.mode === 'draft') ? 10 : 1;
            const canTake = !p.credit && p.creditCooldown <= 0 && game.round >= minRound;
            const canRepayEarly = p.credit && p.money >= p.credit.repayAmount && game.mode !== 'retro';
            const repayVal = isSoviet ? 5200 : 6000;

            openModal(`
                <div class="p-4 bg-[#26292e] font-extrabold text-base flex justify-between items-center">
                    <span>💳 ${isSoviet ? 'Касса взаимопомощи СССР' : 'Банковский кредит'}</span>
                    <button onclick="closeModal()" class="text-slate-400 hover:text-white">✕</button>
                </div>
                <div class="p-5 space-y-4 text-sm">
                    <p class="text-slate-300 text-xs leading-relaxed">
                        ${isSoviet
                            ? `Вы можете получить льготную ссуду <strong>5,000 руб.</strong> на 15 раундов. Через 15 раундов спишется <strong>5,200 руб.</strong>`
                            : `Вы можете взять в банке <strong>5,000k</strong> на 15 раундов. По истечении 15 раундов с вашего счёта автоматически спишется <strong>6,000k</strong>.`}
                    </p>
                    ${p.credit ? `
                        <div class="p-3 rounded-lg bg-amber-500/15 border border-amber-500/40 text-xs space-y-1">
                            <div class="font-bold text-amber-300">Активная ссуда: ${formatMoney(p.credit.repayAmount)}</div>
                            <div>Осталось раундов до списания: <strong>${p.credit.roundsLeft}</strong></div>
                        </div>
                        <button id="repayCreditBtn" ${!canRepayEarly ? 'disabled' : ''} class="w-full py-2.5 rounded-lg font-bold text-xs ${canRepayEarly ? 'bg-emerald-600 hover:bg-emerald-500 text-white' : 'bg-slate-700 text-slate-500 cursor-not-allowed'}">
                            Погасить досрочно (${formatMoney(p.credit.repayAmount)})
                        </button>
                    ` : `
                        ${game.round < minRound ? `<div class="text-xs text-amber-400">Доступно после ${minRound}-го раунда (сейчас ${game.round}).</div>` : ''}
                        ${p.creditCooldown > 0 ? `<div class="text-xs text-amber-400">Повторно доступно через ${p.creditCooldown} раунд(а).</div>` : ''}
                        <button id="takeCreditBtn" ${!canTake ? 'disabled' : ''} class="w-full py-3 rounded-lg font-extrabold text-xs ${canTake ? 'bg-[#f5b041] hover:bg-amber-500 text-slate-950' : 'bg-slate-700 text-slate-500 cursor-not-allowed'}">
                            Получить ${formatMoney(5000)} на 15 раундов
                        </button>
                    `}
                </div>
            `);

            const takeBtn = document.getElementById('takeCreditBtn');
            if (takeBtn) {
                takeBtn.onclick = () => {
                    p.credit = { roundsLeft: 15, repayAmount: repayVal };
                    adjustMoney(p, 5000);
                    logEvent(`берёт ${isSoviet ? 'ссуду в Кассе взаимопомощи' : 'кредит в Банке'} ${formatMoney(5000)} на 15 раундов.`, '#38bdf8', p);
                    closeModal();
                    updateAllHUD();
                };
            }
            const repayBtn = document.getElementById('repayCreditBtn');
            if (repayBtn) {
                repayBtn.onclick = () => {
                    const amt = p.credit.repayAmount;
                    p.credit = null;
                    p.creditCooldown = 3;
                    adjustMoney(p, -amt);
                    logEvent(`досрочно погашает задолженность (${formatMoney(amt)}).`, '#34d399', p);
                    closeModal();
                    updateAllHUD();
                };
            }
        };

});

