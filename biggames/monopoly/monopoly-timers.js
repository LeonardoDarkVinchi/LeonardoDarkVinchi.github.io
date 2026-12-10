// Monopoly — timers
// Исполняемые фрагменты общего runtime внутри iframe. См. README.md.

window.MonopolyModules.definePart("timers", function () {
        /**
         * ============================================================================
         * 10. ТАЙМЕРЫ ЭКОНОМИКИ И НАЛОГОВ MONOPOLY ONE
         * ============================================================================
         */
        function getEffectiveMinutes() {
            return Math.floor((game.matchSeconds * game.timeScale) / 60);
        }

        function getCurrentRentTaxPercent() {
            if (game.mode === 'retro') return 0;
            const mins = getEffectiveMinutes();
            const startMin = GAME_MODES[game.mode].rentTaxStartMin;
            if (mins < startMin) return 0;
            const steps = Math.floor((mins - startMin) / 10);
            return Math.min(99, 50 + steps * 15);
        }

        function getCurrentLapEffect() {
            const mins = getEffectiveMinutes();
            const cfg = GAME_MODES[game.mode];

            if (game.mode === 'retro') {
                if (mins >= 120) return -50000;
                if (mins >= 90) return -10000;
                if (mins >= 60) return -3500;
                return cfg.lapBonus;
            }

            return mins >= cfg.lapStopMin ? 0 : cfg.lapBonus;
        }

        function startMatchTimers() {
            clearInterval(game.clockInterval);
            game.clockInterval = setInterval(() => {
                if (game.phase === 'GAME_OVER') return;
                game.matchSeconds++;
                const effMin = getEffectiveMinutes();
                const mm = String(effMin).padStart(2, '0');
                const ss = String((game.matchSeconds * game.timeScale) % 60).padStart(2, '0');
                document.getElementById('hudClockBadge').textContent = `${mm}:${ss}`;

                const lapVal = getCurrentLapEffect();
                const lapEl = document.getElementById('hudLapBonus');
                if (lapVal > 0) {
                    lapEl.textContent = `+${formatMoney(lapVal)}`;
                    lapEl.className = 'text-emerald-400';
                } else if (lapVal === 0) {
                    lapEl.textContent = formatMoney(0);
                    lapEl.className = 'text-amber-400';
                } else {
                    lapEl.textContent = `${formatMoney(lapVal)}`;
                    lapEl.className = 'text-rose-400';
                }

                const taxPct = getCurrentRentTaxPercent();
                const taxEl = document.getElementById('hudRentTax');
                taxEl.textContent = `${taxPct}%`;
                taxEl.className = taxPct > 0 ? 'text-rose-400 font-extrabold' : 'text-slate-200';
            }, 1000);
        }

        function startTurnTimer() {
            clearInterval(game.turnInterval);
            game.turnTimer = GAME_MODES[game.mode].turnTimer;
            updatePlayersStack();

            game.turnInterval = setInterval(() => {
                if (game.phase === 'GAME_OVER' || game.phase === 'MOVING') return;
                if (game.phase === 'DEBT_RESOLUTION') {
                    // Во время погашения долга игрок сам выбирает, что продать или заложить
                    if (game.turnTimer > 1) {
                        game.turnTimer--;
                        const badge = document.getElementById('activeTurnTimerBadge');
                        if (badge) badge.textContent = game.turnTimer;
                    }
                    return;
                }
                game.turnTimer--;
                const badge = document.getElementById('activeTurnTimerBadge');
                if (badge) badge.textContent = game.turnTimer;

                if (game.turnTimer <= 0) {
                    clearInterval(game.turnInterval);
                    const p = getCurrentPlayer();
                    if (!p.isAI) {
                        logEvent(`Время хода игрока ${p.name} истекло!`, '#f87171', p);
                        if (game.phase === 'ROLL') rollDice();
                        else if (game.phase === 'BUY_OR_AUCTION') handleDeclinePurchase();
                        else if (game.phase === 'PORTAL') executePortalJump(Math.floor(Math.random() * 40));
                        else finishTurn();
                    }
                }
            }, 1000);
        }

});

