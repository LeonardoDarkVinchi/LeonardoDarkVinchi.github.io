window.ExtractionTextures = {
    enabled: localStorage.getItem('extTextures') !== 'off',
    cache: {},

    toggle: function () {
        this.enabled = !this.enabled;
        localStorage.setItem('extTextures', this.enabled ? 'on' : 'off');
        if (typeof Sound !== 'undefined')
            Sound.play('click');
        return this.enabled;
    },

    // Создаёт процедурный спрайт размером size x size и кэширует его
    get: function (key, size, drawFn) {
        const cacheKey = key + '_' + size;
        if (this.cache[cacheKey])
            return this.cache[cacheKey];

        const c = document.createElement('canvas');
        c.width = size;
        c.height = size;
        const ctx = c.getContext('2d');
        drawFn(ctx, size);

        this.cache[cacheKey] = c;
        return c;
    },

    // --- ТЕКСТУРЫ ОКРУЖЕНИЯ ---
    getGroundTile: function (s, isDark) {
        return this.get(isDark ? 'ground_dark' : 'ground_light', s, function (ctx, size) {
            ctx.fillStyle = isDark ? '#0f1f19' : '#1d352a';
            ctx.fillRect(0, 0, size, size);

            // Зернистость почвы и травинки
            const baseColor = isDark ? '#152b22' : '#254235';
            const highlight = isDark ? '#1b382c' : '#2e5242';
            for (let i = 0; i < 18; i++) {
                const rx = ((i * 37) % (size - 4)) + 2;
                const ry = ((i * 53) % (size - 4)) + 2;
                ctx.fillStyle = i % 2 === 0 ? baseColor : highlight;
                ctx.fillRect(rx, ry, 2, 3);
            }
        });
    },

    getTreeSprite: function (s) {
        return this.get('tree', s, function (ctx, size) {
            const cx = size / 2;
            const cy = size / 2;

            // Тень
            ctx.fillStyle = 'rgba(2, 6, 23, 0.45)';
            ctx.beginPath();
            ctx.ellipse(cx + 3, cy + size * 0.3, size * 0.42, size * 0.2, 0, 0, Math.PI * 2);
            ctx.fill();

            // Ствол с корой
            ctx.fillStyle = '#5c280a';
            ctx.fillRect(cx - 5, cy, 10, size * 0.34);
            ctx.fillStyle = '#78350f';
            ctx.fillRect(cx - 2, cy, 3, size * 0.34);

            // Многослойная листва
            const layers = [{
                    dx: 0,
                    dy: -2,
                    r: 0.43,
                    c: '#0f3d22'
                }, {
                    dx: -4,
                    dy: -5,
                    r: 0.32,
                    c: '#155e34'
                }, {
                    dx: 4,
                    dy: -4,
                    r: 0.28,
                    c: '#166534'
                }, {
                    dx: -1,
                    dy: -9,
                    r: 0.22,
                    c: '#22c55e'
                }
            ];
            for (let i = 0; i < layers.length; i++) {
                const l = layers[i];
                ctx.fillStyle = l.c;
                ctx.beginPath();
                ctx.arc(cx + l.dx, cy + l.dy, size * l.r, 0, Math.PI * 2);
                ctx.fill();
            }
        });
    },

    getRockSprite: function (s) {
        return this.get('rock', s, function (ctx, size) {
            const cx = size / 2;
            const cy = size / 2;

            ctx.fillStyle = 'rgba(2, 6, 23, 0.4)';
            ctx.beginPath();
            ctx.ellipse(cx + 2, cy + size * 0.26, size * 0.4, size * 0.18, 0, 0, Math.PI * 2);
            ctx.fill();

            // Основной валун
            ctx.fillStyle = '#334155';
            ctx.beginPath();
            ctx.moveTo(cx - size * 0.38, cy + size * 0.18);
            ctx.lineTo(cx - size * 0.3, cy - size * 0.25);
            ctx.lineTo(cx + size * 0.1, cy - size * 0.36);
            ctx.lineTo(cx + size * 0.4, cy - size * 0.08);
            ctx.lineTo(cx + size * 0.32, cy + size * 0.24);
            ctx.closePath();
            ctx.fill();

            // Блики и трещины
            ctx.fillStyle = '#64748b';
            ctx.beginPath();
            ctx.moveTo(cx - size * 0.25, cy - size * 0.2);
            ctx.lineTo(cx + size * 0.08, cy - size * 0.31);
            ctx.lineTo(cx + size * 0.18, cy - size * 0.04);
            ctx.lineTo(cx - size * 0.1, cy + size * 0.02);
            ctx.closePath();
            ctx.fill();

            ctx.strokeStyle = '#1e293b';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(cx - 4, cy - 4);
            ctx.lineTo(cx + 5, cy + 6);
            ctx.stroke();
        });
    },

    // --- ТЕКСТУРЫ ЛАГЕРЯ ---
    getCampFloorTile: function (s, isDark) {
        return this.get(isDark ? 'camp_floor_dark' : 'camp_floor_light', s, function (ctx, size) {
            ctx.fillStyle = isDark ? '#1c1917' : '#292524';
            ctx.fillRect(0, 0, size, size);

            // Фактура утоптанной земли и мелких камешков
            const speck1 = isDark ? '#292524' : '#3f3a36';
            const speck2 = isDark ? '#141210' : '#1c1917';
            for (let i = 0; i < 16; i++) {
                const rx = ((i * 29) % (size - 4)) + 2;
                const ry = ((i * 47) % (size - 4)) + 2;
                ctx.fillStyle = i % 2 === 0 ? speck1 : speck2;
                ctx.fillRect(rx, ry, 3, 2);
            }
        });
    },

    getPathTile: function (s) {
        return this.get('camp_path', s, function (ctx, size) {
            ctx.fillStyle = '#334155';
            ctx.fillRect(0, 0, size, size);

            // Брусчатка (каменные плиты)
            const stones = [{
                    x: 3,
                    y: 3,
                    w: 16,
                    h: 14,
                    c: '#475569'
                }, {
                    x: 22,
                    y: 4,
                    w: 16,
                    h: 12,
                    c: '#64748b'
                }, {
                    x: 4,
                    y: 20,
                    w: 14,
                    h: 18,
                    c: '#64748b'
                }, {
                    x: 21,
                    y: 19,
                    w: 17,
                    h: 19,
                    c: '#475569'
                }
            ];
            for (let i = 0; i < stones.length; i++) {
                const st = stones[i];
                ctx.fillStyle = st.c;
                ctx.fillRect(st.x, st.y, st.w, st.h);
                ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
                ctx.fillRect(st.x, st.y, st.w, 2);
            }
        });
    },

    getFenceSprite: function (s) {
        return this.get('camp_fence', s, function (ctx, size) {
            const cx = size / 2;
            const cy = size / 2;

            // Тень от частокола
            ctx.fillStyle = 'rgba(2, 6, 23, 0.45)';
            ctx.beginPath();
            ctx.arc(cx + 3, cy + 4, size * 0.42, 0, Math.PI * 2);
            ctx.fill();

            // Горизонтальная перекладина брёвен
            ctx.fillStyle = '#5c280a';
            ctx.fillRect(0, cy - 5, size, 10);

            // Вертикальное заострённое бревно с кольцами коры
            ctx.fillStyle = '#78350f';
            ctx.beginPath();
            ctx.arc(cx, cy, size * 0.38, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = '#451a03';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Срез древесины сверху
            ctx.fillStyle = '#b45309';
            ctx.beginPath();
            ctx.arc(cx, cy, size * 0.24, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#78350f';
            ctx.beginPath();
            ctx.arc(cx, cy, size * 0.08, 0, Math.PI * 2);
            ctx.fill();
        });
    },

    getTentSprite: function (s) {
        return this.get('camp_tent', s, function (ctx, size) {
            const cx = size / 2;

            // Тень палатки
            ctx.fillStyle = 'rgba(2, 6, 23, 0.45)';
            ctx.fillRect(4, 10, size - 6, size - 12);

            // Брезентовый шатёр
            ctx.fillStyle = '#6d28d9';
            ctx.beginPath();
            ctx.moveTo(cx, 3);
            ctx.lineTo(size - 3, size - 5);
            ctx.lineTo(3, size - 5);
            ctx.closePath();
            ctx.fill();

            // Светлый скат крыши
            ctx.fillStyle = '#7c3aed';
            ctx.beginPath();
            ctx.moveTo(cx, 3);
            ctx.lineTo(cx + 4, size - 5);
            ctx.lineTo(3, size - 5);
            ctx.closePath();
            ctx.fill();

            // Тёмный вход в палатку
            ctx.fillStyle = '#1e1b4b';
            ctx.beginPath();
            ctx.moveTo(cx, 16);
            ctx.lineTo(cx + 8, size - 5);
            ctx.lineTo(cx - 8, size - 5);
            ctx.closePath();
            ctx.fill();

            // Контур
            ctx.strokeStyle = '#ddd6fe';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(cx, 3);
            ctx.lineTo(size - 3, size - 5);
            ctx.lineTo(3, size - 5);
            ctx.closePath();
            ctx.stroke();
        });
    },

    // --- ТЕКСТУРЫ МОБОВ ---
    getEnemySprite: function (typeId, isElite, isFrozen) {
        const key = 'mob_' + typeId + '_' + (isElite ? 'e' : 'n') + '_' + (isFrozen ? 'f' : '0');
        return this.get(key, 48, function (ctx, size) {
            const cx = size / 2;
            const cy = size / 2;

            if (typeId === 'golem') {
                // Текстурированный каменный голем с трещинами и рунами
                ctx.fillStyle = isFrozen ? '#38bdf8' : (isElite ? '#6b21a8' : '#57534e');
                ctx.strokeStyle = '#1c1917';
                ctx.lineWidth = 2.5;
                ctx.beginPath();
                for (let i = 0; i < 8; i++) {
                    const a = (Math.PI * 2 * i) / 8;
                    const r = 18;
                    if (i === 0)
                        ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
                    else
                        ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
                }
                ctx.closePath();
                ctx.fill();
                ctx.stroke();

                // Наплечные плиты
                ctx.fillStyle = isFrozen ? '#7dd3fc' : '#78716c';
                ctx.fillRect(cx - 16, cy - 12, 8, 24);
                ctx.fillRect(cx + 8, cy - 12, 8, 24);

                // Светящееся руническое ядро
                ctx.fillStyle = isFrozen ? '#e0f2fe' : (isElite ? '#f0abfc' : '#f59e0b');
                ctx.beginPath();
                ctx.arc(cx, cy, 5, 0, Math.PI * 2);
                ctx.fill();
            } else if (typeId === 'skeleton') {
                // Скелет-лучник в тёмном плаще и с черепом
                ctx.fillStyle = isFrozen ? '#0284c7' : (isElite ? '#1e3a8a' : '#334155');
                ctx.beginPath();
                ctx.arc(cx, cy, 13, 0, Math.PI * 2);
                ctx.fill();

                // Череп
                ctx.fillStyle = isFrozen ? '#bae6fd' : '#f1f5f9';
                ctx.beginPath();
                ctx.arc(cx + 2, cy, 8, 0, Math.PI * 2);
                ctx.fill();

                // Глазницы
                ctx.fillStyle = isElite ? '#38bdf8' : '#ef4444';
                ctx.fillRect(cx + 4, cy - 3.5, 2.5, 2.5);
                ctx.fillRect(cx + 4, cy + 1.5, 2.5, 2.5);

                // Костяной лук
                ctx.strokeStyle = '#d6d3d1';
                ctx.lineWidth = 2.5;
                ctx.beginPath();
                ctx.arc(cx + 9, cy, 11, -Math.PI * 0.45, Math.PI * 0.45);
                ctx.stroke();
            } else if (typeId === 'wolf') {
                // Лютоволк (вид сверху): вытянутая серая спина с загривком, уши и клыки
                ctx.fillStyle = isFrozen ? '#0284c7' : (isElite ? '#1e293b' : '#475569');
                ctx.beginPath();
                ctx.ellipse(cx - 2, cy, 14, 9, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = isFrozen ? '#38bdf8' : (isElite ? '#334155' : '#64748b');
                ctx.beginPath();
                ctx.arc(cx + 9, cy, 7, 0, Math.PI * 2);
                ctx.fill();
                // Вытянутая морда и уши
                ctx.beginPath();
                ctx.moveTo(cx + 12, cy - 4);
                ctx.lineTo(cx + 21, cy);
                ctx.lineTo(cx + 12, cy + 4);
                ctx.fill();
                ctx.fillStyle = '#ef4444';
                ctx.fillRect(cx + 11, cy - 3, 2, 2);
                ctx.fillRect(cx + 11, cy + 1, 2, 2);
            } else if (typeId === 'spider') {
                // Ядовитый паук (вид сверху): 8 лап, брюшко с красными песочными часами
                ctx.strokeStyle = isFrozen ? '#38bdf8' : '#052e16';
                ctx.lineWidth = 2.5;
                for (let side = -1; side <= 1; side += 2) {
                    for (let leg = 0; leg < 4; leg++) {
                        const ox = cx - 6 + leg * 5;
                        ctx.beginPath();
                        ctx.moveTo(ox, cy);
                        ctx.lineTo(ox + (leg - 1.5) * 3, cy + side * 16);
                        ctx.lineTo(ox + (leg - 1.5) * 5, cy + side * 21);
                        ctx.stroke();
                    }
                }
                ctx.fillStyle = isFrozen ? '#0284c7' : (isElite ? '#581c87' : '#14532d');
                ctx.beginPath();
                ctx.ellipse(cx - 5, cy, 10, 8, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = isElite ? '#f43f5e' : '#22c55e';
                ctx.beginPath();
                ctx.arc(cx - 5, cy, 3.5, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#1e293b';
                ctx.beginPath();
                ctx.arc(cx + 6, cy, 5, 0, Math.PI * 2);
                ctx.fill();
            } else if (typeId === 'ent') {
                // Лесной Энт (вид сверху): массивный ствол с ветвями-руками и мхом
                ctx.strokeStyle = isFrozen ? '#38bdf8' : '#451a03';
                ctx.lineWidth = 4;
                ctx.beginPath();
                ctx.moveTo(cx, cy - 12);
                ctx.lineTo(cx + 14, cy - 19);
                ctx.moveTo(cx, cy + 12);
                ctx.lineTo(cx + 14, cy + 19);
                ctx.stroke();

                ctx.fillStyle = isFrozen ? '#0284c7' : '#5c280a';
                ctx.beginPath();
                ctx.arc(cx, cy, 15, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = isFrozen ? '#bae6fd' : (isElite ? '#eab308' : '#15803d');
                ctx.beginPath();
                ctx.arc(cx - 3, cy - 4, 9, 0, Math.PI * 2);
                ctx.arc(cx + 3, cy + 4, 8, 0, Math.PI * 2);
                ctx.fill();
            } else {
                // Гоблин в кожаной жилетке с ушами и зазубренным ножом
                ctx.fillStyle = isFrozen ? '#0284c7' : '#78350f';
                ctx.beginPath();
                ctx.ellipse(cx - 1, cy, 10, 12, 0, 0, Math.PI * 2);
                ctx.fill();

                // Голова гоблина
                ctx.fillStyle = isFrozen ? '#38bdf8' : (isElite ? '#b91c1c' : '#65a30d');
                ctx.beginPath();
                ctx.arc(cx + 2, cy, 9, 0, Math.PI * 2);
                ctx.fill();

                // Острые уши
                ctx.beginPath();
                ctx.moveTo(cx, cy - 8);
                ctx.lineTo(cx - 4, cy - 15);
                ctx.lineTo(cx + 4, cy - 7);
                ctx.moveTo(cx, cy + 8);
                ctx.lineTo(cx - 4, cy + 15);
                ctx.lineTo(cx + 4, cy + 7);
                ctx.fill();

                // Глаза и кинжал
                ctx.fillStyle = '#facc15';
                ctx.fillRect(cx + 5, cy - 3, 2, 2);
                ctx.fillRect(cx + 5, cy + 1, 2, 2);

                ctx.fillStyle = '#e2e8f0';
                ctx.fillRect(cx + 10, cy + 4, 11, 3);
            }
        });
    },

    // Детализированные 2D-спрайты боссов (вид сверху, 72x72)
    getBossSprite: function (typeId, isFrozen) {
        const key = 'boss_2d_' + typeId + '_' + (isFrozen ? 'f' : '0');
        return this.get(key, 72, function (ctx, size) {
            const cx = size / 2;
            const cy = size / 2;

            if (typeId === 'lich') {
                // ДРЕВНИЙ ЛИЧ (вид сверху): парящая тёмная мантия с рунами, золотые наплечники, череп в короне и посох
                const robeGrad = ctx.createRadialGradient(cx, cy, 6, cx, cy, 26);
                if (isFrozen) {
                    robeGrad.addColorStop(0, '#7dd3fc');
                    robeGrad.addColorStop(1, '#0369a1');
                } else {
                    robeGrad.addColorStop(0, '#9333ea');
                    robeGrad.addColorStop(1, '#3b0764');
                }

                // Оборванный плащ-мантия
                ctx.fillStyle = robeGrad;
                ctx.strokeStyle = '#facc15';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(cx - 2, cy, 22, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();

                // Золотые наплечники
                ctx.fillStyle = '#f59e0b';
                ctx.beginPath();
                ctx.arc(cx, cy - 17, 7, 0, Math.PI * 2);
                ctx.arc(cx, cy + 17, 7, 0, Math.PI * 2);
                ctx.fill();

                // Череп в короне
                ctx.fillStyle = isFrozen ? '#e0f2fe' : '#f8fafc';
                ctx.beginPath();
                ctx.arc(cx + 4, cy, 10, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = '#c084fc';
                ctx.fillRect(cx + 8, cy - 4, 3, 3);
                ctx.fillRect(cx + 8, cy + 1, 3, 3);

                // Посох с пылающей сферой в правой руке
                ctx.fillStyle = '#78350f';
                ctx.fillRect(cx - 12, cy + 16, 42, 4);
                ctx.fillStyle = '#a855f7';
                ctx.shadowColor = '#c084fc';
                ctx.shadowBlur = 8;
                ctx.beginPath();
                ctx.arc(cx + 32, cy + 18, 6.5, 0, Math.PI * 2);
                ctx.fill();
                ctx.shadowBlur = 0;
            } else {
                // ВОЖДЬ ГОБЛИНОВ (вид сверху): широкие плечи в шипастой броне, длинные уши, золотая корона и двуручный тесак
                const skinGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 24);
                if (isFrozen) {
                    skinGrad.addColorStop(0, '#bae6fd');
                    skinGrad.addColorStop(1, '#0284c7');
                } else {
                    skinGrad.addColorStop(0, '#ef4444');
                    skinGrad.addColorStop(1, '#7f1d1d');
                }

                // Широкий торс в кожано-металлической броне
                ctx.fillStyle = '#451a03';
                ctx.strokeStyle = '#facc15';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.ellipse(cx - 2, cy, 17, 23, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();

                // Металлические шипы на плечах
                ctx.fillStyle = '#cbd5e1';
                ctx.beginPath();
                ctx.moveTo(cx - 2, cy - 23);
                ctx.lineTo(cx - 2, cy - 30);
                ctx.lineTo(cx + 4, cy - 22);
                ctx.moveTo(cx - 2, cy + 23);
                ctx.lineTo(cx - 2, cy + 30);
                ctx.lineTo(cx + 4, cy + 22);
                ctx.fill();

                // Голова с длинными ушами
                ctx.fillStyle = skinGrad;
                ctx.beginPath();
                ctx.arc(cx + 4, cy, 13, 0, Math.PI * 2);
                ctx.fill();

                ctx.beginPath();
                ctx.moveTo(cx + 2, cy - 12);
                ctx.lineTo(cx - 4, cy - 22);
                ctx.lineTo(cx + 7, cy - 11);
                ctx.moveTo(cx + 2, cy + 12);
                ctx.lineTo(cx - 4, cy + 22);
                ctx.lineTo(cx + 7, cy + 11);
                ctx.fill();

                // Золотая корона на макушке
                ctx.fillStyle = '#facc15';
                ctx.beginPath();
                ctx.arc(cx + 2, cy, 6, 0, Math.PI * 2);
                ctx.fill();

                // Огромный двуручный тесак с зазубриной
                ctx.fillStyle = '#e2e8f0';
                ctx.beginPath();
                ctx.moveTo(cx + 12, cy + 11);
                ctx.lineTo(cx + 35, cy + 11);
                ctx.lineTo(cx + 35, cy + 18);
                ctx.lineTo(cx + 12, cy + 17);
                ctx.closePath();
                ctx.fill();
                ctx.fillStyle = '#f59e0b';
                ctx.fillRect(cx + 10, cy + 8, 3, 12);
            }
        });
    },

    // Схематичные фронтальные силуэты (для режима Текстуры: ВЫКЛ в 3D)
    // Схематичные фронтальные силуэты (для режима Текстуры: ВЫКЛ в 3D)
    getFrontSchemaSprite: function (typeId, isElite, isFrozen) {
        const key = 'front_schema_' + typeId + '_' + (isElite ? 'e' : 'n') + '_' + (isFrozen ? 'f' : '0');
        return this.get(key, 64, function (ctx, size) {
            const cx = size / 2;

            ctx.fillStyle = 'rgba(2, 6, 23, 0.4)';
            ctx.beginPath();
            ctx.ellipse(cx, size - 5, 18, 5, 0, 0, Math.PI * 2);
            ctx.fill();

            if (typeId === 'golem') {
                const stoneMain = isFrozen ? '#38bdf8' : (isElite ? '#6b21a8' : '#57534e');
                const stoneLight = isFrozen ? '#bae6fd' : (isElite ? '#a855f7' : '#78716c');
                ctx.fillStyle = stoneMain;
                ctx.fillRect(cx - 14, 38, 10, 20);
                ctx.fillRect(cx + 4, 38, 10, 20);
                ctx.beginPath();
                ctx.moveTo(cx - 20, 16);
                ctx.lineTo(cx + 20, 16);
                ctx.lineTo(cx + 16, 42);
                ctx.lineTo(cx - 16, 42);
                ctx.closePath();
                ctx.fill();
                ctx.fillStyle = stoneLight;
                ctx.fillRect(cx - 26, 14, 10, 28);
                ctx.fillRect(cx + 16, 14, 10, 28);
                ctx.fillStyle = stoneMain;
                ctx.fillRect(cx - 9, 6, 18, 12);
                ctx.fillStyle = isFrozen ? '#ffffff' : (isElite ? '#f0abfc' : '#f59e0b');
                ctx.beginPath();
                ctx.arc(cx, 28, 5, 0, Math.PI * 2);
                ctx.fill();

            } else if (typeId === 'skeleton') {
                ctx.fillStyle = isFrozen ? '#0284c7' : (isElite ? '#1e3a8a' : '#334155');
                ctx.beginPath();
                ctx.moveTo(cx, 8);
                ctx.lineTo(cx + 15, 56);
                ctx.lineTo(cx - 15, 56);
                ctx.closePath();
                ctx.fill();
                ctx.fillStyle = isFrozen ? '#bae6fd' : '#f8fafc';
                ctx.beginPath();
                ctx.arc(cx, 16, 7, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#d6d3d1';
                ctx.lineWidth = 2.5;
                ctx.beginPath();
                ctx.arc(cx + 10, 32, 14, -Math.PI * 0.45, Math.PI * 0.45);
                ctx.stroke();

            } else if (typeId === 'wolf') {
                // Схематичный силуэт лютоволка
                const fur = isFrozen ? '#38bdf8' : (isElite ? '#1e293b' : '#475569');
                ctx.fillStyle = fur;
                ctx.fillRect(cx - 11, 36, 5, 20);
                ctx.fillRect(cx + 6, 36, 5, 20);
                ctx.beginPath();
                ctx.ellipse(cx, 36, 13, 10, 0, 0, Math.PI * 2);
                ctx.fill();

                ctx.beginPath();
                ctx.arc(cx, 25, 9, 0, Math.PI * 2);
                ctx.fill();
                ctx.beginPath();
                ctx.moveTo(cx - 8, 19);
                ctx.lineTo(cx - 10, 10);
                ctx.lineTo(cx - 3, 17);
                ctx.moveTo(cx + 8, 19);
                ctx.lineTo(cx + 10, 10);
                ctx.lineTo(cx + 3, 17);
                ctx.fill();

                ctx.fillStyle = '#facc15';
                ctx.fillRect(cx - 4, 22, 2, 2);
                ctx.fillRect(cx + 2, 22, 2, 2);

            } else if (typeId === 'spider') {
                // Схематичный силуэт ядовитого паука
                ctx.strokeStyle = isFrozen ? '#38bdf8' : '#052e16';
                ctx.lineWidth = 2.5;
                for (let side = -1; side <= 1; side += 2) {
                    for (let l = 0; l < 4; l++) {
                        const lift = l * 3;
                        ctx.beginPath();
                        ctx.moveTo(cx + side * 6, 38 - lift * 0.3);
                        ctx.lineTo(cx + side * (18 + l * 3), 28 - lift);
                        ctx.lineTo(cx + side * (24 + l * 2), 56);
                        ctx.stroke();
                    }
                }
                ctx.fillStyle = isFrozen ? '#0284c7' : (isElite ? '#581c87' : '#14532d');
                ctx.beginPath();
                ctx.ellipse(cx, 38, 12, 9, 0, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = '#22c55e';
                ctx.fillRect(cx - 4, 34, 2, 2);
                ctx.fillRect(cx + 2, 34, 2, 2);

            } else if (typeId === 'ent') {
                // Схематичный силуэт лесного энта
                ctx.fillStyle = isFrozen ? '#0284c7' : '#5c280a';
                ctx.fillRect(cx - 14, 42, 9, 17);
                ctx.fillRect(cx + 5, 42, 9, 17);
                ctx.beginPath();
                ctx.moveTo(cx - 16, 18);
                ctx.lineTo(cx + 16, 18);
                ctx.lineTo(cx + 14, 45);
                ctx.lineTo(cx - 14, 45);
                ctx.closePath();
                ctx.fill();

                ctx.fillRect(cx - 24, 20, 8, 26);
                ctx.fillRect(cx + 16, 20, 8, 26);

                ctx.fillStyle = isFrozen ? '#bae6fd' : (isElite ? '#eab308' : '#15803d');
                ctx.beginPath();
                ctx.arc(cx, 14, 15, 0, Math.PI * 2);
                ctx.arc(cx - 12, 18, 10, 0, Math.PI * 2);
                ctx.arc(cx + 12, 18, 10, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = isElite ? '#fef08a' : '#4ade80';
                ctx.fillRect(cx - 6, 24, 3, 3);
                ctx.fillRect(cx + 3, 24, 3, 3);

            } else {
                // Гоблин
                ctx.fillStyle = '#451a03';
                ctx.fillRect(cx - 8, 44, 6, 14);
                ctx.fillRect(cx + 2, 44, 6, 14);
                ctx.fillStyle = '#78350f';
                ctx.fillRect(cx - 10, 26, 20, 20);
                ctx.fillStyle = isFrozen ? '#38bdf8' : (isElite ? '#dc2626' : '#65a30d');
                ctx.beginPath();
                ctx.arc(cx, 18, 9, 0, Math.PI * 2);
                ctx.fill();
                ctx.beginPath();
                ctx.moveTo(cx - 8, 16);
                ctx.lineTo(cx - 18, 12);
                ctx.lineTo(cx - 8, 21);
                ctx.moveTo(cx + 8, 16);
                ctx.lineTo(cx + 18, 12);
                ctx.lineTo(cx + 8, 21);
                ctx.fill();
            }
        });
    },

    // Детализированные объёмные спрайты 96x96 (для режима Текстуры: ВКЛ в 3D)
    getFrontEnemySprite: function (typeId, isElite, isFrozen) {
        const key = 'front_hd_' + typeId + '_' + (isElite ? 'e' : 'n') + '_' + (isFrozen ? 'f' : '0');
        return this.get(key, 96, function (ctx, size) {
            const cx = size / 2;

            // Мягкая контактная тень
            const shadowGrad = ctx.createRadialGradient(cx, size - 7, 4, cx, size - 7, 28);
            shadowGrad.addColorStop(0, 'rgba(2, 6, 23, 0.7)');
            shadowGrad.addColorStop(1, 'rgba(2, 6, 23, 0)');
            ctx.fillStyle = shadowGrad;
            ctx.beginPath();
            ctx.ellipse(cx, size - 7, 28, 8, 0, 0, Math.PI * 2);
            ctx.fill();

            if (typeId === 'golem') {
                // КАМЕННЫЙ ГОЛЕМ: многослойный гранит, трещины с лавой/маной, наплечники
                const gradBody = ctx.createLinearGradient(cx - 28, 16, cx + 28, 80);
                if (isFrozen) {
                    gradBody.addColorStop(0, '#bae6fd');
                    gradBody.addColorStop(0.5, '#0284c7');
                    gradBody.addColorStop(1, '#1e3a8a');
                } else if (isElite) {
                    gradBody.addColorStop(0, '#7e22ce');
                    gradBody.addColorStop(0.5, '#4c1d95');
                    gradBody.addColorStop(1, '#1e1b4b');
                } else {
                    gradBody.addColorStop(0, '#a8a29e');
                    gradBody.addColorStop(0.5, '#57534e');
                    gradBody.addColorStop(1, '#292524');
                }

                // Ноги-колонны
                ctx.fillStyle = gradBody;
                ctx.strokeStyle = '#1c1917';
                ctx.lineWidth = 2;
                ctx.fillRect(cx - 22, 56, 16, 30);
                ctx.strokeRect(cx - 22, 56, 16, 30);
                ctx.fillRect(cx + 6, 56, 16, 30);
                ctx.strokeRect(cx + 6, 56, 16, 30);

                // Массивный торс трапецией
                ctx.beginPath();
                ctx.moveTo(cx - 30, 24);
                ctx.lineTo(cx + 30, 24);
                ctx.lineTo(cx + 22, 62);
                ctx.lineTo(cx - 22, 62);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();

                // Тяжёлые руки-валуны
                ctx.fillRect(cx - 40, 22, 13, 44);
                ctx.strokeRect(cx - 40, 22, 13, 44);
                ctx.fillRect(cx + 27, 22, 13, 44);
                ctx.strokeRect(cx + 27, 22, 13, 44);

                // Голова с нависающими бровями
                ctx.fillRect(cx - 14, 10, 28, 17);
                ctx.strokeRect(cx - 14, 10, 28, 17);

                // Светящиеся руны и ядро
                const glowColor = isFrozen ? '#e0f2fe' : (isElite ? '#f0abfc' : '#f59e0b');
                ctx.fillStyle = glowColor;
                ctx.shadowColor = glowColor;
                ctx.shadowBlur = 10;
                ctx.fillRect(cx - 8, 16, 5, 4);
                ctx.fillRect(cx + 3, 16, 5, 4);
                ctx.beginPath();
                ctx.arc(cx, 42, 7.5, 0, Math.PI * 2);
                ctx.fill();

                // Трещины в камне
                ctx.shadowBlur = 0;
                ctx.strokeStyle = glowColor;
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.moveTo(cx - 7, 42);
                ctx.lineTo(cx - 18, 32);
                ctx.moveTo(cx + 7, 42);
                ctx.lineTo(cx + 17, 52);
                ctx.stroke();

            } else if (typeId === 'skeleton') {
                // СКЕЛЕТ-ЛУЧНИК: рваный плащ со складками, грудная клетка, череп, составной лук
                const cloakGrad = ctx.createLinearGradient(cx - 24, 12, cx + 24, 86);
                if (isFrozen) {
                    cloakGrad.addColorStop(0, '#38bdf8');
                    cloakGrad.addColorStop(1, '#0c4a6e');
                } else if (isElite) {
                    cloakGrad.addColorStop(0, '#1d4ed8');
                    cloakGrad.addColorStop(1, '#0f172a');
                } else {
                    cloakGrad.addColorStop(0, '#475569');
                    cloakGrad.addColorStop(1, '#0f172a');
                }

                // Плащ
                ctx.fillStyle = cloakGrad;
                ctx.strokeStyle = '#090d16';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(cx, 10);
                ctx.lineTo(cx + 24, 84);
                ctx.lineTo(cx + 10, 80);
                ctx.lineTo(cx, 86);
                ctx.lineTo(cx - 10, 80);
                ctx.lineTo(cx - 24, 84);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();

                // Кости ног и рёбра
                ctx.fillStyle = isFrozen ? '#bae6fd' : '#e2e8f0';
                ctx.fillRect(cx - 7, 56, 4, 26);
                ctx.fillRect(cx + 3, 56, 4, 26);
                for (let r = 0; r < 4; r++) {
                    ctx.fillRect(cx - 9, 36 + r * 5, 18, 2.5);
                }

                // Детализированный череп в капюшоне
                ctx.beginPath();
                ctx.arc(cx, 22, 10, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillRect(cx - 5, 29, 10, 5);

                // Светящиеся глазницы
                const eyeCol = isElite ? '#38bdf8' : '#ef4444';
                ctx.fillStyle = eyeCol;
                ctx.shadowColor = eyeCol;
                ctx.shadowBlur = 8;
                ctx.beginPath();
                ctx.arc(cx - 4, 21, 2.5, 0, Math.PI * 2);
                ctx.arc(cx + 4, 21, 2.5, 0, Math.PI * 2);
                ctx.fill();
                ctx.shadowBlur = 0;

                // Изогнутый лук и тетива
                ctx.strokeStyle = '#d97706';
                ctx.lineWidth = 3.5;
                ctx.beginPath();
                ctx.arc(cx + 12, 46, 22, -Math.PI * 0.45, Math.PI * 0.45);
                ctx.stroke();

                ctx.strokeStyle = '#f8fafc';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(cx + 15, 24);
                ctx.lineTo(cx + 8, 46);
                ctx.lineTo(cx + 15, 68);
                ctx.stroke();
            } else if (typeId === 'wolf') {
                // Лютоволк (3D спереди): оскаленная пасть, острые уши и лапы
                const fur = isFrozen ? '#38bdf8' : (isElite ? '#1e293b' : '#475569');
                ctx.fillStyle = fur;
                ctx.fillRect(cx - 16, 54, 7, 30);
                ctx.fillRect(cx + 9, 54, 7, 30);
                ctx.beginPath();
                ctx.ellipse(cx, 54, 18, 14, 0, 0, Math.PI * 2);
                ctx.fill();
                // Голова и уши
                ctx.beginPath();
                ctx.arc(cx, 38, 13, 0, Math.PI * 2);
                ctx.fill();
                ctx.beginPath();
                ctx.moveTo(cx - 11, 30);
                ctx.lineTo(cx - 14, 16);
                ctx.lineTo(cx - 4, 27);
                ctx.moveTo(cx + 11, 30);
                ctx.lineTo(cx + 14, 16);
                ctx.lineTo(cx + 4, 27);
                ctx.fill();
                // Пасть и красные глаза
                ctx.fillStyle = '#991b1b';
                ctx.fillRect(cx - 6, 42, 12, 6);
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(cx - 5, 42, 2, 3);
                ctx.fillRect(cx + 3, 42, 2, 3);
                ctx.fillStyle = '#facc15';
                ctx.fillRect(cx - 6, 33, 3, 3);
                ctx.fillRect(cx + 3, 33, 3, 3);
            } else if (typeId === 'spider') {
                // Ядовитый паук (3D спереди): 8 суставчатых лап, 4 светящихся глаза и хелицеры
                ctx.strokeStyle = isFrozen ? '#38bdf8' : '#052e16';
                ctx.lineWidth = 4;
                for (let side = -1; side <= 1; side += 2) {
                    for (let l = 0; l < 4; l++) {
                        const lift = l * 5;
                        ctx.beginPath();
                        ctx.moveTo(cx + side * 10, 56 - lift * 0.4);
                        ctx.lineTo(cx + side * (28 + l * 4), 42 - lift);
                        ctx.lineTo(cx + side * (36 + l * 3), 84);
                        ctx.stroke();
                    }
                }
                ctx.fillStyle = isFrozen ? '#0284c7' : (isElite ? '#581c87' : '#14532d');
                ctx.beginPath();
                ctx.ellipse(cx, 56, 18, 14, 0, 0, Math.PI * 2);
                ctx.fill();
                // Светящиеся глаза и ядовитые жвалы
                ctx.fillStyle = '#22c55e';
                ctx.fillRect(cx - 7, 50, 3, 3);
                ctx.fillRect(cx - 2, 49, 3, 3);
                ctx.fillRect(cx + 1, 49, 3, 3);
                ctx.fillRect(cx + 6, 50, 3, 3);
                ctx.fillStyle = '#86efac';
                ctx.beginPath();
                ctx.moveTo(cx - 5, 62);
                ctx.lineTo(cx - 3, 72);
                ctx.lineTo(cx - 1, 62);
                ctx.moveTo(cx + 1, 62);
                ctx.lineTo(cx + 3, 72);
                ctx.lineTo(cx + 5, 62);
                ctx.fill();
            } else if (typeId === 'ent') {
                // Лесной Энт (3D спереди): могучий древесный великан с корнями, ветвями и светящимися глазами
                const bark = isFrozen ? '#0284c7' : '#5c280a';
                ctx.fillStyle = bark;
                ctx.strokeStyle = '#291003';
                ctx.lineWidth = 2;
                // Корни-ноги и ствол-торс
                ctx.fillRect(cx - 20, 62, 14, 26);
                ctx.fillRect(cx + 6, 62, 14, 26);
                ctx.beginPath();
                ctx.moveTo(cx - 24, 24);
                ctx.lineTo(cx + 24, 24);
                ctx.lineTo(cx + 20, 66);
                ctx.lineTo(cx - 20, 66);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                // Ветви-руки
                ctx.fillRect(cx - 36, 26, 12, 42);
                ctx.fillRect(cx + 24, 26, 12, 42);
                // Шапка листвы на голове
                ctx.fillStyle = isFrozen ? '#bae6fd' : (isElite ? '#eab308' : '#15803d');
                ctx.beginPath();
                ctx.arc(cx, 18, 22, 0, Math.PI * 2);
                ctx.arc(cx - 18, 24, 14, 0, Math.PI * 2);
                ctx.arc(cx + 18, 24, 14, 0, Math.PI * 2);
                ctx.fill();
                // Светящиеся глаза в коре
                ctx.fillStyle = isElite ? '#fef08a' : '#4ade80';
                ctx.fillRect(cx - 9, 34, 5, 4);
                ctx.fillRect(cx + 4, 34, 5, 4);

            } else {
                // ГОБЛИН-РАЗБОЙНИК: мускулистые плечи, кожаный доспех с заклёпками, оскал, зазубренный тесак
                const skinGrad = ctx.createRadialGradient(cx - 3, 24, 3, cx, 28, 22);
                if (isFrozen) {
                    skinGrad.addColorStop(0, '#bae6fd');
                    skinGrad.addColorStop(1, '#0284c7');
                } else if (isElite) {
                    skinGrad.addColorStop(0, '#f87171');
                    skinGrad.addColorStop(1, '#991b1b');
                } else {
                    skinGrad.addColorStop(0, '#84cc16');
                    skinGrad.addColorStop(1, '#3f6212');
                }

                // Ноги и сапоги
                ctx.fillStyle = skinGrad;
                ctx.fillRect(cx - 12, 64, 8, 16);
                ctx.fillRect(cx + 4, 64, 8, 16);
                ctx.fillStyle = '#292524';
                ctx.fillRect(cx - 14, 78, 11, 8);
                ctx.fillRect(cx + 3, 78, 11, 8);

                // Кожаная кираса с металлическими заклёпками
                ctx.fillStyle = '#78350f';
                ctx.strokeStyle = '#451a03';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(cx - 16, 38);
                ctx.lineTo(cx + 16, 38);
                ctx.lineTo(cx + 13, 66);
                ctx.lineTo(cx - 13, 66);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();

                ctx.fillStyle = '#cbd5e1';
                ctx.fillRect(cx - 10, 42, 3, 3);
                ctx.fillRect(cx + 7, 42, 3, 3);
                ctx.fillRect(cx - 10, 56, 3, 3);
                ctx.fillRect(cx + 7, 56, 3, 3);

                // Руки
                ctx.fillStyle = skinGrad;
                ctx.fillRect(cx - 22, 40, 6, 20);
                ctx.fillRect(cx + 16, 40, 6, 20);

                // Голова с длинными острыми ушами
                ctx.beginPath();
                ctx.arc(cx, 26, 13, 0, Math.PI * 2);
                ctx.fill();

                ctx.beginPath();
                ctx.moveTo(cx - 11, 23);
                ctx.lineTo(cx - 27, 17);
                ctx.lineTo(cx - 11, 30);
                ctx.moveTo(cx + 11, 23);
                ctx.lineTo(cx + 27, 17);
                ctx.lineTo(cx + 11, 30);
                ctx.fill();

                // Злые глаза и клыкастый рот
                ctx.fillStyle = '#facc15';
                ctx.fillRect(cx - 6, 22, 4, 3);
                ctx.fillRect(cx + 2, 22, 4, 3);
                ctx.fillStyle = '#450a0a';
                ctx.fillRect(cx - 6, 31, 12, 4);
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(cx - 5, 30, 2, 3);
                ctx.fillRect(cx + 3, 30, 2, 3);

                // Зазубренный клинок с металлическим бликом
                ctx.fillStyle = '#94a3b8';
                ctx.beginPath();
                ctx.moveTo(cx + 18, 52);
                ctx.lineTo(cx + 23, 24);
                ctx.lineTo(cx + 28, 32);
                ctx.lineTo(cx + 25, 36);
                ctx.lineTo(cx + 28, 52);
                ctx.closePath();
                ctx.fill();

                ctx.fillStyle = '#f8fafc';
                ctx.fillRect(cx + 21, 28, 2, 22);
            }
        });
    },

    // Фронтальные 3D-спрайты Боссов (128x128)
    getFrontBossSprite: function (typeId, isFrozen, useTex) {
        const key = 'front_boss_' + typeId + '_' + (isFrozen ? 'f' : '0') + '_' + (useTex ? 'hd' : 'sc');
        return this.get(key, 128, function (ctx, size) {
            const cx = size / 2;

            // Тень
            ctx.fillStyle = 'rgba(2, 6, 23, 0.65)';
            ctx.beginPath();
            ctx.ellipse(cx, size - 8, 38, 10, 0, 0, Math.PI * 2);
            ctx.fill();

            if (typeId === 'lich') {
                // ДРЕВНИЙ ЛИЧ: парящая мантия, череп в короне, посох с кристаллом
                const robeGrad = ctx.createLinearGradient(cx - 32, 16, cx + 32, 114);
                if (isFrozen) {
                    robeGrad.addColorStop(0, '#38bdf8');
                    robeGrad.addColorStop(1, '#0c4a6e');
                } else {
                    robeGrad.addColorStop(0, '#7e22ce');
                    robeGrad.addColorStop(0.6, '#3b0764');
                    robeGrad.addColorStop(1, '#090d16');
                }

                // Оборванный шлейф мантии
                ctx.fillStyle = robeGrad;
                ctx.strokeStyle = '#1e1b4b';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(cx, 16);
                ctx.lineTo(cx + 36, 108);
                ctx.lineTo(cx + 18, 100);
                ctx.lineTo(cx + 6, 114);
                ctx.lineTo(cx - 8, 102);
                ctx.lineTo(cx - 22, 112);
                ctx.lineTo(cx - 36, 108);
                ctx.closePath();
                ctx.fill();
                if (useTex)
                    ctx.stroke();

                // Золотые наплечники и цепь
                ctx.fillStyle = '#f59e0b';
                ctx.beginPath();
                ctx.arc(cx - 22, 46, 10, 0, Math.PI * 2);
                ctx.arc(cx + 22, 46, 10, 0, Math.PI * 2);
                ctx.fill();

                // Череп лича и рогатая корона
                ctx.fillStyle = isFrozen ? '#bae6fd' : '#f1f5f9';
                ctx.beginPath();
                ctx.arc(cx, 28, 13, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = '#facc15';
                ctx.beginPath();
                ctx.moveTo(cx - 13, 20);
                ctx.lineTo(cx - 16, 6);
                ctx.lineTo(cx - 5, 16);
                ctx.lineTo(cx, 4);
                ctx.lineTo(cx + 5, 16);
                ctx.lineTo(cx + 16, 6);
                ctx.lineTo(cx + 13, 20);
                ctx.closePath();
                ctx.fill();

                // Пылающие глаза
                ctx.fillStyle = '#c084fc';
                ctx.shadowColor = '#c084fc';
                ctx.shadowBlur = useTex ? 12 : 0;
                ctx.beginPath();
                ctx.arc(cx - 5, 27, 3, 0, Math.PI * 2);
                ctx.arc(cx + 5, 27, 3, 0, Math.PI * 2);
                ctx.fill();
                ctx.shadowBlur = 0;

                // Посох с парящей сферой
                ctx.fillStyle = '#78350f';
                ctx.fillRect(cx + 28, 22, 5, 92);
                ctx.fillStyle = '#a855f7';
                ctx.beginPath();
                ctx.arc(cx + 30.5, 18, 9, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#f3e8ff';
                ctx.beginPath();
                ctx.arc(cx + 28, 15, 3, 0, Math.PI * 2);
                ctx.fill();
            } else {
                // ВОЖДЬ ГОБЛИНОВ: огромный берсерк в шипастой броне, с короной и двуручным тесаком
                const skinGrad = ctx.createRadialGradient(cx, 36, 6, cx, 42, 34);
                if (isFrozen) {
                    skinGrad.addColorStop(0, '#bae6fd');
                    skinGrad.addColorStop(1, '#0284c7');
                } else {
                    skinGrad.addColorStop(0, '#ef4444');
                    skinGrad.addColorStop(1, '#7f1d1d');
                }

                // Ноги
                ctx.fillStyle = skinGrad;
                ctx.fillRect(cx - 20, 86, 13, 24);
                ctx.fillRect(cx + 7, 86, 13, 24);
                ctx.fillStyle = '#1c1917';
                ctx.fillRect(cx - 23, 106, 17, 10);
                ctx.fillRect(cx + 6, 106, 17, 10);

                // Широкий торс в латах
                ctx.fillStyle = '#451a03';
                ctx.strokeStyle = '#facc15';
                ctx.lineWidth = useTex ? 2 : 1;
                ctx.beginPath();
                ctx.moveTo(cx - 28, 44);
                ctx.lineTo(cx + 28, 44);
                ctx.lineTo(cx + 22, 88);
                ctx.lineTo(cx - 22, 88);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();

                // Руки-кувалды
                ctx.fillStyle = skinGrad;
                ctx.fillRect(cx - 38, 46, 11, 34);
                ctx.fillRect(cx + 27, 46, 11, 34);

                // Голова, длинные уши и корона вождя
                ctx.beginPath();
                ctx.arc(cx, 30, 17, 0, Math.PI * 2);
                ctx.fill();

                ctx.beginPath();
                ctx.moveTo(cx - 15, 26);
                ctx.lineTo(cx - 36, 18);
                ctx.lineTo(cx - 15, 35);
                ctx.moveTo(cx + 15, 26);
                ctx.lineTo(cx + 36, 18);
                ctx.lineTo(cx + 15, 35);
                ctx.fill();

                // Золотая корона
                ctx.fillStyle = '#facc15';
                ctx.beginPath();
                ctx.moveTo(cx - 13, 16);
                ctx.lineTo(cx - 13, 5);
                ctx.lineTo(cx - 6, 12);
                ctx.lineTo(cx, 3);
                ctx.lineTo(cx + 6, 12);
                ctx.lineTo(cx + 13, 5);
                ctx.lineTo(cx + 13, 16);
                ctx.closePath();
                ctx.fill();

                // Клыки и глаза
                ctx.fillStyle = '#fef08a';
                ctx.fillRect(cx - 8, 25, 5, 4);
                ctx.fillRect(cx + 3, 25, 5, 4);
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.moveTo(cx - 9, 38);
                ctx.lineTo(cx - 6, 31);
                ctx.lineTo(cx - 3, 38);
                ctx.moveTo(cx + 3, 38);
                ctx.lineTo(cx + 6, 31);
                ctx.lineTo(cx + 9, 38);
                ctx.fill();

                // Огромный двуручный тесак
                ctx.fillStyle = '#cbd5e1';
                ctx.beginPath();
                ctx.moveTo(cx + 31, 74);
                ctx.lineTo(cx + 35, 16);
                ctx.lineTo(cx + 47, 26);
                ctx.lineTo(cx + 44, 74);
                ctx.closePath();
                ctx.fill();
                ctx.fillStyle = '#f59e0b';
                ctx.fillRect(cx + 26, 72, 22, 6);
            }
        });
    },

    // Объёмный 3D-спрайт дерева (вместо квадратного блока)
    get3DTreeSprite: function (useTex) {
        const key = '3d_tree_' + (useTex ? 'hd' : 'sc');
        return this.get(key, 128, function (ctx, size) {
            const cx = size / 2;

            // Тень у корней
            ctx.fillStyle = 'rgba(2, 6, 23, 0.5)';
            ctx.beginPath();
            ctx.ellipse(cx, size - 6, 36, 9, 0, 0, Math.PI * 2);
            ctx.fill();

            // Узловатый ствол с корнями
            ctx.fillStyle = '#5c280a';
            ctx.beginPath();
            ctx.moveTo(cx - 18, size - 8);
            ctx.lineTo(cx - 9, 54);
            ctx.lineTo(cx + 9, 54);
            ctx.lineTo(cx + 18, size - 8);
            ctx.closePath();
            ctx.fill();

            if (useTex) {
                ctx.fillStyle = '#78350f';
                ctx.fillRect(cx - 4, 54, 5, size - 62);
            }

            // Пышная ярусная крона (круглые облака листвы)
            const puffs = [{
                    x: cx,
                    y: 46,
                    r: 34,
                    c: '#0f3d22'
                }, {
                    x: cx - 22,
                    y: 52,
                    r: 24,
                    c: '#14532d'
                }, {
                    x: cx + 22,
                    y: 50,
                    r: 25,
                    c: '#14532d'
                }, {
                    x: cx - 12,
                    y: 30,
                    r: 26,
                    c: '#15803d'
                }, {
                    x: cx + 14,
                    y: 32,
                    r: 24,
                    c: '#166534'
                }, {
                    x: cx,
                    y: 20,
                    r: 22,
                    c: useTex ? '#22c55e' : '#15803d'
                }
            ];

            for (let i = 0; i < puffs.length; i++) {
                const p = puffs[i];
                ctx.fillStyle = p.c;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fill();
            }
        });
    },

    // Объёмный 3D-спрайт валуна (вместо квадратного блока)
    get3DRockSprite: function (useTex) {
        const key = '3d_rock_' + (useTex ? 'hd' : 'sc');
        return this.get(key, 96, function (ctx, size) {
            const cx = size / 2;

            // Тень
            ctx.fillStyle = 'rgba(2, 6, 23, 0.55)';
            ctx.beginPath();
            ctx.ellipse(cx, size - 6, 36, 9, 0, 0, Math.PI * 2);
            ctx.fill();

            // Основной многогранный силуэт валуна
            ctx.fillStyle = '#334155';
            ctx.beginPath();
            ctx.moveTo(10, size - 8);
            ctx.lineTo(18, 46);
            ctx.lineTo(38, 28);
            ctx.lineTo(64, 34);
            ctx.lineTo(84, 56);
            ctx.lineTo(86, size - 8);
            ctx.closePath();
            ctx.fill();

            // Освещённая верхняя грань
            ctx.fillStyle = '#64748b';
            ctx.beginPath();
            ctx.moveTo(22, 48);
            ctx.lineTo(38, 28);
            ctx.lineTo(64, 34);
            ctx.lineTo(54, 54);
            ctx.lineTo(32, 56);
            ctx.closePath();
            ctx.fill();

            if (useTex) {
                // Блик и трещины на камне
                ctx.fillStyle = '#94a3b8';
                ctx.beginPath();
                ctx.moveTo(38, 30);
                ctx.lineTo(56, 35);
                ctx.lineTo(44, 42);
                ctx.closePath();
                ctx.fill();

                ctx.strokeStyle = '#1e293b';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(46, 52);
                ctx.lineTo(58, 72);
                ctx.lineTo(52, 84);
                ctx.stroke();
            }
        });
    },
};
