(function () {
    const scripts = [
        './cardgames/card-engine.js',
        './cardgames/solitaire.js',
        './cardgames/freecell.js',
        './cardgames/spider.js'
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
