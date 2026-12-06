// Реестр исходных модулей Monopoly. Не исполняет игру в окне хоста.
// Сборка в один classic script сохраняет исходные global/lexical bindings,
// hoisting, порядок инициализации и HTML onclick-обработчики внутри iframe.
(function () {
    'use strict';
    const parts = new Map();
    const texts = new Map();
    const runtimeOrder = [
        "sound",
        "ranks",
        "skin-catalog",
        "profile-key",
        "achievement-catalog",
        "profile-storage",
        "mode-config",
        "board-data",
        "state",
        "lobby",
        "inventory",
        "build-cells",
        "achievement-ui",
        "match-saves",
        "start-match",
        "draft-distribution",
        "timers",
        "board-coordinates",
        "rent",
        "board-render",
        "dice",
        "soviet-posters",
        "movement-events",
        "auction-purchase",
        "jail",
        "cash",
        "debt",
        "wealth",
        "victory",
        "turns",
        "property-assets",
        "cell-modal",
        "credit",
        "trade",
        "analytics",
        "bot-trade",
        "chat-taunts",
        "particles",
        "ai",
        "current-player",
        "hud",
        "modal-controls",
        "bootstrap",
    ];
    const documentOrder = ['document-head', 'tailwind', 'document-between-styles', 'styles', 'document-body'];
    function store(map, key, value) {
        if (map.has(key)) throw new Error('Monopoly: duplicate module ' + key);
        map.set(key, value);
    }
    function get(map, key) {
        if (!map.has(key)) throw new Error('Monopoly: missing module ' + key);
        return map.get(key);
    }
    window.MonopolyModules = {
        definePart(key, fn) {
            const source = Function.prototype.toString.call(fn);
            // Remove wrapper and its added newline, not any original content.
            const start = source.indexOf('{');
            store(parts, key, source.slice(start + 2, source.lastIndexOf('}')));
        },
        defineText(key, value) { store(texts, key, value); },
        documentStart() { return documentOrder.map(key => get(texts, key)).join(''); },
        documentEnd() { return get(texts, 'document-end'); },
        runtime() { return '\n' + runtimeOrder.map(key => get(parts, key)).join('') + '    '; },
        integration() { return get(parts, 'host-integration'); }
    };
})();
