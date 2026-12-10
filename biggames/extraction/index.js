(function () {
    const scripts = [
        './biggames/extraction/extraction-textures.js',
        './biggames/extraction/extraction-sound.js',
        './biggames/extraction/extraction-data.js',
        './biggames/extraction/extraction-enemies.js',
        './biggames/extraction/extraction-world.js',
        './biggames/extraction/extraction-render2d.js',
        './biggames/extraction/extraction-raycast.js',
        './biggames/extraction/extraction.js'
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
