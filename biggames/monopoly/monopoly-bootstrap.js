// Monopoly — bootstrap
// Исполняемые фрагменты общего runtime внутри iframe. См. README.md.

window.MonopolyModules.definePart("bootstrap", function () {
        // Горячие клавиши для быстрого управления в матче (регистрируются один раз)
        document.addEventListener('keydown', (e) => {
            const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
            if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
            const gameScreen = document.getElementById('gameScreen');
            if (!gameScreen || gameScreen.classList.contains('hidden')) return;

            const modalOpen = !document.getElementById('modalBackdrop').classList.contains('hidden');
            if (e.key === 'Escape' && modalOpen && game.phase !== 'DEBT_RESOLUTION') {
                closeModal();
                return;
            }
            if (modalOpen) return;

            const p = getCurrentPlayer();
            if (!p || p.isAI) return;

            if (e.code === 'Space' || e.key === 'Enter') {
                if (game.phase === 'ROLL') { e.preventDefault(); rollDice(); }
                else if (game.phase === 'END_TURN') { e.preventDefault(); finishTurn(); }
            } else if (e.code === 'KeyB' && game.phase === 'BUY_OR_AUCTION') {
                handleBuyProperty();
            } else if (e.code === 'KeyA' && game.phase === 'BUY_OR_AUCTION') {
                handleDeclinePurchase();
            } else if (e.code === 'KeyT') {
                document.getElementById('openTradeBtn').click();
            } else if (e.code === 'KeyC') {
                document.getElementById('openCreditBtn').click();
            } else if (e.code === 'KeyP') {
                openAnalyticsModal();
            }
        });

        renderLobby();
});

window.MonopolyModules.definePart("host-integration", function () {

        // Integration only: no modifications to the original game functions.
        (() => {
            const options = window.__monopolyConfig || {};
            if ([2,3,4].includes(Number(options.playerCount))) lobbyState.playerCount = Number(options.playerCount);
            if ([1,15,45].includes(Number(options.timeScale))) {
                lobbyState.timeScale = Number(options.timeScale);
                document.getElementById('timeScaleSelect').value = String(lobbyState.timeScale);
            }
            renderLobby();
            const exit = () => {
                if (window.frameElement) window.frameElement.dispatchEvent(new Event('monopoly-host-exit'));
            };
            document.getElementById('monopolyHostExitBtn').onclick = exit;
            document.addEventListener('keydown', (event) => {
                if (event.key === 'Escape' && !document.getElementById('lobbyScreen').classList.contains('hidden') && document.getElementById('modalBackdrop').classList.contains('hidden') && !['INPUT','TEXTAREA','SELECT'].includes(event.target?.tagName)) {
                    event.preventDefault(); exit();
                }
            });
            window.__monopolyDispose = () => {
                if (!document.getElementById('gameScreen').classList.contains('hidden') && game.phase !== 'GAME_OVER') saveActiveMatch();
                clearInterval(game.turnInterval); clearInterval(game.clockInterval); clearInterval(game.selectInterval);
                sfx.stopAnthem();
                if (sfx.ctx && sfx.ctx.state !== 'closed') { try { sfx.ctx.close().catch(() => {}); } catch (_) {} }
            };
        })();
});

