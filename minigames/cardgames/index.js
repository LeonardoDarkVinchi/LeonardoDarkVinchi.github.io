(function () {
    const scripts = [
        './minigames/cardgames/card-engine.js',
        './minigames/cardgames/solitaire.js',
        './minigames/cardgames/freecell.js',
        './minigames/cardgames/spider.js'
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
