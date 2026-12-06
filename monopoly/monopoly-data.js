// Monopoly — data
// Исполняемые фрагменты общего runtime внутри iframe. См. README.md.

window.MonopolyModules.definePart("board-data", function () {
        /**
         * ============================================================================
         * 5. ДАННЫЕ ПОЛЯ MONOPOLY ONE И СОВЕТСКОЙ КЛАССИКИ (40 КЛЕТОК)
         * ============================================================================
         */
        const INDUSTRIES = {
            perfume:     { name: 'Парфюмерия', sovietName: 'Советская парфюмерия', color: '#ec4899', branchCost: 500 },
            clothing:    { name: 'Одежда', sovietName: 'Универмаги СССР', color: '#f59e0b', branchCost: 500 },
            web:         { name: 'Веб-сервисы', sovietName: 'Культура и пресса', color: '#14b8a6', branchCost: 750 },
            drinks:      { name: 'Напитки', sovietName: 'Напитки и сладости', color: '#3b82f6', branchCost: 1000 },
            airlines:    { name: 'Авиалинии', sovietName: 'Транспорт СССР', color: '#38bdf8', branchCost: 1250 },
            restaurants: { name: 'Рестораны', sovietName: 'Общепит СССР', color: '#84cc16', branchCost: 1500 },
            hotels:      { name: 'Отели', sovietName: 'Санатории и гостиницы', color: '#8b5cf6', branchCost: 1750 },
            electronics: { name: 'Электроника', sovietName: 'Радиотехника и фото', color: '#ef4444', branchCost: 2000 },
            auto:        { name: 'Автомобили', sovietName: 'Советский автопром', color: '#64748b', branchCost: 0 },
            gamedev:     { name: 'Разработчики игр', sovietName: 'Госфинансы СССР', color: '#6366f1', branchCost: 0 }
        };

        function getBrandSvg(brandId) {
            const logos = {
                // Стандартные бренды
                chanel: `<div class="font-serif font-black text-[11px] sm:text-xs tracking-widest text-black flex flex-col items-center leading-none"><span class="text-sm sm:text-base">ƆC</span><span class="text-[7px] mt-0.5">CHANEL</span></div>`,
                boss: `<div class="bg-sky-300/60 px-1.5 py-0.5 rounded font-black text-[10px] sm:text-xs tracking-tight text-slate-900 border border-slate-900/20">BOSS</div>`,
                adidas: `<div class="flex flex-col items-center leading-none text-black"><div class="flex items-end gap-0.5 h-3 mb-0.5"><span class="w-1 h-1.5 bg-black"></span><span class="w-1 h-2.5 bg-black"></span><span class="w-1 h-3.5 bg-black"></span></div><span class="font-extrabold text-[8px] sm:text-[9px]">adidas</span></div>`,
                puma: `<div class="font-black italic text-[10px] sm:text-xs text-red-700 tracking-tight">PUMA 🐆</div>`,
                lacoste: `<div class="flex flex-col items-center leading-none"><span class="text-sm sm:text-base">🐊</span><span class="font-extrabold text-[7px] sm:text-[8px] text-emerald-800 tracking-wider">LACOSTE</span></div>`,
                vk: `<div class="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#0077FF] text-white font-black text-xs sm:text-sm flex items-center justify-center shadow-xs">VK</div>`,
                rockstar: `<div class="w-7 h-7 sm:w-8 sm:h-8 rounded bg-[#fcaf17] text-black font-black text-xs sm:text-sm flex items-center justify-center border border-black">R★</div>`,
                youtube: `<div class="px-1.5 py-0.5 rounded bg-[#ff0000] text-white font-black text-[9px] sm:text-[10px] flex items-center gap-0.5">▶ <span class="hidden sm:inline">YT</span></div>`,
                twitter: `<div class="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#1da1f2] text-white font-black text-xs sm:text-sm flex items-center justify-center">🐦</div>`,
                cocacola: `<div class="font-serif italic font-black text-[10px] sm:text-xs text-[#e61d2b] leading-tight text-center">Coca-Cola</div>`,
                pepsi: `<div class="flex flex-col items-center leading-none"><div class="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-gradient-to-b from-red-600 via-white to-blue-700 border border-slate-300"></div><span class="font-bold text-[7px] text-blue-900 mt-0.5">pepsi</span></div>`,
                fanta: `<div class="px-1.5 py-0.5 rounded-full bg-orange-500 text-white font-black text-[9px] sm:text-[10px] border border-blue-600">Fanta</div>`,
                ba: `<div class="font-extrabold text-[8px] sm:text-[9px] text-blue-900 text-center leading-tight">BRITISH<br><span class="text-red-600">AIRWAYS</span></div>`,
                lufthansa: `<div class="flex flex-col items-center text-blue-950 leading-none"><span class="text-sm">🛫</span><span class="font-bold text-[7px] sm:text-[8px] mt-0.5">Lufthansa</span></div>`,
                aa: `<div class="font-black text-[9px] sm:text-[10px] text-sky-700 text-center leading-tight">American<br><span class="text-red-600">Airlines</span></div>`,
                kfc: `<div class="px-1.5 py-0.5 bg-red-600 text-white font-black text-[10px] sm:text-xs rounded-xs tracking-wider">KFC</div>`,
                bk: `<div class="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-amber-400 border-2 border-red-600 flex items-center justify-center font-black text-[8px] text-blue-900 leading-none text-center">BURGER<br>KING</div>`,
                novotel: `<div class="px-1 py-0.5 bg-indigo-900 text-white font-bold text-[7px] sm:text-[8px] tracking-widest rounded-xs">NOVOTEL</div>`,
                radisson: `<div class="font-serif italic font-bold text-[9px] sm:text-[10px] text-sky-800 text-center leading-tight">Radisson<br><span class="text-[7px] uppercase not-italic bg-sky-700 text-white px-1">BLU</span></div>`,
                holiday: `<div class="px-1.5 py-0.5 bg-emerald-700 text-white font-extrabold text-[8px] sm:text-[9px] rounded-xs text-center leading-tight">Holiday<br>Inn</div>`,
                nokia: `<div class="font-black text-[10px] sm:text-xs text-[#124191] tracking-wider">NOKIA</div>`,
                apple: `<div class="text-lg sm:text-xl text-slate-900 leading-none"></div>`,
                mercedes: `<div class="w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 border-slate-700 flex items-center justify-center font-bold text-xs text-slate-800">✪</div>`,
                audi: `<div class="font-black text-[10px] sm:text-xs tracking-tighter text-slate-800">OOOO<div class="text-[7px] font-bold tracking-normal">Audi</div></div>`,
                ford: `<div class="px-2 py-0.5 rounded-full bg-[#003478] text-white font-serif italic font-bold text-[9px] sm:text-[10px] border border-slate-300">Ford</div>`,
                landrover: `<div class="px-1.5 py-0.5 rounded-full bg-[#005a2b] text-white font-bold text-[7px] sm:text-[8px] text-center leading-none border border-amber-300">LAND-<br>ROVER</div>`,
                rovio: `<div class="font-black text-[10px] sm:text-xs text-red-600 tracking-wider">ROVIO</div>`,
                valve: `<div class="px-1.5 py-0.5 bg-slate-900 text-white font-black text-[9px] sm:text-[10px] tracking-widest">VALVE</div>`,

                // Советские бренды («Советская Классика»)
                red_moscow: `<div class="font-serif font-black text-[8px] sm:text-[9px] text-red-700 text-center leading-tight">🌹 КРАСНАЯ<br>МОСКВА</div>`,
                triple_cologne: `<div class="px-1 py-0.5 bg-emerald-800 text-amber-200 font-bold text-[7px] sm:text-[8px] text-center leading-tight rounded-xs">ТРОЙНОЙ<br>ОДЕКОЛОН</div>`,
                gum: `<div class="px-2 py-0.5 bg-red-700 text-amber-300 font-black text-[10px] sm:text-xs tracking-widest border border-amber-300">ГУМ</div>`,
                tsum: `<div class="px-2 py-0.5 bg-amber-600 text-white font-black text-[10px] sm:text-xs tracking-widest">ЦУМ</div>`,
                detsky_mir: `<div class="font-extrabold text-[8px] sm:text-[9px] text-sky-700 text-center leading-tight">🧸 ДЕТСКИЙ<br>МИР</div>`,
                mosfilm: `<div class="font-black text-[8px] sm:text-[9px] text-slate-900 text-center leading-tight">🗿<br>МОСФИЛЬМ</div>`,
                soyuzmult: `<div class="font-extrabold text-[7px] sm:text-[8px] text-orange-700 text-center leading-tight">🎞️ СОЮЗ-<br>МУЛЬТФИЛЬМ</div>`,
                pravda: `<div class="px-1 py-0.5 bg-red-800 text-white font-serif font-black text-[8px] sm:text-[9px] tracking-wider">ПРАВДА</div>`,
                baikal: `<div class="px-1.5 py-0.5 bg-amber-900 text-amber-200 font-black text-[8px] sm:text-[9px] rounded-xs">БАЙКАЛ</div>`,
                tarhun: `<div class="px-1.5 py-0.5 bg-emerald-600 text-white font-black text-[8px] sm:text-[9px] rounded-xs">ТАРХУН</div>`,
                plombir: `<div class="font-black text-[8px] text-sky-900 text-center leading-tight">🍦 ПЛОМБИР<br><span class="text-red-600">48 КОП.</span></div>`,
                aeroflot: `<div class="font-black text-[8px] sm:text-[9px] text-blue-800 text-center leading-tight">✈️<br>АЭРОФЛОТ</div>`,
                transsib: `<div class="font-bold text-[8px] text-slate-800 text-center leading-tight">🚂<br>ТРАНССИБ</div>`,
                metro: `<div class="w-7 h-7 rounded-full border-2 border-red-600 text-red-600 font-black text-sm flex items-center justify-center">М</div>`,
                pelmennaya: `<div class="font-extrabold text-[8px] text-red-800 text-center leading-tight">🥟<br>ПЕЛЬМЕННАЯ</div>`,
                stolovaya: `<div class="px-1 py-0.5 bg-amber-700 text-white font-bold text-[7px] text-center leading-tight">СТОЛОВАЯ<br>№1</div>`,
                sochi_san: `<div class="font-bold text-[8px] text-emerald-800 text-center leading-tight">🌴 САНАТОРИЙ<br>«СОЧИ»</div>`,
                cosmos_hotel: `<div class="font-black text-[8px] text-indigo-900 text-center leading-tight">🚀 ГОСТИНИЦА<br>«КОСМОС»</div>`,
                intourist: `<div class="px-1 py-0.5 bg-blue-900 text-amber-300 font-black text-[7px] tracking-wider">ИНТУРИСТ</div>`,
                electronika: `<div class="font-black text-[8px] text-slate-900 tracking-tighter">ЭЛЕКТРОНИКА</div>`,
                zenit: `<div class="px-1.5 py-0.5 bg-slate-800 text-white font-black text-[9px] tracking-widest">📷 ЗЕНИТ</div>`,
                moskvich: `<div class="font-black text-[8px] text-blue-900">МОСКВИЧ</div>`,
                zhiguli: `<div class="font-black text-[8px] text-red-700">🚗 ЖИГУЛИ</div>`,
                volga: `<div class="font-serif font-black text-[9px] text-slate-800">🦌 ВОЛГА</div>`,
                zil: `<div class="px-1.5 py-0.5 bg-blue-800 text-white font-black text-[9px]">ЗИЛ</div>`,
                sberkassa: `<div class="px-1 py-0.5 bg-emerald-700 text-amber-200 font-bold text-[7px] text-center leading-tight">СБЕР-<br>КАССА</div>`,
                gosstrakh: `<div class="px-1 py-0.5 bg-red-800 text-amber-200 font-bold text-[7px] text-center leading-tight">ГОС-<br>СТРАХ</div>`
            };
            return logos[brandId] || `<span class="font-bold text-[10px] text-slate-800">${brandId}</span>`;
        }

        const BASE_CELLS_TEMPLATE = [
            { id: 0,  type: 'start',   name: 'Старт' },
            { id: 1,  type: 'firm',    industry: 'perfume',     brand: 'chanel',    name: 'Chanel',           price: 600,  rent: [20, 100, 300, 900, 1600, 2500] },
            { id: 2,  type: 'chance',  name: 'Шанс' },
            { id: 3,  type: 'firm',    industry: 'perfume',     brand: 'boss',      name: 'Hugo Boss',        price: 600,  rent: [40, 200, 600, 1800, 3200, 4500] },
            { id: 4,  type: 'tax',     name: 'Налог на доход', amount: 2000 },
            { id: 5,  type: 'firm',    industry: 'auto',        brand: 'mercedes',  name: 'Mercedes-Benz',    price: 2000, rent: [250, 500, 1000, 2000] },
            { id: 6,  type: 'firm',    industry: 'clothing',    brand: 'adidas',    name: 'Adidas',           price: 1000, rent: [60, 300, 900, 2700, 4000, 5500] },
            { id: 7,  type: 'chance',  name: 'Шанс' },
            { id: 8,  type: 'firm',    industry: 'clothing',    brand: 'puma',      name: 'Puma',             price: 1000, rent: [60, 300, 900, 2700, 4000, 5500] },
            { id: 9,  type: 'firm',    industry: 'clothing',    brand: 'lacoste',   name: 'Lacoste',          price: 1200, rent: [80, 400, 1000, 3000, 4500, 6000] },
            { id: 10, type: 'jail',    name: 'Тюрьма / Посещение' },
            { id: 11, type: 'firm',    industry: 'web',         brand: 'vk',        name: 'ВКонтакте',        price: 1400, rent: [100, 500, 1500, 4500, 6250, 7500] },
            { id: 12, type: 'firm',    industry: 'gamedev',     brand: 'rockstar',  name: 'Rockstar Games',   price: 1500, rent: [40, 100] },
            { id: 13, type: 'firm',    industry: 'web',         brand: 'youtube',   name: 'YouTube',          price: 1400, rent: [100, 500, 1500, 4500, 6250, 7500] },
            { id: 14, type: 'firm',    industry: 'web',         brand: 'twitter',   name: 'Twitter',          price: 1600, rent: [120, 600, 1800, 5000, 7000, 9000] },
            { id: 15, type: 'firm',    industry: 'auto',        brand: 'audi',      name: 'Audi',             price: 2000, rent: [250, 500, 1000, 2000] },
            { id: 16, type: 'firm',    industry: 'drinks',      brand: 'cocacola',  name: 'Coca-Cola',        price: 1800, rent: [140, 700, 2000, 5500, 7500, 9500] },
            { id: 17, type: 'chance',  name: 'Шанс' },
            { id: 18, type: 'firm',    industry: 'drinks',      brand: 'pepsi',     name: 'Pepsi',            price: 1800, rent: [140, 700, 2000, 5500, 7500, 9500] },
            { id: 19, type: 'firm',    industry: 'drinks',      brand: 'fanta',     name: 'Fanta',            price: 2000, rent: [160, 800, 2200, 6000, 8000, 10000] },
            { id: 20, type: 'jackpot', name: 'Джекпот' },
            { id: 21, type: 'firm',    industry: 'airlines',    brand: 'aa',        name: 'American Airlines',price: 2200, rent: [180, 900, 2500, 7000, 8750, 10500] },
            { id: 22, type: 'chance',  name: 'Шанс' },
            { id: 23, type: 'firm',    industry: 'airlines',    brand: 'lufthansa', name: 'Lufthansa',        price: 2200, rent: [180, 900, 2500, 7000, 8750, 10500] },
            { id: 24, type: 'firm',    industry: 'airlines',    brand: 'ba',        name: 'British Airways',  price: 2400, rent: [200, 1000, 3000, 7500, 9250, 11000] },
            { id: 25, type: 'firm',    industry: 'auto',        brand: 'ford',      name: 'Ford',             price: 2000, rent: [250, 500, 1000, 2000] },
            { id: 26, type: 'firm',    industry: 'restaurants', brand: 'bk',        name: 'Burger King',      price: 2600, rent: [220, 1100, 3300, 8000, 9750, 11500] },
            { id: 27, type: 'portal',  name: 'Портал' },
            { id: 28, type: 'firm',    industry: 'gamedev',     brand: 'rovio',     name: 'Rovio',            price: 1500, rent: [40, 100] },
            { id: 29, type: 'firm',    industry: 'restaurants', brand: 'kfc',       name: 'KFC',              price: 2800, rent: [240, 1200, 3600, 8500, 10250, 12000] },
            { id: 30, type: 'police',  name: 'Полиция' },
            { id: 31, type: 'firm',    industry: 'hotels',      brand: 'holiday',   name: 'Holiday Inn',      price: 3000, rent: [260, 1300, 3900, 9000, 11000, 12750] },
            { id: 32, type: 'firm',    industry: 'hotels',      brand: 'radisson',  name: 'Radisson Blu',     price: 3000, rent: [260, 1300, 3900, 9000, 11000, 12750] },
            { id: 33, type: 'chance',  name: 'Шанс' },
            { id: 34, type: 'firm',    industry: 'hotels',      brand: 'novotel',   name: 'Novotel',          price: 3200, rent: [280, 1500, 4500, 10000, 12000, 14000] },
            { id: 35, type: 'firm',    industry: 'auto',        brand: 'landrover', name: 'Land Rover',       price: 2000, rent: [250, 500, 1000, 2000] },
            { id: 36, type: 'tax',     name: 'Налог на роскошь', amount: 1000 },
            { id: 37, type: 'firm',    industry: 'electronics', brand: 'apple',     name: 'Apple',            price: 3500, rent: [350, 1750, 5000, 11000, 13000, 15000] },
            { id: 38, type: 'chance',  name: 'Шанс' },
            { id: 39, type: 'firm',    industry: 'electronics', brand: 'nokia',     name: 'Nokia',            price: 4000, rent: [500, 2000, 6000, 14000, 17000, 20000] }
        ];

        // Карта переименования клеток для режима «Советская Классика»
        const SOVIET_CELL_OVERRIDES = {
            0:  { name: 'Зарплата по ведомости' },
            1:  { brand: 'red_moscow',     name: 'Красная Москва' },
            2:  { name: 'Политбюро / Госплан' },
            3:  { brand: 'triple_cologne', name: 'Тройной Одеколон' },
            4:  { name: 'Взнос в ДОСААФ' },
            5:  { brand: 'moskvich',       name: 'Москвич' },
            6:  { brand: 'gum',            name: 'ГУМ' },
            7:  { name: 'Профком' },
            8:  { brand: 'tsum',           name: 'ЦУМ' },
            9:  { brand: 'detsky_mir',     name: 'Детский Мир' },
            10: { name: 'Кабинет Товарища Майора (ОБХСС)' },
            11: { brand: 'mosfilm',        name: 'Мосфильм' },
            12: { brand: 'sberkassa',      name: 'Сберкасса' },
            13: { brand: 'soyuzmult',      name: 'Союзмультфильм' },
            14: { brand: 'pravda',         name: 'Газета «Правда»' },
            15: { brand: 'zhiguli',        name: 'Жигули (ВАЗ)' },
            16: { brand: 'baikal',         name: 'Байкал' },
            17: { name: 'Политбюро / Госплан' },
            18: { brand: 'tarhun',         name: 'Тархун' },
            19: { brand: 'plombir',        name: 'Пломбир 48 коп.' },
            20: { name: 'Спортлото-82' },
            21: { brand: 'aeroflot',       name: 'Аэрофлот' },
            22: { name: 'Профком' },
            23: { brand: 'transsib',       name: 'Транссиб' },
            24: { brand: 'metro',          name: 'Метрополитен' },
            25: { brand: 'volga',          name: 'Волга (ГАЗ)' },
            26: { brand: 'pelmennaya',     name: 'Пельменная' },
            27: { name: 'Агитпоезд' },
            28: { brand: 'gosstrakh',      name: 'Госстрах' },
            29: { brand: 'stolovaya',      name: 'Столовая №1' },
            30: { name: 'Сигнал от бдительных соседей' },
            31: { brand: 'sochi_san',      name: 'Санаторий «Сочи»' },
            32: { brand: 'cosmos_hotel',   name: 'Гостиница «Космос»' },
            33: { name: 'Политбюро / Госплан' },
            34: { brand: 'intourist',      name: 'Интурист' },
            35: { brand: 'zil',            name: 'ЗИЛ' },
            36: { name: 'Партвзносы' },
            37: { brand: 'electronika',    name: 'Электроника' },
            38: { name: 'Профком' },
            39: { brand: 'zenit',          name: 'Зенит' }
        };

        const CHANCE_EVENTS = [
            { text: 'Возврат налога! Банк перечисляет вам 500k.', type: 'money', val: 500 },
            { text: 'Вы выиграли турнир по киберспорту! Получите 1,000k.', type: 'money', val: 1000 },
            { text: 'Штраф за нарушение правил дорожного движения: -300k.', type: 'money', val: -300 },
            { text: 'Оплата услуг адвоката: -500k.', type: 'money', val: -500 },
            { text: 'Отправляйтесь на поле «Старт» и получите бонус круга!', type: 'move', target: 0 },
            { text: 'Срочная командировка на клетку 39. Если пройдёте «Старт», получите бонус!', type: 'move', target: 39 },
            { text: 'Встреча на клетке 11. Если пройдёте «Старт», получите бонус!', type: 'move', target: 11 },
            { text: 'Вас арестовала Полиция! Отправляйтесь в тюрьму.', type: 'jail' },
            { text: 'Переместитесь на 3 клетки назад.', type: 'rel', steps: -3 },
            { text: 'Реконструкция филиалов: заплатите по 250k за каждую обычную звезду и 1,000k за большую.', type: 'repair', star: 250, bigStar: 1000 },
            { text: 'День рождения компании! Каждый соперник дарит вам по 250k.', type: 'collectAll', val: 250 }
        ];

        const SOVIET_CHANCE_EVENTS = [
            { text: 'Премия от Профкома за перевыполнение плана! Получите 1,000 руб.', type: 'money', val: 1000 },
            { text: 'Выигрыш по облигации Государственного займа: +500 руб.', type: 'money', val: 500 },
            { text: 'Штраф от дружинников за нарушение тишины: -300 руб.', type: 'money', val: -300 },
            { text: 'Добровольно-принудительная подписка на журнал «Огонёк»: -400 руб.', type: 'money', val: -400 },
            { text: 'Вызов в Кабинет Товарища Майора (ОБХСС) для дачи объяснений!', type: 'jail' },
            { text: 'Путёвка на ВДНХ (клетка 0 — Зарплата по ведомости)!', type: 'move', target: 0 },
            { text: 'Командировка на завод «Зенит» (клетка 39)!', type: 'move', target: 39 },
            { text: 'Субботник на всех комбинатах: 250 руб. за малую звезду и 1,000 руб. за большую.', type: 'repair', star: 250, bigStar: 1000 },
            { text: 'Товарищеская взаимовыручка! Каждый гражданин скидывается вам по 250 руб.', type: 'collectAll', val: 250 }
        ];

});

