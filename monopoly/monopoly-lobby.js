// Monopoly — lobby
// Исполняемые фрагменты общего runtime внутри iframe. См. README.md.

window.MonopolyModules.definePart("lobby", function () {
        /**
         * ============================================================================
         * 7. ИНИЦИАЛИЗАЦИЯ ЛОББИ ВЫБОРА РЕЖИМА И РАНГА
         * ============================================================================
         */
        function renderLobby() {
            // Обновляем бейджи инвентаря, достижений и карточку ранга
            document.getElementById('lobbyInvCountBadge').textContent = playerProfile.ownedSkins.length;
            const achCount = Array.isArray(playerProfile.achievements) ? playerProfile.achievements.length : 0;
            const achBadgeEl = document.getElementById('lobbyAchCountBadge');
            if (achBadgeEl) achBadgeEl.textContent = `${achCount}/${ACHIEVEMENTS_CATALOG.length}`;
            updateSavedMatchBanner();
            const rInfo = getRankInfo(playerProfile);
            document.getElementById('lobbyRankCard').innerHTML = `
                <div class="flex items-center justify-between mb-1.5">
                    <div class="flex items-center gap-2">
                        <span class="text-xl">${rInfo.icon}</span>
                        <div>
                            <div class="text-xs font-extrabold" style="color:${rInfo.color}">${rInfo.title}</div>
                            <div class="text-[10px] text-slate-400">Рейтинг: <strong class="text-white">${rInfo.mmr} MMR</strong> • Побед: ${playerProfile.wins}/${playerProfile.matchesPlayed}</div>
                        </div>
                    </div>
                </div>
                <div class="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
                    <div class="h-full transition-all duration-500" style="width:${rInfo.progressPct}%; background:${rInfo.color}"></div>
                </div>
                <div class="text-[10px] text-slate-400 mt-1 text-right">${rInfo.nextLabel}</div>
            `;

            const listEl = document.getElementById('modeListContainer');
            listEl.innerHTML = '';

            Object.values(GAME_MODES).forEach(m => {
                const active = lobbyState.mode === m.id;
                const isSoviet = m.id === 'soviet';
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = `w-full text-left p-3 rounded-lg transition ${
                    active
                        ? (isSoviet ? 'bg-red-700 text-amber-200 shadow-md ring-2 ring-amber-400' : 'bg-[#f5b041] text-white shadow-md')
                        : (isSoviet ? 'bg-red-50 hover:bg-red-100 text-red-950 border border-red-200' : 'hover:bg-slate-200/70 text-slate-700')
                }`;
                btn.innerHTML = `
                    <div class="font-extrabold text-sm sm:text-base leading-tight flex items-center justify-between">
                        <span>${isSoviet ? '☭ ' : ''}${m.name}</span>
                        ${isSoviet ? '<span class="text-[10px] px-1.5 py-0.5 rounded bg-amber-400 text-red-950 font-black">ХИТ</span>' : ''}
                    </div>
                    <div class="text-xs mt-0.5 ${active ? 'opacity-95' : 'text-slate-500'}">${m.shortDesc}</div>
                `;
                btn.onclick = () => {
                    lobbyState.mode = m.id;
                    if (m.fixedPlayers) lobbyState.playerCount = m.fixedPlayers;
                    if (m.id === 'soviet' && lobbyState.skin === 'classic') lobbyState.skin = 'soviet';
                    renderLobby();
                };
                listEl.appendChild(btn);
            });

            const curMode = GAME_MODES[lobbyState.mode];
            document.getElementById('lobbyModeTitle').textContent = curMode.name;
            const badgeEl = document.getElementById('lobbyModeBadge');
            badgeEl.textContent = curMode.badge;
            badgeEl.className = curMode.id === 'soviet'
                ? 'px-3 py-1 rounded-full text-xs font-extrabold bg-red-700 text-amber-300'
                : 'px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800';
            document.getElementById('lobbyModeDesc').textContent = curMode.fullDesc;

            const featEl = document.getElementById('lobbyModeFeatures');
            featEl.className = curMode.id === 'soviet'
                ? 'bg-red-900 text-amber-100 rounded-lg p-3 mb-4 text-xs sm:text-sm grid grid-cols-2 sm:grid-cols-4 gap-2 shadow-inner border border-amber-400/40'
                : 'bg-[#9aa3ad] text-white rounded-lg p-3 mb-4 text-xs sm:text-sm grid grid-cols-2 sm:grid-cols-4 gap-2 shadow-inner';
            featEl.innerHTML = curMode.features.map(([k, v]) => `
                <div class="bg-black/20 rounded px-2.5 py-1.5">
                    <div class="text-[10px] uppercase opacity-80">${k}</div>
                    <div class="font-extrabold text-xs sm:text-sm">${v}</div>
                </div>
            `).join('');

            // Кнопки количества игроков
            document.querySelectorAll('.cnt-btn').forEach(b => {
                const cnt = parseInt(b.dataset.cnt, 10);
                const disabled = curMode.fixedPlayers && cnt !== curMode.fixedPlayers;
                b.disabled = disabled;
                b.className = `cnt-btn px-3 py-1 rounded text-xs font-bold transition ${
                    disabled ? 'opacity-35 cursor-not-allowed bg-slate-200 text-slate-500' :
                    lobbyState.playerCount === cnt ? 'bg-[#f5b041] text-white shadow-xs' : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
                }`;
            });

            // Карточки настройки игроков с яркой индикацией цвета
            const pGrid = document.getElementById('lobbyPlayersGrid');
            pGrid.innerHTML = '';
            const activeHumansCount = lobbyState.players.slice(0, lobbyState.playerCount).filter(x => !x.isAI).length;
            for (let i = 0; i < lobbyState.playerCount; i++) {
                const p = lobbyState.players[i];
                const theme = PLAYER_THEMES[i];
                const pers = BOT_PERSONALITIES[p.personality || 'banker'];
                const row = document.createElement('div');
                row.className = 'flex items-center gap-2 p-2 rounded-lg border-2 bg-slate-50';
                row.style.borderColor = theme.solid;
                row.innerHTML = `
                    <div class="w-8 h-8 rounded-full flex items-center justify-center text-sm shrink-0 text-white shadow-xs ring-2 ring-offset-1" style="background:${theme.solid}; --tw-ring-color:${theme.solid}">${theme.avatar}</div>
                    <div class="flex-1 min-w-0">
                        <input type="text" value="${p.name}" maxlength="15" class="w-full bg-white border border-slate-300 rounded px-2 py-0.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-amber-500">
                        <div class="flex items-center justify-between gap-1 mt-0.5">
                            <span class="text-[10px] font-bold truncate" style="color:${theme.solid}">${theme.name} ${!p.isAI ? (activeHumansCount > 1 ? '• Hotseat' : '• ВЫ') : ''}</span>
                            ${p.isAI ? `
                                <select class="bot-pers-sel bg-white border border-slate-300 rounded px-1 py-0 text-[10px] font-bold text-slate-700 focus:outline-none" title="${pers.desc}">
                                    <option value="shark" ${p.personality === 'shark' ? 'selected' : ''}>🦈 Акула</option>
                                    <option value="banker" ${p.personality === 'banker' ? 'selected' : ''}>🏦 Банкир</option>
                                    <option value="adventurer" ${p.personality === 'adventurer' ? 'selected' : ''}>🎲 Авантюрист</option>
                                </select>
                            ` : ''}
                        </div>
                    </div>
                    <button type="button" class="toggle-ai-btn px-2 py-1 rounded text-[11px] font-bold shrink-0 ${p.isAI ? 'bg-indigo-100 hover:bg-indigo-200 text-indigo-700' : 'bg-emerald-600 hover:bg-emerald-500 text-white'}">
                        ${p.isAI ? '🤖 Бот' : '👤 Игрок'}
                    </button>
                `;
                row.querySelector('input').oninput = (e) => { p.name = e.target.value || `Игрок ${i + 1}`; };
                const persSel = row.querySelector('.bot-pers-sel');
                if (persSel) {
                    persSel.onchange = (e) => { p.personality = e.target.value; renderLobby(); };
                }
                row.querySelector('.toggle-ai-btn').onclick = () => {
                    if (!p.isAI && activeHumansCount <= 1) {
                        sfx.cashOut();
                        return;
                    }
                    p.isAI = !p.isAI;
                    renderLobby();
                };
                pGrid.appendChild(row);
            }

            // Инвентарь скинов кубиков
            const skinsEl = document.getElementById('diceSkinsGrid');
            skinsEl.innerHTML = '';
            DICE_SKINS.forEach(s => {
                const sel = lobbyState.skin === s.id;
                const card = document.createElement('button');
                card.type = 'button';
                card.className = `p-1.5 rounded-lg border text-center transition flex flex-col items-center gap-1 ${
                    sel ? 'border-[#f5b041] bg-amber-50 ring-2 ring-[#f5b041]/40' : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                }`;
                card.innerHTML = `
                    <div class="w-7 h-7 rounded-md flex items-center justify-center font-black text-xs shadow-xs border-2 border-slate-900" style="background:${s.previewBg}; color:${s.previewFg}">⚄</div>
                    <span class="text-[10px] font-bold text-slate-700 truncate w-full">${s.name}</span>
                `;
                card.onclick = () => { lobbyState.skin = s.id; renderLobby(); };
                skinsEl.appendChild(card);
            });
        }

        document.querySelectorAll('.cnt-btn').forEach(b => {
            b.onclick = () => {
                lobbyState.playerCount = parseInt(b.dataset.cnt, 10);
                renderLobby();
            };
        });

        document.getElementById('startMatchBtn').onclick = () => {
            sfx.init();
            sfx.chance();
            lobbyState.timeScale = parseInt(document.getElementById('timeScaleSelect').value, 10);
            startMatch();
        };

});

