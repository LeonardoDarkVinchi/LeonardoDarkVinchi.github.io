// Monopoly — saves
// Исполняемые фрагменты общего runtime внутри iframe. См. README.md.

window.MonopolyModules.definePart("match-saves", function () {
        function saveActiveMatch() {
            if (game.phase === 'GAME_OVER' || !game.players || game.players.length === 0) return;
            try {
                const snapshot = {
                    mode: game.mode,
                    skin: game.skin,
                    timeScale: game.timeScale,
                    cells: game.cells,
                    players: game.players,
                    currentIdx: game.currentIdx,
                    round: game.round,
                    phase: 'ROLL',
                    dice: game.dice,
                    doublesStreak: 0,
                    props: game.props,
                    builtThisTurnInGroup: game.builtThisTurnInGroup,
                    draftSoldAnyBranch: game.draftSoldAnyBranch,
                    matchSeconds: game.matchSeconds,
                    jackpotPool: game.jackpotPool,
                    stats: game.stats,
                    savedAt: Date.now()
                };
                localStorage.setItem(ACTIVE_MATCH_STORAGE_KEY, JSON.stringify(snapshot));
            } catch (e) {}
        }

        function clearSavedMatch() {
            try { localStorage.removeItem(ACTIVE_MATCH_STORAGE_KEY); } catch (e) {}
            updateSavedMatchBanner();
        }

        function loadSavedMatchSnapshot() {
            try {
                const raw = localStorage.getItem(ACTIVE_MATCH_STORAGE_KEY);
                if (!raw) return null;
                const parsed = JSON.parse(raw);
                if (parsed && Array.isArray(parsed.players) && Array.isArray(parsed.cells) && parsed.cells.length === 40) {
                    return parsed;
                }
            } catch (e) {}
            return null;
        }

        function updateSavedMatchBanner() {
            const box = document.getElementById('resumeSavedMatchBox');
            const info = document.getElementById('resumeSavedMatchInfo');
            if (!box || !info) return;
            const snap = loadSavedMatchSnapshot();
            if (!snap) {
                box.classList.add('hidden');
                return;
            }
            const modeCfg = GAME_MODES[snap.mode] || GAME_MODES.classic;
            const human = snap.players.find(p => !p.isAI) || snap.players[0];
            box.classList.remove('hidden');
            info.textContent = `Режим: «${modeCfg.name}» • Раунд ${snap.round} • Баланс ${human.name}: ${Number(human.money).toLocaleString('en-US')}${modeCfg.currency}`;
        }

        function resumeSavedMatch() {
            const snap = loadSavedMatchSnapshot();
            if (!snap) return;
            sfx.init();
            sfx.chance();

            game.mode = snap.mode;
            game.skin = snap.skin;
            game.timeScale = snap.timeScale || 1;
            game.cells = snap.cells;
            game.players = snap.players;
            game.currentIdx = snap.currentIdx || 0;
            game.round = snap.round || 1;
            game.phase = 'ROLL';
            game.dice = snap.dice || [1, 1, null];
            game.doublesStreak = 0;
            game.props = snap.props;
            game.builtThisTurnInGroup = snap.builtThisTurnInGroup || {};
            game.draftSoldAnyBranch = !!snap.draftSoldAnyBranch;
            game.matchSeconds = snap.matchSeconds || 0;
            game.jackpotPool = snap.jackpotPool || 2000;
            game.debtPlayerId = null;
            game.debtResumeCallback = null;
            game.pendingRentCredit = null;
            game.debtQueue = [];
            game.lastTradeRoundByBot = {};
            game.debtQueue = [];
            game.lastTradeRoundByBot = {};
            game.stats = snap.stats || {
                totalRentTurnover: 0,
                rentCollectedByPlayer: {},
                rentPaidByPlayer: {},
                branchesBuilt: 0,
                firmsBought: 0,
                taxesPaid: 0
            };

            ['die1Scene', 'die2Scene', 'die3Scene'].forEach(id => {
                const el = document.getElementById(id);
                el.className = `dice-scene skin-${game.skin}${id === 'die3Scene' ? ' hidden' : ''}`;
            });
            document.getElementById('diceResultReadout').classList.add('hidden');
            initDiceFaces();

            document.getElementById('lobbyScreen').classList.add('hidden');
            document.getElementById('gameScreen').classList.remove('hidden');
            document.getElementById('eventFeed').innerHTML = '';
            document.getElementById('creditBtnText').textContent = game.mode === 'soviet' ? 'Ссуда' : 'Кредит';

            const tauntSel = document.getElementById('tauntTargetSelect');
            if (tauntSel) {
                tauntSel.innerHTML = `<option value="auto">🎯 Активному</option>` +
                    game.players.map(pl => `<option value="${pl.id}">👤 ${pl.name}</option>`).join('');
            }

            logEvent(`💾 Партия восстановлена! Режим «${GAME_MODES[game.mode].name}», раунд ${game.round}.`, '#34d399');
            updateBoardScale();
            startMatchTimers();
            renderBoard();
            updateAllHUD();
            saveActiveMatch();
            startTurnTimer();
            scheduleAI();
        }

        document.getElementById('resumeSavedMatchBtn').onclick = resumeSavedMatch;
        document.getElementById('deleteSavedMatchBtn').onclick = clearSavedMatch;

});

