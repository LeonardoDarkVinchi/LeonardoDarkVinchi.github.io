// Monopoly — modes
// Исполняемые фрагменты общего runtime внутри iframe. См. README.md.

window.MonopolyModules.definePart("mode-config", function () {
        /**
         * ============================================================================
         * 4. КОНФИГУРАЦИЯ ВСЕХ 6 РЕЖИМОВ ИГРЫ (ВКЛЮЧАЯ «СОВЕТСКУЮ КЛАССИКУ»)
         * ============================================================================
         */
        const GAME_MODES = {
            classic: {
                id: 'classic',
                name: 'Обычная игра',
                shortDesc: 'Классические правила игры.',
                badge: 'Классика M1',
                currency: 'k',
                fullDesc: 'Классическая экономическая стратегия Monopoly One. Покупайте фирмы одной отрасли, равномерно стройте филиалы, заключайте договоры и побеждайте соперников.',
                startCash: 15000,
                lapBonus: 2000,
                turnTimer: 75,
                mortgageTurns: 15,
                lapStopMin: 46,
                rentTaxStartMin: 61,
                features: [
                    ['Старт капитал', '15,000k'],
                    ['Таймер хода', '75 сек'],
                    ['Срок залога', '15 раундов'],
                    ['Постройка', 'Равномерная']
                ]
            },
            fast: {
                id: 'fast',
                name: 'Быстрая игра',
                shortDesc: 'Третий кубик и дополнительные правила, ускоряющие матч.',
                badge: 'Динамика + 3-й кубик',
                currency: 'k',
                fullDesc: 'После 7-го раунда в игру вступает третий «Быстрый кубик» с бонусами «Автобус», «Трипл» и «M1». Разрешена неравномерная постройка филиалов до большой звезды!',
                startCash: 17500,
                lapBonus: 2000,
                turnTimer: 45,
                mortgageTurns: 7,
                lapStopMin: 30,
                rentTaxStartMin: 40,
                features: [
                    ['Старт капитал', '17,500k'],
                    ['Таймер хода', '45 сек'],
                    ['Срок залога', '7 раундов'],
                    ['3-й кубик', 'После 7 раунда']
                ]
            },
            soviet: {
                id: 'soviet',
                name: 'Советская Классика',
                shortDesc: 'Советские предприятия, Госплан, ОБХСС и сюжетные плакаты!',
                badge: '★ Особый режим СССР',
                currency: ' руб.',
                fullDesc: 'Легендарные советские бренды (Красная Москва, Жигули, Пломбир 48 коп., Аэрофлот, Электроника), зарплата по ведомости 2,000 руб., Касса взаимопомощи, Спортлото-82, ОБХСС и сюжетные плакаты!',
                startCash: 15000,
                lapBonus: 2000,
                turnTimer: 75,
                mortgageTurns: 15,
                lapStopMin: 50,
                rentTaxStartMin: 65,
                features: [
                    ['Оклад старта', '15,000 руб.'],
                    ['Зарплата круга', '+2,000 руб.'],
                    ['Вместо кредита', 'Касса взаимопомощи'],
                    ['Вместо тюрьмы', 'Кабинет ОБХСС']
                ]
            },
            draft: {
                id: 'draft',
                name: 'Расклад',
                shortDesc: 'Быстрая игра на троих, в которой все поля уже раскуплены.',
                badge: '3 игрока • Готовые активы',
                currency: 'k',
                fullDesc: 'Все 27 фирм распределяются по 3 корзинам на старте из бюджета 25,000k. Мгновенная постройка без лимита «1 в ход», аукцион заложенных полей, «Апокалипсис» в Шансе и обновлённый Портал.',
                startCash: 25000,
                lapBonus: 2000,
                turnTimer: 45,
                mortgageTurns: 7,
                lapStopMin: 30,
                rentTaxStartMin: 40,
                fixedPlayers: 3,
                features: [
                    ['Бюджет старта', '25,000k'],
                    ['Раздача полей', 'Все 27 фирм'],
                    ['Продажа звёзд', '75% цены'],
                    ['Апокалипсис', 'В колоде Шанс']
                ]
            },
            shuffle: {
                id: 'shuffle',
                name: 'Перестановка 3',
                shortDesc: 'Поля перемешаны, строить можно сразу, без монополии.',
                badge: 'Хаос и свобода',
                currency: 'k',
                fullDesc: 'Все фирмы на доске перемешиваются случайным образом перед началом партии. Филиалы можно строить на любой купленной фирме сразу, не собирая полный комплект отрасли!',
                startCash: 15000,
                lapBonus: 2000,
                turnTimer: 60,
                mortgageTurns: 15,
                lapStopMin: 46,
                rentTaxStartMin: 61,
                features: [
                    ['Старт капитал', '15,000k'],
                    ['Поле', 'Перемешано'],
                    ['Монополия', 'Не требуется'],
                    ['Таймер хода', '60 сек']
                ]
            },
            retro: {
                id: 'retro',
                name: 'Ретро',
                shortDesc: 'Играйте на поле и по правилам из лета 2015.',
                badge: 'Лето 2015',
                currency: 'k',
                fullDesc: 'Ностальгический режим 2015 года: без разработчиков игр и аукционов, бессрочный залог, Парк отдыха вместо Джекпота, клетки «Бонус/Штраф» и Круговой налог вместо налога на аренду.',
                startCash: 15000,
                lapBonus: 2000,
                turnTimer: 75,
                mortgageTurns: 999,
                lapStopMin: 60,
                rentTaxStartMin: 999,
                features: [
                    ['Старт капитал', '15,000k'],
                    ['Залог и аукцион', 'Бессрочно / Нет'],
                    ['Вместо Джекпота', 'Парк отдыха'],
                    ['Поздняя игра', 'Круговой налог']
                ]
            }
        };

        const DICE_SKINS = [
            { id: 'classic',    name: 'Классика',  cls: 'skin-classic',    previewBg: '#ffffff', previewFg: '#0f172a' },
            { id: 'neon',       name: 'Неон',      cls: 'skin-neon',       previewBg: '#0f172a', previewFg: '#38bdf8' },
            { id: 'ice',        name: 'Лёд',       cls: 'skin-ice',        previewBg: '#bae6fd', previewFg: '#0c4a6e' },
            { id: 'avantgarde', name: 'Авангард',  cls: 'skin-avantgarde', previewBg: '#312e81', previewFg: '#fde047' },
            { id: 'lightning',  name: 'Молния',    cls: 'skin-lightning',  previewBg: '#1d4ed8', previewFg: '#ffffff' },
            { id: 'soviet',     name: 'Звезда СССР',cls: 'skin-soviet',    previewBg: '#dc2626', previewFg: '#fde047' }
        ];

        const PLAYER_THEMES = [
            { name: 'Кораллово-красный', grad: 'linear-gradient(135deg, #ef4444, #b91c1c)', solid: '#ef4444', border: '#fca5a5', avatar: '🧑‍🚀' },
            { name: 'Небесно-синий',     grad: 'linear-gradient(135deg, #3b82f6, #1d4ed8)', solid: '#3b82f6', border: '#93c5fd', avatar: '🕵️' },
            { name: 'Фиолетовый',        grad: 'linear-gradient(135deg, #a855f7, #7e22ce)', solid: '#a855f7', border: '#d8b4fe', avatar: '👩‍🎤' },
            { name: 'Изумрудный',        grad: 'linear-gradient(135deg, #10b981, #047857)', solid: '#10b981', border: '#6ee7b7', avatar: '🦊' }
        ];

});

window.MonopolyModules.definePart("build-cells", function () {
        /**
         * ============================================================================
         * 9. ПОДГОТОВКА И СТАРТ МАТЧА ПО ВЫБРАННОМУ РЕЖИМУ
         * ============================================================================
         */
        function buildCellsForMode(modeId) {
            let cells = JSON.parse(JSON.stringify(BASE_CELLS_TEMPLATE));

            // Применяем экипированные скины игрока из инвентаря (кроме Советской Классики и Ретро)
            if (modeId !== 'soviet' && modeId !== 'retro') {
                Object.entries(playerProfile.equippedByCell).forEach(([cellIdStr, skinId]) => {
                    const cid = parseInt(cellIdStr, 10);
                    const sk = SKIN_CATALOG.find(s => s.id === skinId);
                    if (sk && cells[cid] && cells[cid].type === 'firm') {
                        cells[cid].name = sk.name;
                        cells[cid].skinId = sk.id;
                        cells[cid].skinRarity = sk.rarity;
                        cells[cid].skinBonusPct = RARITY_META[sk.rarity].bonusPct;
                    }
                });
            }

            // Режим «Советская Классика»
            if (modeId === 'soviet') {
                cells.forEach(c => {
                    const ov = SOVIET_CELL_OVERRIDES[c.id];
                    if (ov) {
                        if (ov.name) c.name = ov.name;
                        if (ov.brand) c.brand = ov.brand;
                    }
                });
            }

            // Режим «Ретро» (лето 2015)
            if (modeId === 'retro') {
                cells.forEach(c => {
                    if (c.industry === 'gamedev') {
                        if (c.id === 12) { c.type = 'bonus'; c.name = 'Бонус'; c.amount = 1000; delete c.industry; delete c.price; }
                        if (c.id === 28) { c.type = 'tax'; c.name = 'Штраф'; c.amount = 1000; delete c.industry; delete c.price; }
                    }
                    if (c.type === 'chance') {
                        if ([2, 17, 33].includes(c.id)) {
                            c.type = 'bonus'; c.name = 'Бонус'; c.amount = 750;
                        } else {
                            c.type = 'tax'; c.name = 'Штраф'; c.amount = 750;
                        }
                    }
                    if (c.type === 'jackpot') {
                        c.type = 'park'; c.name = 'Парк отдыха';
                    }
                    if (c.type === 'firm') {
                        const uniform = {
                            perfume: [600, [30, 150, 450, 1200, 2200, 3500]],
                            clothing: [1000, [60, 300, 900, 2700, 4000, 5500]],
                            web: [1400, [100, 500, 1500, 4500, 6250, 7500]],
                            drinks: [1800, [140, 700, 2000, 5500, 7500, 9500]],
                            airlines: [2200, [180, 900, 2500, 7000, 8750, 10500]],
                            restaurants: [2600, [220, 1100, 3300, 8000, 9750, 11500]],
                            hotels: [3000, [260, 1300, 3900, 9000, 11000, 12750]],
                            electronics: [3500, [350, 1750, 5000, 11000, 13000, 15000]]
                        };
                        if (uniform[c.industry]) {
                            c.price = uniform[c.industry][0];
                            c.rent = uniform[c.industry][1];
                        }
                    }
                });
            }

            // Режим «Перестановка 3»: перемешиваем все фирмы случайным образом
            if (modeId === 'shuffle') {
                const firmIndices = [];
                const firmData = [];
                cells.forEach((c, idx) => {
                    if (c.type === 'firm') {
                        firmIndices.push(idx);
                        firmData.push({ ...c });
                    }
                });
                for (let i = firmData.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    [firmData[i], firmData[j]] = [firmData[j], firmData[i]];
                }
                firmIndices.forEach((cellIdx, i) => {
                    const oldId = cells[cellIdx].id;
                    cells[cellIdx] = { ...firmData[i], id: oldId };
                });
            }

            return cells;
        }

});

window.MonopolyModules.definePart("draft-distribution", function () {
        function distributeDraftProperties() {
            const basket1Industries = ['clothing', 'web', 'drinks', 'airlines', 'restaurants', 'hotels'];
            const basket2Industries = ['auto', 'gamedev'];
            const basket3Industries = ['perfume', 'electronics'];
            const shuffleArr = arr => [...arr].sort(() => Math.random() - 0.5);

            const b1 = shuffleArr(game.cells.filter(c => c.type === 'firm' && basket1Industries.includes(c.industry)));
            const b2 = shuffleArr(game.cells.filter(c => c.type === 'firm' && basket2Industries.includes(c.industry)));
            const b3 = shuffleArr(game.cells.filter(c => c.type === 'firm' && basket3Industries.includes(c.industry)));

            const assignCell = (playerIdx, cell) => {
                game.props[cell.id].owner = playerIdx;
                game.players[playerIdx].money -= cell.price;
            };

            for (let p = 0; p < 3; p++) {
                for (let k = 0; k < 6 && p * 6 + k < b1.length; k++) assignCell(p, b1[p * 6 + k]);
                for (let k = 0; k < 2; k++) assignCell(p, b2[p * 2 + k]);
                assignCell(p, b3[p]);
            }

            let richestIdx = 0;
            for (let p = 1; p < 3; p++) {
                if (game.players[p].money > game.players[richestIdx].money) richestIdx = p;
            }
            assignCell(richestIdx, b3[3]);
        }

});

