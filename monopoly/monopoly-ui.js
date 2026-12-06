// Monopoly — ui
// Исполняемые фрагменты общего runtime внутри iframe. См. README.md.

window.MonopolyModules.definePart("cell-modal", function () {
        function openCellModal(cell) {
            if (cell.type !== 'firm') {
                openModal(`
                    <div class="p-4 bg-[#26292e] font-extrabold text-base flex justify-between items-center">
                        <span>${cell.name}</span>
                        <button onclick="closeModal()" class="text-slate-400 hover:text-white">✕</button>
                    </div>
                    <div class="p-5 text-sm text-slate-300">
                        Клетка игрового поля «${cell.name}». Кликните по любой фирме на доске, чтобы управлять филиалами или залогом.
                    </div>
                `);
                return;
            }

            const prop = game.props[cell.id];
            const ind = INDUSTRIES[cell.industry];
            const indLabel = game.mode === 'soviet' ? ind.sovietName : ind.name;
            const owner = prop.owner !== null ? game.players[prop.owner] : null;
            const curPlayer = getCurrentPlayer();
            const canManageNow = owner && owner.id === curPlayer.id && !curPlayer.isAI && ['ROLL', 'END_TURN', 'BUY_OR_AUCTION'].includes(game.phase);
            const isMine = canManageNow;
            const bCost = getBranchCost(cell);
            const unmortCost = Math.ceil((cell.price / 2) * 1.1);
            const mult = cell.skinBonusPct ? (1 + cell.skinBonusPct / 100) : 1;
            const fmtRent = (val) => formatMoney(Math.round(val * mult));

            let rentTableHtml = '';
            if (cell.industry === 'auto') {
                rentTableHtml = `
                    <div class="space-y-1 text-xs">
                        <div class="flex justify-between"><span>1 объект:</span><strong>${fmtRent(250)}</strong></div>
                        <div class="flex justify-between"><span>2 объекта:</span><strong>${fmtRent(500)}</strong></div>
                        <div class="flex justify-between"><span>3 объекта:</span><strong>${fmtRent(1000)}</strong></div>
                        <div class="flex justify-between text-amber-400"><span>4 объекта:</span><strong>${fmtRent(2000)}</strong></div>
                    </div>`;
            } else if (cell.industry === 'gamedev') {
                rentTableHtml = `<p class="text-xs text-slate-300">Аренда равна <strong>40×</strong> (1 объект) или <strong>100×</strong> (оба объекта) от суммы выпавших кубиков${cell.skinBonusPct ? ` (+${cell.skinBonusPct}% от скина)` : ''}.</p>`;
            } else {
                rentTableHtml = `
                    <div class="space-y-1 text-xs">
                        <div class="flex justify-between"><span>Базовая аренда:</span><strong>${fmtRent(cell.rent[0])}</strong></div>
                        <div class="flex justify-between text-emerald-400"><span>С монополией (×2):</span><strong>${fmtRent(cell.rent[0] * 2)}</strong></div>
                        <div class="flex justify-between"><span>★ (1 филиал):</span><strong>${fmtRent(cell.rent[1])}</strong></div>
                        <div class="flex justify-between"><span>★★ (2 филиала):</span><strong>${fmtRent(cell.rent[2])}</strong></div>
                        <div class="flex justify-between"><span>★★★ (3 филиала):</span><strong>${fmtRent(cell.rent[3])}</strong></div>
                        <div class="flex justify-between"><span>★★★★ (4 филиала):</span><strong>${fmtRent(cell.rent[4])}</strong></div>
                        <div class="flex justify-between text-[#f5b041] font-bold"><span>★ Большая звезда:</span><strong>${fmtRent(cell.rent[5])}</strong></div>
                    </div>`;
            }

            let actionsHtml = '';
            if (isMine) {
                const canB = canBuildBranch(curPlayer.id, cell);
                const canS = prop.stars > 0;
                const canM = prop.stars === 0;
                const canDraftAuc = game.mode === 'draft' && prop.mortgageTurns > 0;

                actionsHtml = `
                    <div class="pt-3 border-t border-white/10 grid grid-cols-2 gap-2">
                        ${bCost > 0 ? `
                            <button onclick="buildBranch(${cell.id})" ${!canB ? 'disabled' : ''} class="py-2 px-2 rounded-lg text-xs font-bold ${canB ? 'bg-emerald-600 hover:bg-emerald-500 text-white' : 'bg-slate-700/60 text-slate-500 cursor-not-allowed'}">
                                + Филиал (${formatMoney(bCost)})
                            </button>
                            <button onclick="sellBranch(${cell.id})" ${!canS ? 'disabled' : ''} class="py-2 px-2 rounded-lg text-xs font-bold ${canS ? 'bg-amber-600 hover:bg-amber-500 text-white' : 'bg-slate-700/60 text-slate-500 cursor-not-allowed'}">
                                - Продать филиал
                            </button>
                        ` : ''}
                        <button onclick="toggleMortgage(${cell.id})" ${!canM ? 'disabled' : ''} class="col-span-2 py-2 px-2 rounded-lg text-xs font-bold ${canM ? 'bg-slate-600 hover:bg-slate-500 text-white' : 'bg-slate-700/60 text-slate-500 cursor-not-allowed'}">
                            ${prop.mortgageTurns > 0 ? `Выкупить из залога (${formatMoney(unmortCost)})` : `Заложить поле (+${formatMoney(cell.price / 2)})`}
                        </button>
                        ${canDraftAuc ? `
                            <button id="draftMortgageAucBtn" class="col-span-2 py-2 px-2 rounded-lg text-xs font-bold bg-[#f5b041] hover:bg-amber-500 text-slate-950">
                                🔨 Выставить залог на аукцион (${formatMoney(cell.price / 2)})
                            </button>
                        ` : ''}
                    </div>
                `;
            }

            const skinObj = cell.skinId ? SKIN_CATALOG.find(s => s.id === cell.skinId) : null;
            const logoMarkup = skinObj ? skinObj.logoHtml : getBrandSvg(cell.brand);

            openModal(`
                <div class="p-3.5 text-white font-extrabold flex items-center justify-between" style="background-color: ${ind.color}">
                    <span>${cell.name} • ${indLabel}</span>
                    <button onclick="closeModal()" class="bg-black/20 hover:bg-black/40 w-6 h-6 rounded flex items-center justify-center text-xs">✕</button>
                </div>
                <div class="p-4 space-y-3">
                    <div class="flex items-center justify-between bg-white rounded-lg p-3">
                        <div>
                            ${logoMarkup}
                            ${skinObj ? `<div class="text-[10px] font-black mt-1" style="color:${RARITY_META[cell.skinRarity].color}">Скин: ${RARITY_META[cell.skinRarity].name} (+${cell.skinBonusPct}% к ренте)</div>` : ''}
                        </div>
                        <div class="text-right text-slate-800">
                            <div class="text-xs text-slate-500">Стоимость: <strong>${formatMoney(cell.price)}</strong></div>
                            <div class="text-xs">Владелец: <strong style="color:${owner ? owner.theme.solid : '#475569'}">${owner ? owner.name : 'Свободно'}</strong></div>
                        </div>
                    </div>
                    ${rentTableHtml}
                    ${actionsHtml}
                </div>
            `);

            const draftAucBtn = document.getElementById('draftMortgageAucBtn');
            if (draftAucBtn) {
                draftAucBtn.onclick = () => {
                    closeModal();
                    startAuctionModal(cell, Math.floor(cell.price / 2), true);
                };
            }
        }

});

window.MonopolyModules.definePart("hud", function () {
        function formatShort(num) {
            const cur = GAME_MODES[game.mode].currency;
            return `${Number(num).toLocaleString('en-US')}${cur}`;
        }

        function formatMoney(num) {
            const cur = GAME_MODES[game.mode].currency;
            return `${Number(num).toLocaleString('en-US')}${cur}`;
        }

        function logEvent(htmlMsg, colorHex = '#cbd5e1', playerObj = null) {
            const feed = document.getElementById('eventFeed');
            const row = document.createElement('div');
            row.className = 'text-slate-300';
            if (playerObj) {
                row.innerHTML = `<strong style="color:${playerObj.theme.solid}">${playerObj.name}</strong> <span style="color:${colorHex}">${htmlMsg}</span>`;
            } else {
                row.innerHTML = `<span style="color:${colorHex}">${htmlMsg}</span>`;
            }
            feed.appendChild(row);
            feed.scrollTop = feed.scrollHeight;
        }

        function updateAllHUD() {
            document.getElementById('hudModeName').textContent = GAME_MODES[game.mode].name;
            document.getElementById('hudRoundBadge').textContent = `Раунд ${game.round}`;

            // Обновляем плашку «ВАШ ЦВЕТ» и текущего ранга игрока (поддержка Hotseat)
            const curP = getCurrentPlayer();
            const human = (curP && !curP.isAI ? curP : game.players.find(p => !p.isAI)) || game.players[0];
            const rInfo = getRankInfo(playerProfile);
            const idBar = document.getElementById('hudMyIdentityBar');
            if (human) {
                idBar.style.borderColor = human.theme.solid;
                idBar.innerHTML = `
                    <div class="flex items-center gap-2 min-w-0">
                        <span class="w-4 h-4 rounded-full border-2 border-white shrink-0 shadow" style="background:${human.theme.solid}"></span>
                        <span class="font-extrabold text-white truncate">Вы: ${human.name}</span>
                    </div>
                    <span class="px-2 py-0.5 rounded text-[10px] font-black shrink-0" style="background:${rInfo.color}28; color:${rInfo.color}">
                        ${rInfo.icon} ${rInfo.title}
                    </span>
                `;
            }

            updatePlayersStack();
            updateCenterControls();
        }

        function updatePlayersStack() {
            const stack = document.getElementById('playersStack');
            stack.innerHTML = '';

            game.players.forEach((p, idx) => {
                const isActive = idx === game.currentIdx && !p.bankrupt;
                const isHuman = !p.isAI;
                const card = document.createElement('div');
                card.dataset.playerCardId = p.id;
                card.className = `relative rounded-lg p-2.5 transition duration-300 flex flex-col items-center justify-center text-center shadow-md overflow-visible ${
                    p.bankrupt ? 'bg-[#363a40]/40 opacity-45' : isActive ? 'ring-2 ring-white scale-[1.01]' : 'bg-[#363a40]'
                }`;
                card.style.borderLeft = `6px solid ${p.theme.solid}`;
                if (isActive) card.style.background = p.theme.grad;

                const moneyLabel = game.mode === 'soviet'
                    ? formatMoney(p.money)
                    : `$${formatMoney(p.money)}`;

                const luckerStamp = p.luckerBadgeTurns > 0
                    ? `<div class="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-emerald-500 text-slate-950 font-black text-[9px] shadow" title="Сертифицированный лакер!">🍀 ЛАКЕР</div>`
                    : '';

                card.innerHTML = `
                    ${isActive ? `<div id="activeTurnTimerBadge" class="absolute top-1.5 left-1.5 w-6 h-6 rounded-full bg-black/45 text-white font-extrabold text-[11px] flex items-center justify-center">${game.turnTimer}</div>` : ''}
                    ${isHuman ? `<div class="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-black/55 text-white border border-white/25">ВАШ ЦВЕТ</div>` : ''}
                    ${p.credit && !isHuman ? `<div class="absolute top-1.5 right-1.5 bg-black/35 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">💳 ${p.credit.roundsLeft}</div>` : ''}
                    ${luckerStamp}
                    <div class="w-10 h-10 rounded-full border-2 border-white flex items-center justify-center text-lg shadow-md mb-0.5" style="background:${p.theme.solid}">
                        ${p.theme.avatar}
                    </div>
                    <div class="font-bold text-xs sm:text-sm text-white truncate max-w-full flex items-center gap-1">
                        ${p.inJail ? '⛓️' : ''} <span>${p.name}</span>
                    </div>
                    <div class="text-[10px] font-bold opacity-85" style="color:${isActive ? '#ffffff' : p.theme.border}">${p.isAI ? `${BOT_PERSONALITIES[p.personality || 'banker'].icon} ${BOT_PERSONALITIES[p.personality || 'banker'].name}` : p.theme.name}</div>
                    <div class="font-extrabold text-base sm:text-lg mt-0.5 ${p.bankrupt ? 'text-slate-500' : 'text-white'}">
                        ${p.bankrupt ? 'БАНКРОТ' : moneyLabel}
                    </div>
                `;
                stack.appendChild(card);
            });
        }

        function updateCenterControls() {
            const box = document.getElementById('centerActionControls');
            const p = getCurrentPlayer();
            if (!p) return;

            if (game.phase === 'DEBT_RESOLUTION') {
                const debtor = game.players[game.debtPlayerId] || p;
                box.innerHTML = `
                    <button onclick="openDebtResolutionModal(game.players[${debtor.id}])" class="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs shadow-lg animate-pulse">
                        ⚠️ Погасить долг (${formatMoney(Math.max(0, -debtor.money))})
                    </button>`;
                return;
            }

            if (game.phase === 'GAME_OVER') {
                box.innerHTML = `<button onclick="sfx.stopAnthem(); document.getElementById('gameScreen').classList.add('hidden'); document.getElementById('lobbyScreen').classList.remove('hidden'); renderLobby();" class="px-5 py-2 rounded-lg bg-[#f5b041] text-slate-950 font-extrabold text-xs">В лобби</button>`;
                return;
            }

            if (game.phase === 'SELECT_TARGET') {
                box.innerHTML = `
                    <div class="w-full bg-amber-500/20 border border-amber-400/60 rounded-lg px-3 py-2 text-center text-xs font-bold text-amber-200">
                        Кликните по подсвеченной клетке поля! Осталось: <span id="selectTimerCountdown" class="text-white font-black">${game.selectTimer}</span> сек
                    </div>`;
                return;
            }

            if (game.phase === 'PORTAL') {
                if (p.isAI) {
                    box.innerHTML = `<div class="text-xs font-bold text-indigo-300">Бот выбирает направление...</div>`;
                    return;
                }
                const btns = game.portalOptions.map(cid => `
                    <button onclick="executePortalJump(${cid})" class="px-2.5 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow">
                        ${game.mode === 'soviet' ? '🚂' : '🌀'} ${game.cells[cid].name}
                    </button>
                `).join('');
                const extraBtn = game.portalOptions.length < 6
                    ? `<button onclick="buyExtraPortalOption()" ${p.money < 500 ? 'disabled' : ''} class="px-2.5 py-1.5 rounded bg-slate-700 hover:bg-slate-600 text-amber-300 font-bold text-xs">+ Станция (${formatMoney(500)})</button>`
                    : '';
                box.innerHTML = `<div class="flex flex-wrap justify-center gap-1.5">${btns}${extraBtn}</div>`;
                return;
            }

            if (p.isAI) {
                box.innerHTML = `<div class="px-3 py-1.5 rounded bg-black/25 text-xs font-semibold text-slate-300">Ходит ${p.name}...</div>`;
                return;
            }

            if (game.phase === 'ROLL') {
                let html = `<button onclick="rollDice()" class="px-5 py-2 rounded-lg bg-[#f5b041] hover:bg-amber-500 text-slate-950 font-black text-xs sm:text-sm shadow-lg transition transform active:scale-95">🎲 Бросить кубики</button>`;
                if (p.inJail) {
                    html += `<button onclick="payJailBail()" ${p.money < 500 ? 'disabled' : ''} class="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold text-xs">Выйти за ${formatMoney(500)}</button>`;
                }
                box.innerHTML = html;
            } else if (game.phase === 'MOVING') {
                box.innerHTML = `<div class="text-xs text-slate-400 font-semibold">Перемещение...</div>`;
            } else if (game.phase === 'BUY_OR_AUCTION') {
                const cell = game.cells[game.pendingCellId];
                const canBuy = p.money >= cell.price;
                box.innerHTML = `
                    <button onclick="handleBuyProperty()" ${!canBuy ? 'disabled' : ''} class="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-extrabold text-xs shadow">
                        Купить ${cell.name} (${formatMoney(cell.price)})
                    </button>
                    <button onclick="handleDeclinePurchase()" class="px-4 py-2 rounded-lg bg-slate-600 hover:bg-slate-500 text-white font-bold text-xs">
                        ${game.mode === 'retro' ? 'Отказаться' : 'На аукцион'}
                    </button>
                `;
            } else if (game.phase === 'END_TURN') {
                box.innerHTML = `<button onclick="finishTurn()" class="px-5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-extrabold text-xs sm:text-sm shadow-lg">Завершить ход</button>`;
            }
        }

});

window.MonopolyModules.definePart("modal-controls", function () {
        /**
         * ============================================================================
         * 18. МОДАЛЬНЫЕ ОКНА И СПРАВКА
         * ============================================================================
         */
        function openModal(html) {
            const backdrop = document.getElementById('modalBackdrop');
            const box = document.getElementById('modalBox');
            box.innerHTML = html;
            backdrop.classList.remove('hidden');
            backdrop.classList.add('flex');
        }

        function closeModal() {
            const backdrop = document.getElementById('modalBackdrop');
            backdrop.classList.add('hidden');
            backdrop.classList.remove('flex');
        }

        document.getElementById('soundBtn').onclick = (e) => {
            sfx.enabled = !sfx.enabled;
            if (!sfx.enabled) sfx.stopAnthem();
            e.target.textContent = sfx.enabled ? '🔊' : '🔇';
        };

        document.getElementById('menuBtn').onclick = () => {
            sfx.stopAnthem();
            clearInterval(game.turnInterval);
            clearInterval(game.clockInterval);
            clearInterval(game.selectInterval);
            if (game.phase !== 'GAME_OVER') saveActiveMatch();
            if (isBoardFullscreen) {
                isBoardFullscreen = false;
                document.getElementById('leftSidebar').classList.remove('hidden');
                document.getElementById('fsBtnText').textContent = 'Во весь экран';
                document.getElementById('fsBtnIcon').textContent = '⛶';
            }
            document.getElementById('gameScreen').classList.add('hidden');
            document.getElementById('lobbyScreen').classList.remove('hidden');
            renderLobby();
        };

        // Динамическое масштабирование поля на 100% доступного экрана без пустых отступов
        let isBoardFullscreen = false;
        function updateBoardScale() {
            const leftEl = document.getElementById('leftSidebar');
            const isDesktop = window.innerWidth >= 1024;

            let usedW = 0;
            if (!isBoardFullscreen && isDesktop && leftEl) {
                usedW = leftEl.offsetWidth;
            }

            const stageEl = document.getElementById('boardStage');
            const pad = window.innerWidth < 640 ? 44 : 54;
            const stageW = stageEl && stageEl.clientWidth > 0 ? stageEl.clientWidth : (window.innerWidth - usedW);
            const stageH = stageEl && stageEl.clientHeight > 0 ? stageEl.clientHeight : (isDesktop ? window.innerHeight : window.innerHeight * 0.72);
            const availW = Math.max(280, stageW - pad);
            const availH = Math.max(280, stageH - pad);
            const size = Math.floor(Math.min(availW, availH));

            document.documentElement.style.setProperty('--board-size', `${size}px`);
            resizeFxCanvas();
        }

        window.addEventListener('resize', updateBoardScale);
        if (window.ResizeObserver) {
            new ResizeObserver(() => updateBoardScale()).observe(document.body);
        }

        document.getElementById('toggleFullscreenBoardBtn').onclick = () => {
            isBoardFullscreen = !isBoardFullscreen;
            const leftEl = document.getElementById('leftSidebar');
            const textEl = document.getElementById('fsBtnText');
            const iconEl = document.getElementById('fsBtnIcon');

            if (isBoardFullscreen) {
                leftEl.classList.add('hidden');
                textEl.textContent = 'Вернуть панель';
                iconEl.textContent = '🗗';
            } else {
                leftEl.classList.remove('hidden');
                textEl.textContent = 'Во весь экран';
                iconEl.textContent = '⛶';
            }
            updateBoardScale();
        };

        document.getElementById('openRulesModalBtn').onclick = () => {
            openModal(`
                <div class="p-4 bg-[#26292e] font-extrabold text-base flex justify-between items-center">
                    <span>📖 Особенности режимов и инвентаря</span>
                    <button onclick="closeModal()" class="text-slate-400 hover:text-white">✕</button>
                </div>
                <div class="p-5 space-y-2.5 text-xs text-slate-300 max-h-[70vh] overflow-y-auto leading-relaxed">
                    <div><strong class="text-[#f5b041]">1. Обычная игра:</strong> старт 15,000k, круг +2,000k (до 46 мин), равномерная постройка филиалов, налог на аренду с 61 мин (50% → 99%).</div>
                    <div><strong class="text-[#f5b041]">2. Быстрая игра:</strong> старт 17,500k, залог 7 раундов, неравномерная постройка до большой звезды, после 7 раунда появляется 3-й «Быстрый кубик».</div>
                    <div><strong class="text-red-400">3. Советская Классика:</strong> советские бренды (Красная Москва, Жигули, Пломбир 48 коп., Аэрофлот, Зенит), оплата в рублях, Касса взаимопомощи, Спортлото-82 и сюжетные анимированные плакаты при аресте ОБХСС и крупных выплатах!</div>
                    <div><strong class="text-[#f5b041]">4. Расклад:</strong> матч на 3 игроков с бюджетом 25,000k, авто-раздача 27 фирм из 3 корзин, продажа филиалов за 75%, «Апокалипсис» в Шансе.</div>
                    <div><strong class="text-[#f5b041]">5. Перестановка 3:</strong> поля перемешаны, филиалы строятся сразу без монополии.</div>
                    <div><strong class="text-[#f5b041]">6. Ретро (2015):</strong> без разработчиков игр и аукционов, бессрочный залог, Парк отдыха и Круговой налог.</div>
                    <div class="pt-2 border-t border-white/10"><strong class="text-sky-400">🎒 Скины и ранги:</strong> после каждого матча обновляется рейтинг MMR и выпадает кейс со скином бренда (Обычный +5%, Необычный +10%, Редкий +15%, Мифический +22%, Легендарный +30% к ренте).</div>
                </div>
            `);
        };

});

