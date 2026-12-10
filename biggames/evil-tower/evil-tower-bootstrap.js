// Evil Tower — bootstrap; executed only inside the game iframe.
window.EvilTowerSource.definePart("bootstrap", function () {
    // Bootstrap Application
    window.addEventListener('DOMContentLoaded', () => {
      try {
        window.__evilTowerApp = new EvilTowerModules.App.EvilTowerGame();
      } catch (err) {
        showBootError(err.message || err);
      }
    });
});
