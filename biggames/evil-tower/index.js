(function () {
    const scripts = [
        "./biggames/evil-tower/evil-tower-modules.js",
		"./biggames/evil-tower/evil-tower-document.js",
		"./biggames/evil-tower/evil-tower-styles.js",
		"./biggames/evil-tower/evil-tower-shell.js",
		"./biggames/evil-tower/evil-tower-core.js",
		"./biggames/evil-tower/evil-tower-formulas.js",
		"./biggames/evil-tower/evil-tower-data.js",
		"./biggames/evil-tower/evil-tower-audio.js",
		"./biggames/evil-tower/evil-tower-save.js",
		"./biggames/evil-tower/evil-tower-settlement.js",
		"./biggames/evil-tower/evil-tower-battle.js",
		"./biggames/evil-tower/evil-tower-renderer.js",
		"./biggames/evil-tower/evil-tower-app.js",
		"./biggames/evil-tower/evil-tower-bootstrap.js",
		"./biggames/evil-tower/evil-tower-visual-ui.js",
		"./biggames/evil-tower/evil-tower-host.js",
		"./biggames/evil-tower/evil-tower.js",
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
