// Source registry: keeps original shared IIFE scope and execution order.
(function () {
    'use strict';
    const texts = new Map(), parts = new Map();
    const order = ['core','formulas','data','audio','save','settlement','battle','renderer','app','bootstrap'];
    function put(map, name, value) {
        if (map.has(name)) throw new Error('Evil Tower: duplicate fragment ' + name);
        map.set(name, value);
    }
    function get(map, name) {
        if (!map.has(name)) throw new Error('Evil Tower: missing fragment ' + name);
        return map.get(name);
    }
    window.EvilTowerSource = Object.freeze({
        defineText(name, value) { put(texts, name, value); },
        definePart(name, fn) {
            const source = Function.prototype.toString.call(fn);
            put(parts, name, source.slice(source.indexOf('{') + 2, source.lastIndexOf('}')));
        },
        document() {
            return get(texts,'document-head') + get(texts,'styles') + get(texts,'document-body') +
                get(texts,'runtime-start') + order.map(name => get(parts,name)).join('') +
                get(texts,'runtime-end') + get(texts,'document-end') + get(texts,'visual-ui') + get(texts,'document-tail');
        }
    });
})();
