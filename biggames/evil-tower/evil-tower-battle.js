// Evil Tower — battle; executed only inside the game iframe.
window.EvilTowerSource.definePart("battle", function () {
    /* ==================== [MODULE 7: BATTLE SIMULATION (v4.0)] ==================== */
    EvilTowerModules.Battle = (() => {
      const { Data, Formulas, Core } = EvilTowerModules;

      const UNIVERSAL_RUN_CARDS = [
        { id: 'run_arcane_focus', title: 'Средоточие Арканы', icon: '🪄', rarity: 'common', desc: '+15% урона посоха Мурдольфа и всех заклинаний в этой вылазке.', apply: (b) => { b.runBuffs.magicDmg += 0.15; } },
        { id: 'run_orbit_haste', title: 'Орбитальный резонанс', icon: '⚡', rarity: 'uncommon', desc: '+12% скорости атаки всех парящих модулей.', apply: (b) => { b.runBuffs.attRate += 0.12; } },
        { id: 'run_obsidian_wall', title: 'Укрепление обсидиана', icon: '🧱', rarity: 'common', desc: '+45 макс. HP (с лечением) и +3 брони Цитадели.', apply: (b) => { b.runBuffs.bonusHp += 45; b.runBuffs.bonusArmor += 3; b._recalcTowerStats(); b.tower.hp = Math.min(b.tower.maxHp, b.tower.hp + 45); } },
        { id: 'run_aegis_pulse', title: 'Энергетический барьер', icon: '💠', rarity: 'uncommon', desc: '+30 макс. энергетического щита башни.', apply: (b) => { b.runBuffs.bonusShield += 30; b._recalcTowerStats(); b.tower.shield = Math.min(b.tower.maxShield, b.tower.shield + 30); } },
        { id: 'run_crit_lens', title: 'Критическая точность', icon: '🎯', rarity: 'rare', desc: '+7% шанса крита и +0.25x крит. множителя.', apply: (b) => { b.runBuffs.critChance += 0.07; b.runBuffs.critMult += 0.25; } },
        { id: 'run_mana_spring', title: 'Источник Первородной Маны', icon: '💧', rarity: 'common', desc: '+25% регенерации маны и +30 маны мгновенно.', apply: (b) => { b.runBuffs.manaRegen += 0.25; b.mana = Math.min(b.maxMana, b.mana + 30); } },
        { id: 'run_catalyst', title: 'Алхимический катализатор', icon: '💥', rarity: 'rare', desc: '+25% урона всех стихийных реакций.', apply: (b) => { b.runBuffs.reactionDmg += 0.25; } },
        { id: 'run_scrap_magnet', title: 'Магнит трофеев', icon: '🔧', rarity: 'common', desc: '+25 металлолома и +3% шанса выпадения золота.', apply: (b) => { b.runStats.scrap += 25; b.runBuffs.goldChance += 0.03; } }
      ];

      class BattleSession {
        constructor(state, rngPool, audio, notifyFn, onEndCallback, opts = {}) {
          this.state = state;
          this.rngPool = rngPool;
          this.audio = audio;
          this.notify = notifyFn || (() => {});
          this.onEnd = onEndCallback || (() => {});

          this.mode = opts.mode || (opts.sandboxMode ? 'sandbox' : 'standard');
          this.sandboxMode = this.mode === 'sandbox';
          this.scenarioId = opts.scenarioId || null;
          this.scenario = this.scenarioId ? Data.STORY_SCENARIOS.find(s => s.id === this.scenarioId) : null;

          this.dailyInfo = null;
          this.dailyMutators = [];
          if (this.mode === 'daily') {
            this.dailyInfo = Core.getDailySeedInfo();
            this.rngPool = new Core.RNGPool(this.dailyInfo.seed);
            const dRng = this.rngPool.get('combat');
            this.biomeId = dRng.int(1, 10);
            const mutPool = [...Data.DAILY_MUTATORS];
            while (this.dailyMutators.length < 3 && mutPool.length > 0) {
              const idx = dRng.int(0, mutPool.length - 1);
              this.dailyMutators.push(mutPool.splice(idx, 1)[0]);
            }
          } else if (this.scenario) {
            this.biomeId = this.scenario.biomeId;
          } else {
            this.biomeId = opts.biomeId || state.selectedBiome || 1;
          }

          this.biome = Data.BIOMES.find(b => b.id === this.biomeId) || Data.BIOMES[0];
          this.weather = Object.assign(
            { strikeCd: 3.0, windCd: 5.0 },
            Data.WEATHER_TYPES.find(w => w.id === this.biome.weather) || Data.WEATHER_TYPES[0]
          );

          this.paused = false;
          this.speedMult = 1;
          this.timeElapsed = 0;
          this.cameraShake = 0;
          this.wave = 1;
          this.waveState = 'fighting';
          this.intermissionTimer = 0;
          this.spawnQueue = [];
          this.spawnTimer = 0.5;
          this.bossActive = false;
          this.targetPriority = 'closest';
          this.selectedModUid = null;
          this._ended = false;

          this.relicBonuses = this._computeRelicBonuses();
          this.trophyBonuses = this._computeTrophyBonuses();
          this.meta = this._computeMetaBonuses();
          this.talentBonuses = this._computeTalentBonuses();
          this.ritualMods = this._computeRitualModifiers();

          this.activeMeal = null;
          if (!this.sandboxMode && state.activeMeal && (state.meals?.[state.activeMeal] || 0) > 0) {
            state.meals[state.activeMeal]--;
            this.activeMeal = Data.MEAL_RECIPES.find(m => m.id === state.activeMeal) || null;
            if ((state.meals[state.activeMeal] || 0) <= 0) {
              state.activeMeal = null;
            }
          }

          this.runBuffs = {
            physDmg: 0,
            magicDmg: 0,
            attRate: 0,
            range: 0,
            critChance: 0,
            critMult: 0,
            bonusHp: 0,
            bonusArmor: 0,
            bonusShield: 0,
            manaRegen: 0,
            reactionDmg: 0,
            goldChance: 0
          };

          if (this.activeMeal) {
            if (this.activeMeal.id === 'pumpkin_pie') {
              this.runBuffs.bonusHp += 45;
            } else if (this.activeMeal.id === 'dark_omelet') {
              this.runBuffs.critChance += 0.15;
              this.runBuffs.critMult += 0.35;
            } else if (this.activeMeal.id === 'moon_milk') {
              this.runBuffs.manaRegen += 0.35;
            } else if (this.activeMeal.id === 'overlord_feast') {
              this.runBuffs.physDmg += 0.15;
              this.runBuffs.magicDmg += 0.15;
              this.runBuffs.bonusShield += 45;
              this.runBuffs.goldChance += 0.05;
            }
          }

          for (const mut of this.dailyMutators) {
            if (mut.id === 'mut_arcane_only') { this.runBuffs.magicDmg += 0.35; this.runBuffs.physDmg -= 0.15; }
            if (mut.id === 'mut_hyper_orbit') { this.runBuffs.attRate += 0.25; }
            if (mut.id === 'mut_gold_rush') { this.runBuffs.goldChance += 0.08; }
            if (mut.id === 'mut_glass_cannon') { this.runBuffs.physDmg += 0.30; this.runBuffs.magicDmg += 0.30; }
          }

          const mirrorShield = (state.unlockedTarpItems?.includes('itm_traveler_mirror') ? 30 : 0) +
            (this.relicBonuses.bonusShield || 0) +
            (this.scenario?.id === 'glass_citadel' ? 120 : 0);
          const glassMult = this.dailyMutators.some(m => m.id === 'mut_glass_cannon') ? 0.80 : 1.0;
          const pieMult = this.activeMeal?.id === 'pumpkin_pie' ? 1.20 : 1.0;
          const baseHp = this.scenario?.id === 'glass_citadel'
            ? 1
            : Math.round(160 * (1 + this.meta.maxHp) * (this.ritualMods.hpMult || 1) * glassMult * pieMult);

          this.tower = {
            baseHp,
            hp: baseHp,
            maxHp: baseHp,
            shield: mirrorShield,
            maxShield: mirrorShield,
            shieldRegenDelay: 0,
            armor: 0,
            magicResist: 0,
            regen: this.meta.regen,
            thorns: 0,
            reflectPct: this.meta.reflectPct || 0,
            level: 1,
            xp: 0,
            xpToNext: Formulas.calcXpToNext(1),
            pendingLevelUps: 0,
            activeChoices: null,
            rerollsLeft: 2,
            bannedCardIds: new Set(),
            crystalMode: 'attack',
            crystalAutoZapCd: 1.5,
            crystalCharge: 0,
            crystalOverloadTimer: 0,
            manualZapCd: 0
          };

          const staff = Data.HERO_WEAPONS.find(w => w.id === state.equippedStaff) || Data.HERO_WEAPONS[0];
          const allUnlockedAb = Data.HERO_ABILITIES.filter(a =>
            a.unlocked ||
            (a.id === 'chain_cataclysm' && state.achievementsUnlocked.includes('wave_10')) ||
            (a.id === 'stasis_seal' && state.achievementsUnlocked.includes('wave_20')) ||
            (a.id === 'soul_harvest' && state.achievementsUnlocked.includes('first_fusion')) ||
            this.sandboxMode
          );
          const chosenIds = (state.equippedAbilities || []).filter(id => allUnlockedAb.some(a => a.id === id));
          const activeAbDefs = chosenIds.length > 0
            ? chosenIds.map(id => allUnlockedAb.find(a => a.id === id)).slice(0, 3)
            : allUnlockedAb.slice(0, 3);

          this.hero = {
            weapon: staff,
            attackCd: 0.25,
            castAnim: 0,
            abilities: activeAbDefs.map(ab => ({ ...ab, curCd: 0 }))
          };

          this.battlePotions = (state.equippedPotions || [])
            .map(pid => Data.POTION_RECIPES.find(p => p.id === pid))
            .filter(Boolean)
            .map(p => ({ ...p, used: false }));
          this.activePotionTimers = { berserk: 0, stoneskin: 0 };

          this.familiarType = state.selectedFamiliar || 'chaos';
          this.familiar = {
            type: this.familiarType,
            x: 24,
            y: 26,
            targetX: 24,
            targetY: 26,
            attackCd: 0.5,
            repairCd: 2.0,
            interceptCd: 0,
            stepPhase: 0,
            assignedAnomaly: false
          };

          const wsLvl = state.settlement?.buildings?.workshop || 0;
          const scrollScrap = state.unlockedTarpItems?.includes('itm_bone_bow') ? 15 : 0;
          this.mana = this.sandboxMode ? 9999 : 25;
          this.maxMana = this.sandboxMode ? 9999 : 250;
          this.manaUpgrades = { power: 0, rate: 0, walls: 0, flow: 0 };

          this.runStats = {
            goldEarned: 0,
            shardsEarned: 0,
            scrap: this.sandboxMode ? 9999 : (20 + wsLvl * 10 + scrollScrap),
            kills: 0,
            bossKills: 0,
            fusions: 0
          };
          this.scrapRepairCd = 0;

          this.damageBreakdown = {
            staff: 0,
            crystal: 0,
            chaos: 0,
            reactions: 0,
            modules: {}
          };

          const constSlots = state.constellations?.const_double_orbit ? 2 : 0;
          this.maxModuleSlots = this.scenario?.id === 'lone_spire'
            ? 0
            : (8 + (this.talentBonuses.extraSlots || 0) + constSlots);
          this.orbitFormation = this.scenario?.id === 'eternal_vortex' ? 'vortex' : 'defense';
          this.orbitAngle = 0;
          this.modules = [];
          this.synergies = {};
          this.resonanceTimers = { fire: 5.5, frost: 6.5, necropolis: 10.0 };
          this.shotCounter = 0;
          this.reactionCounts = {};

          this.activeAnomaly = null;
          this.nextAnomalyWave = 7;

          this.enemies = [];
          this.projectiles = [];
          this.beams = [];
          this.rings = [];
          this.decals = [];
          this.particles = [];
          this.floatingTexts = [];
          this.summons = [];
          this.tacticalOrbs = [];
          this.arenaTraps = [];
          this.activeTrapTool = null;

          if (this.maxModuleSlots > 0) {
            if (this.mode === 'daily') {
              const dRng = this.rngPool.get('combat');
              const m1 = dRng.pick(Data.BASE_MODULES.filter(m => m.orbitRing === 'outer'));
              const m2 = dRng.pick(Data.BASE_MODULES.filter(m => m.orbitRing === 'inner'));
              if (m1) this.installModule(m1.id);
              if (m2) this.installModule(m2.id);
            } else if (!this.sandboxMode && state.startingModuleId) {
              this.installModule(state.startingModuleId);
            }
          }

          this._recalcTowerStats();
          this.audio?.setCombatIntensity({ boss: false, lowHp: false });
          this.audio?.setTheme(this.sandboxMode ? 'battle' : `biome_${this.biomeId}`);

          if (this.activeMeal) {
            this.notify(`${this.activeMeal.icon} Походное блюдо активно: «${this.activeMeal.name}»!`);
          }

          if (!this.sandboxMode) {
            this._prepareWave(1);
          }
        }

        _computeRelicBonuses() {
          const out = {
            bonusShield: 0, magicResist: 0, regenHp: 0,
            extraMeteors: 0, novaRadiusMult: 1, chainTargetsBonus: 0, stasisBonusSec: 0, magicDmg: 0,
            orbitSpinMult: 0, bonusCrit: 0, innerAuraMult: 0,
            critMult: 0, attRate: 0, reactionDmg: 0, manaRegen: 0, goldChance: 0, bonusArmor: 0, bonusHp: 0, crystalChargeBonus: 0
          };
          const eq = this.state.equippedRelics || {};
          const inv = this.state.relicInventory || [];
          for (const slot of ['mantle', 'tome', 'ring']) {
            const uid = eq[slot];
            if (!uid) continue;
            const rel = inv.find(r => r.uid === uid);
            if (!rel) continue;
            for (const [k, v] of Object.entries(rel.baseStats || {})) {
              if (k === 'novaRadiusMult') out.novaRadiusMult *= v;
              else out[k] = (out[k] || 0) + v;
            }
            for (const aff of (rel.affixes || [])) {
              out[aff.stat] = (out[aff.stat] || 0) + aff.val;
            }
          }
          return out;
        }

        _computeTrophyBonuses() {
          const out = { physDmg: 0, voidDmg: 0, reactionDmg: 0, fireDmg: 0, frostDmg: 0, critMult: 0, attRate: 0, maxHp: 0, lightningDmg: 0, magicDmg: 0 };
          const def = this.state.defeatedBosses || [];
          for (const key of def) {
            const bId = parseInt(String(key).split('_')[0], 10);
            const biome = Data.BIOMES.find(b => b.id === bId);
            if (biome?.trophyBonus) {
              out[biome.trophyBonus.stat] = (out[biome.trophyBonus.stat] || 0) + biome.trophyBonus.val;
            }
          }
          return out;
        }

        _computeMetaBonuses() {
          const u = this.state.metaUpgrades || {};
          const cr = this.state.crystalResearch || {};
          const labLvl = this.state.settlement?.buildings?.magic_lab || 0;
          const scrolls = this.state.unlockedScrolls || [];
          const items = this.state.unlockedTarpItems || [];
          const asc = this.state.ascensionLevel || 0;
          const spec = this.state.spireSpec || 'necropolis';
          const consts = this.state.constellations || {};
          const rel = this.relicBonuses || {};
          const tr = this.trophyBonuses || {};

          return {
            physDmg: Formulas.calcMetaUpgradeEffect(0.04, u.physDmg || 0) + asc * 0.05 + (spec === 'magoforge' ? 0.15 : 0) + (tr.physDmg || 0),
            attRate: Formulas.calcMetaUpgradeEffect(0.03, u.attRate || 0) +
              (items.includes('itm_lunar_gear') ? 0.06 : 0) +
              (scrolls.includes('scr_void_whispers') ? 0.15 : 0) +
              (rel.attRate || 0) + (tr.attRate || 0),
            maxHp: Formulas.calcMetaUpgradeEffect(0.05, u.maxHp || 0) + asc * 0.05 + (tr.maxHp || 0),
            range: Formulas.calcMetaUpgradeEffect(0.025, u.range || 0),
            regen: Formulas.calcMetaUpgradeEffect(0.14, u.regen || 0) + (rel.regenHp || 0),
            magicDmg: Formulas.calcMetaUpgradeEffect(0.04, u.magicDmg || 0) + labLvl * 0.04 + asc * 0.05 + (rel.magicDmg || 0) + (tr.magicDmg || 0),
            critChance: Formulas.calcMetaUpgradeEffect(0.004, u.critChance || 0) + (items.includes('itm_pulsar') ? 0.12 : 0) + (rel.bonusCrit || 0),
            xpGain: Formulas.calcMetaUpgradeEffect(0.02, u.xpGain || 0) + (scrolls.includes('scr_eternal_harvest') ? 0.10 : 0),
            goldChance: Formulas.calcMetaUpgradeEffect(0.0015, u.goldChance || 0) + (rel.goldChance || 0),
            reflectPct: scrolls.includes('scr_backlash') ? 0.08 : 0,
            fireBonus: (scrolls.includes('scr_ash_spiral') ? 0.12 : 0) + (tr.fireDmg || 0),
            frostBonus: tr.frostDmg || 0,
            lightningBonus: tr.lightningDmg || 0,
            voidBonus: tr.voidDmg || 0,
            reactionBonus: (scrolls.includes('scr_gravity_seal') ? 0.15 : 0) + (consts.const_eternal_catalyst ? 0.30 : 0) + (rel.reactionDmg || 0) + (tr.reactionDmg || 0),
            manaFlowMult: 1 + (cr.manaFlow || 0) * 0.15 + (rel.manaRegen || 0),
            crystalPowerMult: (1 + (cr.crystalPower || 0) * 0.25) * (items.includes('itm_ancient_heart') ? 1.2 : 1),
            chaosSpeedMult: 1 + (cr.chaosSpeed || 0) * 0.20,
            orbLuckMult: 1 + (cr.orbLuck || 0) * 0.25
          };
        }

        _computeTalentBonuses() {
          const t = this.state.talents || {};
          return {
            killMana: t.abyss_1 ? 1 : 0,
            voidDmg: t.abyss_2 ? 0.25 : 0,
            staffLeech: t.abyss_2 ? 0.02 : 0,
            summonMult: t.abyss_3 ? 1.40 : 1.0,
            extraBolts: t.cata_1 ? 1 : 0,
            reactionMult: t.cata_2 ? 0.35 : 0,
            crystalChargeMult: t.cata_3 ? 1.40 : 1.0,
            spellCdMult: t.cata_3 ? 0.80 : 1.0,
            extraSlots: t.mech_1 ? 2 : 0,
            orbitRateBonus: t.mech_2 ? 0.15 : 0,
            startRank2: !!t.mech_3
          };
        }

        _computeRitualModifiers() {
          const act = this.state.activeRituals || [];
          const mods = {
            enemySpeedMult: 1,
            enemyDmgMult: 1,
            hpMult: 1,
            budgetMult: 1,
            bossHpMult: 1,
            goldMult: 1,
            shardMult: 1,
            bossRewardMult: 1,
            startRank2: false
          };
          for (const id of act) {
            const def = Data.DARK_RITUALS.find(r => r.id === id);
            if (!def) continue;
            mods.goldMult += def.goldBonus || 0;
            mods.shardMult += def.shardBonus || 0;
            if (id === 'blood_moon') {
              mods.enemySpeedMult *= 1.22;
              mods.enemyDmgMult *= 1.20;
            } else if (id === 'fragile_stone') {
              mods.hpMult *= 0.70;
              mods.startRank2 = true;
            } else if (id === 'swarm_tide') {
              mods.budgetMult *= 1.30;
            } else if (id === 'abyss_pact') {
              mods.bossHpMult *= 1.35;
              mods.bossRewardMult += 0.50;
            }
          }
          const obs = this.state.obsessionTier || 0;
          if (obs > 0) {
            mods.bossHpMult *= (1 + obs * 0.18);
            mods.enemyDmgMult *= (1 + obs * 0.10);
            mods.goldMult += obs * 0.15;
            mods.shardMult += obs * 0.15;
          }
          if (this.state.constellations?.const_astral_wealth) {
            mods.goldMult += 0.25;
            mods.shardMult += 0.20;
          }
          return mods;
        }

        _getModuleDef(id) {
          return Data.BASE_MODULES.find(m => m.id === id) ||
            Data.FUSION_RECIPES.find(r => r.id === id) ||
            Data.MYTHIC_FUSIONS.find(m => m.id === id) || null;
        }

        _getStarStatMult(mod) {
          if (!mod.isEvolved || mod.isMythic) return 1.0;
          const s = mod.stars || 1;
          if (s === 2) return 1.28;
          if (s >= 3) return 1.72;
          return 1.0;
        }

        _recalcTowerStats() {
          const rel = this.relicBonuses || {};
          let bonusHp = this.runBuffs.bonusHp + this.manaUpgrades.walls * 25 + (rel.bonusHp || 0);
          let bonusArmor = this.runBuffs.bonusArmor + this.manaUpgrades.walls * 1.5 + (this.tower?.crystalMode === 'defense' ? 5 : 0) + (rel.bonusArmor || 0);
          let bonusShield = (this.state.unlockedTarpItems?.includes('itm_traveler_mirror') ? 30 : 0) +
            this.runBuffs.bonusShield + (rel.bonusShield || 0) + (this.scenario?.id === 'glass_citadel' ? 120 : 0);
          if (this.activePotionTimers?.stoneskin > 0) {
            bonusShield += 110;
            bonusArmor += 15;
          }
          let magicResist = rel.magicResist || 0;
          let regen = this.meta.regen;
          let thorns = 0;
          let reflectPct = this.meta.reflectPct || 0;
          const innerMult = 1 + (rel.innerAuraMult || 0);

          const syn = {};
          for (const m of this.modules) {
            const def = this._getModuleDef(m.id);
            if (!def) continue;
            if (def.element) syn[def.element] = (syn[def.element] || 0) + (m.isMythic ? 2 : 1);
            const mult = (m.isMythic ? 2.6 : (m.isEvolved ? 1.8 * this._getStarStatMult(m) : Formulas.getModuleLevelMultiplier(m.level))) *
              (def.orbitRing === 'inner' ? innerMult : 1);
            if (def.bonusHp) bonusHp += def.bonusHp * mult;
            if (def.bonusArmor) bonusArmor += def.bonusArmor * mult;
            if (def.bonusShield) bonusShield += def.bonusShield * mult;
            if (def.magicResist) magicResist += def.magicResist * mult;
            if (def.regenHp) regen += def.regenHp * mult;
            if (def.thorns) thorns += def.thorns * mult;
            if (def.reflectPct) reflectPct += def.reflectPct;
          }

          this.synergies = syn;
          if (this.scenario?.id === 'glass_citadel') {
            this.tower.maxHp = 1;
            this.tower.hp = Math.min(1, this.tower.hp);
          } else {
            const prevMaxHp = this.tower.maxHp;
            this.tower.maxHp = Math.round(this.tower.baseHp + bonusHp);
            if (this.tower.maxHp > prevMaxHp) {
              this.tower.hp = Math.min(this.tower.maxHp, this.tower.hp + (this.tower.maxHp - prevMaxHp));
            } else {
              this.tower.hp = Math.min(this.tower.maxHp, this.tower.hp);
            }
          }

          const prevMaxShield = this.tower.maxShield;
          this.tower.maxShield = Math.round(bonusShield);
          if (this.tower.maxShield > prevMaxShield) {
            this.tower.shield = Math.min(this.tower.maxShield, this.tower.shield + (this.tower.maxShield - prevMaxShield));
          } else {
            this.tower.shield = Math.min(this.tower.maxShield, this.tower.shield);
          }

          this.tower.armor = Math.round(bonusArmor * 10) / 10;
          this.tower.magicResist = Math.min(80, Math.round(magicResist));
          this.tower.regen = regen;
          this.tower.thorns = Math.round(thorns);
          this.tower.reflectPct = Math.min(0.75, reflectPct);
        }

        _getAuraBonuses() {
          const innerMult = 1 + (this.relicBonuses?.innerAuraMult || 0);
          let buffDmg = this.runBuffs.physDmg + this.manaUpgrades.power * 0.08;
          let buffMagic = this.runBuffs.magicDmg + this.manaUpgrades.power * 0.08;
          let buffRate = this.runBuffs.attRate + this.talentBonuses.orbitRateBonus + this.manaUpgrades.rate * 0.08;
          let buffRange = this.runBuffs.range;
          let buffReaction = this.meta.reactionBonus + this.talentBonuses.reactionMult + this.runBuffs.reactionDmg;
          let bonusGold = this.meta.goldChance + this.runBuffs.goldChance;
          let bonusCrit = this.meta.critChance + this.runBuffs.critChance;

          if (this.activePotionTimers.berserk > 0) {
            buffRate += 0.35;
          }

          for (const m of this.modules) {
            const def = this._getModuleDef(m.id);
            if (!def) continue;
            const star3Bonus = (m.isEvolved && (m.stars || 1) >= 3) ? 1.5 : 1.0;
            const mult = (m.isMythic ? 2.2 : (m.isEvolved ? 1.5 * star3Bonus : (1 + (m.level - 1) * 0.15))) *
              (def.orbitRing === 'inner' ? innerMult : 1);
            if (def.buffDmg) buffDmg += def.buffDmg * mult;
            if (def.buffMagic) buffMagic += def.buffMagic * mult;
            if (def.buffRate) buffRate += def.buffRate * mult;
            if (def.buffRange) buffRange += def.buffRange * mult;
            if (def.buffReaction) buffReaction += def.buffReaction * mult;
            if (def.bonusGold) bonusGold += def.bonusGold * mult;
            if (def.bonusCrit) bonusCrit += def.bonusCrit * mult;
          }

          if (this.tower.shield > 0 && this.modules.some(m => m.id === 'aegis_sphere' && (m.stars || 1) >= 3)) {
            buffDmg += 0.20;
            buffMagic += 0.20;
          }

          const form = Data.ORBIT_FORMATIONS.find(f => f.id === this.orbitFormation) || Data.ORBIT_FORMATIONS[0];
          buffDmg += form.dmgBonus || 0;
          if (form.id === 'vanguard') buffRange += 0.12;

          return { buffDmg, buffMagic, buffRate, buffRange, buffReaction, bonusGold, bonusCrit };
        }

        installModule(modId, replaceUid = null, explicitLevel = null) {
          const def = this._getModuleDef(modId);
          if (!def) return false;
          if (replaceUid) {
            const idx = this.modules.findIndex(m => m.uid === replaceUid);
            if (idx >= 0) this.modules.splice(idx, 1);
          }
          if (this.modules.length >= this.maxModuleSlots) return false;

          const isMythic = !!Data.MYTHIC_FUSIONS.find(m => m.id === modId);
          const isEvolved = isMythic || !!Data.FUSION_RECIPES.find(r => r.id === modId);
          const initLvl = explicitLevel !== null
            ? explicitLevel
            : (isMythic ? 4 : (isEvolved ? 3 : ((this.talentBonuses.startRank2 || this.ritualMods.startRank2) ? 2 : 1)));

          this.modules.push({
            uid: 'mod_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
            id: def.id,
            orbitRing: def.orbitRing || (def.baseDmg ? 'outer' : 'inner'),
            level: Math.max(1, Math.min(5, initLvl)),
            stars: isEvolved ? 1 : 0,
            isEvolved,
            isMythic,
            cd: 0.25,
            summonCd: 2.0,
            aimAngle: 0,
            recoil: 0,
            x: 0,
            y: -45
          });

          if (initLvl > (this.state.stats.maxModuleRank || 1)) {
            this.state.stats.maxModuleRank = initLvl;
          }
          this._recalcTowerStats();
          return true;
        }

        upgradeModule(uid) {
          const mod = this.modules.find(m => m.uid === uid);
          if (!mod || mod.isEvolved || mod.level >= 5) return false;
          mod.level++;
          if (mod.level > (this.state.stats.maxModuleRank || 1)) {
            this.state.stats.maxModuleRank = mod.level;
          }
          this._recalcTowerStats();
          return true;
        }

        getStarUpgradeCost(mod) {
          if (!mod || !mod.isEvolved || mod.isMythic) return 9999;
          const curStars = mod.stars || 1;
          const base = curStars === 1 ? 35 : 65;
          return this.state.spireSpec === 'magoforge' ? Math.round(base * 0.75) : base;
        }

        upgradeEvolutionStar(uid) {
          const mod = this.modules.find(m => m.uid === uid);
          if (!mod || !mod.isEvolved || mod.isMythic || (mod.stars || 1) >= 3) return false;
          const cost = this.getStarUpgradeCost(mod);
          if (this.runStats.scrap < cost && !this.sandboxMode) {
            this.notify(`🔧 Недостаточно металлолома (нужно ${cost} 🔧)!`);
            return false;
          }
          if (!this.sandboxMode) this.runStats.scrap -= cost;
          mod.stars = (mod.stars || 1) + 1;
          this._recalcTowerStats();

          const def = this._getModuleDef(mod.id);
          const starStr = Data.STAR_LABELS[mod.stars] || '★';
          this.rings.push({ x: mod.x, y: mod.y, r: 4, maxR: 42, color: '#ffd740', life: 0.38 });
          this._spawnDustBurst(mod.x, mod.y, '#ffd740', 18, true);
          this.floatingTexts.push({ x: mod.x, y: mod.y - 14, text: `${starStr} ${def?.name || ''}!`, color: '#ffd740', life: 1.2 });
          this.audio?.playSfx('fusion');

          if (mod.stars === 3) {
            this.notify(`🌟 ${def?.name} достигла ★★★! Открыта пассивная способность: ${def?.star3Desc || ''}`);
          } else {
            this.notify(`⭐ ${def?.name} улучшена до ${starStr}!`);
          }
          return true;
        }

        smeltModule(uid) {
          const idx = this.modules.findIndex(m => m.uid === uid);
          if (idx < 0) return false;
          const mod = this.modules[idx];
          const def = this._getModuleDef(mod.id);
          const scrapRefund = 10 + mod.level * 8 + (mod.isEvolved ? 25 : 0) + (mod.isMythic ? 45 : 0);
          const manaRefund = 12 + mod.level * 6;
          this.modules.splice(idx, 1);
          if (this.selectedModUid === uid) this.selectedModUid = null;
          this.runStats.scrap += scrapRefund;
          this.mana = Math.min(this.maxMana, this.mana + manaRefund);
          this._recalcTowerStats();
          this.audio?.playSfx('build');
          this.floatingTexts.push({ x: mod.x, y: mod.y - 10, text: `♻️ +${scrapRefund}🔧 +${manaRefund}💧`, color: '#ffd54f', life: 1.0 });
          this.notify(`♻️ Модуль «${def?.name || mod.id}» переплавлен: +${scrapRefund} лом, +${manaRefund} мана.`);
          return true;
        }

        getAvailableFusions() {
          const ready = [];
          const seenRecipes = new Set();
          for (const rec of Data.FUSION_RECIPES) {
            if (seenRecipes.has(rec.id)) continue;
            const modA = this.modules.find(m => !m.isEvolved && m.id === rec.a && m.level >= 3);
            const modB = this.modules.find(m => !m.isEvolved && m.id === rec.b && m.level >= 3 && m.uid !== modA?.uid);
            if (modA && modB) {
              seenRecipes.add(rec.id);
              ready.push({ recipe: rec, modA, modB, isMythic: false });
            }
          }
          return ready;
        }

        getAvailableMythicFusions() {
          const ready = [];
          const seen = new Set();
          for (const rec of Data.MYTHIC_FUSIONS) {
            if (seen.has(rec.id)) continue;
            const evoMod = this.modules.find(m => m.isEvolved && !m.isMythic && m.id === rec.evo && m.level >= 3);
            const baseMod = this.modules.find(m => !m.isEvolved && m.id === rec.base && m.level >= 3);
            if (evoMod && baseMod) {
              seen.add(rec.id);
              ready.push({ recipe: rec, evoMod, baseMod, isMythic: true });
            }
          }
          return ready;
        }

        evolveModules(recipeId) {
          const match = this.getAvailableFusions().find(f => f.recipe.id === recipeId);
          if (!match) return false;

          const { recipe, modA, modB } = match;
          const posX = (modA.x + modB.x) * 0.5;
          const posY = (modA.y + modB.y) * 0.5;

          this.modules = this.modules.filter(m => m.uid !== modA.uid && m.uid !== modB.uid);
          this.selectedModUid = null;

          this.modules.push({
            uid: 'evo_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
            id: recipe.id,
            orbitRing: 'outer',
            level: 3,
            stars: 1,
            isEvolved: true,
            isMythic: false,
            cd: 0.2,
            summonCd: 1.5,
            aimAngle: 0,
            recoil: 0,
            x: posX,
            y: posY
          });

          if (!this.state.discoveredFusions.includes(recipe.id)) {
            this.state.discoveredFusions.push(recipe.id);
          }
          this.runStats.fusions++;
          this.state.stats.fusionsCreated = (this.state.stats.fusionsCreated || 0) + 1;
          this._recalcTowerStats();

          this.rings.push({ x: posX, y: posY, r: 6, maxR: 54, color: '#ffd740', life: 0.42 });
          this._spawnDustBurst(posX, posY, '#ffd740', 22, true);
          this.floatingTexts.push({ x: posX, y: posY - 16, text: `✨ ${recipe.name}!`, color: '#ffd740', life: 1.2 });
          this.audio?.playSfx('fusion');
          this.notify(`✨ Эволюция завершена: ${recipe.icon} ${recipe.name}!`);
          return true;
        }

        evolveMythicColossus(recipeId) {
          const match = this.getAvailableMythicFusions().find(f => f.recipe.id === recipeId);
          if (!match) return false;

          const { recipe, evoMod, baseMod } = match;
          const posX = (evoMod.x + baseMod.x) * 0.5;
          const posY = (evoMod.y + baseMod.y) * 0.5;

          this.modules = this.modules.filter(m => m.uid !== evoMod.uid && m.uid !== baseMod.uid);
          this.selectedModUid = null;

          this.modules.push({
            uid: 'myth_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
            id: recipe.id,
            orbitRing: 'outer',
            level: 4,
            stars: 3,
            isEvolved: true,
            isMythic: true,
            cd: 0.15,
            summonCd: 1.0,
            aimAngle: 0,
            recoil: 0,
            x: posX,
            y: posY
          });

          if (!this.state.discoveredFusions.includes(recipe.id)) {
            this.state.discoveredFusions.push(recipe.id);
          }
          this.runStats.fusions++;
          this.state.stats.fusionsCreated = (this.state.stats.fusionsCreated || 0) + 1;
          this.state.stats.mythicCreated = (this.state.stats.mythicCreated || 0) + 1;
          this.state.stats.maxModuleRank = Math.max(this.state.stats.maxModuleRank || 1, 4);
          this._recalcTowerStats();

          this.cameraShake = 0.42;
          this.rings.push({ x: posX, y: posY, r: 8, maxR: 92, color: '#ff4d6d', life: 0.65 });
          this.rings.push({ x: posX, y: posY, r: 4, maxR: 64, color: '#ffd740', life: 0.55 });
          this._spawnDustBurst(posX, posY, '#ff4d6d', 36, true);
          this.floatingTexts.push({ x: posX, y: posY - 22, text: `❖ КОЛОСС IV РАНГА: ${recipe.name}!`, color: '#ff80ab', life: 1.6 });
          this.audio?.playSfx('crystal_overload');
          this.notify(`❖ КАТАКЛИЗМ-СЛИЯНИЕ! Пробуждён колосс IV ранга: ${recipe.icon} ${recipe.name}!`);
          return true;
        }

        cycleTargetPriority() {
          const order = ['closest', 'dangerous', 'boss', 'healer'];
          this.targetPriority = order[(order.indexOf(this.targetPriority) + 1) % order.length];
        }

        cycleOrbitFormation() {
          if (this.scenario?.id === 'eternal_vortex') {
            this.notify('🌀 В сценарии «Вечный Вихрь» формация зафиксирована!');
            return;
          }
          const idx = Data.ORBIT_FORMATIONS.findIndex(f => f.id === this.orbitFormation);
          const next = Data.ORBIT_FORMATIONS[(idx + 1) % Data.ORBIT_FORMATIONS.length];
          this.orbitFormation = next.id;
          this.audio?.playSfx('orbit_shift');
          this.notify(`${next.icon} Формация орбиты: ${next.name}`);
        }

        cycleCrystalMode() {
          const order = ['attack', 'defense', 'ether'];
          const nextId = order[(order.indexOf(this.tower.crystalMode) + 1) % order.length];
          this.tower.crystalMode = nextId;
          this._recalcTowerStats();
          const def = Data.CRYSTAL_MODES.find(c => c.id === nextId);
          this.audio?.playSfx('crystal_zap');
          this.notify(`💎 Режим Кристалла: ${def?.icon || ''} ${def?.name} (${def?.desc})`);
        }

        activateArenaAnomaly() {
          if (!this.activeAnomaly || this.activeAnomaly.channeling) return false;
          this.activeAnomaly.channeling = true;
          this.familiar.assignedAnomaly = true;
          this.audio?.playSfx('crystal_zap');
          this.rings.push({ x: this.activeAnomaly.x, y: this.activeAnomaly.y, r: 8, maxR: 48, color: this.activeAnomaly.color, life: 0.45 });
          this.notify(`${this.activeAnomaly.icon} Начато испытание аномалии «${this.activeAnomaly.name}» (12 сек)!`);
          return true;
        }

        useBattlePotion(potionId) {
          const slot = this.battlePotions.find(p => p.id === potionId);
          if (!slot || slot.used) return false;
          if (!this.sandboxMode) {
            if ((this.state.potions[potionId] || 0) <= 0) {
              this.notify('🧪 Запас этого зелья пуст! Сварите его в Поселении.');
              return false;
            }
            this.state.potions[potionId]--;
          }
          slot.used = true;
          this.audio?.playSfx('orb_pickup');

          if (potionId === 'berserk') {
            this.activePotionTimers.berserk = 20.0;
            this.floatingTexts.push({ x: 0, y: -42, text: '🧪 ЯРОСТЬ БЕРСЕРКА (20с)!', color: '#ff7043', life: 1.2 });
          } else if (potionId === 'stoneskin') {
            this.activePotionTimers.stoneskin = 20.0;
            this._recalcTowerStats();
            this.tower.shield = Math.min(this.tower.maxShield, this.tower.shield + 110);
            this.floatingTexts.push({ x: 0, y: -42, text: '🏺 КАМЕННАЯ КОЖА (+110🛡️)!', color: '#4dd0e1', life: 1.2 });
          } else if (potionId === 'mana_elixir') {
            this.mana = Math.min(this.maxMana, this.mana + 100);
            this.tower.crystalCharge = Math.min(100, this.tower.crystalCharge + 50);
            this.floatingTexts.push({ x: 0, y: -42, text: '🪷 +100💧 +50% Кристалл!', color: '#ce93d8', life: 1.2 });
          }
          return true;
        }

        buyManaUpgrade(upgId) {
          const costs = {
            power: Math.floor(15 * Math.pow(1.32, this.manaUpgrades.power)),
            rate: Math.floor(18 * Math.pow(1.34, this.manaUpgrades.rate)),
            walls: Math.floor(14 * Math.pow(1.30, this.manaUpgrades.walls)),
            flow: Math.floor(20 * Math.pow(1.36, this.manaUpgrades.flow))
          };
          const cost = costs[upgId];
          if (!cost || this.mana < cost) {
            this.notify(`💧 Недостаточно маны (нужно ${cost || 0})!`);
            return false;
          }
          this.mana -= cost;
          this.manaUpgrades[upgId]++;
          if (upgId === 'walls') {
            this._recalcTowerStats();
            this.tower.hp = Math.min(this.tower.maxHp, this.tower.hp + 25);
          }
          this.audio?.playSfx('upgrade');
          return true;
        }

        repairWithScrap() {
          const cost = this.state.spireSpec === 'magoforge' ? 9 : 12;
          if (this.scrapRepairCd > 0) {
            this.notify(`🔧 Ремонт перезаряжается: ${this.scrapRepairCd.toFixed(1)}с`);
            return false;
          }
          if (this.runStats.scrap < cost || this.tower.hp >= this.tower.maxHp) return false;
          this.runStats.scrap -= cost;
          const heal = Math.round(this.tower.maxHp * 0.25);
          this.tower.hp = Math.min(this.tower.maxHp, this.tower.hp + heal);
          this.scrapRepairCd = 4.0;
          this.floatingTexts.push({ x: 0, y: -35, text: `+${heal} HP 🔧`, color: '#4cd97b', life: 0.9 });
          this.audio?.playSfx('build');
          return true;
        }

        triggerCrystalOverload() {
          if (this.tower.crystalCharge < 100 && !this.sandboxMode) return false;
          this.tower.crystalCharge = 0;
          this.tower.crystalOverloadTimer = 8.0;
          this.cameraShake = 0.35;
          this.audio?.playSfx('crystal_overload');
          this.rings.push({ x: 0, y: -24, r: 10, maxR: 210, color: '#ff4081', life: 0.55 });
          this._spawnDustBurst(0, -24, '#e040fb', 28, true);

          const scenarioMult = this.scenario?.id === 'lone_spire' ? 3.0 : 1.0;
          const blastDmg = (45 + this.tower.level * 12) * this.meta.crystalPowerMult * scenarioMult;
          for (const e of [...this.enemies]) {
            if (e.hp > 0) {
              this.beams.push({ x1: 0, y1: -56, x2: e.x, y2: e.y - 6, color: '#ff4081', width: 3.0, jagged: true, life: 0.28 });
              this._damageEnemy(e, blastDmg, 'magic', null, true, 15, 'crystal');
            }
          }
          this.notify('💎 ГНЕВ ПЕРВОРОДНОГО КРИСТАЛЛА! Мощь магии удвоена на 8 сек.');
          return true;
        }

        triggerHeroAbility(idx) {
          const ab = this.hero.abilities[idx];
          if (!ab || (ab.curCd > 0 && !this.sandboxMode)) return false;
          ab.curCd = ab.cd * (this.talentBonuses.spellCdMult || 1);
          this.hero.castAnim = 0.45;
          const rel = this.relicBonuses || {};
          const magMult = 1 + this.meta.magicDmg + this.runBuffs.magicDmg;

          if (ab.id === 'dark_nova') {
            this.cameraShake = 0.25;
            this.audio?.playSfx('void');
            const radius = Math.round(165 * (rel.novaRadiusMult || 1));
            this.rings.push({ x: 0, y: 0, r: 12, maxR: radius, color: '#b86bff', life: 0.45 });
            for (const e of [...this.enemies]) {
              if (e.hp <= 0) continue;
              const d = Math.hypot(e.x, e.y);
              if (d <= radius) {
                const nx = d > 1 ? e.x / d : 1;
                const ny = d > 1 ? e.y / d : 0;
                e.x += nx * 36;
                e.y += ny * 26;
                this._damageEnemy(e, (32 + this.tower.level * 7) * magMult, 'magic', { element: 'void' }, false, 10, 'staff');
              }
            }
          } else if (ab.id === 'meteor_rain') {
            this.cameraShake = 0.3;
            this.audio?.playSfx('fireball');
            const rng = this.rngPool.get('combat');
            const meteorCount = 6 + (rel.extraMeteors || 0);
            for (let i = 0; i < meteorCount; i++) {
              const target = this.enemies[i % Math.max(1, this.enemies.length)];
              const mx = target ? target.x + rng.range(-18, 18) : rng.range(-110, 110);
              const my = target ? target.y + rng.range(-14, 14) : rng.range(-80, 80);
              this.rings.push({ x: mx, y: my, r: 5, maxR: 44, color: '#ff5722', life: 0.36 });
              this._spawnDustBurst(mx, my, '#ff7043', 14, true);
              this.beams.push({ x1: mx - 48, y1: my - 105, x2: mx, y2: my, color: '#ff7043', width: 5, meteor: true, life: .26 });
              if (this.decals.length < 24) {
                this.decals.push({ x: mx, y: my, r: 26, color: '#ff5722', life: 4.0, maxLife: 4.0 });
              }
              for (const e of [...this.enemies]) {
                if (e.hp > 0 && Math.hypot(e.x - mx, e.y - my) <= 44) {
                  e.burnTimer = 4.0;
                  e.burnDps = (8 + this.tower.level * 2) * magMult;
                  this._damageEnemy(e, (38 + this.tower.level * 8) * magMult, 'magic', { element: 'fire' }, false, 8, 'staff');
                }
              }
            }
          } else if (ab.id === 'chain_cataclysm') {
            this.audio?.playSfx('lightning');
            let prevX = 0, prevY = -52;
            const maxTargets = 12 + (rel.chainTargetsBonus || 0);
            const targets = [...this.enemies].filter(e => e.hp > 0).slice(0, maxTargets);
            targets.forEach((e, i) => {
              this.beams.push({ x1: prevX, y1: prevY, x2: e.x, y2: e.y - 6, color: '#4fc3f7', width: 2.8, jagged: true, life: 0.28 });
              prevX = e.x;
              prevY = e.y - 6;
              this._damageEnemy(e, (34 + this.tower.level * 7) * magMult * Math.pow(0.92, i), 'magic', { element: 'lightning' }, false, 8, 'staff');
            });
          } else if (ab.id === 'stasis_seal') {
            this.audio?.playSfx('frost');
            const dur = 4.5 + (rel.stasisBonusSec || 0);
            this.rings.push({ x: 0, y: 0, r: 15, maxR: 220, color: '#4dd0e1', life: 0.5 });
            for (const e of this.enemies) {
              if (e.hp > 0) {
                e.freezeTimer = Math.max(e.freezeTimer || 0, dur);
                e.chillTimer = Math.max(e.chillTimer || 0, 6.0);
                e.chillAmount = 0.5;
              }
            }
          } else if (ab.id === 'soul_harvest') {
            this.audio?.playSfx('void');
            let drained = 0;
            for (const e of [...this.enemies]) {
              if (e.hp > 0) {
                this.beams.push({ x1: e.x, y1: e.y, x2: 0, y2: -32, color: '#ff4081', width: 2.0, jagged: false, life: 0.35 });
                this._damageEnemy(e, (22 + this.tower.level * 5) * magMult, 'magic', { element: 'void' }, false, 5, 'staff');
                drained++;
              }
            }
            const heal = Math.round(this.tower.maxHp * 0.25 + drained * 2);
            this.tower.hp = Math.min(this.tower.maxHp, this.tower.hp + heal);
            this.floatingTexts.push({ x: 0, y: -42, text: `🩸 +${heal} HP`, color: '#ff80ab', life: 1.0 });
          }
          return true;
        }

        placeArenaTrap(worldX, worldY) {
          if (!this.activeTrapTool) return false;
          const dist = Math.hypot(worldX, worldY);
          if (dist < 30 || dist > 235) {
            this.notify('⚠️ Руну можно поставить только на поле вокруг башни!');
            return false;
          }
          const trapDefs = {
            fire_mine: { id: 'fire_mine', name: 'Огненная мина', manaCost: 18, radius: 34, color: '#ff5722', icon: '🔥' },
            frost_ward: { id: 'frost_ward', name: 'Ледяная печать', manaCost: 16, radius: 42, color: '#4dd0e1', icon: '❄️' },
            void_snare: { id: 'void_snare', name: 'Капкан бездны', manaCost: 22, radius: 38, color: '#b86bff', icon: '🌀' }
          };
          const def = trapDefs[this.activeTrapTool];
          if (!def) return false;
          if (this.mana < def.manaCost && !this.sandboxMode) {
            this.notify(`💧 Недостаточно маны (нужно ${def.manaCost})!`);
            return false;
          }
          if (!this.sandboxMode) this.mana -= def.manaCost;
          this.arenaTraps.push({
            ...def,
            x: worldX,
            y: worldY,
            life: 24.0,
            pulseCd: 0.2
          });
          this.rings.push({ x: worldX, y: worldY, r: 4, maxR: def.radius, color: def.color, life: 0.3 });
          this.audio?.playSfx('trap_place');
          return true;
        }

        handleCanvasClick(worldX, worldY) {
          if (this.tower.activeChoices) return false;

          if (this.activeAnomaly && Math.hypot(worldX - this.activeAnomaly.x, worldY - this.activeAnomaly.y) <= 28) {
            if (!this.activeAnomaly.channeling) {
              return this.activateArenaAnomaly();
            } else {
              this.floatingTexts.push({ x: this.activeAnomaly.x, y: this.activeAnomaly.y - 20, text: `⏳ Осталось ${Math.ceil(this.activeAnomaly.channelRemaining)}с`, color: this.activeAnomaly.color, life: 0.7 });
              return true;
            }
          }

          for (let i = this.tacticalOrbs.length - 1; i >= 0; i--) {
            const orb = this.tacticalOrbs[i];
            if (Math.hypot(worldX - orb.x, worldY - orb.y) <= 26) {
              this._collectTacticalOrb(i);
              return true;
            }
          }

          for (const mod of this.modules) {
            const hitR = mod.isMythic ? 18 : 14;
            if (Math.hypot(worldX - mod.x, worldY - mod.y) <= hitR) {
              this.selectedModUid = this.selectedModUid === mod.uid ? null : mod.uid;
              this.audio?.playSfx('ui_click');
              return true;
            }
          }

          if (this.activeTrapTool) {
            return this.placeArenaTrap(worldX, worldY);
          }

          if (this.tower.manualZapCd <= 0) {
            this.tower.manualZapCd = 0.28;
            let target = null;
            let bestDist = 52;
            for (const e of this.enemies) {
              if (e.hp <= 0) continue;
              const d = Math.hypot(e.x - worldX, e.y - worldY);
              if (d < bestDist) {
                bestDist = d;
                target = e;
              }
            }
            const tx = target ? target.x : worldX;
            const ty = target ? target.y - 6 : worldY;
            const scenarioMult = this.scenario?.id === 'lone_spire' ? 3.0 : 1.0;
            const zapDmg = (14 + this.tower.level * 3.5) * this.meta.crystalPowerMult * scenarioMult;

            this.beams.push({
              x1: 0,
              y1: -56,
              x2: tx,
              y2: ty,
              color: '#e040fb',
              width: 2.4,
              jagged: true,
              life: 0.18
            });
            this.rings.push({ x: tx, y: ty, r: 3, maxR: 22, color: '#e040fb', life: 0.22 });
            this.audio?.playSfx('crystal_zap');

            if (target) {
              this._damageEnemy(target, zapDmg, 'magic', { element: 'lightning' }, false, 6, 'crystal');
              this.tower.crystalCharge = Math.min(100, this.tower.crystalCharge + 4);
            }
            return true;
          }

          return false;
        }

        _selectTarget(fromX, fromY, maxRange) {
          let best = null;
          let bestScore = -Infinity;
          for (const e of this.enemies) {
            if (!e || e.hp <= 0) continue;
            const d = Math.hypot(e.x - fromX, e.y - fromY);
            if (d > maxRange) continue;

            const distToTower = Math.hypot(e.x, e.y);
            let score = -d;
            if (this.targetPriority === 'closest') {
              score = -distToTower * 1.4 - d * 0.4;
            } else if (this.targetPriority === 'dangerous') {
              score = e.dmg * 18 + (e.ranged ? 45 : 0) - distToTower * 0.6;
            } else if (this.targetPriority === 'boss') {
              score = (e.isBoss ? 10000 : 0) + (e.eliteAffix ? 3500 : 0) + e.hp * 0.5 - distToTower * 0.5;
            } else if (this.targetPriority === 'healer') {
              score = (e.healer ? 8000 : 0) + (e.auraShield ? 6000 : 0) - distToTower * 0.7;
            }

            if (score > bestScore) {
              bestScore = score;
              best = e;
            }
          }
          return best;
        }

        _tickFamiliar(dt) {
          const fam = this.familiar;
          if (!fam) return;
          const speedMult = (this.meta.chaosSpeedMult || 1.0) * (this.activeMeal?.id === 'pumpkin_pie' ? 1.2 : 1.0);
          const moveSpeed = 72 * speedMult;

          if (fam.attackCd > 0) fam.attackCd = Math.max(0, fam.attackCd - dt);
          if (fam.repairCd > 0) fam.repairCd = Math.max(0, fam.repairCd - dt);
          if (fam.interceptCd > 0) fam.interceptCd = Math.max(0, fam.interceptCd - dt);

          let destX = Math.cos(this.timeElapsed * 0.9) * 34;
          let destY = Math.sin(this.timeElapsed * 0.9) * 24 + 8;

          if (this.activeAnomaly && this.activeAnomaly.channeling) {
            destX = this.activeAnomaly.x;
            destY = this.activeAnomaly.y + 8;
          } else if (this.tacticalOrbs.length > 0) {
            let nearestOrb = this.tacticalOrbs[0];
            let bestD = Infinity;
            for (const orb of this.tacticalOrbs) {
              const d = Math.hypot(orb.x - fam.x, orb.y - fam.y);
              if (d < bestD) { bestD = d; nearestOrb = orb; }
            }
            destX = nearestOrb.x;
            destY = nearestOrb.y;
          } else if (fam.type === 'gargoyle') {
            destX = Math.cos(-this.timeElapsed * 1.4) * 40;
            destY = Math.sin(-this.timeElapsed * 1.4) * 28;
          } else if (this.enemies.length > 0) {
            const target = this._selectTarget(0, 0, fam.type === 'chaos' ? 95 : 145);
            if (target) {
              if (fam.type === 'chaos') {
                destX = target.x * 0.82;
                destY = target.y * 0.82;
              } else {
                const ang = Math.atan2(target.y, target.x);
                destX = Math.cos(ang) * 46;
                destY = Math.sin(ang) * 34;
              }
            }
          }

          const dx = destX - fam.x;
          const dy = destY - fam.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 2) {
            const step = Math.min(dist, moveSpeed * dt);
            fam.x += (dx / dist) * step;
            fam.y += (dy / dist) * step;
            fam.stepPhase += dt * 11;
          }

          for (let i = this.tacticalOrbs.length - 1; i >= 0; i--) {
            const orb = this.tacticalOrbs[i];
            if (Math.hypot(orb.x - fam.x, orb.y - fam.y) <= 16) {
              this._collectTacticalOrb(i);
            }
          }

          if (fam.type === 'chaos') {
            if (this.scenario?.id !== 'glass_citadel' && this.tower.hp < this.tower.maxHp * 0.88 && fam.repairCd <= 0) {
              fam.repairCd = 2.6 / speedMult;
              const heal = Math.round((4 + this.tower.level * 1.2) * speedMult);
              this.tower.hp = Math.min(this.tower.maxHp, this.tower.hp + heal);
              this.floatingTexts.push({ x: fam.x, y: fam.y - 12, text: `+${heal}🔧`, color: '#69f0ae', life: 0.75 });
            }
            if (fam.attackCd <= 0) {
              const near = this._selectTarget(fam.x, fam.y, 26);
              if (near) {
                fam.attackCd = 1.05 / speedMult;
                const dmg = (12 + this.tower.level * 2.8) * speedMult;
                this._damageEnemy(near, dmg, 'physical', null, false, 4, 'chaos');
              }
            }
          } else if (fam.type === 'alchemist') {
            if (fam.attackCd <= 0) {
              let best = null;
              let bestScore = -Infinity;
              for (const e of this.enemies) {
                if (e.hp <= 0) continue;
                const d = Math.hypot(e.x - fam.x, e.y - fam.y);
                if (d > 165) continue;
                const score = (e.armor + e.magicResist) * 10 + (e.isBoss ? 500 : 0) - d;
                if (score > bestScore) { bestScore = score; best = e; }
              }
              if (best) {
                fam.attackCd = 2.1 / speedMult;
                const ang = Math.atan2(best.y - fam.y, best.x - fam.x);
                this.projectiles.push({
                  x: fam.x, y: fam.y,
                  vx: Math.cos(ang) * 215, vy: Math.sin(ang) * 215,
                  dmg: (10 + this.tower.level * 2.4) * speedMult,
                  dmgType: 'magic', color: '#69f0ae', radius: 4.2, life: 1.2,
                  sourceKey: 'chaos', sourceDef: { element: 'void', aoe: 26, corrode: true }, hitSet: new Set()
                });
              }
            }
          } else if (fam.type === 'gargoyle') {
            if (fam.interceptCd <= 0) {
              for (let i = this.projectiles.length - 1; i >= 0; i--) {
                const p = this.projectiles[i];
                if (p.isEnemy && Math.hypot(p.x - fam.x, p.y - fam.y) <= 34) {
                  this.projectiles.splice(i, 1);
                  fam.interceptCd = 1.8 / speedMult;
                  this.rings.push({ x: p.x, y: p.y, r: 3, maxR: 18, color: '#90a4ae', life: 0.24 });
                  this.audio?.playSfx('shield_block');
                  break;
                }
              }
            }
            if (fam.attackCd <= 0) {
              const near = this._selectTarget(fam.x, fam.y, 32);
              if (near) {
                fam.attackCd = 1.45 / speedMult;
                near.freezeTimer = Math.max(near.freezeTimer || 0, 0.85);
                this.rings.push({ x: fam.x, y: fam.y, r: 4, maxR: 28, color: '#90a4ae', life: 0.25 });
                this._damageEnemy(near, (14 + this.tower.level * 3) * speedMult, 'physical', null, false, 6, 'chaos');
              }
            }
          } else if (fam.type === 'seer') {
            if (fam.attackCd <= 0) {
              let priorityTarget = null;
              let bestVal = -Infinity;
              for (const e of this.enemies) {
                if (e.hp <= 0) continue;
                const d = Math.hypot(e.x - fam.x, e.y - fam.y);
                if (d > 180) continue;
                const val = (e.isBoss ? 10000 : 0) + (e.eliteAffix ? 4000 : 0) + e.hp - d;
                if (val > bestVal) { bestVal = val; priorityTarget = e; }
              }
              if (priorityTarget) {
                fam.attackCd = 2.3 / speedMult;
                priorityTarget.vulnMarkTimer = 7.0;
                this.beams.push({ x1: fam.x, y1: fam.y - 4, x2: priorityTarget.x, y2: priorityTarget.y - 6, color: '#ea80fc', width: 2.0, jagged: false, life: 0.22 });
                this._damageEnemy(priorityTarget, (13 + this.tower.level * 2.8) * speedMult, 'magic', { element: 'void' }, false, 5, 'chaos');
              }
            }
          }
        }

        _tickSummons(dt) {
          for (let i = this.summons.length - 1; i >= 0; i--) {
            const s = this.summons[i];
            s.life -= dt;
            if (s.attackCd > 0) s.attackCd -= dt;
            if (s.life <= 0 || s.hp <= 0) {
              this.summons.splice(i, 1);
              continue;
            }
            const target = this._selectTarget(s.x, s.y, 170);
            if (!target) continue;

            const dx = target.x - s.x;
            const dy = target.y - s.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 15) {
              s.x += (dx / dist) * 48 * dt;
              s.y += (dy / dist) * 48 * dt;
            } else if (s.attackCd <= 0) {
              s.attackCd = 0.95;
              this._damageEnemy(target, s.dmg, 'physical', null, false, 4, 'chaos');
              if (s.vampiric && this.scenario?.id !== 'glass_citadel') {
                this.tower.hp = Math.min(this.tower.maxHp, this.tower.hp + 2.5);
              }
            }
          }
        }

        _tickEnemies(dt) {
          const wildfire3 = this.modules.some(m => m.id === 'alchemical_flame' && (m.stars || 1) >= 3);
          const timeGlacier3 = this.modules.some(m => m.id === 'time_glacier' && (m.stars || 1) >= 3);

          for (let i = this.enemies.length - 1; i >= 0; i--) {
            if (this._ended) break;
            const e = this.enemies[i];
            if (!e || e.hp <= 0) continue;

            if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);
            if (e.chillTimer > 0) e.chillTimer = Math.max(0, e.chillTimer - dt);
            if (e.freezeTimer > 0) e.freezeTimer = Math.max(0, e.freezeTimer - dt);
            if (e.shockTimer > 0) e.shockTimer = Math.max(0, e.shockTimer - dt);
            if (e.voidPrimeTimer > 0) e.voidPrimeTimer = Math.max(0, e.voidPrimeTimer - dt);
            if (e.vulnMarkTimer > 0) e.vulnMarkTimer = Math.max(0, e.vulnMarkTimer - dt);
            if (e.mirrorCd > 0) e.mirrorCd = Math.max(0, e.mirrorCd - dt);

            if (e.corrodedTimer > 0) {
              e.corrodedTimer = Math.max(0, e.corrodedTimer - dt);
              if (e.corrodedTimer === 0) {
                e.armor = e.baseArmor;
                e.magicResist = e.baseMagicResist;
              }
            }

            if (e.burnTimer > 0) {
              e.burnTimer = Math.max(0, e.burnTimer - dt);
              const burnDmg = (e.burnDps || 5) * dt;
              e.hp -= burnDmg;
              this.damageBreakdown.reactions += burnDmg;
              if (wildfire3 && this.rngPool.get('combat').chance(dt * 1.5)) {
                for (const near of this.enemies) {
                  if (near !== e && near.hp > 0 && near.burnTimer <= 0 && Math.hypot(near.x - e.x, near.y - e.y) <= 34) {
                    near.burnTimer = 2.5;
                    near.burnDps = e.burnDps;
                  }
                }
              }
              if (e.hp <= 0) {
                this._onEnemyKilled(e);
                continue;
              }
            }

            if (e.healer) {
              e.healCd -= dt;
              if (e.healCd <= 0) {
                e.healCd = 3.2;
                let healedCount = 0;
                for (const ally of this.enemies) {
                  if (ally.hp > 0 && ally.hp < ally.maxHp && Math.hypot(ally.x - e.x, ally.y - e.y) <= e.range) {
                    ally.hp = Math.min(ally.maxHp, ally.hp + ally.maxHp * 0.12);
                    this.beams.push({ x1: e.x, y1: e.y - 6, x2: ally.x, y2: ally.y - 6, color: '#fff59d', width: 1.4, jagged: false, life: 0.2 });
                    healedCount++;
                    if (healedCount >= 3) break;
                  }
                }
              }
            }

            if (e.freezeTimer > 0) continue;

            let hasteMult = 1.0;
            for (const other of this.enemies) {
              if (other !== e && other.hp > 0 && other.eliteAffix?.id === 'haste_aura' && Math.hypot(other.x - e.x, other.y - e.y) <= 65) {
                hasteMult = 1.25;
                break;
              }
            }
            const chillVal = timeGlacier3 && e.chillTimer > 0 ? Math.max(e.chillAmount, 0.65) : (e.chillAmount || 0);
            const slowMult = e.chillTimer > 0 ? Math.max(0.25, 1 - chillVal) : 1.0;

            const dist = Math.hypot(e.x, e.y);
            const stopDist = e.ranged ? e.range : (28 + e.radius);

            if (dist > stopDist) {
              const step = e.speed * hasteMult * slowMult * dt;
              e.x -= (e.x / dist) * step;
              e.y -= (e.y / dist) * step;
              e.stepPhase += dt * 8 * slowMult;
            } else {
              e.attackCd -= dt;
              if (e.attackCd <= 0) {
                if (e.ranged) {
                  e.attackCd = 1.75;
                  const ang = Math.atan2(-12 - e.y, -e.x);
                  this.projectiles.push({
                    x: e.x, y: e.y - 4,
                    vx: Math.cos(ang) * 165, vy: Math.sin(ang) * 165,
                    dmg: e.dmg, dmgType: e.dmgType,
                    color: e.dmgType === 'magic' ? '#4fc3f7' : '#ffd54f',
                    radius: 3.2, life: 1.8, isEnemy: true
                  });
                } else {
                  e.attackCd = 1.25;
                  this._damageTower(e.dmg, e.dmgType, e);
                }
              }
            }
          }
        }

        _tickProjectiles(dt) {
          for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const p = this.projectiles[i];
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.life -= dt;
            if (p.life <= 0) {
              this.projectiles.splice(i, 1);
              continue;
            }

            if (p.isEnemy) {
              if (Math.hypot(p.x, p.y - (-12)) <= 26) {
                this._damageTower(p.dmg, p.dmgType || 'physical', null);
                this.projectiles.splice(i, 1);
              }
              continue;
            }

            let hitEnemy = null;
            for (const e of this.enemies) {
              if (e.hp <= 0 || p.hitSet?.has(e.uid)) continue;
              if (Math.hypot(e.x - p.x, e.y - p.y) <= e.radius + p.radius + 3) {
                hitEnemy = e;
                break;
              }
            }

            if (!hitEnemy) continue;
            p.hitSet?.add(hitEnemy.uid);

            if (hitEnemy.eliteAffix?.id === 'mirror_barrier' && (hitEnemy.mirrorCd || 0) <= 0) {
              hitEnemy.mirrorCd = 4.0;
              p.isEnemy = true;
              p.vx = -p.vx * 0.8;
              p.vy = -p.vy * 0.8;
              p.dmg = Math.max(2, p.dmg * 0.35);
              this.rings.push({ x: hitEnemy.x, y: hitEnemy.y, r: 4, maxR: 20, color: '#4dd0e1', life: 0.22 });
              continue;
            }

            if (p.sourceDef?.corrode) {
              hitEnemy.corrodedTimer = 6.0;
              hitEnemy.armor = Math.round(hitEnemy.baseArmor * 0.55);
              hitEnemy.magicResist = Math.round(hitEnemy.baseMagicResist * 0.55);
            }

            this._spawnDustBurst(p.x, p.y, p.color || '#ffffff', p.isCrit ? 7 : 3, true);
            this._damageEnemy(hitEnemy, p.dmg, p.dmgType, p.sourceDef, p.isCrit, p.pen || 0, p.sourceKey);

            if (p.sourceDef?.aoe) {
              const rad = p.sourceDef.aoe * ((p.sourceKey === 'void_monolith' && p.isStar3) ? 1.5 : 1.0);
              this.rings.push({ x: p.x, y: p.y, r: 4, maxR: rad, color: p.color, life: 0.28 });
              let hitCount = 0;
              for (const sub of [...this.enemies]) {
                if (sub !== hitEnemy && sub.hp > 0 && Math.hypot(sub.x - p.x, sub.y - p.y) <= rad) {
                  this._damageEnemy(sub, p.dmg * 0.65, p.dmgType, p.sourceDef, false, p.pen || 0, p.sourceKey);
                  hitCount++;
                }
              }
              if (p.sourceKey === 'immortal_phoenix' && p.isStar3 && hitCount > 0 && this.scenario?.id !== 'glass_citadel') {
                this.tower.hp = Math.min(this.tower.maxHp, this.tower.hp + hitCount * 4);
              }
            }

            if (p.sourceDef?.pull) {
              const pullRad = (p.sourceKey === 'singularity_cannon' && p.isHeavyCataclysm) ? 84 : 58;
              for (const sub of this.enemies) {
                if (sub.hp > 0 && Math.hypot(sub.x - p.x, sub.y - p.y) <= pullRad) {
                  sub.x += (p.x - sub.x) * 0.38;
                  sub.y += (p.y - sub.y) * 0.38;
                }
              }
            }

            if (p.sourceKey === 'napalm_destroyer' && p.isStar3 && this.decals.length < 28) {
              this.decals.push({ x: p.x, y: p.y, r: 32, color: '#ff6d00', life: 4.5, maxLife: 4.5 });
            }

            if (p.sourceKey === 'beacon_light' && p.triggerNova) {
              this.rings.push({ x: p.x, y: p.y, r: 4, maxR: 42, color: '#ea80fc', life: 0.3 });
              for (const sub of [...this.enemies]) {
                if (sub.hp > 0 && Math.hypot(sub.x - p.x, sub.y - p.y) <= 42) {
                  this._damageEnemy(sub, p.dmg * 0.75, 'magic', { element: 'arcane' }, false, 0, p.sourceKey);
                }
              }
            }

            if (p.sourceKey === 'permafrost' && p.triggerFreeze) {
              hitEnemy.freezeTimer = Math.max(hitEnemy.freezeTimer || 0, 1.2);
            }

            if (p.sourceKey === 'plasma_maelstrom' && p.isStar3) {
              this.rings.push({ x: p.x, y: p.y, r: 4, maxR: 34, color: '#ff80ab', life: 0.25 });
              for (const sub of [...this.enemies]) {
                if (sub !== hitEnemy && sub.hp > 0 && Math.hypot(sub.x - p.x, sub.y - p.y) <= 34) {
                  this._damageEnemy(sub, p.dmg * 0.45, 'magic', { element: 'lightning' }, false, 0, p.sourceKey);
                }
              }
            }

            if (p.sourceDef?.knockback) {
              const vLen = Math.hypot(p.vx, p.vy) || 1;
              const kb = p.sourceDef.knockback * ((p.sourceKey === 'storm_bastion' && p.isStar3) ? 2.0 : 1.0);
              hitEnemy.x += (p.vx / vLen) * kb;
              hitEnemy.y += (p.vy / vLen) * kb;
              if (p.sourceKey === 'storm_bastion' && p.isStar3) {
                hitEnemy.freezeTimer = Math.max(hitEnemy.freezeTimer || 0, 0.8);
              }
            }

            if (p.sourceDef?.chain) {
              const maxChains = p.sourceDef.chain + ((p.sourceKey === 'thunder_reactor' && p.isStar3) ? 3 : 0);
              let prev = hitEnemy;
              const chained = new Set([hitEnemy.uid]);
              for (let c = 0; c < maxChains; c++) {
                let nextEn = null;
                let bestD = 88;
                for (const cand of this.enemies) {
                  if (cand.hp <= 0 || chained.has(cand.uid)) continue;
                  const d = Math.hypot(cand.x - prev.x, cand.y - prev.y);
                  if (d < bestD) { bestD = d; nextEn = cand; }
                }
                if (!nextEn) break;
                chained.add(nextEn.uid);
                this.beams.push({ x1: prev.x, y1: prev.y - 5, x2: nextEn.x, y2: nextEn.y - 5, color: '#4fc3f7', width: 2.0, jagged: true, life: 0.18 });
                this._damageEnemy(nextEn, p.dmg * Math.pow(0.82, c + 1), 'magic', { element: 'lightning' }, false, 0, p.sourceKey);
                prev = nextEn;
              }
            }

            if (p.bounce > 0) {
              p.bounce--;
              let nextTarget = null;
              let bestD = 115;
              for (const cand of this.enemies) {
                if (cand.hp <= 0 || p.hitSet?.has(cand.uid)) continue;
                const d = Math.hypot(cand.x - p.x, cand.y - p.y);
                if (d < bestD) { bestD = d; nextTarget = cand; }
              }
              if (nextTarget) {
                const spd = Math.hypot(p.vx, p.vy) || 240;
                const ang = Math.atan2(nextTarget.y - p.y, nextTarget.x - p.x);
                p.vx = Math.cos(ang) * spd;
                p.vy = Math.sin(ang) * spd;
                continue;
              }
            }

            if (p.pierce > 0) {
              p.pierce--;
              p.dmg *= 0.85;
              continue;
            }

            this.projectiles.splice(i, 1);
          }
        }

        _tickEffects(dt) {
          for (let i = this.rings.length - 1; i >= 0; i--) {
            const r = this.rings[i];
            if (r.maxLife == null) { r.maxLife = r.life; r.startR = r.r; }
            r.life -= dt;
            const progress = 1 - Math.max(0, r.life / r.maxLife);
            r.r = r.startR + (r.maxR - r.startR) * (1 - Math.pow(1 - progress, 2));
            if (r.life <= 0) this.rings.splice(i, 1);
          }
          for (let i = this.beams.length - 1; i >= 0; i--) {
            this.beams[i].maxLife ??= this.beams[i].life;
            this.beams[i].life -= dt;
            if (this.beams[i].life <= 0) this.beams.splice(i, 1);
          }
          for (let i = this.decals.length - 1; i >= 0; i--) {
            this.decals[i].life -= dt;
            if (this.decals[i].life <= 0) this.decals.splice(i, 1);
          }
          for (let i = this.particles.length - 1; i >= 0; i--) {
            const pt = this.particles[i];
            pt.x += pt.vx * dt;
            pt.y += pt.vy * dt;
            pt.vx *= Math.exp(-2.2 * dt);
            pt.vy += (pt.glowing ? 48 : 22) * dt;
            pt.life -= dt;
            if (pt.life <= 0) this.particles.splice(i, 1);
          }
          for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
            const ft = this.floatingTexts[i];
            ft.y -= 18 * dt;
            ft.life -= dt;
            if (ft.life <= 0) this.floatingTexts.splice(i, 1);
          }
        }

        _tickHero(dt) {
          this.hero.attackCd -= dt;
          if (this.hero.attackCd > 0) return;

          const w = this.hero.weapon;
          const aura = this._getAuraBonuses();
          const obsRange = this.state.spireSpec === 'observatory' ? 0.25 : 0;
          const range = (w.range || 175) * (1 + this.meta.range + aura.buffRange + obsRange);
          const target = this._selectTarget(0, -48, range);
          if (!target) return;

          const overloadMult = this.tower.crystalOverloadTimer > 0 ? 1.5 : 1.0;
          const rate = Formulas.calcAttackRate(w.rate, this.meta.attRate, aura.buffRate, overloadMult);
          this.hero.attackCd = 1 / rate;
          this.hero.castAnim = 0.24;

          const scenarioMult = this.scenario?.id === 'lone_spire' ? 3.0 : 1.0;
          const obsDmg = this.state.spireSpec === 'observatory' ? 0.25 : 0;
          const rawDmg = w.staffDmg * (1 + this.meta.magicDmg + aura.buffMagic + obsDmg) * overloadMult * scenarioMult;

          const bolts = (w.bolts || 1) + (this.talentBonuses.extraBolts || 0) + ((this.synergies.arcane || 0) >= 4 ? 1 : 0);
          const baseAng = Math.atan2(target.y - (-54), target.x - 9);
          this.audio?.playSfx(w.id || 'staff_exile');

          const staffSource = {
            element: w.element || 'arcane',
            aoe: w.aoe || 0,
            burn: w.burn || 0,
            chain: w.chain || 0,
            leech: (w.leech || 0) + (this.talentBonuses.staffLeech || 0)
          };

          for (let i = 0; i < bolts; i++) {
            const spread = bolts > 1 ? (i - (bolts - 1) / 2) * 0.14 : 0;
            const ang = baseAng + spread;
            this.projectiles.push({
              x: 9,
              y: -54,
              vx: Math.cos(ang) * 280,
              vy: Math.sin(ang) * 280,
              dmg: rawDmg,
              dmgType: 'magic',
              color: w.color,
              radius: w.aoe ? 4.8 : 3.6,
              life: 1.4,
              pierce: 0,
              bounce: 0,
              pen: 4,
              isCrit: false,
              sourceKey: 'staff',
              sourceDef: staffSource,
              hitSet: new Set()
            });
          }
        }

        _tickModules(dt) {
          const rng = this.rngPool.get('combat');
          const aura = this._getAuraBonuses();
          const form = Data.ORBIT_FORMATIONS.find(f => f.id === this.orbitFormation) || Data.ORBIT_FORMATIONS[0];
          const spinBoost = 1 + (this.relicBonuses?.orbitSpinMult || 0) +
            (this.scenario?.id === 'eternal_vortex' ? 1.0 : 0) +
            (this.modules.some(m => m.id === 'chronos_swarm' && (m.stars || 1) >= 3) ? 0.25 : 0) +
            (this.modules.some(m => m.id === 'time_glacier' && (m.stars || 1) >= 3) ? 0.15 : 0);

          this.orbitAngle += dt * 1.15 * form.speedMult * spinBoost;
          const overloadMult = this.tower.crystalOverloadTimer > 0 ? 1.65 : 1.0;

          const innerMods = this.modules.filter(m => m.orbitRing === 'inner');
          const outerMods = this.modules.filter(m => m.orbitRing !== 'inner');

          innerMods.forEach((m, i) => {
            const ang = -this.orbitAngle * 0.8 + (i * Math.PI * 2) / Math.max(1, innerMods.length);
            m.x = Math.cos(ang) * form.innerR;
            m.y = Math.sin(ang) * (form.innerR * 0.74) - 16;
            if (m.recoil > 0) m.recoil = Math.max(0, m.recoil - dt * 18);
          });

          outerMods.forEach((m, i) => {
            const ang = this.orbitAngle + (i * Math.PI * 2) / Math.max(1, outerMods.length);
            m.x = Math.cos(ang) * form.outerR;
            m.y = Math.sin(ang) * (form.outerR * 0.74) - 16;
            if (m.recoil > 0) m.recoil = Math.max(0, m.recoil - dt * 18);
          });

          if (form.contactDmg > 0) {
            const vortexMult = this.scenario?.id === 'eternal_vortex' ? 2.5 : 1.0;
            for (const m of this.modules) {
              for (const e of [...this.enemies]) {
                if (e.hp > 0 && Math.hypot(e.x - m.x, e.y - m.y) <= e.radius + 10) {
                  this._damageEnemy(e, form.contactDmg * vortexMult * dt * 5, 'physical', null, false, 6, m.id);
                }
              }
            }
          }

          for (const mod of this.modules) {
            const def = this._getModuleDef(mod.id);
            if (!def) continue;
            const isStar3 = mod.isEvolved && (mod.stars || 1) >= 3;

            if (def.summonRate) {
              mod.summonCd -= dt;
              if (mod.summonCd <= 0) {
                mod.summonCd = def.summonRate;
                const count = (mod.id === 'gates_of_dead' && isStar3) ? 2 : 1;
                const mult = (this.talentBonuses.summonMult || 1.0) * (mod.isMythic ? 2.0 : 1.0);
                for (let s = 0; s < count; s++) {
                  if (this.summons.length < 8) {
                    this.summons.push({
                      x: mod.x + rng.range(-8, 8),
                      y: mod.y + 8,
                      hp: 45 * mult,
                      maxHp: 45 * mult,
                      dmg: (14 + this.tower.level * 3) * mult,
                      life: 16.0,
                      attackCd: 0.4,
                      vampiric: mod.id === 'crimson_legion' && isStar3
                    });
                  }
                }
              }
            }

            if (mod.id === 'seal_of_silence' && isStar3) {
              mod.silenceCd = (mod.silenceCd || 5.0) - dt;
              if (mod.silenceCd <= 0) {
                mod.silenceCd = 5.0;
                this.rings.push({ x: mod.x, y: mod.y, r: 6, maxR: 135, color: '#7c4dff', life: 0.4 });
                for (const en of this.enemies) {
                  if (en.hp > 0 && (en.ranged || en.healer) && Math.hypot(en.x - mod.x, en.y - mod.y) <= 135) {
                    en.freezeTimer = Math.max(en.freezeTimer || 0, 2.0);
                  }
                }
              }
            }

            if (!def.baseDmg) continue;

            mod.cd -= dt;
            if (mod.cd > 0) continue;

            const range = (def.range || 150) * (1 + this.meta.range + aura.buffRange);
            const target = this._selectTarget(mod.x, mod.y, range);
            if (!target) continue;

            const starRateBonus = (mod.isEvolved && !mod.isMythic) ? (1 + ((mod.stars || 1) - 1) * 0.12) : 1.0;
            const rate = Formulas.calcAttackRate(def.rate, this.meta.attRate, aura.buffRate, overloadMult * starRateBonus);
            mod.cd = 1 / rate;
            mod.aimAngle = Math.atan2(target.y - mod.y, target.x - mod.x);
            mod.recoil = 4.5;

            const isMagic = ['fire', 'frost', 'lightning', 'void', 'arcane'].includes(def.element);
            const lvlMult = mod.isMythic ? 2.65 : (mod.isEvolved ? 1.85 * this._getStarStatMult(mod) : Formulas.getModuleLevelMultiplier(mod.level));
            const elemBonus = def.element === 'fire'
              ? (this.meta.fireBonus + ((this.synergies.fire || 0) >= 6 ? 0.45 : ((this.synergies.fire || 0) >= 2 ? 0.18 : 0)))
              : (def.element === 'frost'
                ? ((this.meta.frostBonus || 0) + ((this.synergies.frost || 0) >= 6 ? 0.45 : ((this.synergies.frost || 0) >= 2 ? 0.18 : 0)))
                : (def.element === 'lightning'
                  ? ((this.meta.lightningBonus || 0) + ((this.synergies.lightning || 0) >= 6 ? 0.45 : ((this.synergies.lightning || 0) >= 2 ? 0.18 : 0)))
                  : (def.element === 'void'
                    ? ((this.meta.voidBonus || 0) + this.talentBonuses.voidDmg + (this.state.spireSpec === 'necropolis' ? 0.25 : 0) + ((this.synergies.void || 0) >= 6 ? 0.45 : ((this.synergies.void || 0) >= 2 ? 0.20 : 0)))
                    : 0)));

            let rawDmg = def.baseDmg * lvlMult * (1 + (isMagic ? this.meta.magicDmg + aura.buffMagic : this.meta.physDmg + aura.buffDmg) + elemBonus) * overloadMult;

            if (mod.id === 'farsight_ballista' && isStar3) {
              const distRatio = Math.min(1, Math.hypot(target.x - mod.x, target.y - mod.y) / range);
              rawDmg *= (1 + distRatio * 0.60);
            }

            this.shotCounter++;
            const guaranteedStormCrit = (this.synergies.lightning || 0) >= 4 && (this.shotCounter % 5 === 0);
            const critChance = Math.min(0.80, aura.bonusCrit + (def.bonusCrit || 0));
            const isCrit = guaranteedStormCrit || rng.chance(critChance);
            const critMult = 1.65 + (this.runBuffs.critMult || 0) + (this.relicBonuses?.critMult || 0) + (this.trophyBonuses?.critMult || 0);
            if (isCrit) rawDmg *= critMult;

            if (isCrit && mod.id === 'thunder_ballista' && isStar3) {
              mod.critCount = (mod.critCount || 0) + 1;
              if (mod.critCount % 3 === 0) {
                this.rings.push({ x: target.x, y: target.y, r: 5, maxR: 48, color: '#ffe066', life: 0.35 });
                for (const near of [...this.enemies]) {
                  if (near.hp > 0 && Math.hypot(near.x - target.x, near.y - target.y) <= 48) {
                    this._damageEnemy(near, rawDmg * 0.85, 'magic', { element: 'lightning', chain: 3 }, false, 0, mod.id);
                  }
                }
              }
            }

            const sfxMap = {
              ballista: 'ballista', rapid_crossbow: 'crossbow', heavy_cannon: 'cannon',
              mortar: 'mortar', flamethrower: 'flamethrower', disc_launcher: 'disc',
              solar_prism: 'laser', lightning_totem: 'lightning', ice_obelisk: 'frost',
              void_obelisk: 'void', fire_crystal: 'fireball'
            };
            this.audio?.playSfx(sfxMap[def.id] || (isMagic ? 'magic' : 'arrow'));

            if (def.id === 'solar_prism' || def.id === 'solar_spear' || def.id === 'beacon_light' || def.id === 'eye_of_doomsday') {
              this.beams.push({ x1: mod.x, y1: mod.y, x2: target.x, y2: target.y - 6, color: def.color, width: mod.isMythic ? 3.8 : 2.2, jagged: false, life: 0.16 });
              this._damageEnemy(target, rawDmg, 'magic', def, isCrit, def.pen || 0, mod.id);
              if (mod.isMythic || (mod.id === 'solar_spear' && isStar3)) {
                for (const sub of [...this.enemies]) {
                  if (sub !== target && sub.hp > 0 && Math.hypot(sub.x - target.x, sub.y - target.y) <= 34) {
                    this._damageEnemy(sub, rawDmg * 0.75, 'magic', def, false, 0, mod.id);
                  }
                }
              }
              continue;
            }

            let pellets = def.pellets || def.burst || 1;
            if (mod.id === 'thunder_salvo' && isStar3) pellets = 4;
            if ((mod.id === 'ice_fan' || mod.id === 'dragons_breath') && isStar3) pellets = 8;
            if (mod.id === 'astral_hydra' && isStar3 || (mod.id === 'sky_arsenal' && isStar3)) pellets = 3;
            if ((mod.id === 'void_barrage' && isStar3) || (mod.id === 'phantom_reaper' && isStar3)) pellets = 2;
            if (mod.id === 'time_rift' && isStar3 && rng.chance(0.35)) pellets += 1;

            mod.shotCount = (mod.shotCount || 0) + 1;
            const isHeavyCataclysm = (mod.id === 'singularity_cannon' && isStar3 && mod.shotCount % 4 === 0) ||
              (mod.id === 'eternal_gatling' && isStar3 && mod.shotCount % 10 === 0);
            if (isHeavyCataclysm) {
              rawDmg *= (mod.id === 'singularity_cannon' ? 2.5 : 3.0);
            }

            const effectiveSourceDef = (mod.id === 'hellfire_gatling' && isStar3 && mod.shotCount % 6 === 0)
              ? Object.assign({}, def, { aoe: 28 })
              : ((mod.id === 'napalm_destroyer' && isStar3)
                ? Object.assign({}, def, { burn: (def.burn || 10) * 2 })
                : def);

            const baseAng = Math.atan2(target.y - mod.y, target.x - mod.x);
            for (let p = 0; p < pellets; p++) {
              const spread = pellets > 1 ? (p - (pellets - 1) / 2) * 0.16 : 0;
              const ang = baseAng + spread;
              this.projectiles.push({
                x: mod.x,
                y: mod.y,
                vx: Math.cos(ang) * (def.id === 'mortar' || def.id === 'cryo_artillery' ? 190 : 265),
                vy: Math.sin(ang) * (def.id === 'mortar' || def.id === 'cryo_artillery' ? 190 : 265),
                dmg: pellets > 1 && def.pellets ? rawDmg * 0.65 : rawDmg,
                dmgType: isMagic ? 'magic' : 'physical',
                color: def.color,
                radius: mod.isMythic ? 5.8 : (effectiveSourceDef.aoe ? 4.8 : 3.4),
                life: 1.45,
                pierce: ((def.pierce || 1) - 1) + (isHeavyCataclysm ? 3 : 0),
                bounce: (def.bounce || 0) + ((mod.id === 'blood_vortex' && isStar3) ? 3 : 0) + ((mod.id === 'phantom_reaper' && isStar3) ? 2 : 0),
                pen: def.pen || 0,
                isCrit: isCrit || isHeavyCataclysm,
                isStar3,
                isMythic: !!mod.isMythic,
                isHeavyCataclysm,
                triggerNova: mod.id === 'beacon_light' && isStar3 && (mod.shotCount % 4 === 0),
                triggerFreeze: mod.id === 'permafrost' && isStar3 && (mod.shotCount % 4 === 0),
                sourceKey: mod.id,
                sourceDef: effectiveSourceDef,
                hitSet: new Set()
              });
            }
          }
        }

        _spawnDustBurst(x, y, color, count = 8, glowing = false) {
          const rng = this.rngPool.get('cosmetic');
          for (let i = 0; i < count; i++) {
            if (this.particles.length >= 180) break;
            const ang = rng.range(0, Math.PI * 2);
            const spd = rng.range(18, 78);
            const life = rng.range(0.24, 0.52);
            this.particles.push({
              x,
              y,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd - 14,
              color,
              size: rng.range(1.6, 3.4),
              life,
              maxLife: life,
              glowing
            });
          }
        }

        update(dt) {
          if (this.paused || this.tower.activeChoices || this._ended) return;
          const steps = Math.max(1, Math.min(5, Math.ceil((this.speedMult || 1) * 1.35)));
          const stepDt = (dt * (this.speedMult || 1)) / steps;

          for (let s = 0; s < steps; s++) {
            if (this._ended || this.tower.activeChoices) break;
            this._stepSimulation(stepDt);
          }

          if (this._ended) return;
          const hasBoss = this.enemies.some(e => e.isBoss && e.hp > 0);
          const lowHp = this.tower.hp < this.tower.maxHp * 0.30;
          this.audio?.setCombatIntensity({ boss: hasBoss, lowHp });
        }

        _stepSimulation(dt) {
          this.timeElapsed += dt;
          this.shieldFlash = Math.max(0, (this.shieldFlash || 0) - dt);
          if (this.cameraShake > 0) this.cameraShake = Math.max(0, this.cameraShake - dt * 1.8);
          if (this.hero.castAnim > 0) this.hero.castAnim = Math.max(0, this.hero.castAnim - dt);
          if (this.tower.manualZapCd > 0) this.tower.manualZapCd = Math.max(0, this.tower.manualZapCd - dt);
          if (this.tower.crystalOverloadTimer > 0) this.tower.crystalOverloadTimer = Math.max(0, this.tower.crystalOverloadTimer - dt);
          if (this.scrapRepairCd > 0) this.scrapRepairCd = Math.max(0, this.scrapRepairCd - dt);

          if (this.activePotionTimers.berserk > 0) {
            this.activePotionTimers.berserk = Math.max(0, this.activePotionTimers.berserk - dt);
          }
          if (this.activePotionTimers.stoneskin > 0) {
            this.activePotionTimers.stoneskin = Math.max(0, this.activePotionTimers.stoneskin - dt);
            if (this.activePotionTimers.stoneskin === 0) this._recalcTowerStats();
          }

          for (const ab of this.hero.abilities) {
            if (ab.curCd > 0) ab.curCd = Math.max(0, ab.curCd - dt);
          }

          const nexusBonus = this.modules.some(m => m.id === 'arcane_nexus' && (m.stars || 1) >= 3) ? 3.0 : 0;
          const arcane6Mult = (this.synergies.arcane || 0) >= 6 ? 1.40 : 1.0;
          const etherMult = this.tower.crystalMode === 'ether' ? 1.35 : 1.0;
          const manaRegenRate = (2.4 + this.manaUpgrades.flow * 0.9 + nexusBonus) *
            (1 + (this.runBuffs.manaRegen || 0)) *
            (this.meta.manaFlowMult || 1.0) *
            etherMult *
            arcane6Mult;
          this.mana = Math.min(this.maxMana, this.mana + manaRegenRate * dt);

          if (this.tower.crystalOverloadTimer <= 0 && this.tower.crystalCharge < 100) {
            const chargeRate = (2.4 + (this.activeMeal?.id === 'moon_milk' ? 0.6 : 0)) *
              (this.talentBonuses.crystalChargeMult || 1.0) *
              (1 + (this.relicBonuses?.crystalChargeBonus || 0)) *
              (this.state.spireSpec === 'observatory' ? 1.2 : 1.0);
            this.tower.crystalCharge = Math.min(100, this.tower.crystalCharge + chargeRate * dt);
          }
          if (this.tower.crystalMode === 'attack') {
            this.tower.crystalAutoZapCd -= dt;
            if (this.tower.crystalAutoZapCd <= 0) {
              const target = this._selectTarget(0, -48, 175);
              if (target) {
                this.tower.crystalAutoZapCd = 2.2;
                const scenarioMult = this.scenario?.id === 'lone_spire' ? 3.0 : 1.0;
                const dmg = (12 + this.tower.level * 3.2) * this.meta.crystalPowerMult * scenarioMult;
                this.beams.push({ x1: 0, y1: -56, x2: target.x, y2: target.y - 6, color: '#e040fb', width: 2.0, jagged: true, life: 0.16 });
                this._damageEnemy(target, dmg, 'magic', { element: 'lightning' }, false, 5, 'crystal');
                this.tower.crystalCharge = Math.min(100, this.tower.crystalCharge + 2.5);
              } else {
                this.tower.crystalAutoZapCd = 0.4;
              }
            }
          }

          if (this.scenario?.id !== 'glass_citadel' && this.tower.regen > 0 && this.tower.hp < this.tower.maxHp) {
            this.tower.hp = Math.min(this.tower.maxHp, this.tower.hp + this.tower.regen * dt);
          }
          if (this.tower.maxShield > 0) {
            if (this.tower.shieldRegenDelay > 0) {
              this.tower.shieldRegenDelay = Math.max(0, this.tower.shieldRegenDelay - dt);
            } else if (this.tower.shield < this.tower.maxShield) {
              const defMult = this.tower.crystalMode === 'defense' ? 2.0 : 1.0;
              const glassMult = this.scenario?.id === 'glass_citadel' ? 2.2 : 1.0;
              const shRate = (4.5 + this.tower.maxShield * 0.05) * defMult * glassMult;
              this.tower.shield = Math.min(this.tower.maxShield, this.tower.shield + shRate * dt);
            }
          }

          if (this.state.spireSpec === 'necropolis') {
            this.resonanceTimers.necropolis -= dt;
            if (this.resonanceTimers.necropolis <= 0) {
              this.resonanceTimers.necropolis = 11.0;
              if (this.summons.length < 8) {
                const mult = this.talentBonuses.summonMult || 1.0;
                this.summons.push({
                  x: 16, y: 14, hp: 50 * mult, maxHp: 50 * mult,
                  dmg: (15 + this.tower.level * 3) * mult, life: 16.0, attackCd: 0.3, vampiric: false
                });
              }
            }
          }

          if ((this.synergies.fire || 0) >= 4) {
            this.resonanceTimers.fire -= dt;
            if (this.resonanceTimers.fire <= 0) {
              this.resonanceTimers.fire = 6.0;
              this.rings.push({ x: 0, y: 0, r: 22, maxR: 105, color: '#ff5722', life: 0.38 });
              for (const e of [...this.enemies]) {
                if (e.hp > 0 && Math.hypot(e.x, e.y) <= 105) {
                  e.burnTimer = Math.max(e.burnTimer || 0, 3.5);
                  e.burnDps = Math.max(e.burnDps || 0, 8 + this.tower.level * 2);
                  this._damageEnemy(e, 14 + this.tower.level * 3, 'magic', { element: 'fire' }, false, 0, 'reactions');
                }
              }
            }
          }

          if ((this.synergies.frost || 0) >= 4) {
            this.resonanceTimers.frost -= dt;
            if (this.resonanceTimers.frost <= 0) {
              this.resonanceTimers.frost = 7.0;
              this.rings.push({ x: 0, y: 0, r: 18, maxR: 140, color: '#4dd0e1', life: 0.42 });
              for (const e of this.enemies) {
                if (e.hp > 0 && Math.hypot(e.x, e.y) <= 140) {
                  e.freezeTimer = Math.max(e.freezeTimer || 0, 1.5);
                  e.chillTimer = Math.max(e.chillTimer || 0, 3.5);
                  e.chillAmount = Math.max(e.chillAmount || 0, 0.35);
                }
              }
            }
          }

          if (this.weather.id === 'storm') {
            this.weather.strikeCd = (this.weather.strikeCd ?? 3.0) - dt;
            if (this.weather.strikeCd <= 0) {
              this.weather.strikeCd = 3.0;
              const live = this.enemies.filter(e => e.hp > 0);
              if (live.length > 0) {
                const target = this.rngPool.get('combat').pick(live);
                this.beams.push({ x1: target.x + 12, y1: -165, x2: target.x, y2: target.y - 6, color: '#ffd54f', width: 2.4, jagged: true, life: 0.2 });
                this.audio?.playSfx('weather_thunder');
                this._damageEnemy(target, 18 + this.tower.level * 4, 'magic', { element: 'lightning' }, false, 5, 'reactions');
              }
            }
          }

          const docs = this.state.doctrines || {};
          if (docs.autoVortex && this.scenario?.id !== 'eternal_vortex') {
            const closeCount = this.enemies.filter(e => e.hp > 0 && Math.hypot(e.x, e.y) <= 68).length;
            if (closeCount >= 3 && this.orbitFormation !== 'vortex') {
              this.orbitFormation = 'vortex';
            } else if (closeCount === 0 && this.orbitFormation === 'vortex') {
              this.orbitFormation = 'defense';
            }
          }
          if (docs.autoShieldCrystal && this.scenario?.id !== 'glass_citadel') {
            const hpRatio = this.tower.hp / Math.max(1, this.tower.maxHp);
            if (hpRatio < 0.40 && this.tower.crystalMode !== 'defense') {
              this.tower.crystalMode = 'defense';
              this._recalcTowerStats();
            } else if (hpRatio > 0.65 && this.tower.crystalMode === 'defense') {
              this.tower.crystalMode = 'attack';
              this._recalcTowerStats();
            }
          }
          if (docs.autoOverloadBoss && this.tower.crystalCharge >= 100) {
            if (this.enemies.some(e => e.hp > 0 && (e.isBoss || e.eliteAffix))) {
              this.triggerCrystalOverload();
            }
          }

          for (let i = this.arenaTraps.length - 1; i >= 0; i--) {
            const tr = this.arenaTraps[i];
            tr.life -= dt;
            tr.pulseCd -= dt;
            if (tr.life <= 0) {
              this.arenaTraps.splice(i, 1);
              continue;
            }
            if (tr.pulseCd <= 0) {
              const inRange = this.enemies.filter(e => e.hp > 0 && Math.hypot(e.x - tr.x, e.y - tr.y) <= tr.radius);
              if (tr.id === 'fire_mine') {
                if (inRange.length > 0) {
                  this.rings.push({ x: tr.x, y: tr.y, r: 4, maxR: tr.radius * 1.35, color: '#ff5722', life: 0.35 });
                  this.audio?.playSfx('fireball');
                  for (const e of inRange) {
                    e.burnTimer = Math.max(e.burnTimer || 0, 4.0);
                    e.burnDps = Math.max(e.burnDps || 0, 8 + this.tower.level * 2);
                    this._damageEnemy(e, (28 + this.tower.level * 6) * (1 + this.meta.magicDmg), 'magic', { element: 'fire' }, false, 5, 'staff');
                  }
                  this.arenaTraps.splice(i, 1);
                } else {
                  tr.pulseCd = 0.2;
                }
              } else if (tr.id === 'frost_ward') {
                tr.pulseCd = 0.85;
                for (const e of inRange) {
                  e.chillTimer = Math.max(e.chillTimer || 0, 2.2);
                  e.chillAmount = Math.max(e.chillAmount || 0, 0.40);
                  this._damageEnemy(e, 7 + this.tower.level * 1.5, 'magic', { element: 'frost' }, false, 0, 'staff');
                }
              } else if (tr.id === 'void_snare') {
                tr.pulseCd = 0.75;
                for (const e of inRange) {
                  e.x += (tr.x - e.x) * 0.35;
                  e.y += (tr.y - e.y) * 0.35;
                  this._damageEnemy(e, 9 + this.tower.level * 2, 'magic', { element: 'void' }, false, 0, 'staff');
                }
              }
            }
          }

          for (let i = this.tacticalOrbs.length - 1; i >= 0; i--) {
            const orb = this.tacticalOrbs[i];
            orb.bob += dt * 4.5;
            orb.life -= dt;
            if (orb.life <= 0) this.tacticalOrbs.splice(i, 1);
          }

          if (this.activeAnomaly) {
            this.activeAnomaly.pulsePhase += dt * 4.2;
            if (this.activeAnomaly.channeling) {
              this.activeAnomaly.channelRemaining -= dt;
              if (this.activeAnomaly.channelRemaining <= 0) {
                const anom = this.activeAnomaly;
                this.activeAnomaly = null;
                this.familiar.assignedAnomaly = false;
                this.rings.push({ x: anom.x, y: anom.y, r: 8, maxR: 72, color: '#ffd740', life: 0.5 });
                this.audio?.playSfx('fusion');
                if (anom.rewardType === 'shards') {
                  this.runStats.shardsEarned += 4;
                  this.runStats.goldEarned += 25;
                  this.floatingTexts.push({ x: anom.x, y: anom.y - 18, text: '🔮 +4 Осколка +25🪙!', color: '#c678ff', life: 1.4 });
                } else if (anom.rewardType === 'level') {
                  this.tower.level++;
                  this.tower.xpToNext = Formulas.calcXpToNext(this.tower.level);
                  this.tower.pendingLevelUps++;
                  this.floatingTexts.push({ x: anom.x, y: anom.y - 18, text: '⬆️ +1 Уровень Цитадели!', color: '#ffd740', life: 1.4 });
                  if (!this.tower.activeChoices) this._openNextLevelUpDraft();
                } else {
                  this.mana = this.maxMana;
                  this.tower.crystalCharge = 100;
                  this.runStats.scrap += 30;
                  this.floatingTexts.push({ x: anom.x, y: anom.y - 18, text: '💎 100% Кристалл +30🔧!', color: '#4dd0e1', life: 1.4 });
                }
              }
            }
          }

          {
            if (this.spawnQueue.length > 0) {
              this.spawnTimer -= dt;
              if (this.spawnTimer <= 0) {
                const next = this.spawnQueue.shift();
                this._spawnEnemy(next.archetype, this.wave, next.isBoss, next.bossIndex);
                this.spawnTimer = next.isBoss ? 1.1 : Math.max(0.28, 0.72 - this.wave * 0.006);
              }
            } else if (!this.sandboxMode && this.enemies.length === 0) {
              if (this.scenario && this.wave >= this.scenario.targetWave) {
                this._finishBattle(true);
                return;
              }
              if (this.mode === 'standard' && this.wave >= 50) {
                this._finishBattle(true);
                return;
              }
              if (this.mode === 'caravan_defense' && this.wave >= 15) {
                this._finishBattle(true);
                return;
              }
              this.wave++;
              if (this.wave > (this.state.stats.bestWave || 1)) {
                this.state.stats.bestWave = this.wave;
              }
              if (this.mode === 'endless' && this.wave > (this.state.bestEndlessWave || 1)) {
                this.state.bestEndlessWave = this.wave;
              }
              if (this.mode === 'daily' && this.dailyInfo && this.wave > (this.state.dailyRecord?.bestWave || 0)) {
                this.state.dailyRecord = { dateKey: this.dailyInfo.dateKey, bestWave: this.wave };
              }
              if (this.wave >= this.nextAnomalyWave && !this.activeAnomaly) {
                this.nextAnomalyWave = this.wave + 8;
                const rng = this.rngPool.get('combat');
                const aAng = rng.range(0, Math.PI * 2);
                const types = [
                  { name: 'Разлом Осколков', icon: '🔮', color: '#c678ff', rewardType: 'shards' },
                  { name: 'Алтарь Мудрости', icon: '📖', color: '#ffd740', rewardType: 'level' },
                  { name: 'Источник Эфира', icon: '💎', color: '#4dd0e1', rewardType: 'ether' }
                ];
                const chosen = rng.pick(types);
                this.activeAnomaly = {
                  ...chosen,
                  x: Math.cos(aAng) * 115,
                  y: Math.sin(aAng) * 84 + 6,
                  pulsePhase: 0,
                  channeling: false,
                  channelRemaining: 12.0
                };
                this.notify(`${chosen.icon} На арене появилась аномалия «${chosen.name}»! Нажмите на неё для активации.`);
              }
              this._prepareWave(this.wave);
            }
          }

          this._tickHero(dt);
          this._tickModules(dt);
          this._tickFamiliar(dt);
          this._tickSummons(dt);
          this._tickEnemies(dt);
          if (this._ended) return;
          this._tickProjectiles(dt);
          this._tickEffects(dt);
        }

        _prepareWave(waveNum) {
          this.waveState = 'fighting';
          const rng = this.rngPool.get('combat');
          const siegeMult = this.scenario?.id === 'inquisition_siege' ? 1.35 : 1.0;
          let budget = Math.round(Formulas.calcWaveBudget(waveNum) * (this.ritualMods.budgetMult || 1) * siegeMult);

          const bossPeriod = this.scenario?.id === 'twilight_ascension' ? 5 : 10;
          const isBossWave = waveNum % bossPeriod === 0;
          if (isBossWave) {
            const bossIdx = Math.min(5, Math.max(1, Math.floor((waveNum - 1) / bossPeriod) % 5 + 1));
            const bossName = this.biome.bosses[bossIdx - 1] || 'Верховный Инквизитор';
            this.spawnQueue.push({
              archetype: {
                id: `boss_${this.biomeId}_${bossIdx}`,
                name: bossName,
                icon: '👑',
                hp: 155 + bossIdx * 42,
                dmg: 13 + bossIdx * 3,
                speed: 14,
                xp: 45 + bossIdx * 12,
                armor: 10 + bossIdx * 3,
                magicResist: 12 + bossIdx * 2,
                color: '#ff4d6d',
                mat: 'armor'
              },
              isBoss: true,
              bossIndex: bossIdx
            });
          }

          const pool = [...Data.ENEMY_TYPES];
          if (waveNum >= 6 || this.biomeId >= 7 || this.scenario?.id === 'inquisition_siege') {
            pool.push(...Data.SIEGE_ENEMY_TYPES);
            if (this.scenario?.id === 'inquisition_siege') {
              pool.push(...Data.SIEGE_ENEMY_TYPES);
            }
          }

          let safety = 0;
          while (budget > 0 && safety < 90) {
            safety++;
            const affordable = pool.filter(e => e.cost <= budget);
            if (!affordable.length) break;
            const pick = rng.pick(affordable);
            budget -= pick.cost;
            this.spawnQueue.push({ archetype: pick, isBoss: false, bossIndex: 0 });
          }
          this.spawnTimer = 0.45;
        }

        _spawnEnemy(archetype, waveNum, isBoss = false, bossIndex = 0) {
          const rng = this.rngPool.get('combat');
          const ang = rng.range(0, Math.PI * 2);
          const x = Math.cos(ang) * 224;
          const y = Math.sin(ang) * 166 + 8;

          const ironMarch = this.dailyMutators.some(m => m.id === 'mut_iron_march');
          let maxHp = Formulas.calcEnemyHp(archetype.hp, waveNum, this.biomeId, isBoss);
          if (isBoss) maxHp = Math.round(maxHp * (this.ritualMods.bossHpMult || 1));
          if (ironMarch) maxHp = Math.round(maxHp * 1.18);

          let dmg = Math.round(Formulas.calcEnemyDamage(archetype.dmg, waveNum, this.biomeId) * (this.ritualMods.enemyDmgMult || 1));
          let speed = archetype.speed * (this.ritualMods.enemySpeedMult || 1) * (this.weather.id === 'blizzard' ? 0.88 : 1.0);

          const armorMult = this.scenario?.id === 'unstable_alchemy' ? 2.0 : 1.0;
          let baseArmor = Math.round((archetype.armor || 0) * armorMult);
          const baseMagicResist = Math.round((archetype.magicResist || 0) * armorMult);

          let eliteAffix = null;
          const eliteChance = this.scenario?.id === 'twilight_ascension' ? 0.25 : (waveNum >= 4 ? 0.09 : 0);
          if (!isBoss && rng.chance(eliteChance)) {
            const affixes = [
              { id: 'mirror_barrier', name: 'Зеркальный барьер', color: '#4dd0e1' },
              { id: 'haste_aura', name: 'Аура натиска', color: '#ffd54f' },
              { id: 'iron_bulwark', name: 'Железный бастион', color: '#b0bec5' }
            ];
            eliteAffix = rng.pick(affixes);
            maxHp = Math.round(maxHp * 1.45);
            if (eliteAffix.id === 'iron_bulwark') baseArmor += 12;
          }

          const effRange = (archetype.ranged && this.weather.id === 'fog')
            ? Math.round((archetype.range || 130) * 0.8)
            : (archetype.range || 115);

          const enemy = {
            uid: 'en_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
            id: archetype.id,
            name: archetype.name,
            icon: archetype.icon,
            x,
            y,
            hp: maxHp,
            maxHp,
            dmg,
            speed,
            xp: Math.round((archetype.xp || 4) * (ironMarch ? 1.3 : 1.0)),
            armor: baseArmor,
            baseArmor,
            magicResist: baseMagicResist,
            baseMagicResist,
            dmgType: archetype.dmgType || 'physical',
            ranged: !!archetype.ranged,
            healer: !!archetype.healer,
            auraShield: !!archetype.auraShield,
            flying: !!archetype.flying,
            range: effRange,
            color: archetype.color || '#90a4ae',
            mat: archetype.mat || 'flesh',
            radius: isBoss ? 14 : (eliteAffix ? 9.5 : 7.5),
            isBoss,
            bossIndex,
            eliteAffix,
            attackCd: 0.7,
            healCd: 2.0,
            stepPhase: rng.range(0, 6),
            hitFlash: 0,
            burnTimer: 0,
            burnDps: 0,
            chillTimer: 0,
            chillAmount: 0,
            freezeTimer: 0,
            shockTimer: 0,
            voidPrimeTimer: 0,
            vulnMarkTimer: 0,
            corrodedTimer: 0,
            mirrorCd: 0
          };

          this.enemies.push(enemy);
          if (isBoss) {
            this.bossActive = true;
            this.audio?.playSfx('boss_horn');
            this.notify(`👑 Внимание! Наступает босс: ${archetype.name}!`);
          }
        }

        _damageEnemy(enemy, rawDmg, dmgType = 'physical', sourceDef = null, isCrit = false, pen = 0, sourceKey = 'staff') {
          if (this._ended || !enemy || enemy.hp <= 0 || enemy._dead) return 0;

          let dmg = rawDmg;

          if (!enemy.auraShield) {
            for (const other of this.enemies) {
              if (other !== enemy && other.hp > 0 && other.auraShield && Math.hypot(other.x - enemy.x, other.y - enemy.y) <= 68) {
                dmg *= 0.80;
                break;
              }
            }
          }

          if (enemy.vulnMarkTimer > 0) dmg *= 1.20;

          if (sourceKey === 'cryo_artillery' && (enemy.chillTimer > 0 || enemy.freezeTimer > 0) &&
            this.modules.some(m => m.id === 'cryo_artillery' && (m.stars || 1) >= 3)) {
            dmg *= 1.40;
          }

          if (sourceKey === 'titan_breaker' && (enemy.isBoss || enemy.eliteAffix) &&
            this.modules.some(m => m.id === 'titan_breaker' && (m.stars || 1) >= 3)) {
            dmg *= 1.75;
          }

          if (sourceDef?.element === 'fire' && this.weather.id === 'ashfall') dmg *= 1.20;
          if (sourceDef?.element === 'frost' && this.weather.id === 'blizzard') dmg *= 1.15;
          if (sourceDef?.element === 'lightning' && this.weather.id === 'storm') dmg *= 1.15;

          const finalDmg = Math.max(0.5, Formulas.calcDamage(dmg, enemy.armor, pen, enemy.magicResist, dmgType));
          enemy.hp -= finalDmg;
          enemy.hitFlash = 0.1;

          if (sourceKey === 'staff' || sourceKey === 'crystal' || sourceKey === 'chaos' || sourceKey === 'reactions') {
            this.damageBreakdown[sourceKey] = (this.damageBreakdown[sourceKey] || 0) + finalDmg;
          } else {
            this.damageBreakdown.modules[sourceKey] = (this.damageBreakdown.modules[sourceKey] || 0) + finalDmg;
          }

          if (sourceDef?.leech && finalDmg > 0) {
            const leechMult = (sourceKey === 'vampire_fang' && Math.hypot(enemy.x, enemy.y) <= 75 &&
              this.modules.some(m => m.id === 'vampire_fang' && (m.stars || 1) >= 3)) ? 2.0 : 1.0;
            const healAmt = Math.min(8, finalDmg * sourceDef.leech * 0.08 * leechMult);
            if (this.scenario?.id !== 'glass_citadel') {
              const overheal = Math.max(0, (this.tower.hp + healAmt) - this.tower.maxHp);
              this.tower.hp = Math.min(this.tower.maxHp, this.tower.hp + healAmt);
              if (overheal > 0 && this.tower.maxShield > 0 &&
                this.modules.some(m => m.id === 'living_heart' && (m.stars || 1) >= 3)) {
                this.tower.shield = Math.min(this.tower.maxShield, this.tower.shield + overheal);
              }
            }
          }

          const elem = sourceDef?.element;
          if (elem && enemy.hp > 0) {
            const aura = this._getAuraBonuses();
            const rxMult = (1 + aura.buffReaction) * (this.scenario?.id === 'unstable_alchemy' ? 2.0 : 1.0);

            if (elem === 'fire') {
              if (enemy.chillTimer > 0) {
                enemy.chillTimer = 0;
                this._triggerElementalReaction(enemy, 'thermal_shock', finalDmg * rxMult);
              } else if (enemy.shockTimer > 0) {
                enemy.shockTimer = 0;
                this._triggerElementalReaction(enemy, 'plasma_vortex', finalDmg * rxMult);
              } else {
                enemy.burnTimer = Math.max(enemy.burnTimer || 0, 3.5);
                enemy.burnDps = Math.max(enemy.burnDps || 0, (sourceDef.burn || 5) * (1 + this.meta.magicDmg));
              }
            } else if (elem === 'frost') {
              if (enemy.burnTimer > 0) {
                enemy.burnTimer = 0;
                this._triggerElementalReaction(enemy, 'thermal_shock', finalDmg * rxMult);
              } else if (enemy.shockTimer > 0) {
                enemy.shockTimer = 0;
                this._triggerElementalReaction(enemy, 'superconduct', finalDmg * rxMult);
              } else {
                enemy.chillTimer = Math.max(enemy.chillTimer || 0, 3.2);
                enemy.chillAmount = Math.max(enemy.chillAmount || 0, sourceDef.chill || 0.25);
              }
            } else if (elem === 'lightning') {
              if (enemy.chillTimer > 0) {
                enemy.chillTimer = 0;
                this._triggerElementalReaction(enemy, 'superconduct', finalDmg * rxMult);
              } else if (enemy.burnTimer > 0) {
                enemy.burnTimer = 0;
                this._triggerElementalReaction(enemy, 'plasma_vortex', finalDmg * rxMult);
              } else {
                enemy.shockTimer = 3.0;
              }
            } else if (elem === 'void' || elem === 'arcane') {
              if (enemy.voidPrimeTimer > 0 && enemy.voidPrimeElem !== elem) {
                enemy.voidPrimeTimer = 0;
                this._triggerElementalReaction(enemy, 'gravity_collapse', finalDmg * rxMult);
              } else {
                enemy.voidPrimeTimer = 3.0;
                enemy.voidPrimeElem = elem;
              }
            }
          }

          if (isCrit && this.floatingTexts.length < 30) {
            this.floatingTexts.push({ x: enemy.x, y: enemy.y - 12, text: `💥${Math.round(finalDmg)}`, color: '#ffd740', life: 0.75 });
          }

          if (enemy.hp > 0 && !enemy.isBoss && enemy.hp / enemy.maxHp < 0.15 &&
            this.modules.some(m => m.id === 'abyss_heart' && (m.stars || 1) >= 3)) {
            enemy.hp = 0;
          }

          if (enemy.hp <= 0) {
            this._onEnemyKilled(enemy);
          } else if (sourceKey !== 'reactions') {
            this.audio?.playSfx(enemy.mat === 'armor' ? 'hit_armor' : (enemy.mat === 'wood' ? 'hit_wood' : 'hit_flesh'));
          }

          return finalDmg;
        }

        _triggerElementalReaction(enemy, reactionId, bonusPower) {
          this.state.stats.reactionsTriggered = (this.state.stats.reactionsTriggered || 0) + 1;
          this.reactionCounts[reactionId] = (this.reactionCounts[reactionId] || 0) + 1;

          if (reactionId === 'thermal_shock') {
            const extra = Math.min(enemy.isBoss ? 140 : 90, enemy.maxHp * 0.12 + bonusPower * 0.65);
            enemy.hp -= extra;
            enemy.freezeTimer = Math.max(enemy.freezeTimer || 0, 1.0);
            this.damageBreakdown.reactions += extra;
            this.rings.push({ x: enemy.x, y: enemy.y, r: 4, maxR: 30, color: '#ff8a65', life: 0.28 });
            this.floatingTexts.push({ x: enemy.x, y: enemy.y - 14, text: '💥 Термошок!', color: '#ffab40', life: 0.85 });
            this.audio?.playSfx('reaction_thermal');
          } else if (reactionId === 'superconduct') {
            enemy.corrodedTimer = 5.0;
            enemy.armor = Math.round(enemy.baseArmor * 0.6);
            enemy.magicResist = Math.round(enemy.baseMagicResist * 0.6);
            this.rings.push({ x: enemy.x, y: enemy.y, r: 4, maxR: 32, color: '#4fc3f7', life: 0.28 });
            this.floatingTexts.push({ x: enemy.x, y: enemy.y - 14, text: '⚡ Сверхпроводник!', color: '#80d8ff', life: 0.85 });
            this.audio?.playSfx('reaction_superconduct');
          } else if (reactionId === 'plasma_vortex') {
            const aoedmg = 12 + bonusPower * 0.55;
            this.rings.push({ x: enemy.x, y: enemy.y, r: 4, maxR: 38, color: '#ff80ab', life: 0.32 });
            this.floatingTexts.push({ x: enemy.x, y: enemy.y - 14, text: '🌪️ Плазма!', color: '#ff80ab', life: 0.85 });
            this.audio?.playSfx('reaction_plasma');
            for (const sub of [...this.enemies]) {
              if (sub.hp > 0 && Math.hypot(sub.x - enemy.x, sub.y - enemy.y) <= 38) {
                sub.hp -= aoedmg;
                sub.burnTimer = Math.max(sub.burnTimer || 0, 2.5);
                this.damageBreakdown.reactions += aoedmg;
                if (sub !== enemy && sub.hp <= 0) this._onEnemyKilled(sub);
              }
            }
          } else if (reactionId === 'gravity_collapse') {
            const aoedmg = 14 + bonusPower * 0.6;
            this.rings.push({ x: enemy.x, y: enemy.y, r: 28, maxR: 4, color: '#ce93d8', life: 0.34 });
            this.floatingTexts.push({ x: enemy.x, y: enemy.y - 14, text: '🕳️ Коллапс!', color: '#ea80fc', life: 0.85 });
            this.audio?.playSfx('reaction_collapse');
            for (const sub of [...this.enemies]) {
              if (sub.hp > 0 && Math.hypot(sub.x - enemy.x, sub.y - enemy.y) <= 46) {
                sub.x += (enemy.x - sub.x) * 0.42;
                sub.y += (enemy.y - sub.y) * 0.42;
                sub.hp -= aoedmg;
                this.damageBreakdown.reactions += aoedmg;
                if (sub !== enemy && sub.hp <= 0) this._onEnemyKilled(sub);
              }
            }
          }
        }

        _onEnemyKilled(enemy) {
          if (!enemy || enemy._dead) return;
          enemy._dead = true;
          enemy.hp = 0;

          const idx = this.enemies.indexOf(enemy);
          if (idx >= 0) this.enemies.splice(idx, 1);

          this._spawnDustBurst(enemy.x, enemy.y, enemy.color, enemy.isBoss ? 28 : 9, enemy.isBoss);
          if (enemy.isBoss) {
            this.rings.push({ x: enemy.x, y: enemy.y, r: 8, maxR: 70, color: '#ffd740', life: .58 });
            this.rings.push({ x: enemy.x, y: enemy.y, r: 5, maxR: 46, color: enemy.color, life: .38 });
          }
          this.runStats.kills++;
          this.state.stats.totalKills = (this.state.stats.totalKills || 0) + 1;

          const xpGain = Math.max(1, Math.round(enemy.xp * (1 + this.meta.xpGain)));
          this.tower.xp += xpGain;
          while (this.tower.xp >= this.tower.xpToNext) {
            this.tower.xp -= this.tower.xpToNext;
            this.tower.level++;
            this.tower.xpToNext = Formulas.calcXpToNext(this.tower.level);
            this.tower.pendingLevelUps++;
          }
          if (this.tower.pendingLevelUps > 0 && !this.tower.activeChoices) {
            this._openNextLevelUpDraft();
          }

          const rng = this.rngPool.get('loot');
          const watchTreasury3 = this.modules.some(m => m.id === 'watch_treasury' && (m.stars || 1) >= 3);
          const scrapMult = (this.scenario?.id === 'inquisition_siege' ? 1.6 : 1.0) *
            (this.dailyMutators.some(m => m.id === 'mut_gold_rush') ? 1.25 : 1.0);
          const scrapGain = Math.round((rng.int(1, 3) + (watchTreasury3 ? 2 : 0)) * scrapMult);
          this.runStats.scrap += scrapGain;

          if (this.talentBonuses.killMana > 0) {
            this.mana = Math.min(this.maxMana, this.mana + this.talentBonuses.killMana);
          }

          if ((this.synergies.void || 0) >= 4) {
            if (this.tower.maxShield > 0) {
              this.tower.shield = Math.min(this.tower.maxShield, this.tower.shield + this.tower.maxShield * 0.02);
            }
            if (this.scenario?.id !== 'glass_citadel') {
              this.tower.hp = Math.min(this.tower.maxHp, this.tower.hp + this.tower.maxHp * 0.02);
            }
          }

          const aura = this._getAuraBonuses();
          const goldChance = Math.min(0.65, aura.bonusGold * (watchTreasury3 ? 2.0 : 1.0));
          if (rng.chance(goldChance)) {
            const gAmt = Math.max(1, Math.round(1 * (this.ritualMods.goldMult || 1)));
            this.runStats.goldEarned += gAmt;
            this.audio?.playSfx('coin');
            this.floatingTexts.push({ x: enemy.x, y: enemy.y - 8, text: `+${gAmt}🪙`, color: '#f4c150', life: 0.85 });
          }

          const orbChance = Math.min(0.35, 0.065 * (this.meta.orbLuckMult || 1.0));
          if (this.tacticalOrbs.length < 5 && rng.chance(orbChance)) {
            const orbTypes = [
              { type: 'mana', icon: '💧', color: '#4da6ff' },
              { type: 'repair', icon: '💚', color: '#4cd97b' },
              { type: 'fury', icon: '💎', color: '#ff4081' },
              { type: 'scrap', icon: '🔧', color: '#ffd54f' }
            ];
            const pickedOrb = rng.pick(orbTypes);
            this.tacticalOrbs.push({
              ...pickedOrb,
              x: enemy.x,
              y: enemy.y,
              bob: 0,
              life: 16.0
            });
          }

          if (enemy.isBoss) {
            this.bossActive = false;
            this.runStats.bossKills++;
            this.state.stats.bossesDefeated = (this.state.stats.bossesDefeated || 0) + 1;
            const trophyKey = `${this.biomeId}_${enemy.bossIndex || 1}`;
            if (!this.state.defeatedBosses.includes(trophyKey)) {
              this.state.defeatedBosses.push(trophyKey);
            }
            const bossGold = Math.round(Formulas.calcBossGold(enemy.bossIndex || 1, this.biomeId) * (this.ritualMods.bossRewardMult || 1));
            const bossShards = Math.max(2, Math.round((2 + Math.floor(this.biomeId * 0.5)) * (this.ritualMods.shardMult || 1)));
            this.runStats.goldEarned += bossGold;
            this.runStats.shardsEarned += bossShards;
            this.audio?.playSfx('levelup');
            this.notify(`🏆 Босс «${enemy.name}» повержен! +${bossGold}🪙 и +${bossShards}🔮!`);
          }
        }

        _damageTower(rawDmg, dmgType = 'physical', attacker = null) {
          if (this._ended) return;
          const mitigated = Math.max(1, Formulas.calcDamage(rawDmg, this.tower.armor, 0, this.tower.magicResist, dmgType));
          let remaining = mitigated;

          if (this.tower.shield > 0) {
            this.tower.shieldRegenDelay = 3.2;
            const absorbed = Math.min(this.tower.shield, remaining);
            this.tower.shield -= absorbed;
            remaining -= absorbed;
            this.audio?.playSfx('shield_block');
            this.shieldFlash = 0.24;
            this.rings.push({ x: 0, y: -14, r: 24, maxR: 40, color: '#80deea', life: .24 });

            if (this.modules.some(m => m.id === 'mirror_bastion' && (m.stars || 1) >= 3)) {
              this.rings.push({ x: 0, y: 0, r: 16, maxR: 85, color: '#64ffda', life: 0.3 });
              for (const e of [...this.enemies]) {
                if (e.hp > 0 && Math.hypot(e.x, e.y) <= 85) {
                  this._damageEnemy(e, 16 + this.tower.level * 3, 'magic', { element: 'arcane' }, false, 0, 'mirror_bastion');
                }
              }
            }
          }

          if (remaining > 0) {
            this.tower.hp = Math.max(0, this.tower.hp - remaining);
            this.cameraShake = Math.max(this.cameraShake, 0.16);
            this.audio?.playSfx('tower_hit');
          }

          if (attacker && attacker.hp > 0) {
            const thornsDmg = (this.tower.thorns || 0) + mitigated * (this.tower.reflectPct || 0);
            if (thornsDmg > 0) {
              this._damageEnemy(attacker, thornsDmg, 'physical', null, false, 8, 'chaos');
            }
          }

          if (this.tower.hp <= 0) {
            this._finishBattle(false);
          }
        }

        _collectTacticalOrb(index) {
          const orb = this.tacticalOrbs[index];
          if (!orb) return;
          this.tacticalOrbs.splice(index, 1);
          this.audio?.playSfx('orb_pickup');
          this._spawnDustBurst(orb.x, orb.y, orb.color, 10, true);

          if (orb.type === 'mana') {
            this.mana = Math.min(this.maxMana, this.mana + 30);
            this.floatingTexts.push({ x: orb.x, y: orb.y - 10, text: '+30💧', color: '#4da6ff', life: 0.9 });
          } else if (orb.type === 'repair') {
            if (this.scenario?.id === 'glass_citadel') {
              this.tower.shield = Math.min(this.tower.maxShield, this.tower.shield + 35);
              this.floatingTexts.push({ x: orb.x, y: orb.y - 10, text: '+35🛡️', color: '#45b8e6', life: 0.9 });
            } else {
              const heal = Math.round(this.tower.maxHp * 0.15);
              this.tower.hp = Math.min(this.tower.maxHp, this.tower.hp + heal);
              this.floatingTexts.push({ x: orb.x, y: orb.y - 10, text: `+${heal}❤️`, color: '#4cd97b', life: 0.9 });
            }
          } else if (orb.type === 'fury') {
            this.tower.crystalCharge = Math.min(100, this.tower.crystalCharge + 40);
            this.floatingTexts.push({ x: orb.x, y: orb.y - 10, text: '+40%💎', color: '#ff4081', life: 0.9 });
          } else if (orb.type === 'scrap') {
            this.runStats.scrap += 12;
            this.floatingTexts.push({ x: orb.x, y: orb.y - 10, text: '+12🔧', color: '#ffd54f', life: 0.9 });
          }
        }

        _openNextLevelUpDraft() {
          if (this.tower.pendingLevelUps <= 0 || this.tower.activeChoices) return;
          const choices = this._generateLevelUpCards();
          if (!choices.length) { this.tower.pendingLevelUps = 0; return; }
          this.tower.activeChoices = choices;
          this.audio?.playSfx('levelup');
        }

        _generateLevelUpCards() {
          const rng = this.rngPool.get('cards');
          const banned = this.tower.bannedCardIds;
          const pinnedRecipes = this.state.pinnedFusions || [];
          const pinnedModuleIds = new Set();
          for (const pid of pinnedRecipes) {
            const fRec = Data.FUSION_RECIPES.find(r => r.id === pid);
            if (fRec) { pinnedModuleIds.add(fRec.a); pinnedModuleIds.add(fRec.b); }
            const mRec = Data.MYTHIC_FUSIONS.find(m => m.id === pid);
            if (mRec) { pinnedModuleIds.add(mRec.base); }
          }

          const candidates = [];

          for (const mod of this.modules) {
            if (mod.isEvolved || mod.level >= 5) continue;
            const def = this._getModuleDef(mod.id);
            if (!def || banned.has(`upg_${mod.id}`)) continue;
            const nextRank = Data.ROMAN_LEVELS[mod.level + 1] || 'V';
            candidates.push({
              id: `upg_${mod.id}`,
              rarity: mod.level + 1 >= 4 ? 'epic' : (mod.level + 1 === 3 ? 'rare' : 'uncommon'),
              icon: def.icon,
              title: `${def.name} → Ранг ${nextRank}`,
              desc: `Усиливает характеристики модуля (${def.desc})`,
              isPinned: pinnedModuleIds.has(mod.id),
              weight: pinnedModuleIds.has(mod.id) ? 65 : 38,
              apply: (b) => b.upgradeModule(mod.uid)
            });
          }

          if (this.modules.length < this.maxModuleSlots) {
            for (const def of Data.BASE_MODULES) {
              if (banned.has(`new_${def.id}`)) continue;
              const rarW = Data.RARITY_CONFIG[def.rarity]?.weight || 20;
              const isPin = pinnedModuleIds.has(def.id);
              candidates.push({
                id: `new_${def.id}`,
                rarity: def.rarity,
                icon: def.icon,
                title: `Новый модуль: ${def.name}`,
                desc: def.desc,
                isPinned: isPin,
                weight: isPin ? rarW * 2.4 : rarW,
                apply: (b) => b.installModule(def.id)
              });
            }
          }

          for (const uCard of UNIVERSAL_RUN_CARDS) {
            if (banned.has(uCard.id)) continue;
            candidates.push({
              id: uCard.id,
              rarity: uCard.rarity,
              icon: uCard.icon,
              title: uCard.title,
              desc: uCard.desc,
              isPinned: false,
              weight: 22,
              apply: uCard.apply
            });
          }

          const picked = [];
          const pool = [...candidates];
          while (picked.length < 3 && pool.length > 0) {
            const chosen = rng.weightedPick(pool, c => c.weight);
            if (!chosen) break;
            picked.push(chosen);
            const remIdx = pool.findIndex(x => x.id === chosen.id);
            if (remIdx >= 0) pool.splice(remIdx, 1);
          }
          return picked;
        }

        selectLevelUpChoice(idx) {
          const choices = this.tower.activeChoices;
          if (!choices || !choices[idx]) return;
          const card = choices[idx];
          if (typeof card.apply === 'function') card.apply(this);
          this.tower.activeChoices = null;
          this.tower.pendingLevelUps = Math.max(0, this.tower.pendingLevelUps - 1);
          this.audio?.playSfx('upgrade');
          if (this.tower.pendingLevelUps > 0) {
            this._openNextLevelUpDraft();
          }
        }

        rerollLevelUpChoices() {
          if (this.tower.rerollsLeft <= 0 || !this.tower.activeChoices) return false;
          const choices = this._generateLevelUpCards();
          if (!choices.length) return false;
          this.tower.rerollsLeft--;
          this.tower.activeChoices = choices;
          this.audio?.playSfx('ui_click');
          return true;
        }

        banishLevelUpChoice(idx) {
          const choices = this.tower.activeChoices;
          if (!choices || !choices[idx]) return false;
          const bannedId = choices[idx].id;
          this.tower.bannedCardIds.add(bannedId);
          const fresh = this._generateLevelUpCards().filter(c => !choices.some((ex, i) => i !== idx && ex.id === c.id));
          if (fresh.length > 0) {
            choices[idx] = fresh[0];
          } else if (choices.length > 1) {
            choices.splice(idx, 1);
          } else {
            this.tower.bannedCardIds.delete(bannedId);
            return false;
          }
          this.audio?.playSfx('build');
          return true;
        }

        _finishBattle(victory) {
          if (this._ended) return;
          this._ended = true;
          this.audio?.setCombatIntensity({ boss: false, lowHp: false });

          if (!this.sandboxMode) {
            this.state.gold += this.runStats.goldEarned;
            this.state.shards += this.runStats.shardsEarned;
            this.state.stats.runsCompleted = (this.state.stats.runsCompleted || 0) + 1;

            if (victory) {
              if (this.mode === 'standard' && this.biomeId === this.state.unlockedBiome && this.state.unlockedBiome < 10) {
                this.state.unlockedBiome++;
                this.state.selectedBiome = this.state.unlockedBiome;
              }
              if (this.mode === 'scenario' && this.scenario) {
                if (!this.state.completedScenarios.includes(this.scenario.id)) {
                  this.state.completedScenarios.push(this.scenario.id);
                }
                this.state.shards += this.scenario.rewardShards || 0;
                this.state.ascensionSeals += this.scenario.rewardSeals || 0;
                this.runStats.shardsEarned += this.scenario.rewardShards || 0;
              }
              if (this.mode === 'caravan_defense') {
                this.state.gold += 35;
                this.state.shards += 4;
                this.runStats.goldEarned += 35;
                this.runStats.shardsEarned += 4;
              }
            }
          }

          this.onEnd({
            victory,
            wave: this.wave,
            biome: this.biome,
            mode: this.mode,
            scenario: this.scenario,
            runStats: { ...this.runStats },
            damageBreakdown: { ...this.damageBreakdown, modules: { ...this.damageBreakdown.modules } },
            reactionCounts: { ...this.reactionCounts }
          });
        }
      }

      return { BattleSession, UNIVERSAL_RUN_CARDS };
    })();

});
