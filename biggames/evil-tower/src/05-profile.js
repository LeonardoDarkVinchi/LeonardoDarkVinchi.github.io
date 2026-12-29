    /* ==================== [MODULE 5: SAVE MANAGER & OFFLINE PROGRESS] ==================== */
    EvilTowerModules.Save = (() => {
      const SAVE_KEY = 'evil_tower_ascension_v43';

      function createDefaultState() {
        return {
          version: 43,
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
            cycleWave: 1,
            maxModuleRank: 1,
            fusionsCreated: 0,
            mythicCreated: 0,
            harvests: 0,
            reactionsTriggered: 0,
            runsCompleted: 0,
            ascensionLevel: 0
          },
          settlement: {
            cargo: { wood: 0, stone: 0 },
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
            quality: 'auto', slowSiege: false, matrix: true, shake: true,
            showHotkeys: true
          }
        };
      }

      class SaveManager {
        constructor(storage) {
          this.storage = storage;
        }

        load() {
          this.lastRaw = this.storage.getItem(SAVE_KEY);
          const raw = this.lastRaw ||
            this.storage.getItem('evil_tower_ascension_v42') ||
            this.storage.getItem('evil_tower_ascension_v41') ||
            this.storage.getItem('evil_tower_ascension_v40') ||
            this.storage.getItem('evil_tower_ascension_v32') ||
            this.storage.getItem('evil_tower_ascension_v3');
          if (!raw) return createDefaultState();
          try { return this.decode(raw); }
          catch (err) {
            this.loadError = true;
            return createDefaultState();
          }
        }

        decode(raw, importing=false) {
            const def = createDefaultState();
            const fail=()=>{throw new Error('Проверьте структуру и версию сохранения Evil Tower.');};
            if(raw.length>5e6) fail();
            const parsed=JSON.parse(raw,(key,value)=>{
              if(/[<>"&]/.test(key)||['__proto__','constructor','prototype'].includes(key) ||
                 (typeof value==='number' && !Number.isFinite(value)) ||
                 (typeof value==='string' && /[<>"&]/.test(value))) fail();
              return value;
            });
            const record = v=>v && typeof v==='object' && !Array.isArray(v);
            const number = v=>Number.isFinite(v) && v>=0 && v<=Number.MAX_SAFE_INTEGER;
            if(!record(parsed) || !number(parsed.gold) ||
               (importing && (!record(parsed.stats) || !record(parsed.settlement) || !number(parsed.shards)))) fail();
            const check=(v,shape)=>{
              for(const [key,base] of Object.entries(shape)){
                if(!Object.hasOwn(v,key))continue;
                const actual=v[key];
                if(Array.isArray(base)){ if(!Array.isArray(actual))fail(); }
                else if(record(base)){if(!record(actual))fail();check(actual,base);}
                else if(typeof base==='number'){ if(!number(actual))fail(); }
                else if(base!==null && typeof actual!==typeof base) fail();
                else if(base===null && actual!==null && typeof actual!=='string')fail();
              }
            };
            check(parsed,def);
            for(const [k,v] of Object.entries(def)){
              if(Array.isArray(v) && k!=='relicInventory' && parsed[k]?.some(x=>typeof x!=='string'))fail();
            }
            for(const group of ['metaUpgrades','crystalResearch','potions','meals']){
              for(const val of Object.values(parsed[group]||{})) if(!number(val))fail();
            }
            for(const k of ['selectedBiome','unlockedBiome'])if(k in parsed && (!Number.isInteger(parsed[k])||parsed[k]<1||parsed[k]>10))fail();
            const st=parsed.settlement || {}, data=EvilTowerModules.Data;
            if(st.plots?.some((p,i)=>!record(p)||p.id!==i||!number(p.plantedAt)||
              (p.cropId!==null&&!data.CROPS.some(c=>c.id===p.cropId))) ||
              st.animals?.some(a=>!record(a)||typeof a.uid!=='string'||!number(a.lastCollectedAt)||
              !data.ANIMALS.some(d=>d.id===a.typeId)))fail();
            for(const rel of parsed.relicInventory||[]){
              if(!record(rel)||!Object.hasOwn(data.RELIC_SLOTS,rel.slot)||typeof rel.uid!=='string'||
                !record(rel.baseStats)||Object.values(rel.baseStats).some(n=>!number(n))||
                !Array.isArray(rel.affixes)||rel.affixes.some(a=>!record(a)||!number(a.val)||
                   !data.RELIC_AFFIX_POOL.some(af=>af.stat===a.stat)))fail();
            }
            if(parsed.version>43)fail();
            const state = {...def,...parsed,version:43};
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
            state.stats.cycleWave = parsed.stats?.cycleWave ?? state.stats.bestWave;

            state.settings = Object.assign({}, def.settings, parsed.settings || {});
            if(!['auto','high','eco'].includes(state.settings.quality)) state.settings.quality='auto';
            state.selectedBiome = Math.min(state.selectedBiome, state.unlockedBiome);
            for (const k of ['masterVol','musicVol','sfxVol']) state.settings[k]=Math.max(0,Math.min(1,state.settings[k]));
            state.settlement = Object.assign({}, def.settlement, parsed.settlement || {});
            state.settlement.cargo = {...def.settlement.cargo,...parsed.settlement?.cargo};
            for(const n of Object.values(state.settlement.cargo))if(!Number.isSafeInteger(n)||n<0)fail();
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
            // Reject invalid runs before switching away from the working profile.
            if(state.checkpoint!=null)EvilTowerModules.Checkpoints.restore(state,state.checkpoint);
            return state;
        }

        _snapshot(state) {
          const b=this.live?.();
          if(!b || b.state!==state || b._ended || b.sandboxMode)return state;
          return {...state,checkpoint:EvilTowerModules.Checkpoints.capture(b)};
        }

        save(state) {
          if(this.loadError || this.conflict)return false;
          if(this.storage.persistent && this.lastRaw!==undefined && this.storage.getItem(SAVE_KEY)!==this.lastRaw){
            this.conflict=true;
            this.onConflict?.();
            return false;
          }
          state.lastSavedAt=Date.now();
          const raw=JSON.stringify(this._snapshot(state));
          this.storage.setItem(SAVE_KEY,raw);
          this.lastRaw=raw;
          return this.storage.persistent;
        }

        exportJson(state) {
          return JSON.stringify({...this._snapshot(state),lastSavedAt:Date.now()});
        }

        _allowReplace() {
          this.loadError=false;
          this.conflict=false;
          this.lastRaw=this.storage.getItem(SAVE_KEY);
        }

        importJson(jsonText) {
          const state = this.decode(jsonText, true);
          this._allowReplace();
          this.save(state);
          return state;
        }

        reset() {
          this._allowReplace();
          return createDefaultState();
        }
      }

      return { SaveManager, createDefaultState };
    })();

