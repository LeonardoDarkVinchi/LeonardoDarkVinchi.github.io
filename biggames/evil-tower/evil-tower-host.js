// Integration layer; the original game runtime is not modified.
window.EvilTowerHost = function () {
    'use strict';
    const appClass = window.EvilTowerModules.App.EvilTowerGame;
    const originalRender = appClass.prototype.renderUI;
    let exiting = false, disposed = false;
    function requestExit() {
        if (exiting || disposed) return;
        const app = window.__evilTowerApp;
        if (app?.battle && !window.confirm('Завершить текущую вылазку и вернуться в игровой центр? Добыча будет начислена по обычным правилам отступления.')) return;
        exiting = true;
        try {
            if (app?.battle) app.battle._finishBattle(false);
            if (app) app.saveMgr.save(app.state);
        } finally {
            if (window.frameElement) window.frameElement.dispatchEvent(new Event('evil-tower-host-exit'));
        }
    }
    appClass.prototype.renderUI = function () {
        originalRender.call(this);
        const groups = this.uiLayer.querySelectorAll('.hud-top .res-group');
        const group = groups[groups.length - 1];
        if (!group) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-sm';
        btn.textContent = '↩ Игровой центр';
        btn.title = 'Вернуться в главное меню игр (Esc)';
        btn.setAttribute('data-evil-tower-exit', '');
        btn.addEventListener('click', requestExit);
        group.appendChild(btn);
    };
    window.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape' || event.repeat || ['INPUT','TEXTAREA','SELECT'].includes(event.target?.tagName)) return;
        const app = window.__evilTowerApp;
        if (!app) { requestExit(); return; }
        event.preventDefault();
        if (app.modalOverlay.classList.contains('open')) app.closeModal();
        else requestExit();
    });
    window.__evilTowerDispose = () => {
        if (disposed) return;
        disposed = true;
        const app = window.__evilTowerApp;
        if (!app) return;
        app.saveMgr.save(app.state);
        const audio = app.audio;
        if (audio) {
            audio.isPlaying = false;
            clearInterval(audio.schedulerTimer);
            audio.schedulerTimer = null;
            if (audio.ctx && audio.ctx.state !== 'closed') {
                try { audio.ctx.close().catch(() => {}); } catch (_) {}
            }
        }
    };
    window.addEventListener('pagehide', () => {
        const app = window.__evilTowerApp;
        if (!disposed && app) app.saveMgr.save(app.state);
    });
};
