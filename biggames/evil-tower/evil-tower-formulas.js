// Evil Tower — formulas; executed only inside the game iframe.
window.EvilTowerSource.definePart("formulas", function () {
    /* ==================== [MODULE 2: COMBAT & ECONOMY FORMULAS] ==================== */
    EvilTowerModules.Formulas = (() => {
      const MODULE_LEVEL_MULTS = [1.00, 1.20, 1.45, 1.75, 2.10, 2.50];

      function getModuleLevelMultiplier(level) {
        const idx = Math.max(0, Math.min(MODULE_LEVEL_MULTS.length - 1, Math.floor(level || 0)));
        return MODULE_LEVEL_MULTS[idx];
      }

      function calcXpToNext(level) {
        const L = Math.max(1, Math.floor(level || 1));
        return Math.ceil(18 + 7 * L + 0.65 * L * L);
      }

      function calcWaveBudget(wave) {
        const W = Math.max(1, Math.floor(wave || 1));
        return Math.floor(8 + 2.2 * W + 0.12 * Math.pow(W, 1.5));
      }

      function calcEnemyHp(baseHp, wave, biomeIdx, isBoss = false) {
        const W = Math.max(1, wave);
        const B = Math.max(1, biomeIdx);
        const effW = Math.min(50, W);
        const endlessMult = W > 50 ? Math.pow(1.032, W - 50) : 1;
        return Math.round(baseHp * Math.pow(1.055, effW - 1) * Math.pow(1.16, B - 1) * endlessMult);
      }

      function calcEnemyDamage(baseDmg, wave, biomeIdx) {
        const W = Math.max(1, wave);
        const B = Math.max(1, biomeIdx);
        const effW = Math.min(50, W);
        const endlessMult = W > 50 ? Math.pow(1.02, W - 50) : 1;
        return Math.round(baseDmg * Math.pow(1.035, effW - 1) * Math.pow(1.10, B - 1) * endlessMult);
      }

      function calcDamage(rawDmg, armor = 0, penetration = 0, magicResist = 0, dmgType = 'physical') {
        if (dmgType === 'magic') {
          const effRes = Math.max(0, Math.min(80, magicResist - penetration * 0.5));
          return rawDmg * (1 - effRes / 100);
        }
        const effArmor = Math.max(0, armor - penetration);
        return rawDmg * (100 / (100 + effArmor));
      }

      function calcCritExpected(critChance, critMult) {
        const c = Math.max(0, Math.min(0.75, critChance));
        const m = Math.max(1, Math.min(3.5, critMult));
        return 1 + c * (m - 1);
      }

      function calcAttackRate(baseRate, metaBonus = 0, runBonus = 0, localMult = 1) {
        const rate = baseRate * (1 + metaBonus + runBonus) * localMult;
        return Math.max(0.1, Math.min(8.5, rate));
      }

      function calcMetaUpgradeCost(basePrice, boughtCount) {
        return Math.floor(basePrice * Math.pow(1.28, Math.max(0, boughtCount || 0)));
      }

      function calcMetaUpgradeEffect(perLevel, boughtCount) {
        const n = Math.max(0, Math.min(40, Math.floor(boughtCount || 0)));
        let total = 0;
        for (let i = 1; i <= n; i++) {
          const eff = i <= 10 ? 1.0 : (i <= 25 ? 0.6 : 0.3);
          total += perLevel * eff;
        }
        return total;
      }

      function calcBossGold(bossIndex, biomeIdx) {
        const idx = Math.max(1, Math.min(5, bossIndex));
        const b = Math.max(1, biomeIdx);
        return Math.floor((15 + 5 * idx) * Math.pow(1.15, b - 1));
      }

      function calcBuildingUpgradeCost(basePrice, currentLevel) {
        return Math.round(basePrice * Math.pow(1.8, Math.max(0, currentLevel || 0)));
      }

      return {
        MODULE_LEVEL_MULTS,
        getModuleLevelMultiplier,
        calcXpToNext,
        calcWaveBudget,
        calcEnemyHp,
        calcEnemyDamage,
        calcDamage,
        calcCritExpected,
        calcAttackRate,
        calcMetaUpgradeCost,
        calcMetaUpgradeEffect,
        calcBossGold,
        calcBuildingUpgradeCost
      };
    })();

});
