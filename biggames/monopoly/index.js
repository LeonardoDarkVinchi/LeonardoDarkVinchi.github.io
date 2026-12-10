(function () {
    const scripts = [
		"./biggames/monopoly/monopoly-modules.js",
		"./biggames/monopoly/monopoly-document.js",
		"./biggames/monopoly/monopoly-tailwind.js",
		"./biggames/monopoly/monopoly-styles.js",
		"./biggames/monopoly/monopoly-sound.js",
		"./biggames/monopoly/monopoly-ranks.js",
		"./biggames/monopoly/monopoly-inventory.js",
		"./biggames/monopoly/monopoly-profile.js",
		"./biggames/monopoly/monopoly-achievements.js",
		"./biggames/monopoly/monopoly-modes.js",
		"./biggames/monopoly/monopoly-data.js",
		"./biggames/monopoly/monopoly-state.js",
		"./biggames/monopoly/monopoly-lobby.js",
		"./biggames/monopoly/monopoly-saves.js",
		"./biggames/monopoly/monopoly-core.js",
		"./biggames/monopoly/monopoly-timers.js",
		"./biggames/monopoly/monopoly-board.js",
		"./biggames/monopoly/monopoly-economy.js",
		"./biggames/monopoly/monopoly-dice.js",
		"./biggames/monopoly/monopoly-effects.js",
		"./biggames/monopoly/monopoly-rules.js",
		"./biggames/monopoly/monopoly-auction.js",
		"./biggames/monopoly/monopoly-debt.js",
		"./biggames/monopoly/monopoly-victory.js",
		"./biggames/monopoly/monopoly-ui.js",
		"./biggames/monopoly/monopoly-credit.js",
		"./biggames/monopoly/monopoly-trade.js",
		"./biggames/monopoly/monopoly-analytics.js",
		"./biggames/monopoly/monopoly-chat.js",
		"./biggames/monopoly/monopoly-ai.js",
		"./biggames/monopoly/monopoly-bootstrap.js",
		"./biggames/monopoly/monopoly.js"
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
