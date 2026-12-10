// Game Center bridge; original game modules are unchanged.
(function () {
    'use strict';
    if (window.parent === window) return;
    const saveManager = __mods['src/persistence/SaveManager.js'];
    const modal = document.getElementById('modal');
    const app = document.getElementById('app');
    let lastRecord = null, exiting = false;
    function send(type, record) {
        window.parent.postMessage({ source: 'soviet-dodep', type, record }, '*');
    }
    function publish() {
        const s = saveManager.load();
        const record = s ? 'Побед: ' + s.wins + '/4 | ₽ ' + s.wallet : 'Нет данных';
        if (record !== lastRecord) { lastRecord = record; send('record', record); }
    }
    function exit() {
        if (exiting) return;
        exiting = true;
        // Every game-changing action already commits the original autosave.
        publish();
        send('exit', lastRecord);
    }
    function mount() {
        const group = app.querySelector('.top-actions');
        if (group && !group.querySelector('[data-dodep-exit]')) {
            const button = document.createElement('button');
            button.type = 'button'; button.className = 'small secondary';
            button.textContent = '↩ Игровой центр';
            button.title = 'Вернуться в игровой центр (Esc)';
            button.setAttribute('data-dodep-exit', '');
            button.addEventListener('click', exit);
            group.appendChild(button);
        }
        publish();
    }
    // The original UI replaces its header on each render.
    new MutationObserver(mount).observe(app, { childList: true });
    window.addEventListener('keydown', event => {
        if (event.key !== 'Escape' || event.repeat || modal.open || document.fullscreenElement || ['INPUT','TEXTAREA','SELECT'].includes(event.target?.tagName)) return;
        event.preventDefault(); exit();
    });
    window.addEventListener('pagehide', () => { try { window.speechSynthesis?.cancel(); } catch (_) {} });
    mount();
})();
