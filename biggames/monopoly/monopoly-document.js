// HTML-разметка игры, без экранирования каждой строки.
window.MonopolyModules.defineText("document-head", String.raw`<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Монополия — Браузерная экономическая стратегия</title>
    <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2064%2064%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22bg%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%221%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%231e293b%22/%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%230f172a%22/%3E%3C/linearGradient%3E%3ClinearGradient%20id%3D%22gold%22%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%221%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23fde047%22/%3E%3Cstop%20offset%3D%2250%25%22%20stop-color%3D%22%23f59e0b%22/%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23b45309%22/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect%20x%3D%223%22%20y%3D%223%22%20width%3D%2258%22%20height%3D%2258%22%20rx%3D%2215%22%20fill%3D%22url%28%23bg%29%22%20stroke%3D%22url%28%23gold%29%22%20stroke-width%3D%223.5%22/%3E%3Cpath%20d%3D%22M19%2036%20L22%2016%20C22%2014%2025%2013%2032%2013%20C39%2013%2042%2014%2042%2016%20L45%2036%20Z%22%20fill%3D%22%23f8fafc%22/%3E%3Crect%20x%3D%2220.5%22%20y%3D%2230%22%20width%3D%2223%22%20height%3D%225.5%22%20rx%3D%221.5%22%20fill%3D%22url%28%23gold%29%22/%3E%3Cellipse%20cx%3D%2232%22%20cy%3D%2237.5%22%20rx%3D%2221%22%20ry%3D%224.5%22%20fill%3D%22%23e2e8f0%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%221.5%22/%3E%3Ccircle%20cx%3D%2247%22%20cy%3D%2246%22%20r%3D%2210%22%20fill%3D%22url%28%23gold%29%22%20stroke%3D%22%230f172a%22%20stroke-width%3D%222%22/%3E%3Ctext%20x%3D%2247%22%20y%3D%2250.5%22%20text-anchor%3D%22middle%22%20font-family%3D%22Arial%2Csans-serif%22%20font-weight%3D%22900%22%20font-size%3D%2212%22%20fill%3D%22%230f172a%22%3E%D0%9C%3C/text%3E%3C/svg%3E">
    `);
window.MonopolyModules.defineText("document-between-styles", String.raw`
    <!-- Original CDN optionally loaded by adapter. -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Roboto+Condensed:wght@700;800;900&display=swap" rel="stylesheet" media="print" onload="this.media='all'">
    `);
window.MonopolyModules.defineText("document-body", String.raw`
</head>
<body class="bg-[#26292e] text-slate-100 font-['Inter'] min-h-screen flex flex-col select-none">

    <!-- ==================== 1. ЛОББИ ВЫБОРА РЕЖИМА И ИНВЕНТАРЯ ==================== -->
    <div id="lobbyScreen" class="flex-1 flex items-center justify-center p-3 sm:p-6 bg-gradient-to-br from-[#1f2226] via-[#26292e] to-[#1a1d21]">
        <div class="w-full max-w-6xl bg-white text-slate-800 rounded-xl shadow-2xl overflow-hidden flex flex-col md:flex-row border border-slate-700/40">
            
            <!-- Левая колонка: Список 6 режимов и карточка ранга -->
            <div class="w-full md:w-[320px] bg-[#f4f5f7] border-b md:border-b-0 md:border-r border-slate-200 p-3 flex flex-col justify-between shrink-0">
                <div>
                    <div class="px-2 py-1.5 mb-2 flex items-center justify-between">
                        <div class="flex items-center gap-2">
                            <div class="w-8 h-8 rounded-lg bg-slate-900 border border-amber-400/80 flex items-center justify-center shadow shrink-0" title="Монополия">
                                <svg class="w-6 h-6" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M17 36 L20.5 15 C21 13 25 12 32 12 C39 12 43 13 43.5 15 L47 36 Z" fill="#f8fafc"/>
                                    <rect x="19" y="29.5" width="26" height="5.5" rx="1.5" fill="#f5b041"/>
                                    <ellipse cx="32" cy="37.5" rx="22" ry="4.5" fill="#e2e8f0"/>
                                    <circle cx="48" cy="47" r="10.5" fill="#f5b041" stroke="#0f172a" stroke-width="2"/>
                                    <text x="48" y="51.5" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="900" font-size="12.5" fill="#0f172a">М</text>
                                </svg>
                            </div>
                            <div class="leading-none">
                                <span class="font-black text-sm tracking-tight text-slate-800 uppercase block">Монополия</span>
                                <span class="text-[9px] font-bold text-amber-600 uppercase tracking-wider">Экономика</span>
                            </div>
                        </div>
                        <div class="flex items-center gap-1.5">
                            <button id="openAchievementsLobbyBtn" class="px-2.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-extrabold flex items-center gap-1 shadow-xs transition" title="Достижения профиля">
                                <span>🏆</span>
                                <span id="lobbyAchCountBadge" class="bg-black/25 px-1.5 py-0.2 rounded text-[10px]">0/8</span>
                            </button>
                            <button id="openInventoryLobbyBtn" class="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold flex items-center gap-1 shadow-xs transition">
                                <span>🎒 Инвентарь</span>
                                <span id="lobbyInvCountBadge" class="bg-white/20 px-1.5 py-0.2 rounded text-[10px]">3</span>
                            </button>
                        </div>
                    </div>

                    <!-- Карточка Ранга игрока в лобби -->
                    <div id="lobbyRankCard" class="mb-3 p-3 rounded-xl bg-gradient-to-r from-slate-800 to-slate-900 text-white shadow-md">
                        <!-- Заполняется JS -->
                    </div>

                    <div id="modeListContainer" class="space-y-1 max-h-[340px] md:max-h-none overflow-y-auto pr-0.5">
                        <!-- 6 режимов генерируются JS -->
                    </div>
                </div>

                <div class="mt-3 pt-2.5 border-t border-slate-200 px-2 flex items-center justify-between text-xs text-slate-500">
                    <span>Монополия • v7.1</span>
                    <button id="openRulesModalBtn" class="text-amber-600 hover:text-amber-700 font-bold underline">
                        Правила и режимы
                    </button>
                </div>
            </div>

            <!-- Правая колонка: Детали режима, цвета участников и инвентарь кубиков -->
            <div class="flex-1 p-5 sm:p-7 flex flex-col justify-between bg-white">
                <div>
                    <div class="flex flex-wrap items-start justify-between gap-2 mb-2">
                        <h1 id="lobbyModeTitle" class="text-2xl sm:text-3xl font-extrabold text-slate-800">Обычная игра</h1>
                        <span id="lobbyModeBadge" class="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">Классика M1</span>
                    </div>
                    <p id="lobbyModeDesc" class="text-sm text-slate-600 leading-relaxed mb-4">
                        Классические правила Monopoly One с равномерной постройкой филиалов, договорами, кредитами и прогрессивным налогом на аренду.
                    </p>

                    <!-- Плашка особенностей режима -->
                    <div id="lobbyModeFeatures" class="bg-[#9aa3ad] text-white rounded-lg p-3 mb-4 text-xs sm:text-sm grid grid-cols-2 sm:grid-cols-4 gap-2 shadow-inner">
                        <!-- Заполняется JS -->
                    </div>

                    <!-- Настройка участников матча и их цветов -->
                    <div class="mb-4">
                        <div class="flex items-center justify-between mb-2">
                            <span class="text-xs font-bold uppercase tracking-wider text-slate-500">Участники матча и цвета фишек</span>
                            <div id="playerCountBtns" class="flex gap-1.5">
                                <button type="button" data-cnt="2" class="cnt-btn px-3 py-1 rounded text-xs font-bold bg-slate-200 text-slate-700">2 игрока</button>
                                <button type="button" data-cnt="3" class="cnt-btn px-3 py-1 rounded text-xs font-bold bg-slate-200 text-slate-700">3 игрока</button>
                                <button type="button" data-cnt="4" class="cnt-btn px-3 py-1 rounded text-xs font-bold bg-[#f5b041] text-white">4 игрока</button>
                            </div>
                        </div>
                        <div id="lobbyPlayersGrid" class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <!-- Заполняется JS -->
                        </div>
                    </div>

                    <!-- Скины кубиков и скорость времени -->
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                        <div>
                            <label class="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Скин 3D-кубиков</label>
                            <div id="diceSkinsGrid" class="grid grid-cols-3 gap-1.5">
                                <!-- Скины кубиков -->
                            </div>
                        </div>
                        <div>
                            <label class="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Скорость экономики (налоги)</label>
                            <select id="timeScaleSelect" class="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold text-slate-700 bg-slate-50 focus:outline-none focus:border-amber-500">
                                <option value="1">1× Стандартное время матча</option>
                                <option value="15">15× Ускоренная (тест налогов через 3 мин)</option>
                                <option value="45">45× Турбо-экономика (тест налогов через 1 мин)</option>
                            </select>
                            <p class="text-[11px] text-slate-400 mt-1">Рейтинг (MMR) начисляется и сохраняется после каждого матча.</p>
                        </div>
                    </div>
                </div>

                <div id="resumeSavedMatchBox" class="hidden mb-3 p-3 rounded-xl bg-emerald-50 border-2 border-emerald-500/60 flex flex-wrap items-center justify-between gap-2 shadow-xs">
                    <div class="text-xs text-emerald-950">
                        <div class="font-black flex items-center gap-1.5">💾 Обнаружена незавершённая партия</div>
                        <div id="resumeSavedMatchInfo" class="text-[11px] text-emerald-800 mt-0.5"></div>
                    </div>
                    <div class="flex items-center gap-1.5">
                        <button id="resumeSavedMatchBtn" type="button" class="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow">
                            ▶ Продолжить
                        </button>
                        <button id="deleteSavedMatchBtn" type="button" class="px-2.5 py-2 rounded-lg bg-slate-200 hover:bg-rose-100 text-slate-600 hover:text-rose-700 font-bold text-xs" title="Удалить сохранение">
                            ✕
                        </button>
                    </div>
                </div>

                <div class="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <button id="startMatchBtn" class="w-full sm:w-auto px-12 py-3.5 rounded-lg bg-[#f5b041] hover:bg-[#e59e2d] text-white font-extrabold text-base tracking-wide shadow-lg shadow-amber-500/30 transition transform active:scale-[0.98] uppercase">
                        НАЧАТЬ МАТЧ
                    </button>
                    <button id="monopolyHostExitBtn" type="button" class="px-5 py-3 rounded-lg bg-slate-700 hover:bg-slate-600 text-white font-bold text-sm">← В меню игр</button>
                </div>
            </div>
        </div>
    </div>

    <!-- ==================== 2. ОСНОВНОЙ ИГРОВОЙ ЭКРАН (FULL-VIEWPORT 100vw × 100vh) ==================== -->
    <div id="gameScreen" class="hidden w-screen h-screen overflow-hidden flex flex-col lg:flex-row bg-[#26292e] text-slate-100">
        
        <!-- ЛЕВАЯ ПАНЕЛЬ: ИГРОКИ, ДОГОВОР/КРЕДИТ И 10 НАСМЕШЕК С ВЫБОРОМ ЦЕЛИ -->
        <aside id="leftSidebar" class="w-full lg:w-[clamp(240px,20vw,285px)] bg-[#26292e] p-2 flex flex-col gap-1.5 shrink-0 border-b lg:border-b-0 lg:border-r border-black/40 overflow-y-auto">
            
            <!-- Верхняя инфо-панель матча -->
            <div class="bg-[#363a40] rounded-lg px-2.5 py-1.5 flex items-center justify-between text-xs shadow">
                <div class="flex items-center gap-1.5 truncate">
                    <span id="hudModeName" class="font-bold text-[#f5b041] truncate">Обычная игра</span>
                    <span class="text-slate-400">•</span>
                    <span id="hudRoundBadge" class="text-slate-300 font-semibold shrink-0">Раунд 1</span>
                </div>
                <div class="flex items-center gap-1 shrink-0">
                    <span id="hudClockBadge" class="font-mono text-[11px] text-slate-300 bg-black/30 px-1.5 py-0.5 rounded" title="Время матча">00:00</span>
                    <button id="soundBtn" class="p-1 hover:bg-white/10 rounded text-slate-300" title="Звук">🔊</button>
                    <button id="menuBtn" class="p-1 hover:bg-white/10 rounded text-slate-300" title="Выйти в лобби">☰</button>
                </div>
            </div>

            <!-- Индикатор «ВАШ ЦВЕТ» и текущего ранга в HUD -->
            <div id="hudMyIdentityBar" class="bg-[#363a40] border-2 rounded-lg px-2.5 py-1 flex items-center justify-between text-xs shadow-sm">
                <!-- Заполняется JS -->
            </div>

            <!-- Статус налоговой экономики -->
            <div id="economyStatusBar" class="bg-[#363a40]/80 border border-white/5 rounded-lg px-2.5 py-1 text-[11px] flex items-center justify-between text-slate-300">
                <span id="hudLapLabel">Круг: <strong id="hudLapBonus" class="text-emerald-400">+2,000k</strong></span>
                <span id="hudTaxLabel">Налог: <strong id="hudRentTax" class="text-slate-200">0%</strong></span>
            </div>

            <!-- Вертикальный стек карточек игроков -->
            <div id="playersStack" class="grid grid-cols-2 lg:grid-cols-1 gap-1.5">
                <!-- Карточки игроков генерируются JS -->
            </div>

            <!-- Кнопки экономики и аналитики игрока -->
            <div class="grid grid-cols-3 gap-1 pt-0.5">
                <button id="openTradeBtn" class="py-1.5 px-1.5 rounded-lg bg-[#363a40] hover:bg-[#42474f] border border-white/10 text-[11px] font-bold text-slate-200 flex items-center justify-center gap-1 transition" title="Предложить договор (клавиша T)">
                    <span>🤝</span> Договор
                </button>
                <button id="openCreditBtn" class="py-1.5 px-1.5 rounded-lg bg-[#363a40] hover:bg-[#42474f] border border-white/10 text-[11px] font-bold text-slate-200 flex items-center justify-center gap-1 transition" title="Кредит / Ссуда (клавиша C)">
                    <span>💳</span> <span id="creditBtnText">Кредит</span>
                </button>
                <button id="openAnalyticsBtn" class="py-1.5 px-1.5 rounded-lg bg-[#363a40] hover:bg-indigo-600/40 border border-indigo-400/30 text-[11px] font-bold text-indigo-200 flex items-center justify-center gap-1 transition" title="Портфель активов, карта монополий и риск броска (клавиша P)">
                    <span>📊</span> Активы
                </button>
            </div>

            <!-- Расширенная панель 10 насмешек M1 с выбором цели -->
            <div class="mt-auto bg-[#363a40] rounded-lg p-2 border border-white/10 shadow-inner">
                <div class="flex items-center justify-between gap-1 mb-1.5 px-0.5">
                    <span class="text-[10px] uppercase tracking-wider text-amber-400 font-black shrink-0">🎭 Насмешки</span>
                    <select id="tauntTargetSelect" class="bg-[#26292e] text-[10px] font-bold text-slate-200 rounded px-1.5 py-0.5 border border-white/10 max-w-[130px] truncate focus:outline-none" title="Кому адресовать насмешку">
                        <option value="auto">🎯 Активному</option>
                    </select>
                </div>
                <div class="grid grid-cols-3 gap-1">
                    <button onclick="triggerTaunt('lucker')" class="col-span-3 py-1.5 px-2 rounded bg-gradient-to-r from-emerald-600/45 via-amber-500/45 to-emerald-600/45 hover:from-emerald-500/65 hover:to-amber-500/65 border border-amber-400/60 text-[11px] font-black text-amber-200 transition flex items-center justify-center gap-1 shadow-xs" title="Слот-машина 777 и сертификат подкрутки!">
                        <span>🎰🍀</span> Лакерный хуесос
                    </button>
                    <button onclick="triggerTaunt('eralash')" class="py-1.5 px-1 rounded bg-[#26292e] hover:bg-amber-500/25 hover:text-amber-300 text-[10px] font-bold text-slate-200 transition truncate" title="Всё! Парам-парам-пам! Фьить-ха!">
                        🎬 Всё!
                    </button>
                    <button onclick="triggerTaunt('fatality')" class="py-1.5 px-1 rounded bg-[#26292e] hover:bg-rose-600/30 hover:text-rose-300 text-[10px] font-bold text-slate-200 transition truncate" title="FATALITY!">
                        💀 Фаталити
                    </button>
                    <button onclick="triggerTaunt('curb')" class="py-1.5 px-1 rounded bg-[#26292e] hover:bg-sky-500/25 hover:text-sky-300 text-[10px] font-bold text-slate-200 transition truncate" title="Directed by Robert B. Weide">
                        🎺 Титры
                    </button>
                    <button onclick="triggerTaunt('clown')" class="py-1.5 px-1 rounded bg-[#26292e] hover:bg-rose-500/25 hover:text-rose-300 text-[10px] font-bold text-slate-200 transition truncate" title="Цирк уехал, а главный артист остался!">
                        🤡 Цирк уехал
                    </button>
                    <button onclick="triggerTaunt('salt')" class="py-1.5 px-1 rounded bg-[#26292e] hover:bg-slate-400/25 hover:text-white text-[10px] font-bold text-slate-200 transition truncate" title="Солевой завод">
                        🧂 Соль
                    </button>
                    <button onclick="triggerTaunt('stonks')" class="py-1.5 px-1 rounded bg-[#26292e] hover:bg-red-500/25 hover:text-red-300 text-[10px] font-bold text-slate-200 transition truncate" title="Мамкин бизнесмен">
                        📉 Бизнесмен
                    </button>
                    <button onclick="triggerTaunt('iq200')" class="py-1.5 px-1 rounded bg-[#26292e] hover:bg-emerald-500/25 hover:text-emerald-300 text-[10px] font-bold text-slate-200 transition truncate" title="Гений 200 IQ">
                        🧠 200 IQ
                    </button>
                    <button onclick="triggerTaunt('major')" class="py-1.5 px-1 rounded bg-[#26292e] hover:bg-blue-500/25 hover:text-blue-300 text-[10px] font-bold text-slate-200 transition truncate" title="Алло, ОБХСС?">
                        🚨 ОБХСС
                    </button>
                    <button onclick="triggerTaunt('pressf')" class="py-1.5 px-1 rounded bg-[#26292e] hover:bg-purple-500/25 hover:text-purple-300 text-[10px] font-bold text-slate-200 transition truncate" title="Press F (Помянем)">
                        ⚰️ Press F
                    </button>
                </div>
            </div>
        </aside>

        <!-- ЦЕНТРАЛЬНАЯ ОБЛАСТЬ: ИГРОВОЕ ПОЛЕ НА ВЕСЬ ЭКРАН БЕЗ ПУСТЫХ ПОЛЕЙ -->
        <main id="boardStage" class="flex-1 relative flex items-center justify-center p-5 sm:p-6 overflow-hidden">
            
            <!-- Плавающая мини-карточка при наведении на клетку поля -->
            <div id="cellHoverTooltip" class="hidden pointer-events-none absolute bottom-3 left-3 z-40 bg-[#1e2125]/95 border border-white/20 rounded-xl px-3 py-2 text-xs shadow-2xl max-w-[230px] backdrop-blur-xs"></div>

            <!-- Контейнер всплывающих достижений -->
            <div id="achievementToastContainer" class="pointer-events-none absolute top-11 right-2 z-40 flex flex-col gap-2 max-w-[270px]"></div>
            
            <!-- Плавающая кнопка разворота поля на весь экран -->
            <button id="toggleFullscreenBoardBtn" class="absolute top-2 right-2 z-40 px-2.5 py-1.5 rounded-lg bg-[#363a40]/95 hover:bg-[#f5b041] hover:text-slate-950 border border-white/15 text-[11px] font-extrabold text-slate-200 shadow-lg flex items-center gap-1.5 transition" title="Свернуть левую панель и растянуть поле на весь экран">
                <span id="fsBtnIcon">⛶</span>
                <span id="fsBtnText">Во весь экран</span>
            </button>

            <div id="boardWrapper" class="relative shadow-2xl">
                
                <!-- Сетка 11x11 -->
                <div id="boardGrid" class="m1-board-grid">
                    <!-- 40 клеток по периметру генерируются JS -->

                    <!-- ЦЕНТРАЛЬНАЯ ЗОНА ВНУТРИ ПОЛЯ (строки 2..10, колонки 2..10) -->
                    <div style="grid-column: 2 / 11; grid-row: 2 / 11;" class="relative bg-[#2f3338] flex flex-col justify-between p-2.5 sm:p-4 overflow-hidden">
                        
                        <!-- Canvas для визуальных спецэффектов (клеверы, соль, матрица, монеты, телепорт) -->
                        <canvas id="fxCanvas" class="absolute inset-0 w-full h-full pointer-events-none z-20"></canvas>

                        <!-- Оверлей насмешки / советских сюжетных плакатов -->
                        <div id="tauntOverlay" class="hidden absolute inset-2 sm:inset-4 z-30 pointer-events-none flex items-center justify-center"></div>

                        <!-- Верхняя зона центра: Контрастные 3D Кубики + Чёткая панель результата -->
                        <div class="relative z-10 flex flex-col items-center">
                            <!-- Контейнер 3D-кубиков -->
                            <div id="diceArena" class="flex items-center justify-center gap-3.5 sm:gap-5 my-1 min-h-[62px]">
                                <div class="dice-scene skin-classic" id="die1Scene">
                                    <div class="dice-cube" id="die1Cube"></div>
                                </div>
                                <div class="dice-scene skin-classic" id="die2Scene">
                                    <div class="dice-cube" id="die2Cube"></div>
                                </div>
                                <!-- Третий «Быстрый кубик» -->
                                <div class="dice-scene skin-classic hidden" id="die3Scene" title="Быстрый кубик">
                                    <div class="dice-cube" id="die3Cube"></div>
                                </div>
                            </div>

                            <!-- Крупная контрастная панель результата броска -->
                            <div id="diceResultReadout" class="hidden mb-1.5 px-3.5 py-1 rounded-lg bg-[#1e2125] border border-white/20 shadow-md flex items-center justify-center gap-2 text-xs sm:text-sm font-black tracking-wide">
                                <!-- Заполняется JS после остановки кубиков -->
                            </div>

                            <!-- Кнопки текущего действия -->
                            <div id="centerActionControls" class="w-full max-w-md flex flex-wrap items-center justify-center gap-2 mt-0.5">
                                <!-- Динамически обновляется JS -->
                            </div>
                        </div>

                        <!-- Средняя зона: Живая лента событий M1 -->
                        <div id="eventFeed" class="relative z-10 flex-1 my-2 overflow-y-auto space-y-1 pr-1 text-xs sm:text-[13px] leading-snug">
                            <!-- Сообщения лога партии -->
                        </div>

                        <!-- Нижняя зона центра: Строка чата + быстрая кнопка насмешки -->
                        <form id="chatForm" class="relative z-10 flex items-center gap-1.5 bg-[#26292e]/95 border border-white/10 rounded-md px-2.5 py-1.5">
                            <span class="text-[11px] font-bold text-slate-400 bg-white/5 px-1.5 py-0.5 rounded">Всем</span>
                            <input id="chatInput" type="text" maxlength="90" placeholder="Введите сообщение..." class="flex-1 bg-transparent text-xs text-white placeholder-slate-500 focus:outline-none">
                            <button type="button" onclick="triggerTaunt('lucker')" class="px-1.5 py-0.5 rounded bg-amber-500/25 hover:bg-amber-500/45 text-amber-300 text-xs font-bold" title="Быстрая насмешка: Лакерный хуесос">🍀</button>
                            <button type="submit" class="text-xs font-bold text-slate-400 hover:text-white px-1">↵</button>
                        </form>
                    </div>
                </div>

            </div>
        </main>
    </div>

    <!-- ==================== 3. МОДАЛЬНЫЕ ОКНА ==================== -->
    <div id="modalBackdrop" class="fixed inset-0 z-50 hidden items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-xs overflow-y-auto">
        <div id="modalBox" class="w-full max-w-2xl bg-[#2f3338] border border-white/15 rounded-xl shadow-2xl overflow-hidden text-slate-100 my-auto modal-anim">
            <!-- Контент подставляется JS -->
        </div>
    </div>

`);
window.MonopolyModules.defineText("document-end", String.raw`
</body>
</html>`);
