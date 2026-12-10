// Adapter for the shared Game Center registry. Load heavy game assets only on launch.
(function () {
    'use strict';
    const gameURL = new URL('index.html', document.currentScript.src);
    const recordKey = 'gamecenter-soviet-dodep-record-v1';
    let cached = 'Нет данных';
    function readRecord() {
        try {
            const s = JSON.parse(localStorage.getItem('dodep2-save-v1:auto'));
            if (s && Number.isInteger(s.wins) && Number.isInteger(s.wallet)) return 'Побед: ' + s.wins + '/4 | ₽ ' + s.wallet;
            return localStorage.getItem(recordKey) || cached;
        } catch (_) { return cached; }
    }
    class SovietDodepAdapter {
        constructor(canvas, ctx, onExit) {
            this.onExit = onExit; this.destroyed = false;
            this.frame = document.createElement('iframe');
            this.frame.title = 'Советский Додеп²';
            this.frame.setAttribute('allow', 'autoplay; fullscreen');
            this.frame.allowFullscreen = true;
            this.frame.setAttribute('data-soviet-dodep-game', '');
            Object.assign(this.frame.style, {position:'fixed',inset:'0',width:'100%',height:'100%',border:'0',margin:'0',display:'block',background:'#20191b',zIndex:'2147483000'});
            this.onMessage = event => {
                if (this.destroyed || event.source !== this.frame.contentWindow || (gameURL.protocol !== 'file:' && event.origin !== gameURL.origin)) return;
                const data = event.data;
                if (data?.source !== 'soviet-dodep' || !['record','exit'].includes(data.type)) return;
                if (typeof data.record === 'string' && data.record.length < 100) {
                    cached = data.record;
                    try { localStorage.setItem(recordKey, cached); } catch (_) {}
                }
                if (data.type === 'exit') this.exit();
            };
            this.onLoad = () => { if (!this.destroyed) this.frame.focus(); };
            window.addEventListener('message', this.onMessage);
            this.frame.addEventListener('load', this.onLoad);
            this.frame.src = gameURL.href;
            document.body.appendChild(this.frame);
        }
        draw(theme, timestamp) {}
        handleLeftClick(mx, my) {}
        handleKeyDown(key) { if (key === 'Escape') this.exit(); }
        handleKeyUp(event) {}
        exit() { if (this.destroyed) return; this.destroy(); if (typeof this.onExit === 'function') this.onExit(); }
        destroy() {
            if (this.destroyed) return;
            this.destroyed = true;
            window.removeEventListener('message', this.onMessage);
            this.frame.removeEventListener('load', this.onLoad);
            this.frame.remove();
        }
    }
    window.registerGame({ id:'soviet_dodep', title:'★ Советский Додеп²', config:{}, getRecord:readRecord,
        create(canvas, ctx, onExit) { return new SovietDodepAdapter(canvas,ctx,onExit); }
    });
})();
