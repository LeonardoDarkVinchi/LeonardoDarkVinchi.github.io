// Monopoly — state
// Исполняемые фрагменты общего runtime внутри iframe. См. README.md.

window.MonopolyModules.definePart("state", function () {
        /**
         * ============================================================================
         * 6. ГЛОБАЛЬНОЕ СОСТОЯНИЕ ИГРЫ
         * ============================================================================
         */
        const BOT_PERSONALITIES = {
            shark:      { id: 'shark',      name: 'Акула',       icon: '🦈', buyReserve: 600,  aucMult: 1.28, buildReserve: 1200, desc: 'Агрессивно скупает всё и давит на аукционах' },
            banker:     { id: 'banker',     name: 'Банкир',      icon: '🏦', buyReserve: 2200, aucMult: 1.05, buildReserve: 3000, desc: 'Держит кэш-резерв и охотится за монополиями' },
            adventurer: { id: 'adventurer', name: 'Авантюрист',  icon: '🎲', buyReserve: 900,  aucMult: 1.18, buildReserve: 1800, desc: 'Любит рисковать, дорогие отрасли и сделки' }
        };

        const ACTIVE_MATCH_STORAGE_KEY = 'm1_saved_match_v3';

        const lobbyState = {
            mode: 'classic',
            playerCount: 4,
            skin: 'classic',
            timeScale: 1,
            players: [
                { name: 'Artur_Volkov', isAI: false, personality: 'banker' },
                { name: 'Sanya_2010',   isAI: true,  personality: 'shark' },
                { name: 'Esteban',      isAI: true,  personality: 'banker' },
                { name: 'Ruppert',      isAI: true,  personality: 'adventurer' }
            ]
        };

        const game = {
            mode: 'classic',
            skin: 'classic',
            timeScale: 1,
            cells: [],
            players: [],
            currentIdx: 0,
            round: 1,
            phase: 'ROLL',
            dice: [1, 1, null],
            doublesStreak: 0,
            props: {},
            builtThisTurnInGroup: {},
            draftSoldAnyBranch: false,
            selectableTargets: [],
            targetDefaultCell: 0,
            selectTimer: 10,
            selectInterval: null,
            turnTimer: 75,
            turnInterval: null,
            matchSeconds: 0,
            clockInterval: null,
            pendingCellId: null,
            nextPhaseAfterBuy: 'END_TURN',
            pendingM1Bonus: false,
            jackpotPool: 2000,
            debtPlayerId: null,
            debtResumeCallback: null,
            pendingRentCredit: null,
            debtQueue: [],
            lastTradeRoundByBot: {},
            stats: {
                totalRentTurnover: 0,
                rentCollectedByPlayer: {},
                rentPaidByPlayer: {},
                branchesBuilt: 0,
                firmsBought: 0,
                taxesPaid: 0
            }
        };

});

