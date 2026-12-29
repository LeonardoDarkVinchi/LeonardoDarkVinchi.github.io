
  (function () {
    'use strict';

    // Global Error Guard so silent failures never happen
    const showBootError = (msg) => {
      const el = document.getElementById('bootErrorBanner');
      if (el) {
        el.style.display = 'block';
        el.textContent = `Ошибка движка Evil Tower · ${String(msg)}`;
      }
    };
    window.addEventListener('error', (ev) => showBootError(ev.message || 'Неизвестная ошибка скрипта'));
    window.addEventListener('unhandledrejection', (ev) => showBootError(ev.reason?.message || ev.reason || 'Ошибка Promise'));

    // Modular Namespace
    const EvilTowerModules = window.EvilTowerModules = {};

