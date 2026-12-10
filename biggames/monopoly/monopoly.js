/** Monopoly v7.1 — registerGame adapter (modular source layout).
 * All original runtime fragments execute in the same isolated iframe.
 */
(function () {
    'use strict';
    const DOCUMENT_START = window.MonopolyModules.documentStart();
    const DOCUMENT_END = window.MonopolyModules.documentEnd();
    const ORIGINAL_SCRIPT = window.MonopolyModules.runtime();
    const INTEGRATION = window.MonopolyModules.integration();
    function makeDocument(config) {
        const options = { playerCount: Number(config.playerCount) || 4, timeScale: Number(config.timeScale) || 1 };
        const cdn = config.useOriginalCdn === true ? '<script async src="https://cdn.tailwindcss.com"><\/script>' : '';
        return DOCUMENT_START.replace('</head>', cdn + '</head>') + '<script>window.__monopolyConfig = ' + JSON.stringify(options) + ';\n' + ORIGINAL_SCRIPT + INTEGRATION + '<\/script>' + DOCUMENT_END;
    }

    class MonopolyGame {
        constructor(canvas, ctx, onExit, config) {
            this.canvas = canvas;
            this.ctx = ctx;
            this.onExit = onExit;
            this.config = config || {};
            this.destroyed = false;
            this.frame = document.createElement('iframe');
            this.frame.title = 'Монополия';
            this.frame.setAttribute('allow', 'autoplay');
            this.frame.setAttribute('data-monopoly-game', '');
            Object.assign(this.frame.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', border: '0', margin: '0', display: 'block', background: '#26292e', zIndex: '2147483000' });
            this.exitHandler = () => this.exit();
            this.loadHandler = () => { if (!this.destroyed) this.frame.focus(); };
            this.frame.addEventListener('monopoly-host-exit', this.exitHandler);
            this.frame.addEventListener('load', this.loadHandler);
            this.frame.srcdoc = makeDocument(this.config);
            document.body.appendChild(this.frame);
        }
        // The original UI runs in the isolated document, not on the host's canvas.
        draw(theme, timestamp) {}
        handleLeftClick(mx, my) {}
        handleKeyDown(key) {}
        handleKeyUp(event) {}
        exit() {
            if (this.destroyed) return;
            const callback = this.onExit;
            this.destroy();
            if (typeof callback === 'function') callback();
        }
        destroy() {
            if (this.destroyed) return;
            this.destroyed = true;
            try { this.frame.contentWindow.__monopolyDispose?.(); } catch (_) {}
            this.frame.removeEventListener('monopoly-host-exit', this.exitHandler);
            this.frame.removeEventListener('load', this.loadHandler);
            this.frame.remove();
        }
    }

    const PROFILE_KEY = 'm1_player_profile_v5';
    function readProfile() {
        try { const p = JSON.parse(localStorage.getItem(PROFILE_KEY)); return p && Array.isArray(p.ownedSkins) ? p : null; } catch (_) { return null; }
    }
    registerGame({
        id: 'monopoly',
        title: '🎩 Монополия',
        config: { playerCount: 4, timeScale: 1 },
        getSummary: function (cfg) { return 'Игроков: ' + (Number(cfg?.playerCount) || 4) + ' | 6 режимов'; },
        getRecord: function () { const p = readProfile(); return 'MMR: ' + (p?.mmr ?? 1000) + ' | Побед: ' + (p?.wins ?? 0); },
        // MMR and wins are part of the original profile/progression; do not erase inventory or saves.
        resetRecord: function () { const p = readProfile(); if (!p) return; try { p.mmr = 1000; p.wins = 0; p.matchesPlayed = 0; localStorage.setItem(PROFILE_KEY, JSON.stringify(p)); } catch (_) {} },
        create: function (canvas, ctx, onExit, cfg) { return new MonopolyGame(canvas, ctx, onExit, cfg); }
    });
})();
