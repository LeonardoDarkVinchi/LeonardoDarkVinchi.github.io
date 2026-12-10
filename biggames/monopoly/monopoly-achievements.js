// Monopoly — achievements
// Исполняемые фрагменты общего runtime внутри iframe. См. README.md.

window.MonopolyModules.definePart("achievement-catalog", function () {
        const ACHIEVEMENTS_CATALOG = [
            { id: 'first_monopoly', icon: '👑', title: 'Монополист',          desc: 'Соберите полный комплект фирм одной отрасли',        mmrBonus: 20 },
            { id: 'auction_shark',  icon: '🔨', title: 'Акула аукциона',      desc: 'Выиграйте торги за предприятие на аукционе',        mmrBonus: 15 },
            { id: 'tycoon_50k',     icon: '💎', title: 'Олигарх M1',          desc: 'Достигните общего капитала 50,000+ в матче',         mmrBonus: 30 },
            { id: 'soviet_hero',    icon: '☭',  title: 'Герой пятилетки',     desc: 'Одержите победу в режиме «Советская Классика»',     mmrBonus: 25 },
            { id: 'debt_survivor',  icon: '🔥', title: 'Из пепла',            desc: 'Выйдите из долга ниже -1,500 и выиграйте партию',   mmrBonus: 35 },
            { id: 'jackpot_king',   icon: '🎰', title: 'Счастливчик',         desc: 'Сорвите Джекпот или выиграйте в Спортлото-82',      mmrBonus: 20 },
            { id: 'clean_record',   icon: '🛡️', title: 'Неприкасаемый',      desc: 'Выиграйте партию ни разу не попав в тюрьму / ОБХСС', mmrBonus: 25 },
            { id: 'skin_collector', icon: '🎒', title: 'Коллекционер брендов',desc: 'Соберите 8 или более скинов фирм в инвентаре',      mmrBonus: 20 }
        ];

        function unlockAchievement(achId) {
            const ach = ACHIEVEMENTS_CATALOG.find(a => a.id === achId);
            if (!ach) return;
            if (!Array.isArray(playerProfile.achievements)) playerProfile.achievements = [];
            if (playerProfile.achievements.includes(achId)) return;

            playerProfile.achievements.push(achId);
            playerProfile.mmr += ach.mmrBonus;
            savePlayerProfile();
            sfx.achievement();

            const badge = document.getElementById('lobbyAchCountBadge');
            if (badge) badge.textContent = `${playerProfile.achievements.length}/${ACHIEVEMENTS_CATALOG.length}`;

            const container = document.getElementById('achievementToastContainer');
            if (container) {
                const toast = document.createElement('div');
                toast.className = 'ach-toast bg-gradient-to-r from-amber-950 via-slate-900 to-slate-950 border-2 border-amber-400 rounded-xl p-2.5 shadow-2xl flex items-center gap-2.5 text-white';
                toast.innerHTML = `
                    <div class="w-9 h-9 rounded-lg bg-amber-400/20 border border-amber-400 flex items-center justify-center text-xl shrink-0">${ach.icon}</div>
                    <div class="min-w-0">
                        <div class="text-[9px] font-black uppercase tracking-wider text-amber-400">🏆 Достижение (+${ach.mmrBonus} MMR)</div>
                        <div class="font-extrabold text-xs text-white truncate">${ach.title}</div>
                        <div class="text-[10px] text-slate-300 leading-tight">${ach.desc}</div>
                    </div>
                `;
                container.appendChild(toast);
                setTimeout(() => toast.remove(), 4300);
            }
            if (document.getElementById('gameScreen') && !document.getElementById('gameScreen').classList.contains('hidden')) {
                logEvent(`🏆 Получено достижение «${ach.title}» (+${ach.mmrBonus} MMR)!`, '#fbbf24');
            }
        }

});

window.MonopolyModules.definePart("achievement-ui", function () {
        document.getElementById('openAchievementsLobbyBtn').onclick = openAchievementsModal;

        function openAchievementsModal() {
            const unlocked = Array.isArray(playerProfile.achievements) ? playerProfile.achievements : [];
            const listHtml = ACHIEVEMENTS_CATALOG.map(ach => {
                const isDone = unlocked.includes(ach.id);
                return `
                    <div class="p-3 rounded-xl border ${isDone ? 'bg-amber-950/35 border-amber-400/70' : 'bg-[#26292e] border-white/10 opacity-60'} flex items-center gap-3">
                        <div class="w-11 h-11 rounded-xl ${isDone ? 'bg-amber-400/20 border border-amber-400' : 'bg-slate-800 border border-white/10 grayscale'} flex items-center justify-center text-2xl shrink-0">
                            ${ach.icon}
                        </div>
                        <div class="flex-1 min-w-0">
                            <div class="flex items-center justify-between gap-2">
                                <span class="font-extrabold text-xs sm:text-sm ${isDone ? 'text-amber-300' : 'text-slate-300'}">${ach.title}</span>
                                <span class="px-2 py-0.5 rounded text-[10px] font-black ${isDone ? 'bg-emerald-500 text-slate-950' : 'bg-slate-700 text-slate-400'}">
                                    ${isDone ? '✓ Открыто' : `+${ach.mmrBonus} MMR`}
                                </span>
                            </div>
                            <div class="text-xs text-slate-400 mt-0.5">${ach.desc}</div>
                        </div>
                    </div>
                `;
            }).join('');

            openModal(`
                <div class="p-4 bg-[#26292e] font-extrabold text-base flex items-center justify-between">
                    <span>🏆 Достижения игрока (${unlocked.length}/${ACHIEVEMENTS_CATALOG.length})</span>
                    <button onclick="closeModal(); renderLobby();" class="text-slate-400 hover:text-white">✕</button>
                </div>
                <div class="p-4 bg-[#1e2125] space-y-2.5 max-h-[68vh] overflow-y-auto">
                    ${listHtml}
                </div>
            `);
        }

});

