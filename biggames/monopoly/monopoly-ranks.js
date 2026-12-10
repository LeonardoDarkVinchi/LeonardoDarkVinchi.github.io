// Monopoly — ranks
// Исполняемые фрагменты общего runtime внутри iframe. См. README.md.

window.MonopolyModules.definePart("ranks", function () {
        /**
         * ============================================================================
         * 2. СИСТЕМА РАНГОВ MONOPOLY ONE (MMR + LOCALSTORAGE)
         * ============================================================================
         */
        const RANK_TIERS = [
            { name: 'Новичок',           minMmr: 0,    icon: '🔰', color: '#94a3b8' },
            { name: 'Бронза I',          minMmr: 850,  icon: '🥉', color: '#cd7f32' },
            { name: 'Бронза II',         minMmr: 950,  icon: '🥉', color: '#cd7f32' },
            { name: 'Бронза III',        minMmr: 1050, icon: '🥉', color: '#cd7f32' },
            { name: 'Серебро I',         minMmr: 1150, icon: '🥈', color: '#cbd5e1' },
            { name: 'Серебро II',        minMmr: 1250, icon: '🥈', color: '#cbd5e1' },
            { name: 'Серебро III',       minMmr: 1350, icon: '🥈', color: '#cbd5e1' },
            { name: 'Золото I',          minMmr: 1450, icon: '🥇', color: '#f5b041' },
            { name: 'Золото II',         minMmr: 1550, icon: '🥇', color: '#f5b041' },
            { name: 'Золото III',        minMmr: 1650, icon: '🥇', color: '#f5b041' },
            { name: 'Платина I',         minMmr: 1750, icon: '💠', color: '#38bdf8' },
            { name: 'Платина II',        minMmr: 1850, icon: '💠', color: '#38bdf8' },
            { name: 'Платина III',       minMmr: 1950, icon: '💠', color: '#38bdf8' },
            { name: 'Алмаз',             minMmr: 2100, icon: '💎', color: '#a855f7' },
            { name: 'Мастер монополий',  minMmr: 2300, icon: '👑', color: '#ec4899' },
            { name: 'Легенда M1',        minMmr: 2550, icon: '🔥', color: '#f43f5e' }
        ];

        function getRankInfo(profile) {
            if (profile.matchesPlayed < 3) {
                return {
                    isCalibrating: true,
                    title: `Калибровка (${profile.matchesPlayed}/3)`,
                    icon: '⏳',
                    color: '#94a3b8',
                    mmr: profile.mmr,
                    progressPct: Math.round((profile.matchesPlayed / 3) * 100),
                    nextLabel: `Осталось ${3 - profile.matchesPlayed} матчей до ранга`
                };
            }
            let tierIdx = 0;
            for (let i = 0; i < RANK_TIERS.length; i++) {
                if (profile.mmr >= RANK_TIERS[i].minMmr) tierIdx = i;
            }
            const cur = RANK_TIERS[tierIdx];
            const next = RANK_TIERS[tierIdx + 1];
            let progressPct = 100;
            let nextLabel = 'Максимальный ранг!';
            if (next) {
                const span = next.minMmr - cur.minMmr;
                progressPct = Math.max(0, Math.min(100, Math.round(((profile.mmr - cur.minMmr) / span) * 100)));
                nextLabel = `До «${next.name}»: ${next.minMmr - profile.mmr} MMR`;
            }
            return {
                isCalibrating: false,
                title: cur.name,
                icon: cur.icon,
                color: cur.color,
                mmr: profile.mmr,
                progressPct,
                nextLabel
            };
        }

});

