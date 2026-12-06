// Monopoly — inventory
// Исполняемые фрагменты общего runtime внутри iframe. См. README.md.

window.MonopolyModules.definePart("skin-catalog", function () {
        /**
         * ============================================================================
         * 3. КАТАЛОГ 28 СКИНОВ ПО РЕДКОСТИ (С БОНУСОМ К РЕНТЕ И НОВЫМИ БРЕНДАМИ)
         * ============================================================================
         */
        const RARITY_META = {
            common:    { name: 'Обычный',     bonusPct: 5,  color: '#94a3b8', badgeBg: 'bg-slate-600 text-white' },
            uncommon:  { name: 'Необычный',   bonusPct: 10, color: '#38bdf8', badgeBg: 'bg-sky-600 text-white' },
            rare:      { name: 'Редкий',      bonusPct: 15, color: '#a855f7', badgeBg: 'bg-purple-600 text-white' },
            mythical:  { name: 'Мифический',  bonusPct: 22, color: '#ec4899', badgeBg: 'bg-pink-600 text-white' },
            legendary: { name: 'Легендарный', bonusPct: 30, color: '#f59e0b', badgeBg: 'bg-amber-500 text-slate-950' }
        };

        // 28 уникальных скинов для стандартных клеток фирм
        const SKIN_CATALOG = [
            // Фастфуд / Рестораны (26: Burger King, 29: KFC)
            { id: 'sk_tacobell',   targetCell: 26, name: 'Taco Bell',        rarity: 'uncommon',  logoHtml: `<div class="font-black text-[9px] text-purple-700 leading-tight text-center">🔔<br>TACO BELL</div>` },
            { id: 'sk_subway',     targetCell: 26, name: 'Subway',           rarity: 'common',    logoHtml: `<div class="px-1 py-0.5 bg-emerald-700 text-amber-300 font-black text-[8px] rounded-xs">SUBWAY</div>` },
            { id: 'sk_pizzahut',   targetCell: 29, name: 'Pizza Hut',        rarity: 'rare',      logoHtml: `<div class="w-7 h-7 rounded-full bg-red-600 text-white font-black text-[8px] flex items-center justify-center text-center leading-none">PIZZA<br>HUT</div>` },
            { id: 'sk_blackbear',  targetCell: 29, name: 'BlackBear Grill',  rarity: 'mythical',  logoHtml: `<div class="font-black text-[8px] text-orange-700 text-center leading-tight">🐻<br>BLACKBEAR</div>` },

            // Напитки (16: Coca-Cola, 18: Pepsi, 19: Fanta)
            { id: 'sk_sprite',     targetCell: 16, name: 'Sprite',           rarity: 'common',    logoHtml: `<div class="px-1.5 py-0.5 bg-emerald-600 text-yellow-300 font-black italic text-[9px] rounded-full">Sprite</div>` },
            { id: 'sk_mtndew',     targetCell: 18, name: 'Mountain Dew',     rarity: 'rare',      logoHtml: `<div class="px-1 py-0.5 bg-lime-500 text-red-700 font-black italic text-[8px] border border-green-900">Mtn Dew</div>` },
            { id: 'sk_mirinda',    targetCell: 19, name: 'Mirinda',          rarity: 'uncommon',  logoHtml: `<div class="px-1.5 py-0.5 bg-orange-500 text-green-950 font-black text-[8px] rounded-xs">MIRINDA</div>` },
            { id: 'sk_drpepper',   targetCell: 16, name: 'Dr Pepper',        rarity: 'legendary', logoHtml: `<div class="px-1.5 py-0.5 bg-rose-950 text-amber-200 font-serif font-black text-[8px] rounded-xs">Dr Pepper</div>` },

            // Автомобили (5: Mercedes, 15: Audi, 25: Ford, 35: Land Rover)
            { id: 'sk_skoda',      targetCell: 5,  name: 'Škoda',            rarity: 'uncommon',  logoHtml: `<div class="w-7 h-7 rounded-full border-2 border-emerald-700 text-emerald-700 font-black text-[7px] flex items-center justify-center">ŠKODA</div>` },
            { id: 'sk_mazda',      targetCell: 15, name: 'Mazda',            rarity: 'common',    logoHtml: `<div class="font-extrabold text-[9px] text-slate-700 tracking-wider">Ⓜ mazda</div>` },
            { id: 'sk_infiniti',   targetCell: 25, name: 'Infiniti',         rarity: 'mythical',  logoHtml: `<div class="font-black text-[8px] text-slate-900 text-center leading-none">⋀<br>INFINITI</div>` },
            { id: 'sk_benefactor', targetCell: 35, name: 'Benefactor',       rarity: 'legendary', logoHtml: `<div class="px-1 py-0.5 bg-slate-900 text-amber-400 font-black text-[7px] tracking-widest">BENEFACTOR</div>` },

            // Одежда и Парфюмерия (1: Chanel, 3: Hugo Boss, 6: Adidas, 8: Puma, 9: Lacoste)
            { id: 'sk_hm',         targetCell: 6,  name: 'H&M',              rarity: 'mythical',  logoHtml: `<div class="font-serif italic font-black text-sm text-red-600">H&M</div>` },
            { id: 'sk_prada',      targetCell: 1,  name: 'Prada',            rarity: 'uncommon',  logoHtml: `<div class="font-serif font-black text-[9px] tracking-widest text-slate-900">PRADA</div>` },
            { id: 'sk_mulberry',   targetCell: 3,  name: 'Mulberry',         rarity: 'mythical',  logoHtml: `<div class="font-serif font-bold text-[8px] text-amber-900">🌳 MULBERRY</div>` },
            { id: 'sk_balenciaga', targetCell: 8,  name: 'Balenciaga',       rarity: 'rare',      logoHtml: `<div class="font-black text-[7px] tracking-tighter text-black uppercase">BALENCIAGA</div>` },
            { id: 'sk_wella',      targetCell: 9,  name: 'Wella',            rarity: 'common',    logoHtml: `<div class="font-bold text-[9px] text-rose-700">WELLA</div>` },

            // Веб-сервисы и Разработчики (11: ВК, 12: Rockstar, 13: YouTube, 14: Twitter, 28: Rovio)
            { id: 'sk_viber',      targetCell: 11, name: 'Viber',            rarity: 'uncommon',  logoHtml: `<div class="px-1.5 py-0.5 rounded-full bg-purple-700 text-white font-bold text-[8px]">📞 Viber</div>` },
            { id: 'sk_yt_gold',    targetCell: 13, name: 'YouTube Premium',  rarity: 'mythical',  logoHtml: `<div class="px-1.5 py-0.5 rounded bg-red-600 text-amber-300 font-black text-[8px] border border-amber-300">▶ YT★</div>` },
            { id: 'sk_eyefind',    targetCell: 14, name: 'Eyefind.info',     rarity: 'rare',      logoHtml: `<div class="font-black text-[8px] text-sky-600">eyefind<span class="text-amber-500">.info</span></div>` },
            { id: 'sk_gameon',     targetCell: 12, name: 'Game On Studio',   rarity: 'mythical',  logoHtml: `<div class="px-1 py-0.5 rounded bg-lime-500 text-white font-black text-[8px]">GAME ON</div>` },
            { id: 'sk_zerodmg',    targetCell: 28, name: 'Zero Damage',      rarity: 'legendary', logoHtml: `<div class="font-black text-[8px] text-rose-600">zero🎯damage</div>` },

            // Авиалинии и Отели (21: AA, 23: Lufthansa, 24: BA, 31: Holiday Inn, 32: Radisson, 34: Novotel)
            { id: 'sk_airfrance',  targetCell: 21, name: 'Air France',       rarity: 'rare',      logoHtml: `<div class="font-extrabold text-[8px] text-blue-950">AIRFRANCE<span class="text-red-600">/</span></div>` },
            { id: 'sk_airbaltic',  targetCell: 23, name: 'airBaltic',        rarity: 'uncommon',  logoHtml: `<div class="px-1 py-0.5 bg-lime-400 text-blue-950 font-black text-[8px]">airBaltic</div>` },
            { id: 'sk_ryanair',    targetCell: 24, name: 'Ryanair',          rarity: 'common',    logoHtml: `<div class="font-black text-[8px] text-blue-900">👑 RYANAIR</div>` },
            { id: 'sk_sheraton',   targetCell: 31, name: 'Sheraton',         rarity: 'uncommon',  logoHtml: `<div class="font-serif font-bold text-[8px] text-slate-900">Ⓢ Sheraton</div>` },
            { id: 'sk_hyatt',      targetCell: 32, name: 'Hyatt Regency',    rarity: 'common',    logoHtml: `<div class="font-bold text-[9px] tracking-widest text-sky-800">HYATT</div>` },
            { id: 'sk_serenity',   targetCell: 34, name: 'Serenity Suites',  rarity: 'legendary', logoHtml: `<div class="font-serif italic font-bold text-[8px] text-purple-900">✦ Serenity</div>` },

            // Электроника (37: Apple, 39: Nokia)
            { id: 'sk_logitech',   targetCell: 37, name: 'Logitech G',       rarity: 'mythical',  logoHtml: `<div class="font-black text-[9px] text-cyan-700">logitech</div>` },
            { id: 'sk_meizu',      targetCell: 39, name: 'Meizu',            rarity: 'uncommon',  logoHtml: `<div class="font-extrabold text-[9px] text-sky-500 tracking-wider">MEIZU</div>` }
        ];

});

window.MonopolyModules.definePart("inventory", function () {
        /**
         * ============================================================================
         * 8. ИНВЕНТАРЬ СКИНОВ КАРТОЧЕК И РУЛЕТКА ВЫПАДЕНИЯ КЕЙСОВ ПОСЛЕ МАТЧА
         * ============================================================================
         */
        document.getElementById('openInventoryLobbyBtn').onclick = openInventoryModal;

        function openInventoryModal() {
            const renderInv = () => {
                const cardsHtml = SKIN_CATALOG.map(sk => {
                    const owned = playerProfile.ownedSkins.includes(sk.id);
                    const equipped = playerProfile.equippedByCell[sk.targetCell] === sk.id;
                    const rMeta = RARITY_META[sk.rarity];
                    const baseCell = BASE_CELLS_TEMPLATE[sk.targetCell];

                    return `
                        <div data-skin-id="${sk.id}" class="inv-card relative bg-white rounded-lg p-2.5 flex flex-col justify-between text-slate-800 shadow transition rarity-${sk.rarity} ${
                            owned ? 'cursor-pointer hover:scale-[1.03]' : 'opacity-45 grayscale'
                        }">
                            ${equipped ? `<div class="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-emerald-500 text-white text-xs font-black flex items-center justify-center shadow">✓</div>` : ''}
                            <div class="flex items-center justify-between text-[9px] font-extrabold uppercase mb-1">
                                <span style="color:${rMeta.color}">${rMeta.name}</span>
                                <span class="px-1.5 py-0.2 rounded ${rMeta.badgeBg}">+${rMeta.bonusPct}% рента</span>
                            </div>
                            <div class="h-12 flex items-center justify-center my-1">
                                ${sk.logoHtml}
                            </div>
                            <div class="text-center">
                                <div class="font-extrabold text-xs truncate">${sk.name}</div>
                                <div class="text-[10px] text-slate-500 truncate">Слот: ${baseCell.name}</div>
                            </div>
                        </div>
                    `;
                }).join('');

                openModal(`
                    <div class="p-4 bg-[#26292e] font-extrabold text-base flex items-center justify-between">
                        <div class="flex items-center gap-2">
                            <span>🎒 Инвентарь брендов (${playerProfile.ownedSkins.length}/${SKIN_CATALOG.length})</span>
                        </div>
                        <button onclick="closeModal(); renderLobby();" class="text-slate-400 hover:text-white">✕</button>
                    </div>
                    <div class="p-4 bg-[#1e2125] space-y-3">
                        <div class="text-xs text-slate-300 bg-[#2f3338] p-2.5 rounded-lg border border-white/10">
                            Кликните по открытому скину, чтобы надеть его. Экипированный скин меняет бренд на поле и даёт <strong>постоянный бонус к ренте (+5% … +30%)</strong>! Новые скины выпадают после завершения матчей.
                        </div>
                        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-h-[58vh] overflow-y-auto pr-1">
                            ${cardsHtml}
                        </div>
                    </div>
                `);

                document.querySelectorAll('.inv-card').forEach(el => {
                    el.onclick = () => {
                        const skId = el.dataset.skinId;
                        if (!playerProfile.ownedSkins.includes(skId)) return;
                        const sk = SKIN_CATALOG.find(s => s.id === skId);
                        if (playerProfile.equippedByCell[sk.targetCell] === skId) {
                            delete playerProfile.equippedByCell[sk.targetCell];
                        } else {
                            playerProfile.equippedByCell[sk.targetCell] = skId;
                        }
                        sfx.build();
                        savePlayerProfile();
                        renderInv();
                    };
                });
            };
            renderInv();
        }

        function rollLootSkin(didWin) {
            // Веса редкости (при победе шанс редких и легендарных значительно выше)
            const weights = didWin
                ? { common: 25, uncommon: 32, rare: 23, mythical: 13, legendary: 7 }
                : { common: 45, uncommon: 30, rare: 15, mythical: 7,  legendary: 3 };

            const r = Math.random() * 100;
            let acc = 0;
            let chosenRarity = 'common';
            for (const [rar, w] of Object.entries(weights)) {
                acc += w;
                if (r <= acc) { chosenRarity = rar; break; }
            }

            const unownedOfRarity = SKIN_CATALOG.filter(s => s.rarity === chosenRarity && !playerProfile.ownedSkins.includes(s.id));
            const allUnowned = SKIN_CATALOG.filter(s => !playerProfile.ownedSkins.includes(s.id));
            const pool = unownedOfRarity.length > 0 ? unownedOfRarity : (allUnowned.length > 0 ? allUnowned : SKIN_CATALOG);
            return pool[Math.floor(Math.random() * pool.length)];
        }

});

