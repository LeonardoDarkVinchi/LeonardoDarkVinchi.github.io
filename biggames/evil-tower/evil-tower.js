// Evil Tower: Age of Ascension v4.0 — adapter for the Game Center.
(function () {
    'use strict';
    const original = window.EvilTowerSource.document();
    const integration = '<script>(' + Function.prototype.toString.call(window.EvilTowerHost) + ')();<\/script>';
    const html = original.replace('</body>', () => integration + '\n</body>');
    class EvilTowerGameAdapter {
        constructor(canvas, ctx, onExit) {
            this.onExit = onExit;
            this.destroyed = false;
            this.frame = document.createElement('iframe');
            this.frame.title = 'Evil Tower: Age of Ascension';
            this.frame.setAttribute('allow', 'autoplay');
            this.frame.setAttribute('data-evil-tower-game', '');
            Object.assign(this.frame.style, { position:'fixed', inset:'0', width:'100%', height:'100%', border:'0', margin:'0', display:'block', background:'#090b10', zIndex:'2147483000' });
            this.exitHandler = () => this.exit();
            this.loadHandler = () => { if (!this.destroyed) this.frame.focus(); };
            this.frame.addEventListener('evil-tower-host-exit', this.exitHandler);
            this.frame.addEventListener('load', this.loadHandler);
            this.frame.srcdoc = html;
            document.body.appendChild(this.frame);
        }
        draw(theme, timestamp) {}
        handleLeftClick(mx, my) {}
        handleKeyDown(key) { if (key === 'Escape') { try { this.frame.contentWindow.dispatchEvent(new KeyboardEvent('keydown', {key:'Escape'})); } catch (_) {} } }
        handleKeyUp(event) {}
        exit() {
            if (this.destroyed) return;
            this.destroy();
            if (typeof this.onExit === 'function') this.onExit();
        }
        destroy() {
            if (this.destroyed) return;
            this.destroyed = true;
            try { this.frame.contentWindow.__evilTowerDispose?.(); } catch (_) {}
            this.frame.removeEventListener('evil-tower-host-exit', this.exitHandler);
            this.frame.removeEventListener('load', this.loadHandler);
            this.frame.remove();
        }
    }
    function readRecord() {
        try {
            const storage = window.localStorage;
            const raw = storage.getItem('evil_tower_ascension_v40') || storage.getItem('evil_tower_ascension_v32') || storage.getItem('evil_tower_ascension_v3');
            const s = JSON.parse(raw);
            return 'Волна: ' + (s?.stats?.bestWave || 1) + ' | Бесконечный: ' + (s?.bestEndlessWave || 1);
        } catch (_) { return 'Нет данных'; }
    }
    window.registerGame({ id:'evil_tower', title:'🏰 Evil Tower', config:{}, getRecord:readRecord,
        create(canvas, ctx, onExit) { return new EvilTowerGameAdapter(canvas, ctx, onExit); }
    });
})();
