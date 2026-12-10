// Monopoly — core
// Исполняемые фрагменты общего runtime внутри iframe. См. README.md.

window.MonopolyModules.definePart("start-match", function () {
        function startMatch() {
            const modeCfg = GAME_MODES[lobbyState.mode];
            game.mode = modeCfg.id;
            game.skin = lobbyState.skin;
            game.timeScale = lobbyState.timeScale;
            game.cells = buildCellsForMode(game.mode);
            game.currentIdx = 0;
            game.round = 1;
            game.phase = 'ROLL';
            game.dice = [1, 1, null];
            game.doublesStreak = 0;
            game.builtThisTurnInGroup = {};
            game.draftSoldAnyBranch = false;
            game.matchSeconds = 0;
            game.jackpotPool = 2000;
            game.debtPlayerId = null;
            game.debtResumeCallback = null;
            game.pendingRentCredit = null;
            game.stats = {
                totalRentTurnover: 0,
                rentCollectedByPlayer: { 0: 0, 1: 0, 2: 0, 3: 0 },
                rentPaidByPlayer: { 0: 0, 1: 0, 2: 0, 3: 0 },
                branchesBuilt: 0,
                firmsBought: 0,
                taxesPaid: 0
            };

            game.players = [];
            for (let i = 0; i < lobbyState.playerCount; i++) {
                const cfg = lobbyState.players[i];
                const theme = PLAYER_THEMES[i];
                game.players.push({
                    id: i,
                    name: cfg.name.trim() || `Игрок ${i + 1}`,
                    isAI: cfg.isAI,
                    personality: cfg.personality || 'banker',
                    theme,
                    money: modeCfg.startCash,
                    minMoneySeen: modeCfg.startCash,
                    wentToJailCount: 0,
                    pos: 0,
                    inJail: false,
                    jailAttempts: 0,
                    bankrupt: false,
                    credit: null,
                    creditCooldown: 0,
                    luckerBadgeTurns: 0
                });
            }

            game.props = {};
            game.cells.forEach(c => {
                if (c.type === 'firm') {
                    game.props[c.id] = { owner: null, stars: 0, mortgageTurns: 0 };
                }
            });

            if (game.mode === 'draft') {
                distributeDraftProperties();
            }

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

            // Заполняем селектор цели насмешек
            const tauntSel = document.getElementById('tauntTargetSelect');
            if (tauntSel) {
                tauntSel.innerHTML = `<option value="auto">🎯 Активному</option>` +
                    game.players.map(pl => `<option value="${pl.id}">👤 ${pl.name}</option>`).join('');
            }

            logEvent(`Матч начался в режиме <strong class="text-[#f5b041]">«${modeCfg.name}»</strong>!`, '#f5b041');
            if (game.mode === 'soviet') {
                logEvent(`☭ Товарищи! Трудитесь на благо Республики, выполняйте пятилетку и остерегайтесь ОБХСС!`, '#fde047');
            }

            updateBoardScale();
            startMatchTimers();
            renderBoard();
            updateAllHUD();
            startTurnTimer();
            scheduleAI();
        }

});

window.MonopolyModules.definePart("turns", function () {
        function finishTurn() {
            if (game.phase === 'GAME_OVER') return;
            clearInterval(game.turnInterval);

            const endingPlayer = getCurrentPlayer();

            if (endingPlayer && !endingPlayer.bankrupt) {
                if (endingPlayer.luckerBadgeTurns > 0) endingPlayer.luckerBadgeTurns--;
                if (endingPlayer.creditCooldown > 0) endingPlayer.creditCooldown--;
                if (endingPlayer.credit) {
                    endingPlayer.credit.roundsLeft--;
                    if (endingPlayer.credit.roundsLeft <= 0) {
                        const repay = endingPlayer.credit.repayAmount;
                        endingPlayer.credit = null;
                        endingPlayer.creditCooldown = 3;
                        if (game.mode === 'soviet') {
                            logEvent(`возвращает ссуду в Кассу взаимопомощи (${formatMoney(repay)}).`, '#fbbf24', endingPlayer);
                        } else {
                            logEvent(`автоматически погашает банковский кредит (${formatMoney(repay)}).`, '#fbbf24', endingPlayer);
                        }
                        adjustMoney(endingPlayer, -repay);
                        if (game.phase === 'DEBT_RESOLUTION') {
                            game.debtResumeCallback = () => advanceToNextPlayerTurn();
                            return;
                        }
                    }
                }
            }

            advanceToNextPlayerTurn();
        }

        function advanceToNextPlayerTurn() {
            if (game.phase === 'GAME_OVER') return;
            let guard = 0;
            do {
                game.currentIdx = (game.currentIdx + 1) % game.players.length;
                if (game.currentIdx === 0) {
                    game.round++;
                    if (game.mode !== 'retro') {
                        Object.entries(game.props).forEach(([cid, p]) => {
                            if (p.owner !== null && p.mortgageTurns > 0) {
                                p.mortgageTurns--;
                                if (p.mortgageTurns <= 0) {
                                    const ownerName = game.players[p.owner].name;
                                    p.owner = null;
                                    p.mortgageTurns = 0;
                                    logEvent(`Срок залога «${game.cells[cid].name}» (${ownerName}) истёк — объект снова свободен!`, '#38bdf8');
                                }
                            }
                        });
                        renderBoard();
                    }
                }
                guard++;
            } while (getCurrentPlayer().bankrupt && guard <= game.players.length);

            game.doublesStreak = 0;
            game.builtThisTurnInGroup = {};
            game.phase = 'ROLL';
            saveActiveMatch();
            updateAllHUD();
            startTurnTimer();
            scheduleAI();
        }

});

window.MonopolyModules.definePart("current-player", function () {
        function getCurrentPlayer() {
            return game.players[game.currentIdx];
        }

});

