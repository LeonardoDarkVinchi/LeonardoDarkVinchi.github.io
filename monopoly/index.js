(function () {
    const scripts = [
		"./monopoly/monopoly-modules.js",
		"./monopoly/monopoly-document.js",
		"./monopoly/monopoly-tailwind.js",
		"./monopoly/monopoly-styles.js",
		"./monopoly/monopoly-sound.js",
		"./monopoly/monopoly-ranks.js",
		"./monopoly/monopoly-inventory.js",
		"./monopoly/monopoly-profile.js",
		"./monopoly/monopoly-achievements.js",
		"./monopoly/monopoly-modes.js",
		"./monopoly/monopoly-data.js",
		"./monopoly/monopoly-state.js",
		"./monopoly/monopoly-lobby.js",
		"./monopoly/monopoly-saves.js",
		"./monopoly/monopoly-core.js",
		"./monopoly/monopoly-timers.js",
		"./monopoly/monopoly-board.js",
		"./monopoly/monopoly-economy.js",
		"./monopoly/monopoly-dice.js",
		"./monopoly/monopoly-effects.js",
		"./monopoly/monopoly-rules.js",
		"./monopoly/monopoly-auction.js",
		"./monopoly/monopoly-debt.js",
		"./monopoly/monopoly-victory.js",
		"./monopoly/monopoly-ui.js",
		"./monopoly/monopoly-credit.js",
		"./monopoly/monopoly-trade.js",
		"./monopoly/monopoly-analytics.js",
		"./monopoly/monopoly-chat.js",
		"./monopoly/monopoly-ai.js",
		"./monopoly/monopoly-bootstrap.js",
		"./monopoly/monopoly.js"
    ];

    function loadNext(index) {
        if (index >= scripts.length) return;
        const s = document.createElement('script');
        s.src = scripts[index];
        s.onload = function () { loadNext(index + 1); };
        document.head.appendChild(s);
    }

    loadNext(0);
})();
