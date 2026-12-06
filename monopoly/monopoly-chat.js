// Monopoly — chat
// Исполняемые фрагменты общего runtime внутри iframe. См. README.md.

window.MonopolyModules.definePart("chat-taunts", function () {
        /**
         * ============================================================================
         * 16. РАСШИРЕННАЯ СИСТЕМА 10 НАСМЕШЕК, ЧАТ И CANVAS-ЭФФЕКТЫ
         * ============================================================================
         */
        function resolveTauntTarget(targetOverride) {
            if (targetOverride) return targetOverride;
            const sel = document.getElementById('tauntTargetSelect');
            if (sel && sel.value !== 'auto') {
                const id = parseInt(sel.value, 10);
                if (game.players[id] && !game.players[id].bankrupt) return game.players[id];
            }
            return getCurrentPlayer();
        }

        function triggerTaunt(kind, senderOverride = null, targetOverride = null) {
            const human = game.players.find(pl => !pl.isAI) || getCurrentPlayer();
            const sender = senderOverride || human;
            const target = resolveTauntTarget(targetOverride);

            sfx.taunt(kind);
            const overlay = document.getElementById('tauntOverlay');
            const boardWrap = document.getElementById('boardWrapper');
            overlay.classList.remove('hidden');

            if (kind === 'lucker') {
                // Вешаем временный штамп 🍀 на карточку жертвы подкрутки
                if (target) {
                    target.luckerBadgeTurns = 2;
                    updatePlayersStack();
                }
                spawnEmojiRain(['🍀', '🎰', '🎲', '7️⃣', '🧲'], 48);
                overlay.innerHTML = `
                    <div class="taunt-banner bg-gradient-to-b from-emerald-950 via-slate-950 to-amber-950 text-white border-4 border-amber-400 rounded-2xl p-4 sm:p-5 text-center shadow-2xl max-w-md">
                        <div class="inline-flex items-center gap-1.5 bg-black/75 border-2 border-amber-400 rounded-xl px-3 py-1 mb-2 shadow-inner">
                            <span class="px-2 py-0.5 rounded bg-amber-400 text-slate-950 font-black text-base">7</span>
                            <span class="px-2 py-0.5 rounded bg-amber-400 text-slate-950 font-black text-base">7</span>
                            <span class="px-2 py-0.5 rounded bg-amber-400 text-slate-950 font-black text-base">7</span>
                            <span class="ml-1 text-lg">🎲6:6</span>
                        </div>
                        <div class="text-[10px] font-black tracking-widest uppercase text-emerald-300 mb-1">
                            🍀 СЕРТИФИКАТ ПОДТВЕРЖДЁН • ИГРОК: ${target.name} 🍀
                        </div>
                        <div class="font-black text-xl sm:text-3xl text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-amber-300 to-rose-400 uppercase tracking-tight leading-none">
                            СЕРТИФИЦИРОВАННЫЙ<br>ЛАКЕРНЫЙ ХУЕСОС!
                        </div>
                        <div class="text-[11px] text-amber-200/95 mt-2 font-bold">
                            Внимание! Зафиксирована критическая подкрутка кубиков и аномальное везение!
                        </div>
                    </div>`;
                logEvent(`вручает сертификат игроку ${target.name}: «🎰 СЕРТИФИЦИРОВАННЫЙ ЛАКЕРНЫЙ ХУЕСОС 🍀»!`, '#34d399', sender);
            } else if (kind === 'clown') {
                spawnEmojiRain(['🤡', '🎪', '🎈', '🔴'], 42);
                overlay.innerHTML = `
                    <div class="taunt-banner bg-gradient-to-br from-rose-900 to-amber-900 text-white border-4 border-rose-400 rounded-2xl p-5 text-center shadow-2xl max-w-md">
                        <div class="text-4xl sm:text-5xl mb-1">🎪🤡🎈</div>
                        <div class="font-black text-xl sm:text-2xl text-amber-300 uppercase">ЦИРК УЕХАЛ,</div>
                        <div class="font-black text-base sm:text-lg text-white uppercase mt-0.5">А ГЛАВНЫЙ АРТИСТ ОСТАЛСЯ НА ЭТОМ ПОЛЕ!</div>
                        <div class="text-[11px] text-rose-200 mt-1.5 font-semibold">Бенефис для ${target.name} от ${sender.name}</div>
                    </div>`;
                logEvent(`вызывает шапито для ${target.name}: «🤡 Цирк уехал, а главный артист остался!»`, '#fb7185', sender);
            } else if (kind === 'salt') {
                spawnEmojiRain(['🧂', '❄️', '💎', '🤍'], 55);
                overlay.innerHTML = `
                    <div class="taunt-banner bg-slate-900/95 text-white border-4 border-slate-300 rounded-2xl p-5 text-center shadow-2xl max-w-md">
                        <div class="text-4xl sm:text-5xl mb-1">🧂⛰️🧂</div>
                        <div class="font-black text-xl sm:text-2xl text-sky-200 uppercase">СОЛЕВОЙ ЗАВОД ОТКРЫТ!</div>
                        <div class="text-xs text-slate-200 mt-1.5 font-bold">
                            Добыча соли у игрока <span class="text-amber-300">${target.name}</span> превысила годовую норму на 400%!
                        </div>
                    </div>`;
                logEvent(`открывает солевой завод: «🧂 Добыча соли превысила норму на 400%!»`, '#e2e8f0', sender);
            } else if (kind === 'stonks') {
                spawnEmojiRain(['📉', '💸', '🪙', '😭'], 44);
                overlay.innerHTML = `
                    <div class="taunt-banner bg-gradient-to-t from-red-950 to-slate-950 text-white border-4 border-red-500 rounded-2xl p-5 text-center shadow-2xl max-w-md">
                        <div class="text-4xl sm:text-5xl mb-1">📉📉📉</div>
                        <div class="font-black text-xl sm:text-2xl text-red-400 uppercase">МАМКИН БИЗНЕСМЕН • NOT STONKS</div>
                        <div class="text-xs text-amber-200 mt-1.5 font-bold">
                            Инвестиционная стратегия ${target.name} успешно ушла в отрицательный рост!
                        </div>
                    </div>`;
                logEvent(`оценивает портфель ${target.name}: «📉 Мамкин бизнесмен (NOT STONKS)!»`, '#f87171', sender);
            } else if (kind === 'major') {
                overlay.innerHTML = `
                    <div class="taunt-banner obkhss-siren bg-[#1a1012]/95 border-4 border-red-500 rounded-2xl p-5 text-center max-w-md shadow-2xl">
                        <div class="text-3xl sm:text-4xl mb-1">🚨☎️🕵️‍♂️</div>
                        <div class="font-black text-lg sm:text-xl text-amber-300 uppercase">АЛЛО, ОБХСС?</div>
                        <div class="text-xs text-slate-200 mt-1.5 font-semibold">
                            «Товарищ майор уже выехал проверять доходы гражданина <span class="text-white underline">${target.name}</span>!»
                        </div>
                    </div>`;
                logEvent(`набирает 02: «🚨 Алло, ОБХСС? Товарищ майор уже выехал!»`, '#60a5fa', sender);
            } else if (kind === 'iq200') {
                spawnEmojiRain(['🧠', '0️⃣', '1️⃣', '⚡'], 46);
                overlay.innerHTML = `
                    <div class="taunt-banner bg-emerald-950/95 text-emerald-300 border-4 border-emerald-400 rounded-2xl p-5 text-center shadow-2xl max-w-md font-mono">
                        <div class="text-4xl sm:text-5xl mb-1">🧠✨🌌</div>
                        <div class="font-black text-xl sm:text-2xl text-white uppercase">ГЕНИЙ 200 IQ</div>
                        <div class="text-xs text-emerald-300 mt-1.5 font-bold">
                            «Шах и мат, атеисты — гениальный мув на 200 IQ от ${target.name}!»
                        </div>
                    </div>`;
                logEvent(`восхищается ходом ${target.name}: «🧠 Шах и мат — гениальный мув на 200 IQ!»`, '#34d399', sender);
            } else if (kind === 'pressf') {
                spawnEmojiRain(['🇫', '⚰️', '🕯️', '🥀'], 42);
                overlay.innerHTML = `
                    <div class="taunt-banner bg-black/95 text-purple-200 border-4 border-purple-500 rounded-2xl p-5 text-center shadow-2xl max-w-md">
                        <div class="text-4xl sm:text-5xl mb-1">⚰️🕯️🇫</div>
                        <div class="font-black text-2xl sm:text-3xl text-white uppercase tracking-widest">PRESS F TO PAY RESPECTS</div>
                        <div class="text-xs text-purple-300 mt-1.5 font-bold">
                            Помянем баланс игрока ${target.name}... Звучит музыка из мема!
                        </div>
                    </div>`;
                logEvent(`нажимает F за баланс ${target.name}: «⚰️ Press F (Помянем)!»`, '#c084fc', sender);
            } else if (kind === 'eralash') {
                overlay.innerHTML = `
                    <div class="taunt-banner bg-amber-400 text-slate-950 border-4 border-black rounded-2xl p-6 text-center shadow-2xl">
                        <div class="font-black text-4xl sm:text-5xl tracking-tight">ВСЁ!</div>
                        <div class="font-bold text-sm mt-1">Парам-парам-пам! Фьить-ха! 🎬</div>
                    </div>`;
                logEvent(`включает насмешку «🎬 ВСЁ! Парам-парам-пам! Фьить-ха!»`, '#f5b041', sender);
            } else if (kind === 'fatality') {
                boardWrap.classList.remove('shake-active');
                void boardWrap.offsetWidth;
                boardWrap.classList.add('shake-active');
                overlay.innerHTML = `
                    <div class="taunt-banner bg-rose-950/95 text-rose-500 border-2 border-rose-500 rounded-2xl p-6 text-center shadow-2xl">
                        <div class="font-black text-3xl sm:text-5xl tracking-widest uppercase">FATALITY</div>
                        <div class="text-xs text-rose-300 mt-1">Экономический нокаут для ${target.name} от ${sender.name}</div>
                    </div>`;
                logEvent(`включает насмешку «💀 FATALITY!»`, '#f43f5e', sender);
            } else if (kind === 'donate') {
                spawnEmojiRain(['💰', '💵', '🤑', '💎'], 40);
                overlay.innerHTML = `
                    <div class="taunt-banner bg-gradient-to-br from-emerald-900 to-slate-950 text-white border-4 border-emerald-400 rounded-2xl p-5 text-center shadow-2xl max-w-md">
                        <div class="text-4xl sm:text-5xl mb-1">🤑💰💵</div>
                        <div class="font-black text-xl sm:text-2xl text-emerald-300 uppercase">СПАСИБО ЗА ДОНАТ!</div>
                        <div class="text-xs text-slate-200 mt-1.5 font-bold">
                            Касса игрока <span class="text-amber-300">${sender.name}</span> успешно пополнена за счёт <span class="text-white underline">${target.name}</span>!
                        </div>
                    </div>`;
                logEvent(`благодарит ${target.name}: «🤑 Спасибо за щедрый донат в кассу!»`, '#34d399', sender);
            } else {
                overlay.innerHTML = `
                    <div class="taunt-banner bg-black/95 text-white border border-white/20 rounded-xl p-6 text-center shadow-2xl font-serif">
                        <div class="text-xs uppercase tracking-widest text-slate-400">Directed by</div>
                        <div class="text-xl sm:text-2xl font-bold mt-1">Robert B. Weide</div>
                        <div class="text-xs text-slate-300 mt-2">В главных ролях: ${sender.name} и ${target.name}</div>
                    </div>`;
                logEvent(`запускает титры Directed by Robert B. Weide!`, '#38bdf8', sender);
            }

            setTimeout(() => overlay.classList.add('hidden'), 4300);
        }

        document.getElementById('chatForm').onsubmit = (e) => {
            e.preventDefault();
            const inp = document.getElementById('chatInput');
            const text = inp.value.trim();
            if (!text) return;
            inp.value = '';
            const me = game.players.find(p => !p.isAI) || getCurrentPlayer();
            logEvent(`: ${text}`, '#ffffff', me);
        };

});

