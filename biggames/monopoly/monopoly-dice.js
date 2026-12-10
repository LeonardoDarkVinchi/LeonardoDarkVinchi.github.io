// Monopoly — dice
// Исполняемые фрагменты общего runtime внутри iframe. См. README.md.

window.MonopolyModules.definePart("dice", function () {
        /**
         * ============================================================================
         * 12. КОНТРАСТНЫЕ 3D-КУБИКИ И ПАНЕЛЬ РЕЗУЛЬТАТА БРОСКА
         * ============================================================================
         */
        function initDiceFaces() {
            const pipsMap = {
                1: [4],
                2: [0, 8],
                3: [0, 4, 8],
                4: [0, 2, 6, 8],
                5: [0, 2, 4, 6, 8],
                6: [0, 2, 3, 5, 6, 8]
            };

            ['die1Cube', 'die2Cube'].forEach(cubeId => {
                const cube = document.getElementById(cubeId);
                cube.innerHTML = '';
                for (let f = 1; f <= 6; f++) {
                    const face = document.createElement('div');
                    face.className = `dice-face face-${f}`;
                    const grid = document.createElement('div');
                    grid.className = 'grid grid-cols-3 grid-rows-3 w-9 h-9 gap-0.5';
                    for (let idx = 0; idx < 9; idx++) {
                        const dot = document.createElement('span');
                        if (pipsMap[f].includes(idx)) {
                            const isRedPip = (f === 1 || f === 4) && game.skin === 'classic';
                            dot.className = `pip-dot ${f === 1 ? 'w-3 h-3' : 'w-2.5 h-2.5'} ${isRedPip ? 'bg-rose-600' : 'bg-current'}`;
                        }
                        grid.appendChild(dot);
                    }
                    face.appendChild(grid);
                    cube.appendChild(face);
                }
            });

            // 3-й Быстрый кубик
            const fastFaces = [
                { html: '<span class="font-black text-2xl">1</span>' },
                { html: '<span class="font-black text-2xl">2</span>' },
                { html: '<span class="font-black text-2xl">3</span>' },
                { html: '<div class="flex flex-col items-center leading-none"><span class="text-xl">🚌</span><span class="text-[8px] font-black uppercase mt-0.5">АВТОБУС</span></div>' },
                { html: '<div class="flex flex-col items-center leading-none"><span class="text-xl">🚌</span><span class="text-[8px] font-black uppercase mt-0.5">АВТОБУС</span></div>' },
                { html: '<span class="font-black text-sm px-2 py-0.5 rounded bg-[#f5b041] text-slate-950 border border-slate-900">M1</span>' }
            ];
            const cube3 = document.getElementById('die3Cube');
            cube3.innerHTML = '';
            fastFaces.forEach((item, idx) => {
                const face = document.createElement('div');
                face.className = `dice-face face-${idx + 1}`;
                face.innerHTML = item.html;
                cube3.appendChild(face);
            });
        }

        function setCubeOrientation(cubeId, faceIdx) {
            const rotations = {
                1: 'rotateX(0deg) rotateY(0deg)',
                2: 'rotateX(0deg) rotateY(-90deg)',
                3: 'rotateX(0deg) rotateY(180deg)',
                4: 'rotateX(0deg) rotateY(90deg)',
                5: 'rotateX(-90deg) rotateY(0deg)',
                6: 'rotateX(90deg) rotateY(0deg)'
            };
            const cube = document.getElementById(cubeId);
            cube.style.transform = rotations[faceIdx] || rotations[1];
        }

        function renderDiceResultReadout(d1, d2, d3, isDouble, isTriple) {
            const box = document.getElementById('diceResultReadout');
            box.classList.remove('hidden');

            let thirdChip = '';
            let totalText = `= <span class="text-[#f5b041] text-base">${d1 + d2}</span>`;

            if (d3 === '1' || d3 === '2' || d3 === '3') {
                const n3 = parseInt(d3, 10);
                thirdChip = `<span>+</span><span class="px-2 py-0.5 rounded bg-sky-500 text-slate-950">${n3}</span>`;
                totalText = `= <span class="text-[#f5b041] text-base">${d1 + d2 + n3}</span>`;
            } else if (d3 === 'bus') {
                thirdChip = `<span>+</span><span class="px-2 py-0.5 rounded bg-emerald-500 text-slate-950">🚌 Автобус</span>`;
                totalText = '';
            } else if (d3 === 'm1') {
                thirdChip = `<span>+</span><span class="px-2 py-0.5 rounded bg-amber-400 text-slate-950">⚡ M1</span>`;
            }

            let badge = '';
            if (isTriple) {
                badge = `<span class="ml-1 px-2 py-0.5 rounded bg-amber-400 text-slate-950 text-[10px] font-black uppercase">ТРИПЛ!</span>`;
            } else if (isDouble) {
                badge = `<span class="ml-1 px-2 py-0.5 rounded bg-emerald-500 text-slate-950 text-[10px] font-black uppercase">ДУБЛЬ!</span>`;
            }

            box.innerHTML = `
                <span class="px-2 py-0.5 rounded bg-white text-slate-900 shadow-xs">${d1}</span>
                <span class="text-slate-400">+</span>
                <span class="px-2 py-0.5 rounded bg-white text-slate-900 shadow-xs">${d2}</span>
                ${thirdChip}
                ${totalText}
                ${badge}
            `;
        }

        function isFastDieActive() {
            return (game.mode === 'fast' || game.mode === 'draft') && game.round > 7;
        }

        function rollDice() {
            if (game.phase !== 'ROLL') return;
            const player = getCurrentPlayer();

            sfx.diceRoll();
            document.getElementById('diceResultReadout').classList.add('hidden');
            const useFastDie = isFastDieActive();
            const d3Scene = document.getElementById('die3Scene');
            if (useFastDie) d3Scene.classList.remove('hidden');
            else d3Scene.classList.add('hidden');

            ['die1Cube', 'die2Cube', 'die3Cube'].forEach(id => {
                const el = document.getElementById(id);
                el.classList.remove('rolling');
                void el.offsetWidth;
                el.classList.add('rolling');
            });

            game.phase = 'MOVING';
            updateCenterControls();

            setTimeout(() => {
                const d1 = Math.floor(Math.random() * 6) + 1;
                const d2 = Math.floor(Math.random() * 6) + 1;
                const fastOutcomes = ['1', '2', '3', 'bus', 'bus', 'm1'];
                const d3Idx = Math.floor(Math.random() * 6);
                const d3 = useFastDie ? fastOutcomes[d3Idx] : null;

                game.dice = [d1, d2, d3];
                setCubeOrientation('die1Cube', d1);
                setCubeOrientation('die2Cube', d2);
                if (useFastDie) setCubeOrientation('die3Cube', d3Idx + 1);

                const isDouble = d1 === d2;
                const isTriple = d3 && ['1', '2', '3'].includes(d3) && d1 === d2 && d2 === parseInt(d3, 10);
                renderDiceResultReadout(d1, d2, d3, isDouble && !isTriple, isTriple);

                processDiceOutcome(player, d1, d2, d3);
            }, 780);
        }

        function processDiceOutcome(player, d1, d2, d3) {
            const isDouble = d1 === d2;
            const isTriple = d3 && ['1', '2', '3'].includes(d3) && d1 === d2 && d2 === parseInt(d3, 10);

            // Если бот или игрок выбросил 6:6 или трипл — с шансом срабатывает прикол «Лакерный хуесос»!
            if (((d1 === 6 && d2 === 6) || isTriple) && Math.random() < 0.65) {
                const observer = game.players.find(pl => !pl.bankrupt && pl.id !== player.id) || player;
                setTimeout(() => triggerTaunt('lucker', observer, player), 350);
            }

            let rollDesc = `${d1}:${d2}`;
            if (d3 === '1' || d3 === '2' || d3 === '3') rollDesc += `:${d3}`;
            if (d3 === 'bus') rollDesc += ` + 🚌 Автобус`;
            if (d3 === 'm1') rollDesc += ` + ⚡ Бонус M1`;

            // Проверка тюрьмы / ОБХСС
            if (player.inJail) {
                const jailName = game.mode === 'soviet' ? 'Кабинета ОБХСС' : 'тюрьмы';
                if (isDouble && !isTriple) {
                    player.inJail = false;
                    player.jailAttempts = 0;
                    game.doublesStreak = 0;
                    logEvent(`выбрасывает дубль (${d1}:${d2}) и выходит из ${jailName}!`, '#34d399', player);
                    moveSteps(player, d1 + d2, false, d3 === 'm1');
                } else {
                    player.jailAttempts++;
                    if (player.jailAttempts >= 3) {
                        logEvent(`3-я неудачная попытка. Выход под залог ${formatMoney(500)}.`, '#fbbf24', player);
                        adjustMoney(player, -500);
                        player.inJail = false;
                        player.jailAttempts = 0;
                        const afterBail = () => {
                            if (game.mode === 'retro') {
                                logEvent(`(Правило Ретро) Пропуск хода после выхода из тюрьмы.`, '#94a3b8', player);
                                game.phase = 'END_TURN';
                                updateAllHUD();
                                scheduleAI();
                            } else if (!player.bankrupt) {
                                moveSteps(player, d1 + d2, false, false);
                            }
                        };
                        if (game.phase === 'DEBT_RESOLUTION') {
                            game.debtResumeCallback = afterBail;
                        } else {
                            afterBail();
                        }
                    } else {
                        logEvent(`выбрасывает ${d1}:${d2} и остаётся в ${jailName} (${player.jailAttempts}/3).`, '#94a3b8', player);
                        game.phase = 'END_TURN';
                        updateAllHUD();
                        scheduleAI();
                    }
                }
                return;
            }

            // Проверка 3 дублей подряд
            if (isDouble && !isTriple) {
                game.doublesStreak++;
                if (game.doublesStreak >= 3) {
                    logEvent(`выбрасывает 3 дубля подряд и попадает под проверку!`, '#f87171', player);
                    imprisonPlayer(player);
                    return;
                }
            } else {
                game.doublesStreak = 0;
            }

            if (isTriple) {
                logEvent(`выбрасывает ТРИПЛ (${rollDesc})! Выберите любую клетку поля за 10 сек.`, '#f5b041', player);
                const allTargets = game.cells.map(c => ({ cellId: c.id, label: c.name }));
                startTargetSelection(player, allTargets, 0, false);
                return;
            }

            if (d3 === 'bus') {
                logEvent(`выбрасывает ${rollDesc}! Выберите ход на ${d1}, ${d2} или ${d1 + d2} клеток.`, '#38bdf8', player);
                const candidates = Array.from(new Set([d1, d2, d1 + d2])).map(steps => {
                    const tid = (player.pos + steps) % 40;
                    return { cellId: tid, label: `${game.cells[tid].name} (+${steps})` };
                });
                const defTarget = (player.pos + d1 + d2) % 40;
                startTargetSelection(player, candidates, defTarget, isDouble);
                return;
            }

            const extraSteps = (d3 === '1' || d3 === '2' || d3 === '3') ? parseInt(d3, 10) : 0;
            const totalSteps = d1 + d2 + extraSteps;
            logEvent(`выбрасывает ${rollDesc}${isDouble ? ' и получает ещё один ход!' : ''}`, '#e2e8f0', player);
            moveSteps(player, totalSteps, isDouble, d3 === 'm1');
        }

        function startTargetSelection(player, targets, defaultCellId, extraTurnOnDouble) {
            game.phase = 'SELECT_TARGET';
            game.selectableTargets = targets;
            game.targetDefaultCell = defaultCellId;
            game.pendingExtraTurn = extraTurnOnDouble;
            game.selectTimer = 10;

            renderBoard();
            updateCenterControls();

            clearInterval(game.selectInterval);
            game.selectInterval = setInterval(() => {
                game.selectTimer--;
                const el = document.getElementById('selectTimerCountdown');
                if (el) el.textContent = game.selectTimer;
                if (game.selectTimer <= 0) {
                    confirmTargetSelection(game.targetDefaultCell);
                }
            }, 1000);

            if (player.isAI) {
                setTimeout(() => {
                    const best = targets.find(t => {
                        const c = game.cells[t.cellId];
                        return c.type === 'firm' && game.props[c.id].owner === null && player.money >= c.price;
                    }) || targets.find(t => t.cellId === 0) || targets[targets.length - 1];
                    confirmTargetSelection(best.cellId);
                }, 900);
            }
        }

        function confirmTargetSelection(targetCellId) {
            if (game.phase !== 'SELECT_TARGET') return;
            clearInterval(game.selectInterval);
            const player = getCurrentPlayer();
            const steps = (targetCellId - player.pos + 40) % 40;
            game.selectableTargets = [];
            renderBoard();

            if (steps === 0) {
                handleLanding(player, game.pendingExtraTurn, false);
            } else {
                moveSteps(player, steps, game.pendingExtraTurn, false);
            }
        }

});

