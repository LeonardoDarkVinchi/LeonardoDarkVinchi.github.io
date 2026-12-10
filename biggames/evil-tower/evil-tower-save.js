// Evil Tower — save; executed only inside the game iframe.
window.EvilTowerSource.definePart("save", function () {
    /* ==================== [MODULE 5: SAVE MANAGER & OFFLINE PROGRESS] ==================== */
    EvilTowerModules.Save = (() => {
      const SAVE_KEY = 'evil_tower_ascension_v40';

      function createDefaultState() {
        return {
          version: 40,
          lastSavedAt: Date.now(),
          gold: 60,
          shards: 6,
          ascensionSeals: 0,
          ascensionLevel: 0,
          obsessionTier: 0,
          constellations: {},
          spireSpec: 'necropolis',
          selectedFamiliar: 'chaos',
          equippedRelics: { mantle: null, tome: null, ring: null },
          relicInventory: [],
          meals: { pumpkin_pie: 0, dark_omelet: 0, moon_milk: 0, overlord_feast: 0 },
          activeMeal: null,
          doctrines: { autoVortex: false, autoShieldCrystal: false, autoOverloadBoss: false },
          defeatedBosses: [],
          completedScenarios: [],
          pinnedFusions: [],
          unlockedBiome: 1,
          selectedBiome: 1,
          equippedStaff: 'staff_exile',
          ownedStaffs: ['staff_exile'],
          equippedAbilities: ['dark_nova', 'meteor_rain'],
          startingModuleId: 'ballista',
          potions: { berserk: 1, stoneskin: 1, mana_elixir: 0 },
          equippedPotions: ['berserk', 'stoneskin'],
          dailyRecord: { dateKey: '', bestWave: 0 },
          bestEndlessWave: 1,
          metaUpgrades: {},
          crystalResearch: {},
          talents: {},
          activeRituals: [],
          discoveredFusions: [],
          unlockedScrolls: [],
          unlockedTarpItems: [],
          researchFragments: 0,
          achievementsUnlocked: [],
          stats: {
            totalKills: 0,
            bossesDefeated: 0,
            bestWave: 1,
            maxModuleRank: 1,
            fusionsCreated: 0,
            mythicCreated: 0,
            harvests: 0,
            reactionsTriggered: 0,
            runsCompleted: 0,
            ascensionLevel: 0
          },
          settlement: {
            resources: { wood: 25, stone: 20, food: 12, feed: 8, herbs: 1, lotus: 0, pumpkin: 0, mint: 0, eggs: 0, milk: 0, wool: 0 },
            seeds: { wheat: 6, carrot: 3, potato: 2, pumpkin: 2, mint: 3, herb: 2, mana_flower: 1 },
            buildings: { farm: 1, barn: 1, pen: 0, sawmill: 0, quarry: 0, trade_post: 1, workshop: 0, magic_lab: 0 },
            plots: [
              { id: 0, cropId: 'wheat', plantedAt: Date.now() - 45000 },
              { id: 1, cropId: 'mint', plantedAt: Date.now() - 90000 },
              { id: 2, cropId: null, plantedAt: 0 },
              { id: 3, cropId: null, plantedAt: 0 }
            ],
            animals: [
              { uid: 'ani_1', typeId: 'chicken', lastCollectedAt: Date.now() - 45000 }
            ],
            quota: { windowStart: Date.now(), earnedGold: 0 },
            expedition: { active: false, biomeId: 1, endsAt: 0, durationSec: 60 },
            caravanRaid: { readyAt: 0 },
            caravan: {
              active: true,
              nextArrivalAt: Date.now() + 1800000,
              lotteryBought: 0,
              pityCounter: 0,
              offers: []
            }
          },
          settings: {
            masterVol: 0.75,
            musicVol: 0.52,
            sfxVol: 0.72,
            muted: false,
            quality: 'high',
            showHotkeys: true
          }
        };
      }

      class SaveManager {
        constructor(storage) {
          this.storage = storage;
        }

        load() {
          const def = createDefaultState();
          try {
            const raw = this.storage.getItem(SAVE_KEY) ||
              this.storage.getItem('evil_tower_ascension_v32') ||
              this.storage.getItem('evil_tower_ascension_v3');
            if (!raw) return def;
            const parsed = JSON.parse(raw);
            if (!parsed || typeof parsed !== 'object') return def;

            const state = Object.assign({}, def, parsed);
            state.constellations = Object.assign({}, def.constellations, parsed.constellations || {});
            state.equippedRelics = Object.assign({}, def.equippedRelics, parsed.equippedRelics || {});
            state.relicInventory = Array.isArray(parsed.relicInventory) ? parsed.relicInventory : [];
            state.meals = Object.assign({}, def.meals, parsed.meals || {});
            state.doctrines = Object.assign({}, def.doctrines, parsed.doctrines || {});
            state.defeatedBosses = Array.isArray(parsed.defeatedBosses) ? parsed.defeatedBosses : [];
            state.completedScenarios = Array.isArray(parsed.completedScenarios) ? parsed.completedScenarios : [];
            state.pinnedFusions = Array.isArray(parsed.pinnedFusions) ? parsed.pinnedFusions.slice(0, 2) : [];
            state.potions = Object.assign({}, def.potions, parsed.potions || {});
            state.equippedPotions = Array.isArray(parsed.equippedPotions) ? parsed.equippedPotions.slice(0, 2) : def.equippedPotions;
            state.equippedAbilities = Array.isArray(parsed.equippedAbilities) ? parsed.equippedAbilities.slice(0, 3) : def.equippedAbilities;
            state.dailyRecord = Object.assign({}, def.dailyRecord, parsed.dailyRecord || {});
            state.metaUpgrades = Object.assign({}, def.metaUpgrades, parsed.metaUpgrades || {});
            state.crystalResearch = Object.assign({}, def.crystalResearch, parsed.crystalResearch || {});
            state.talents = Object.assign({}, def.talents, parsed.talents || {});
            state.stats = Object.assign({}, def.stats, parsed.stats || {});
            state.stats.ascensionLevel = state.ascensionLevel || 0;
            state.settings = Object.assign({}, def.settings, parsed.settings || {});
            state.settlement = Object.assign({}, def.settlement, parsed.settlement || {});
            state.settlement.resources = Object.assign({}, def.settlement.resources, parsed.settlement?.resources || {});
            state.settlement.seeds = Object.assign({}, def.settlement.seeds, parsed.settlement?.seeds || {});
            state.settlement.buildings = Object.assign({}, def.settlement.buildings, parsed.settlement?.buildings || {});
            state.settlement.quota = Object.assign({}, def.settlement.quota, parsed.settlement?.quota || {});
            state.settlement.expedition = Object.assign({}, def.settlement.expedition, parsed.settlement?.expedition || {});
            state.settlement.caravanRaid = Object.assign({}, def.settlement.caravanRaid, parsed.settlement?.caravanRaid || {});
            state.settlement.caravan = Object.assign({}, def.settlement.caravan, parsed.settlement?.caravan || {});

            if (typeof parsed.lastSavedAt === 'number' && parsed.lastSavedAt > 0) {
              const offlineSec = Math.max(0, Math.min(8 * 3600, (Date.now() - parsed.lastSavedAt) / 1000));
              const barnLvl = state.settlement.buildings.barn || 0;
              const cap = 40 + barnLvl * 40;
              const sawLvl = state.settlement.buildings.sawmill || 0;
              const quaLvl = state.settlement.buildings.quarry || 0;
              if (sawLvl > 0) {
                state.settlement.resources.wood = Math.min(cap, (state.settlement.resources.wood || 0) + offlineSec * 0.08 * sawLvl);
              }
              if (quaLvl > 0) {
                state.settlement.resources.stone = Math.min(cap, (state.settlement.resources.stone || 0) + offlineSec * 0.06 * quaLvl);
              }
            }
            return state;
          } catch (e) {
            return def;
          }
        }

        save(state) {
          try {
            state.lastSavedAt = Date.now();
            this.storage.setItem(SAVE_KEY, JSON.stringify(state));
            return true;
          } catch (e) {
            return false;
          }
        }

        exportJson(state) {
          return JSON.stringify(state, null, 2);
        }

        importJson(jsonText) {
          const parsed = JSON.parse(jsonText);
          if (!parsed || typeof parsed !== 'object' || typeof parsed.gold !== 'number') {
            throw new Error('Неверный формат файла сохранения');
          }
          this.storage.setItem(SAVE_KEY, JSON.stringify(parsed));
          return this.load();
        }

        reset() {
          this.storage.removeItem(SAVE_KEY);
          this.storage.removeItem('evil_tower_ascension_v32');
          this.storage.removeItem('evil_tower_ascension_v3');
          return createDefaultState();
        }
      }

      return { SaveManager, createDefaultState };
    })();

});
