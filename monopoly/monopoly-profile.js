// Monopoly — profile
// Исполняемые фрагменты общего runtime внутри iframe. См. README.md.

window.MonopolyModules.definePart("profile-key", function () {
        const PROFILE_STORAGE_KEY = 'm1_player_profile_v5';

});

window.MonopolyModules.definePart("profile-storage", function () {
        function loadPlayerProfile() {
            try {
                const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
                if (raw) {
                    const parsed = JSON.parse(raw);
                    if (parsed && Array.isArray(parsed.ownedSkins)) {
                        if (!Array.isArray(parsed.achievements)) parsed.achievements = [];
                        return parsed;
                    }
                }
            } catch (e) {}
            // Стартовый профиль: 3 начальных скина в инвентаре
            return {
                mmr: 1000,
                matchesPlayed: 0,
                wins: 0,
                achievements: [],
                ownedSkins: ['sk_skoda', 'sk_viber', 'sk_pizzahut'],
                equippedByCell: {
                    5: 'sk_skoda',
                    11: 'sk_viber',
                    29: 'sk_pizzahut'
                }
            };
        }

        function savePlayerProfile() {
            try {
                localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(playerProfile));
            } catch (e) {}
        }

        let playerProfile = loadPlayerProfile();

});

