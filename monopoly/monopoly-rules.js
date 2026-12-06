// Monopoly — rules
// Исполняемые фрагменты общего runtime внутри iframe. См. README.md.

window.MonopolyModules.definePart("movement-events", function () {
        function moveSteps(player, steps, extraTurn, triggerM1Bonus) {
            game.phase = 'MOVING';
            updateCenterControls();

            let left = steps;
            const timer = setInterval(() => {
                player.pos = (player.pos + 1) % 40;
                sfx.step();

                if (player.pos === 0) {
                    const lapVal = getCurrentLapEffect();
                    if (lapVal > 0) {
                        adjustMoney(player, lapVal);
                        const msg = game.mode === 'soviet'
                            ? `получает зарплату по ведомости +${formatMoney(lapVal)}!`
                            : `проходит поле «Старт» и получает +${formatMoney(lapVal)}`;
                        logEvent(msg, '#38bdf8', player);
                    } else if (lapVal < 0) {
                        adjustMoney(player, lapVal);
                        logEvent(`проходит круг и платит Круговой налог ${formatMoney(Math.abs(lapVal))}!`, '#f87171', player);
                    } else {
                        logEvent(`проходит «Старт» (выплаты завершены по времени матча).`, '#94a3b8', player);
                    }
                }

                renderBoard();
                updatePlayersStack();
                left--;

                if (left <= 0) {
                    clearInterval(timer);
                    if (game.phase === 'DEBT_RESOLUTION') {
                        game.debtResumeCallback = () => handleLanding(player, extraTurn, triggerM1Bonus);
                    } else {
                        handleLanding(player, extraTurn, triggerM1Bonus);
                    }
                }
            }, 170);
        }

        function handleLanding(player, extraTurn, triggerM1Bonus) {
            if (player.bankrupt) { finishTurn(); return; }
            const cell = game.cells[player.pos];
            const nextPhase = extraTurn ? 'ROLL' : 'END_TURN';

            if (cell.type === 'start' && game.mode !== 'retro') {
                const lapVal = getCurrentLapEffect();
                if (lapVal > 0) {
                    adjustMoney(player, 1000);
                    logEvent(`останавливается точно на старте и получает премию +${formatMoney(1000)}!`, '#34d399', player);
                }
            }

            if (cell.type === 'police') {
                const msg = game.mode === 'soviet'
                    ? `попадает под проверку по сигналу бдительных соседей и вызывается в ОБХСС!`
                    : `попадает на поле «Полиция» и отправляется в тюрьму!`;
                logEvent(msg, '#f87171', player);
                imprisonPlayer(player);
                return;
            }

            if (cell.type === 'jackpot') {
                const win = Math.random() < 0.45;
                const title = game.mode === 'soviet' ? 'Спортлото-82' : 'ДЖЕКПОТ';
                if (win) {
                    const prize = game.jackpotPool;
                    game.jackpotPool = 2000;
                    adjustMoney(player, prize);
                    spawnConfetti();
                    if (!player.isAI) unlockAchievement('jackpot_king');
                    logEvent(`угадывает 6 из 49 в «${title}» и выигрывает +${formatMoney(prize)}!`, '#f5b041', player);
                } else {
                    adjustMoney(player, -500);
                    game.jackpotPool += 500;
                    logEvent(`покупает билет «${title}» за ${formatMoney(500)} (призовой фонд: ${formatMoney(game.jackpotPool)}).`, '#94a3b8', player);
                }
                finalizeStepOrM1(player, nextPhase, triggerM1Bonus);
                return;
            }

            if (cell.type === 'tax') {
                logEvent(`попадает на «${cell.name}» и вносит ${formatMoney(cell.amount)}.`, '#f87171', player);
                game.stats.taxesPaid += cell.amount;
                adjustMoney(player, -cell.amount);
                finalizeStepOrM1(player, nextPhase, triggerM1Bonus);
                return;
            }

            if (cell.type === 'bonus') {
                logEvent(`получает «${cell.name}» +${formatMoney(cell.amount)}!`, '#34d399', player);
                adjustMoney(player, cell.amount);
                finalizeStepOrM1(player, nextPhase, triggerM1Bonus);
                return;
            }

            if (cell.type === 'portal') {
                handlePortalCell(player, nextPhase);
                return;
            }

            if (cell.type === 'chance') {
                handleChanceCell(player, nextPhase, triggerM1Bonus);
                return;
            }

            if (cell.type === 'firm') {
                const prop = game.props[cell.id];
                if (prop.owner === null) {
                    game.phase = 'BUY_OR_AUCTION';
                    game.pendingCellId = cell.id;
                    game.nextPhaseAfterBuy = nextPhase;
                    game.pendingM1Bonus = triggerM1Bonus;
                    updateAllHUD();

                    if (player.isAI) {
                        setTimeout(() => aiDecideBuyOrAuction(player, cell), 750);
                    }
                    return;
                } else if (prop.owner === player.id) {
                    logEvent(`посещает своё предприятие «${cell.name}».`, '#94a3b8', player);
                } else {
                    const owner = game.players[prop.owner];
                    if (prop.mortgageTurns > 0) {
                        logEvent(`попадает на «${cell.name}» и ничего не платит, так как объект на консервации.`, '#94a3b8', player);
                    } else {
                        const grossRent = calculateRent(cell);
                        const taxPct = getCurrentRentTaxPercent();
                        const ownerReceives = Math.floor(grossRent * (1 - taxPct / 100));

                        logEvent(`попадает на «${cell.name}» и платит ${formatMoney(grossRent)} владельцу ${owner.name}${taxPct > 0 ? ` (налог ${taxPct}%, получено ${formatMoney(ownerReceives)})` : ''}.`, '#f87171', player);
                        const availableBefore = Math.max(0, player.money);
                        adjustMoney(player, -grossRent);
                        if (game.phase === 'DEBT_RESOLUTION') {
                            game.pendingRentCredit = {
                                ownerId: owner.id,
                                grossRent,
                                ownerReceives,
                                availableBefore
                            };
                        } else {
                            const actualPaid = player.bankrupt ? availableBefore : grossRent;
                            const actualOwnerGets = player.bankrupt ? Math.floor(availableBefore * (1 - taxPct / 100)) : ownerReceives;
                            game.stats.totalRentTurnover += actualPaid;
                            game.stats.rentPaidByPlayer[player.id] = (game.stats.rentPaidByPlayer[player.id] || 0) + actualPaid;
                            game.stats.rentCollectedByPlayer[owner.id] = (game.stats.rentCollectedByPlayer[owner.id] || 0) + actualOwnerGets;
                            if (actualOwnerGets > 0) adjustMoney(owner, actualOwnerGets);
                        }

                        // Советский сюжетный прикол при крупной аренде (>= 1,500 руб.)!
                        if (game.mode === 'soviet' && grossRent >= 1500) {
                            triggerSovietPoster('party_rent', player.name, `Вклад в фонд «${cell.name}»: ${formatMoney(grossRent)}`);
                        } else if (grossRent >= 2000 && owner.isAI && Math.random() < 0.5) {
                            // Бот радуется получению жирной ренты!
                            setTimeout(() => triggerTaunt('donate', owner, player), 300);
                        }
                    }
                }
            }

            finalizeStepOrM1(player, nextPhase, triggerM1Bonus);
        }

        function finalizeStepOrM1(player, nextPhase, triggerM1Bonus) {
            if (player.bankrupt) { finishTurn(); return; }
            if (game.phase === 'DEBT_RESOLUTION') {
                game.debtResumeCallback = () => finalizeStepOrM1(player, nextPhase, triggerM1Bonus);
                return;
            }

            if (triggerM1Bonus) {
                let targetId = null;
                for (let step = 1; step < 40; step++) {
                    const cid = (player.pos + step) % 40;
                    const c = game.cells[cid];
                    if (c.type === 'firm' && game.props[cid].owner === null) { targetId = cid; break; }
                }
                if (targetId === null) {
                    for (let step = 1; step < 40; step++) {
                        const cid = (player.pos + step) % 40;
                        const c = game.cells[cid];
                        if (c.type === 'firm' && game.props[cid].owner !== player.id && game.props[cid].mortgageTurns === 0) { targetId = cid; break; }
                    }
                }
                if (targetId !== null) {
                    logEvent(`⚡ Бонус M1 переносит игрока на «${game.cells[targetId].name}»!`, '#f5b041', player);
                    player.pos = targetId;
                    spawnTeleportBurst();
                    renderBoard();
                    handleLanding(player, nextPhase === 'ROLL', false);
                    return;
                }
            }

            game.phase = nextPhase;
            updateAllHUD();
            scheduleAI();
        }

        function handleChanceCell(player, nextPhase, triggerM1Bonus) {
            sfx.chance();
            if (game.mode === 'draft' && Math.random() < 0.25) {
                logEvent(`☄️ ШАНС — УНИЧТОЖЕНИЕ ПОЛЕЙ! Фирмы на расстоянии ±3 клеток теряют филиал или закладываются!`, '#f43f5e', player);
                for (let offset = -3; offset <= 3; offset++) {
                    if (offset === 0) continue;
                    const cid = (player.pos + offset + 40) % 40;
                    const c = game.cells[cid];
                    if (c.type === 'firm' && game.props[cid].owner !== null) {
                        const p = game.props[cid];
                        if (p.stars > 0) p.stars--;
                        else if (p.mortgageTurns === 0) p.mortgageTurns = GAME_MODES[game.mode].mortgageTurns;
                    }
                }
                renderBoard();
                finalizeStepOrM1(player, nextPhase, triggerM1Bonus);
                return;
            }

            const pool = game.mode === 'soviet' ? SOVIET_CHANCE_EVENTS : CHANCE_EVENTS;
            const ev = pool[Math.floor(Math.random() * pool.length)];
            const cellTitle = game.mode === 'soviet' ? 'Госплан / Профком' : 'Шанс';
            logEvent(`попадает на «${cellTitle}»: ${ev.text}`, '#a3e635', player);

            if (ev.type === 'money') {
                adjustMoney(player, ev.val);
                finalizeStepOrM1(player, nextPhase, triggerM1Bonus);
            } else if (ev.type === 'jail') {
                imprisonPlayer(player);
            } else if (ev.type === 'move') {
                const steps = (ev.target - player.pos + 40) % 40;
                moveSteps(player, steps, nextPhase === 'ROLL', triggerM1Bonus);
            } else if (ev.type === 'rel') {
                player.pos = (player.pos + ev.steps + 40) % 40;
                renderBoard();
                handleLanding(player, nextPhase === 'ROLL', triggerM1Bonus);
            } else if (ev.type === 'repair') {
                let cost = 0;
                Object.entries(game.props).forEach(([cid, p]) => {
                    if (p.owner === player.id) cost += (p.stars === 5) ? ev.bigStar : p.stars * ev.star;
                });
                logEvent(`тратит ${formatMoney(cost)} на содержание объектов.`, '#f87171', player);
                adjustMoney(player, -cost);
                finalizeStepOrM1(player, nextPhase, triggerM1Bonus);
            } else if (ev.type === 'collectAll') {
                let collectedTotal = 0;
                game.players.forEach(other => {
                    if (!other.bankrupt && other.id !== player.id) {
                        const avail = Math.max(0, other.money);
                        adjustMoney(other, -ev.val);
                        collectedTotal += other.bankrupt ? avail : ev.val;
                    }
                });
                if (collectedTotal > 0) adjustMoney(player, collectedTotal);
                finalizeStepOrM1(player, nextPhase, triggerM1Bonus);
            }
        }

        function handlePortalCell(player, nextPhase) {
            game.phase = 'PORTAL';
            game.pendingNextPhasePortal = nextPhase;
            const pool = game.cells.filter(c => c.type !== 'portal').map(c => c.id);
            game.portalOptions = pool.sort(() => Math.random() - 0.5).slice(0, 3);

            const pName = game.mode === 'soviet' ? 'Агитпоезд' : 'Портал';
            logEvent(`садится на «${pName}»! Выберите станцию назначения.`, '#818cf8', player);
            updateAllHUD();

            if (player.isAI) {
                setTimeout(() => executePortalJump(game.portalOptions[0]), 850);
            }
        }

        function buyExtraPortalOption() {
            const player = getCurrentPlayer();
            if (game.phase !== 'PORTAL' || player.money < 500 || game.portalOptions.length >= 6) return;
            adjustMoney(player, -500);
            const available = game.cells.filter(c => c.type !== 'portal' && !game.portalOptions.includes(c.id));
            if (available.length > 0) {
                game.portalOptions.push(available[Math.floor(Math.random() * available.length)].id);
            }
            updateAllHUD();
        }

        function executePortalJump(targetCellId) {
            const player = getCurrentPlayer();
            const targetCell = game.cells[targetCellId];
            sfx.chance();
            spawnTeleportBurst();
            player.pos = targetCellId;
            logEvent(`переносится на «${targetCell.name}»!`, '#818cf8', player);
            renderBoard();
            handleLanding(player, game.pendingNextPhasePortal === 'ROLL', false);
        }

});

window.MonopolyModules.definePart("jail", function () {
        function imprisonPlayer(player) {
            if (game.mode === 'soviet') {
                triggerSovietPoster('obkhss', player.name);
            } else {
                sfx.jail();
            }
            player.pos = 10;
            player.inJail = true;
            player.wentToJailCount = (player.wentToJailCount || 0) + 1;
            player.jailAttempts = 0;
            game.doublesStreak = 0;
            game.phase = 'END_TURN';
            renderBoard();
            updateAllHUD();
            scheduleAI();
        }

        function payJailBail() {
            const p = getCurrentPlayer();
            if (!p.inJail || p.money < 500) return;
            adjustMoney(p, -500);
            p.inJail = false;
            p.jailAttempts = 0;
            const msg = game.mode === 'soviet'
                ? `вносит возмещение в бюджет (${formatMoney(500)}) и покидает кабинет ОБХСС.`
                : `выходит из тюрьмы под залог ${formatMoney(500)}.`;
            logEvent(msg, '#34d399', p);
            updateAllHUD();
        }

});

