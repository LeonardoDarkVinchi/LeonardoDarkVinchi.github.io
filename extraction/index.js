(function () {
    const scripts = [
        './extraction/extraction-textures.js',
        './extraction/extraction-sound.js',
        './extraction/extraction-data.js',
        './extraction/extraction-enemies.js',
        './extraction/extraction-world.js',
        './extraction/extraction-render2d.js',
        './extraction/extraction-raycast.js',
        './extraction/extraction.js'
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
