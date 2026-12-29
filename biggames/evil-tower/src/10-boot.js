    // Bootstrap Application
    window.addEventListener('DOMContentLoaded', () => {
      try {
        window.__evilTowerApp = new EvilTowerModules.App.EvilTowerGame();
      } catch (err) {
        showBootError(err.message || err);
      }
    });
  })();
  