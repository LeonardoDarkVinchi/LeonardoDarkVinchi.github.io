// Monopoly — victory
// Исполняемые фрагменты общего runtime внутри iframe. См. README.md.

window.MonopolyModules.definePart("victory", function () {
        let lastComparisonVariantIdx = -1;
        function generateCapitalComparisons(capital, isSoviet) {
            const cap = Math.max(2000, capital);
            const fmtN = (n) => Math.max(1, Math.floor(n)).toLocaleString('ru-RU');

            const sovietPools = [
                [
                    `🚗 Закупить <strong>${fmtN(cap / 2000)} шт.</strong> новеньких седанов «Волга» ГАЗ-24 без очереди в парткоме`,
                    `🍦 Угостить целый город: <strong>${fmtN(cap * 2)} стаканчиков</strong> настоящего пломбира по 48 копеек`,
                    `🌴 Оплатить <strong>${fmtN(cap / 350)} путёвок</strong> «Всё включено» в санаторий «Сочи» на бархатный сезон`
                ],
                [
                    `🚀 Профинансировать <strong>${fmtN(cap / 4500)} запуска</strong> метеорологического спутника с Байконура`,
                    `🥟 Обеспечить <strong>${fmtN(cap * 1.5)} порций</strong> горячих пельменей со сметаной в «Пельменной №1»`,
                    `📷 Оснастить фотокружок: <strong>${fmtN(cap / 180)} зеркальных фотоаппаратов</strong> «Зенит-Е»`
                ],
                [
                    `🚂 Проложить <strong>${fmtN(cap / 900)} км</strong> новой ветки скоростного метрополитена`,
                    `🥤 Выкупить <strong>${fmtN(cap * 1.2)} бутылок</strong> легендарного «Тархуна» и «Байкала» на весь район`,
                    `🎞️ Снять <strong>${fmtN(cap / 3000)} полнометражных</strong> комедий на киностудии «Мосфильм»`
                ],
                [
                    `🎟️ Приобрести <strong>${fmtN(cap * 3)} лотерейных билетов</strong> «Спортлото-82» и забрать все джекпоты`,
                    `🌹 Открыть <strong>${fmtN(cap / 600)} фирменных</strong> парфюмерных салонов «Красная Москва»`,
                    `🎹 Построить <strong>${fmtN(cap / 2500)} Дворцов культуры</strong> с кружками авиамоделирования`
                ]
            ];

            const generalPools = [
                [
                    `🏢 Открыть <strong>${fmtN(cap / 2800)} флагманских</strong> ресторанов быстрого питания на центральном проспекте`,
                    `✈️ Оплатить <strong>${fmtN(cap / 650)} перелётов</strong> первым классом трансатлантическими авиалиниями`,
                    `🏎️ Собрать гараж из <strong>${fmtN(cap / 2200)} премиальных</strong> бизнес-седанов последней модели`
                ],
                [
                    `🎮 Профинансировать разработку и релиз <strong>${fmtN(cap / 3500)} инди-игр</strong> с мировым маркетингом`,
                    `☕ Заказать <strong>${fmtN(cap * 1.8)} чашек</strong> спешелти-эспрессо в бизнес-лаунже аэропорта`,
                    `🏨 Выкупить <strong>${fmtN(cap / 1200)} ночей</strong> в президентском люксе пятизвёздочного отеля`
                ],
                [
                    `🛰️ Запустить на низкую околоземную орбиту <strong>${fmtN(cap / 5000)} микроспутника</strong> связи`,
                    `🍔 Устроить банкет на весь стадион: <strong>${fmtN(cap * 1.4)} фирменных</strong> бургеров с колой`,
                    `👟 Скупить лимитированную коллекцию из <strong>${fmtN(cap / 220)} пар</strong> дизайнерских кроссовок`
                ],
                [
                    `🏙️ Приобрести <strong>${fmtN(cap / 450)} м²</strong> видового пентхауса прямо над клеткой «Старт»`,
                    `📱 Подарить <strong>${fmtN(cap / 850)} флагманских</strong> смартфонов всем участникам турнира`,
                    `🎬 Спродюсировать <strong>${fmtN(cap / 4000)} вирусных</strong> рекламных ролика для Суперкубка`
                ]
            ];

            const pools = isSoviet ? sovietPools : generalPools;
            let idx = Math.floor(Math.random() * pools.length);
            if (idx === lastComparisonVariantIdx) {
                idx = (idx + 1) % pools.length;
            }
            lastComparisonVariantIdx = idx;
            return pools[idx];
        }

        // Итоги матча: статистика, примеры вложений, Гимн СССР, ранг MMR и кейс!
        function handleMatchVictory(winner) {
            game.phase = 'GAME_OVER';
            clearInterval(game.turnInterval);
            spawnConfetti();
            logEvent(`🏆 ПОБЕДА В МАТЧЕ! Победитель: ${winner.name}!`, '#f5b041', winner);

            const isSoviet = game.mode === 'soviet';
            if (isSoviet) {
                sfx.playSovietAnthem();
            }

            const humanPlayer = game.players.find(p => !p.isAI) || game.players[0];
            const didHumanWin = winner.id === humanPlayer.id;

            clearSavedMatch();
            const oldRank = getRankInfo(playerProfile);

            // Выпадение скина по редкости после матча
            const droppedSkin = rollLootSkin(didHumanWin);
            const isNewSkin = !playerProfile.ownedSkins.includes(droppedSkin.id);
            if (isNewSkin) {
                playerProfile.ownedSkins.push(droppedSkin.id);
            }
            const dupBonusMmr = isNewSkin ? 0 : 15;

            const mmrDelta = (didHumanWin ? (32 + Math.floor(Math.random() * 14)) : -18) + dupBonusMmr;
            playerProfile.matchesPlayed++;
            if (didHumanWin) playerProfile.wins++;
            playerProfile.mmr = Math.max(500, playerProfile.mmr + mmrDelta);

            if (didHumanWin) {
                if (isSoviet) unlockAchievement('soviet_hero');
                if ((humanPlayer.minMoneySeen || 0) <= -1500) unlockAchievement('debt_survivor');
                if ((humanPlayer.wentToJailCount || 0) === 0) unlockAchievement('clean_record');
                if (calculatePlayerTotalWealth(humanPlayer) >= 50000) unlockAchievement('tycoon_50k');
            }
            if (playerProfile.ownedSkins.length >= 8) {
                unlockAchievement('skin_collector');
            }
            const newRank = getRankInfo(playerProfile);
            savePlayerProfile();

            const rMeta = RARITY_META[droppedSkin.rarity];

            // Статистика матча
            const winnerWealth = calculatePlayerTotalWealth(winner);
            const humanRentCollected = game.stats.rentCollectedByPlayer[humanPlayer.id] || 0;
            const humanRentPaid = game.stats.rentPaidByPlayer[humanPlayer.id] || 0;
            const mm = String(Math.floor(game.matchSeconds / 60)).padStart(2, '0');
            const ss = String(game.matchSeconds % 60).padStart(2, '0');
            const initialExamples = generateCapitalComparisons(winnerWealth, isSoviet);

            // Генерируем ленту для анимации рулетки кейса
            const reelItems = [];
            for (let i = 0; i < 24; i++) {
                const item = (i === 20) ? droppedSkin : SKIN_CATALOG[Math.floor(Math.random() * SKIN_CATALOG.length)];
                const im = RARITY_META[item.rarity];
                reelItems.push(`
                    <div class="w-24 h-24 shrink-0 bg-white rounded-lg p-1.5 flex flex-col items-center justify-between text-slate-800 rarity-${item.rarity} shadow">
                        <span class="text-[8px] font-black uppercase" style="color:${im.color}">+${im.bonusPct}%</span>
                        <div class="scale-90">${item.logoHtml}</div>
                        <span class="text-[9px] font-extrabold truncate w-full text-center">${item.name}</span>
                    </div>
                `);
            }

            openModal(`
                <div class="p-4 ${isSoviet ? 'bg-gradient-to-r from-red-700 via-red-800 to-amber-600 text-amber-200' : 'bg-gradient-to-r from-[#f5b041] to-amber-600 text-slate-950'} font-black text-base sm:text-lg flex flex-wrap items-center justify-between gap-2">
                    <span>🏆 Итоги матча • Победитель: ${winner.name}</span>
                    <div class="flex items-center gap-1.5">
                        ${isSoviet ? `<button id="replayAnthemBtn" class="px-2.5 py-1 rounded bg-amber-300 hover:bg-amber-200 text-red-950 font-black text-xs shadow">🎺 Гимн СССР</button>` : ''}
                        <span class="text-xs bg-black/20 px-2 py-1 rounded">${GAME_MODES[game.mode].name}</span>
                    </div>
                </div>
                <div class="p-4 sm:p-5 space-y-3.5 max-h-[82vh] overflow-y-auto">
                    <!-- Послематчевая статистика для всех режимов -->
                    <div class="bg-[#26292e] p-3.5 rounded-xl border border-white/10 space-y-2.5">
                        <div class="flex items-center justify-between text-xs">
                            <span class="font-extrabold uppercase tracking-wider text-amber-400">📊 Статистика партии</span>
                            <span class="text-slate-400">Раундов: <strong class="text-white">${game.round}</strong> • Время: <strong class="text-white">${mm}:${ss}</strong></span>
                        </div>
                        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                            <div class="bg-[#1e2125] p-2 rounded-lg border border-white/5">
                                <div class="text-[10px] text-slate-400">Капитал победителя</div>
                                <div class="font-black text-emerald-400 text-sm">${formatMoney(winnerWealth)}</div>
                            </div>
                            <div class="bg-[#1e2125] p-2 rounded-lg border border-white/5">
                                <div class="text-[10px] text-slate-400">Ваша рента (доход)</div>
                                <div class="font-black text-sky-400 text-sm">+${formatMoney(humanRentCollected)}</div>
                            </div>
                            <div class="bg-[#1e2125] p-2 rounded-lg border border-white/5">
                                <div class="text-[10px] text-slate-400">Оборот аренды</div>
                                <div class="font-black text-amber-300 text-sm">${formatMoney(game.stats.totalRentTurnover)}</div>
                            </div>
                            <div class="bg-[#1e2125] p-2 rounded-lg border border-white/5">
                                <div class="text-[10px] text-slate-400">Построено филиалов</div>
                                <div class="font-black text-white text-sm">${game.stats.branchesBuilt} ★ <span class="text-[10px] font-normal text-slate-400">(вы уплатили ${formatMoney(humanRentPaid)})</span></div>
                            </div>
                        </div>

                        <!-- Примеры: что можно было построить / сделать на этот капитал -->
                        <div class="bg-[#1e2125] p-3 rounded-lg border border-amber-500/25">
                            <div class="flex items-center justify-between gap-2 mb-1.5">
                                <span class="text-[11px] font-extrabold text-amber-300">💡 Что можно было построить / сделать на ${formatMoney(winnerWealth)}:</span>
                                <button id="shuffleExamplesBtn" type="button" class="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[10px] font-bold text-slate-200 shrink-0">
                                    🔄 Другие примеры
                                </button>
                            </div>
                            <ul id="capitalExamplesList" class="space-y-1 text-xs text-slate-200 leading-snug">
                                ${initialExamples.map(ex => `<li>• ${ex}</li>`).join('')}
                            </ul>
                        </div>
                    </div>

                    <!-- Блок обновления ранга MMR -->
                    <div class="bg-[#26292e] p-3 rounded-xl border border-white/10">
                        <div class="flex items-center justify-between mb-1.5">
                            <div class="flex items-center gap-2">
                                <span class="text-2xl">${newRank.icon}</span>
                                <div>
                                    <div class="font-extrabold text-sm" style="color:${newRank.color}">${newRank.title}</div>
                                    <div class="text-xs text-slate-400">Рейтинг: <strong>${newRank.mmr} MMR</strong> (${mmrDelta >= 0 ? `<span class="text-emerald-400">+${mmrDelta}</span>` : `<span class="text-rose-400">${mmrDelta}</span>`})</div>
                                </div>
                            </div>
                            ${oldRank.title !== newRank.title ? `<span class="px-2 py-1 rounded bg-emerald-500/20 text-emerald-300 text-[11px] font-extrabold">Новый ранг!</span>` : ''}
                        </div>
                        <div class="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
                            <div class="h-full transition-all duration-1000" style="width:${newRank.progressPct}%; background:${newRank.color}"></div>
                        </div>
                    </div>

                    <!-- Рулетка выпадения скина после матча -->
                    <div class="bg-[#1e2125] p-3 rounded-xl border border-white/10">
                        <div class="text-xs font-extrabold uppercase tracking-wider text-amber-400 mb-2 flex items-center justify-between">
                            <span>🎁 Награда за матч: Кейс брендов</span>
                            <span class="text-[10px] text-slate-400">${didHumanWin ? 'Повышенный шанс за победу!' : 'Утешительный кейс'}</span>
                        </div>
                        <div class="relative overflow-hidden rounded-lg bg-[#26292e] py-2 border border-white/10">
                            <div class="absolute top-0 bottom-0 left-1/2 w-0.5 bg-amber-400 z-20 shadow-[0_0_8px_#f5b041]"></div>
                            <div id="lootReelTrack" class="flex gap-2 px-2 transition-transform duration-[2600ms] ease-[cubic-bezier(0.12,0.85,0.2,1)]">
                                ${reelItems.join('')}
                            </div>
                        </div>

                        <div id="lootRewardReveal" class="hidden mt-2.5 p-2.5 rounded-lg bg-[#2f3338] border flex items-center justify-between" style="border-color:${rMeta.color}">
                            <div class="flex items-center gap-3">
                                <div class="w-11 h-11 rounded-lg bg-white flex items-center justify-center p-1 rarity-${droppedSkin.rarity}">
                                    ${droppedSkin.logoHtml}
                                </div>
                                <div>
                                    <div class="text-[10px] font-black uppercase" style="color:${rMeta.color}">${rMeta.name} • +${rMeta.bonusPct}% к ренте</div>
                                    <div class="font-extrabold text-sm text-white">${droppedSkin.name}</div>
                                    <div class="text-[11px] text-slate-400">${isNewSkin ? 'Добавлен в ваш инвентарь!' : 'Дубликат (+15 MMR бонусом)'}</div>
                                </div>
                            </div>
                            <button id="equipDroppedBtn" class="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs">
                                Надеть
                            </button>
                        </div>
                    </div>

                    <button onclick="sfx.stopAnthem(); closeModal(); document.getElementById('gameScreen').classList.add('hidden'); document.getElementById('lobbyScreen').classList.remove('hidden'); renderLobby();" class="w-full py-3 rounded-lg bg-[#f5b041] hover:bg-amber-500 text-slate-950 font-black text-sm uppercase">
                        Вернуться в лобби
                    </button>
                </div>
            `);

            const replayBtn = document.getElementById('replayAnthemBtn');
            if (replayBtn) {
                replayBtn.onclick = () => sfx.playSovietAnthem();
            }

            const shuffleExBtn = document.getElementById('shuffleExamplesBtn');
            if (shuffleExBtn) {
                shuffleExBtn.onclick = () => {
                    const listEl = document.getElementById('capitalExamplesList');
                    if (listEl) {
                        const fresh = generateCapitalComparisons(winnerWealth, isSoviet);
                        listEl.innerHTML = fresh.map(ex => `<li>• ${ex}</li>`).join('');
                    }
                };
            }

            // Запуск прокрутки рулетки скинов
            setTimeout(() => {
                const track = document.getElementById('lootReelTrack');
                if (track && track.parentElement) {
                    sfx.caseTick();
                    const containerW = track.parentElement.clientWidth || 320;
                    const itemCenter = 8 + 20 * 104 + 48;
                    const offset = Math.round((containerW / 2) - itemCenter);
                    track.style.transform = `translateX(${offset}px)`;
                }
            }, 80);

            setTimeout(() => {
                sfx.caseWin(droppedSkin.rarity);
                const rev = document.getElementById('lootRewardReveal');
                if (rev) rev.classList.remove('hidden');
                const eqBtn = document.getElementById('equipDroppedBtn');
                if (eqBtn) {
                    eqBtn.onclick = () => {
                        playerProfile.equippedByCell[droppedSkin.targetCell] = droppedSkin.id;
                        savePlayerProfile();
                        eqBtn.textContent = 'Надето ✓';
                        eqBtn.disabled = true;
                        eqBtn.className = 'px-3 py-2 rounded-lg bg-slate-600 text-white font-bold text-xs';
                    };
                }
            }, 2750);
        }

});

