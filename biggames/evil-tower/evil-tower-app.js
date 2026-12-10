// Evil Tower — app; executed only inside the game iframe.
window.EvilTowerSource.definePart("app", function () {
    /* ==================== [MODULE 9 & 10: UI CONTROLLER & MAIN GAME APP] ==================== */
    EvilTowerModules.App = (() => {
      const { Core, Data, Formulas, Audio, Save, Settlement, Battle, Renderer } = EvilTowerModules;

      class EvilTowerGame {
        constructor() {
          this.storage = new Core.SafeStorage();
          this.saveMgr = new Save.SaveManager(this.storage);
          this.state = this.saveMgr.load();
          this.rngPool = new Core.RNGPool(Date.now());
          this.audio = new Audio.AudioEngine();
          this.audio.setVolumes({
            master: this.state.settings.masterVol,
            music: this.state.settings.musicVol,
            sfx: this.state.settings.sfxVol
          });
          this.audio.setMuted(this.state.settings.muted);

          this.uiLayer = document.getElementById('uiLayer');
          this.modalOverlay = document.getElementById('modalOverlay');
          this.modalTitle = document.getElementById('modalTitle');
          this.modalBody = document.getElementById('modalBody');
          this.toastContainer = document.getElementById('toastContainer');
          this.canvas = document.getElementById('gameCanvas');
          this.renderer = new Renderer.ArenaRenderer(this.canvas);

          this.settlement = new Settlement.SettlementSystem(this.state, this.audio, (msg) => this.notify(msg));
          this.battle = null;
          this.activeModal = null;
          this.codexFilter = 'all';
          this.codexSearch = '';
          this.lastFrameTime = performance.now();
          this.lastHudSync = 0;
          this.lastAutoSave = 0;

          this._bindEvents();
          this.checkAchievements();
          this.renderUI();
          requestAnimationFrame((t) => this._loop(t));
        }

        notify(msg) {
          if (!this.toastContainer) return;
          const el = document.createElement('div');
          el.className = 'toast';
          el.textContent = msg;
          this.toastContainer.appendChild(el);
          setTimeout(() => {
            el.style.opacity = '0';
            el.style.transition = 'opacity 0.25s ease';
            setTimeout(() => el.remove(), 260);
          }, 3200);
        }

        checkAchievements() {
          let unlockedAny = false;
          for (const ach of Data.ACHIEVEMENTS) {
            if (this.state.achievementsUnlocked.includes(ach.id)) continue;
            const ctxObj = Object.assign({}, this.state.stats, {
              unlockedBiome: this.state.unlockedBiome,
              ascensionLevel: this.state.ascensionLevel
            });
            if (ach.check(ctxObj)) {
              this.state.achievementsUnlocked.push(ach.id);
              if (ach.rewardGold) this.state.gold += ach.rewardGold;
              if (ach.rewardShards) this.state.shards += ach.rewardShards;
              unlockedAny = true;
              this.notify(`🏅 Достижение: «${ach.name}»! (+${ach.rewardGold ? ach.rewardGold + '🪙' : ach.rewardShards + '🔮'})`);
            }
          }
          if (unlockedAny) this.saveMgr.save(this.state);
        }

        openModal(title, html, modalKey = null) {
          this.activeModal = modalKey;
          this.modalTitle.textContent = title;
          this.modalBody.innerHTML = html;
          this.modalOverlay.classList.add('open');
        }

        closeModal() {
          this.activeModal = null;
          this.modalOverlay.classList.remove('open');
          this.renderUI();
        }

        startBattle(opts = {}) {
          this.audio.unlock();
          this.closeModal();
          this.battle = new Battle.BattleSession(
            this.state,
            this.rngPool,
            this.audio,
            (m) => this.notify(m),
            (summary) => this._handleBattleEnd(summary),
            opts
          );
          this.renderUI();
        }

        _handleBattleEnd(summary) {
          this.checkAchievements();
          this.saveMgr.save(this.state);
          const b = this.battle;
          this.battle = null;
          this.audio.setTheme(summary.victory ? 'victory' : 'defeat');
          this.renderUI();

          const totalDmg = (summary.damageBreakdown.staff || 0) +
            (summary.damageBreakdown.crystal || 0) +
            (summary.damageBreakdown.chaos || 0) +
            (summary.damageBreakdown.reactions || 0) +
            Object.values(summary.damageBreakdown.modules || {}).reduce((a, v) => a + v, 0);

          const rows = [
            { name: '🪄 Посох Мурдольфа', dmg: summary.damageBreakdown.staff || 0 },
            { name: '💎 Первородный Кристалл', dmg: summary.damageBreakdown.crystal || 0 },
            { name: '👺 Прислужник', dmg: summary.damageBreakdown.chaos || 0 },
            { name: '💥 Стихийные реакции', dmg: summary.damageBreakdown.reactions || 0 }
          ];
          for (const [mId, val] of Object.entries(summary.damageBreakdown.modules || {})) {
            const def = Data.BASE_MODULES.find(x => x.id === mId) ||
              Data.FUSION_RECIPES.find(x => x.id === mId) ||
              Data.MYTHIC_FUSIONS.find(x => x.id === mId);
            rows.push({ name: `${def?.icon || '🔮'} ${def?.name || mId}`, dmg: val });
          }
          rows.sort((a, b) => b.dmg - a.dmg);

          const dpsHtml = rows.slice(0, 8).map(r => {
            const pct = totalDmg > 0 ? Math.round((r.dmg / totalDmg) * 100) : 0;
            return `<div class="dps-row">
              <div style="display:flex;justify-content:space-between;"><span>${r.name}</span><span>${Math.round(r.dmg)} (${pct}%)</span></div>
              <div class="dps-bar-bg"><div class="dps-bar-fill" style="width:${pct}%"></div></div>
            </div>`;
          }).join('');

          this.openModal(
            summary.victory ? '🏆 ПОБЕДА ЦИТАДЕЛИ!' : '💀 СТЕНЫ ПАЛИ',
            `<div class="grid-2">
              <div class="card">
                <h4 style="margin:0;color:var(--gold)">Итоги вылазки (${summary.biome.icon} ${summary.biome.name})</h4>
                <div>Пройдено волн: <strong>${summary.wave}</strong></div>
                <div>Уничтожено врагов: <strong>${summary.runStats.kills}</strong> (Боссов: ${summary.runStats.bossKills})</div>
                <div>Выполнено слияний: <strong>${summary.runStats.fusions}</strong></div>
                <div style="margin-top:6px;padding:8px;background:rgba(244,193,80,0.1);border-radius:8px;">
                  <div>Добыто золота: <strong style="color:var(--gold)">+${summary.runStats.goldEarned} 🪙</strong></div>
                  <div>Добыто Осколков: <strong style="color:var(--shard)">+${summary.runStats.shardsEarned} 🔮</strong></div>
                  ${summary.victory && summary.scenario ? `<div>Награда сценария: <strong style="color:var(--seal)">+${summary.scenario.rewardSeals} 💮 Печатей</strong></div>` : ''}
                </div>
              </div>
              <div class="card">
                <h4 style="margin:0;color:var(--gold)">📊 Отчёт по урону</h4>
                ${dpsHtml || '<div style="color:var(--text-muted)">Нет данных об уроне.</div>'}
              </div>
            </div>
            <div style="margin-top:14px;display:flex;justify-content:flex-end;gap:8px;">
              <button class="btn btn-gold" data-act="close-modal">Вернуться в Цитадель</button>
            </div>`
          );
        }

        _bindEvents() {
          window.addEventListener('resize', () => this.renderer.resize());
          this.uiLayer.addEventListener('pointerdown', () => { this.hudPointerHeld = true; });
          window.addEventListener('pointerup', () => { this.hudPointerHeld = false; });
          window.addEventListener('pointercancel', () => { this.hudPointerHeld = false; });
          window.addEventListener('blur', () => { this.hudPointerHeld = false; });
          document.getElementById('modalCloseBtn').addEventListener('click', () => this.closeModal());
          this.modalOverlay.addEventListener('click', (e) => {
            if (e.target === this.modalOverlay) this.closeModal();
          });

          this.canvas.addEventListener('pointerdown', (e) => {
            this.audio.unlock();
            if (!this.battle || this.battle.paused) return;
            const world = this.renderer.screenToWorld(e.clientX, e.clientY);
            if (this.battle.handleCanvasClick(world.x, world.y)) {
              this.renderUI();
            }
          });

          window.addEventListener('keydown', (e) => {
            if (!this.battle || this.activeModal) return;
            if (e.code === 'Space') {
              e.preventDefault();
              this.battle.paused = !this.battle.paused;
              this.renderUI();
            } else if (e.key === '1' || e.key === '2' || e.key === '3') {
              const idx = parseInt(e.key, 10) - 1;
              if (this.battle.tower.activeChoices) {
                this.battle.selectLevelUpChoice(idx);
              } else {
                this.battle.triggerHeroAbility(idx);
              }
              this.renderUI();
            } else if (e.key === 'q' || e.key === 'Q' || e.key === 'й' || e.key === 'Й') {
              this.battle.cycleOrbitFormation();
              this.renderUI();
            } else if (e.key === 'e' || e.key === 'E' || e.key === 'у' || e.key === 'У') {
              this.battle.cycleCrystalMode();
              this.renderUI();
            } else if (e.key === 'r' || e.key === 'R' || e.key === 'к' || e.key === 'К') {
              this.battle.triggerCrystalOverload();
              this.renderUI();
            }
          });

          document.body.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-act]');
            if (!btn) return;
            this.audio.unlock();
            this._handleAction(btn.dataset.act, btn.dataset);
          });

          document.body.addEventListener('change', (e) => {
            const el = e.target.closest('[data-change]');
            if (!el) return;
            const act = el.dataset.change;
            if (act === 'select-biome') {
              this.state.selectedBiome = parseInt(el.value, 10) || 1;
              this.saveMgr.save(this.state);
              this.renderUI();
            } else if (act === 'select-start-mod') {
              this.state.startingModuleId = el.value;
              this.saveMgr.save(this.state);
            } else if (act === 'select-staff') {
              this.state.equippedStaff = el.value;
              this.saveMgr.save(this.state);
            } else if (act === 'select-familiar') {
              this.state.selectedFamiliar = el.value;
              this.saveMgr.save(this.state);
              this.renderUI();
            } else if (act === 'select-meal') {
              this.state.activeMeal = el.value || null;
              this.saveMgr.save(this.state);
              this.renderUI();
            } else if (act === 'toggle-doctrine') {
              const docId = el.dataset.id;
              this.state.doctrines[docId] = !!el.checked;
              this.saveMgr.save(this.state);
            } else if (act === 'obsession-tier') {
              this.state.obsessionTier = Math.max(0, Math.min(10, parseInt(el.value, 10) || 0));
              this.saveMgr.save(this.state);
              this._openAscensionModal();
            }
          });

          document.body.addEventListener('input', (e) => {
            const el = e.target.closest('[data-input]');
            if (!el) return;
            const act = el.dataset.input;
            if (act === 'vol-master') {
              this.state.settings.masterVol = parseFloat(el.value);
              this.audio.setVolumes({ master: this.state.settings.masterVol });
              this.saveMgr.save(this.state);
            } else if (act === 'vol-music') {
              this.state.settings.musicVol = parseFloat(el.value);
              this.audio.setVolumes({ music: this.state.settings.musicVol });
              this.saveMgr.save(this.state);
            } else if (act === 'vol-sfx') {
              this.state.settings.sfxVol = parseFloat(el.value);
              this.audio.setVolumes({ sfx: this.state.settings.sfxVol });
              this.saveMgr.save(this.state);
            } else if (act === 'codex-search') {
              this.codexSearch = el.value || '';
              const start = el.selectionStart, end = el.selectionEnd;
              this._openCodexModal();
              const next = this.modalBody.querySelector('[data-input="codex-search"]');
              if (next) { next.focus({ preventScroll: true }); next.setSelectionRange(start, end); }
            }
          });
        }

        _handleAction(act, ds) {
          const b = this.battle;
          switch (act) {
            case 'close-modal':
              this.closeModal();
              break;
            case 'start-standard':
              this.startBattle({ mode: 'standard', biomeId: this.state.selectedBiome });
              break;
            case 'start-endless':
              this.startBattle({ mode: 'endless', biomeId: this.state.selectedBiome });
              break;
            case 'start-daily':
              this.startBattle({ mode: 'daily' });
              break;
            case 'start-sandbox':
              this.startBattle({ mode: 'sandbox', biomeId: this.state.selectedBiome });
              break;
            case 'start-scenario':
              this.startBattle({ mode: 'scenario', scenarioId: ds.id });
              break;
            case 'toggle-pause':
              if (b) { b.paused = !b.paused; this.renderUI(); }
              break;
            case 'cycle-speed':
              if (b) { b.speedMult = b.speedMult === 1 ? 2 : (b.speedMult === 2 ? 3 : 1); this.renderUI(); }
              break;
            case 'retreat-battle':
              if (b) { b._finishBattle(false); }
              break;
            case 'cycle-orbit':
              if (b) { b.cycleOrbitFormation(); this.renderUI(); }
              break;
            case 'cycle-crystal':
              if (b) { b.cycleCrystalMode(); this.renderUI(); }
              break;
            case 'crystal-overload':
              if (b) { b.triggerCrystalOverload(); this.renderUI(); }
              break;
            case 'cycle-target':
              if (b) { b.cycleTargetPriority(); this.renderUI(); }
              break;
            case 'cast-ability':
              if (b) { b.triggerHeroAbility(parseInt(ds.idx, 10)); this.renderUI(); }
              break;
            case 'use-potion':
              if (b) { b.useBattlePotion(ds.id); this.renderUI(); }
              break;
            case 'mana-upg':
              if (b) { b.buyManaUpgrade(ds.id); this.renderUI(); }
              break;
            case 'scrap-repair':
              if (b) { b.repairWithScrap(); this.renderUI(); }
              break;
            case 'toggle-trap':
              if (b) {
                b.activeTrapTool = (b.activeTrapTool === ds.id) ? null : ds.id;
                this.renderUI();
              }
              break;
            case 'draft-pick':
              if (b) { b.selectLevelUpChoice(parseInt(ds.idx, 10)); this.renderUI(); }
              break;
            case 'draft-reroll':
              if (b) { b.rerollLevelUpChoices(); this.renderUI(); }
              break;
            case 'draft-banish':
              if (b) { b.banishLevelUpChoice(parseInt(ds.idx, 10)); this.renderUI(); }
              break;
            case 'select-mod':
              if (b) {
                b.selectedModUid = (b.selectedModUid === ds.uid) ? null : ds.uid;
                this.renderUI();
              }
              break;
            case 'upgrade-star':
              if (b) { b.upgradeEvolutionStar(ds.uid); this.renderUI(); }
              break;
            case 'smelt-mod':
              if (b) { b.smeltModule(ds.uid); this.renderUI(); }
              break;
            case 'fuse-recipe':
              if (b) { b.evolveModules(ds.id); this.renderUI(); }
              break;
            case 'fuse-mythic':
              if (b) { b.evolveMythicColossus(ds.id); this.renderUI(); }
              break;
            case 'sandbox-spawn-mod':
              if (b && b.sandboxMode) {
                b.installModule(ds.id, null, 3);
                this.renderUI();
              }
              break;
            case 'sandbox-spawn-wave':
              if (b && b.sandboxMode) {
                b.wave += 5;
                b._prepareWave(b.wave);
                this.renderUI();
              }
              break;
            case 'open-battle-stats':
              this._openBattleStatsModal();
              break;
            case 'open-upgrades':
              this._openUpgradesModal();
              break;
            case 'buy-meta': {
              const def = Data.META_UPGRADES.find(u => u.id === ds.id);
              if (!def) break;
              const cur = this.state.metaUpgrades[def.id] || 0;
              const cost = Formulas.calcMetaUpgradeCost(def.basePrice, cur);
              if (this.state.gold >= cost) {
                this.state.gold -= cost;
                this.state.metaUpgrades[def.id] = cur + 1;
                this.audio.playSfx('upgrade');
                this.saveMgr.save(this.state);
                this._openUpgradesModal();
                this.renderUI();
              } else {
                this.notify('🪙 Недостаточно золота!');
              }
              break;
            }
            case 'buy-crystal-res': {
              const def = Data.CRYSTAL_RESEARCH.find(r => r.id === ds.id);
              if (!def) break;
              const cur = this.state.crystalResearch[def.id] || 0;
              if (cur >= def.maxLvl) break;
              const cost = def.baseCost + cur * 2;
              if (this.state.shards >= cost) {
                this.state.shards -= cost;
                this.state.crystalResearch[def.id] = cur + 1;
                this.audio.playSfx('upgrade');
                this.saveMgr.save(this.state);
                this._openUpgradesModal();
                this.renderUI();
              } else {
                this.notify('🔮 Недостаточно Осколков!');
              }
              break;
            }
            case 'buy-talent': {
              const tal = Data.MURDOLF_TALENTS.find(t => t.id === ds.id);
              if (!tal || this.state.talents[tal.id]) break;
              if (this.state.shards >= tal.cost) {
                this.state.shards -= tal.cost;
                this.state.talents[tal.id] = true;
                this.audio.playSfx('fusion');
                this.saveMgr.save(this.state);
                this._openUpgradesModal();
                this.renderUI();
              } else {
                this.notify('🔮 Недостаточно Осколков!');
              }
              break;
            }
            case 'buy-staff': {
              const st = Data.HERO_WEAPONS.find(w => w.id === ds.id);
              if (!st) break;
              if (this.state.ownedStaffs.includes(st.id)) {
                this.state.equippedStaff = st.id;
              } else if (this.state.gold >= st.cost) {
                this.state.gold -= st.cost;
                this.state.ownedStaffs.push(st.id);
                this.state.equippedStaff = st.id;
                this.audio.playSfx('upgrade');
              } else {
                this.notify('🪙 Недостаточно золота!');
                break;
              }
              this.saveMgr.save(this.state);
              this._openUpgradesModal();
              this.renderUI();
              break;
            }
            case 'toggle-ability-slot': {
              const id = ds.id;
              const list = this.state.equippedAbilities || [];
              if (list.includes(id)) {
                if (list.length > 1) {
                  this.state.equippedAbilities = list.filter(x => x !== id);
                }
              } else if (list.length < 3) {
                list.push(id);
                this.state.equippedAbilities = list;
              } else {
                this.notify('⚠️ Можно выбрать максимум 3 заклинания!');
              }
              this.saveMgr.save(this.state);
              this._openUpgradesModal();
              break;
            }
            case 'open-settlement':
              this._openSettlementModal(ds.tab || 'farm');
              break;
            case 'plant-plot':
              this.settlement.plantCrop(parseInt(ds.plot, 10), ds.crop);
              this.saveMgr.save(this.state);
              this._openSettlementModal('farm');
              break;
            case 'harvest-plot':
              this.settlement.harvestPlot(parseInt(ds.plot, 10));
              this.checkAchievements();
              this.saveMgr.save(this.state);
              this._openSettlementModal('farm');
              this.renderUI();
              break;
            case 'buy-seed':
              this.settlement.buySeed(ds.crop, 1);
              this.saveMgr.save(this.state);
              this._openSettlementModal('farm');
              this.renderUI();
              break;
            case 'buy-animal':
              this.settlement.buyAnimal(ds.id);
              this.saveMgr.save(this.state);
              this._openSettlementModal('farm');
              this.renderUI();
              break;
            case 'collect-animal':
              this.settlement.collectAnimal(ds.uid);
              this.saveMgr.save(this.state);
              this._openSettlementModal('farm');
              break;
            case 'upgrade-building':
              this.settlement.upgradeBuilding(ds.id);
              this.saveMgr.save(this.state);
              this._openSettlementModal('buildings');
              this.renderUI();
              break;
            case 'sell-res':
              this.settlement.sellResource(ds.res, 1);
              this.saveMgr.save(this.state);
              this._openSettlementModal('buildings');
              this.renderUI();
              break;
            case 'forge-relic':
              this.settlement.forgeRelic(ds.slot, this.rngPool.get('loot'));
              this.saveMgr.save(this.state);
              this._openSettlementModal('forge');
              this.renderUI();
              break;
            case 'equip-relic': {
              const rel = this.state.relicInventory.find(r => r.uid === ds.uid);
              if (rel) {
                this.state.equippedRelics[rel.slot] = (this.state.equippedRelics[rel.slot] === rel.uid) ? null : rel.uid;
                this.audio.playSfx('ui_click');
                this.saveMgr.save(this.state);
                this._openSettlementModal('forge');
              }
              break;
            }
            case 'reforge-relic':
              this.settlement.reforgeRelic(ds.uid, this.rngPool.get('loot'));
              this.saveMgr.save(this.state);
              this._openSettlementModal('forge');
              this.renderUI();
              break;
            case 'dismantle-relic':
              this.settlement.dismantleRelic(ds.uid);
              this.saveMgr.save(this.state);
              this._openSettlementModal('forge');
              this.renderUI();
              break;
            case 'cook-meal':
              this.settlement.cookMeal(ds.id);
              this.saveMgr.save(this.state);
              this._openSettlementModal('kitchen');
              this.renderUI();
              break;
            case 'brew-potion':
              this.settlement.brewPotion(ds.id);
              this.saveMgr.save(this.state);
              this._openSettlementModal('kitchen');
              this.renderUI();
              break;
            case 'start-expedition':
              this.settlement.startExpedition(this.state.selectedBiome, parseInt(ds.sec, 10) || 60);
              this.saveMgr.save(this.state);
              this._openSettlementModal('caravan');
              break;
            case 'claim-expedition':
              this.settlement.claimExpedition(this.rngPool.get('loot'));
              this.saveMgr.save(this.state);
              this._openSettlementModal('caravan');
              this.renderUI();
              break;
            case 'caravan-lottery': {
              const res = this.settlement.playCaravanLottery(ds.pool, this.rngPool.get('caravan'), false);
              if (res) {
                this.notify(`🐪 Получено: ${res.item.name}${res.isDuplicate ? ' (Дубликат → +1📜 Фрагмент)' : '!'}`);
                this.saveMgr.save(this.state);
                this._openSettlementModal('caravan');
                this.renderUI();
              }
              break;
            }
            case 'exchange-fragment':
              this.settlement.exchangeFragments(ds.pool, ds.id);
              this.saveMgr.save(this.state);
              this._openSettlementModal('caravan');
              break;
            case 'open-codex':
              this._openCodexModal();
              break;
            case 'codex-filter':
              this.codexFilter = ds.filter || 'all';
              this._openCodexModal();
              break;
            case 'toggle-pin-fusion': {
              const pid = ds.id;
              const arr = this.state.pinnedFusions || [];
              if (arr.includes(pid)) {
                this.state.pinnedFusions = arr.filter(x => x !== pid);
              } else if (arr.length < 2) {
                arr.push(pid);
                this.state.pinnedFusions = arr;
              } else {
                this.notify('📌 Можно закрепить максимум 2 рецепта эволюции!');
              }
              this.saveMgr.save(this.state);
              this._openCodexModal();
              break;
            }
            case 'open-trophies':
              this._openTrophiesModal();
              break;
            case 'open-ascension':
              this._openAscensionModal();
              break;
            case 'select-spire-spec':
              this.state.spireSpec = ds.id;
              this.audio.playSfx('orbit_shift');
              this.saveMgr.save(this.state);
              this._openAscensionModal();
              break;
            case 'toggle-ritual': {
              const id = ds.id;
              const list = this.state.activeRituals || [];
              if (list.includes(id)) {
                this.state.activeRituals = list.filter(x => x !== id);
              } else {
                list.push(id);
                this.state.activeRituals = list;
              }
              this.saveMgr.save(this.state);
              this._openAscensionModal();
              break;
            }
            case 'buy-constellation': {
              const c = Data.ASCENSION_CONSTELLATIONS.find(x => x.id === ds.id);
              if (!c || this.state.constellations[c.id]) break;
              if (this.state.ascensionSeals >= c.cost) {
                this.state.ascensionSeals -= c.cost;
                this.state.constellations[c.id] = true;
                this.audio.playSfx('fusion');
                this.saveMgr.save(this.state);
                this._openAscensionModal();
                this.renderUI();
              } else {
                this.notify('💮 Недостаточно Печатей Вознесения!');
              }
              break;
            }
            case 'perform-ascension':
              this._performAscensionRitual();
              break;
            case 'open-jukebox':
              this._openJukeboxModal();
              break;
            case 'open-about':
              this._openAboutModal();
              break;
            case 'play-track':
              this.audio.playTrack(ds.id, ds.id !== 'auto');
              this._openJukeboxModal();
              this.renderUI();
              break;
            case 'toggle-mute':
              this.state.settings.muted = this.audio.toggleMute();
              this.saveMgr.save(this.state);
              if (this.activeModal === 'jukebox') this._openJukeboxModal();
              this.renderUI();
              break;
            case 'export-save': {
              const box = document.getElementById('saveJsonBox');
              if (box) {
                box.value = this.saveMgr.exportJson(this.state);
                box.select();
                try { document.execCommand('copy'); this.notify('📋 Код сохранения скопирован в буфер обмена!'); } catch (e) {}
              }
              break;
            }
            case 'import-save': {
              const box = document.getElementById('saveJsonBox');
              if (box && box.value.trim()) {
                try {
                  this.state = this.saveMgr.importJson(box.value.trim());
                  this.settlement = new Settlement.SettlementSystem(this.state, this.audio, (m) => this.notify(m));
                  this.notify('✅ Прогресс успешно загружен!');
                  this.closeModal();
                } catch (err) {
                  this.notify('❌ Ошибка импорта: ' + err.message);
                }
              }
              break;
            }
            case 'reset-save':
              this.state = this.saveMgr.reset();
              this.settlement = new Settlement.SettlementSystem(this.state, this.audio, (m) => this.notify(m));
              this.notify('🗑️ Сохранение сброшено к началу.');
              this.closeModal();
              break;
          }
        }

        _performAscensionRitual() {
          const rewardSeals = Math.max(1, Math.floor((this.state.unlockedBiome - 1) * 2 + (this.state.stats.bestWave || 1) / 15));
          if (this.state.unlockedBiome < 2 && (this.state.stats.bestWave || 1) < 25) {
            this.notify('💮 Для Ритуала Вознесения откройте 2-й биом или дойдите до 25-й волны!');
            return;
          }
          const keepHalf = !!this.state.constellations?.const_crystal_legacy;
          if (keepHalf) {
            for (const k of Object.keys(this.state.metaUpgrades)) {
              this.state.metaUpgrades[k] = Math.floor((this.state.metaUpgrades[k] || 0) * 0.5);
            }
          } else {
            this.state.metaUpgrades = {};
          }
          this.state.gold = 80;
          this.state.unlockedBiome = 1;
          this.state.selectedBiome = 1;
          this.state.ascensionLevel = (this.state.ascensionLevel || 0) + 1;
          this.state.stats.ascensionLevel = this.state.ascensionLevel;
          this.state.ascensionSeals = (this.state.ascensionSeals || 0) + rewardSeals;
          this.audio.playSfx('crystal_overload');
          this.checkAchievements();
          this.saveMgr.save(this.state);
          this.notify(`💮 Ритуал Вознесения (Ступень ${this.state.ascensionLevel}) совершён! Получено +${rewardSeals} Печатей Вознесения!`);
          this._openAscensionModal();
          this.renderUI();
        }

        _openUpgradesModal() {
          const metaHtml = Data.META_UPGRADES.map(u => {
            const lvl = this.state.metaUpgrades[u.id] || 0;
            const cost = Formulas.calcMetaUpgradeCost(u.basePrice, lvl);
            const val = Formulas.calcMetaUpgradeEffect(u.perLevel, lvl);
            return `<div class="card">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong>${u.icon} ${u.name}</strong>
                <span class="tag">Ур. ${lvl}/40</span>
              </div>
              <div style="color:var(--xp);font-weight:700;">Текущий бонус: ${u.format(val)}</div>
              <button class="btn btn-sm btn-gold" data-act="buy-meta" data-id="${u.id}" ${lvl >= 40 || this.state.gold < cost ? 'disabled' : ''}>
                Улучшить (${cost} 🪙)
              </button>
            </div>`;
          }).join('');

          const crystalHtml = Data.CRYSTAL_RESEARCH.map(r => {
            const lvl = this.state.crystalResearch[r.id] || 0;
            const cost = r.baseCost + lvl * 2;
            return `<div class="card">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong>${r.icon} ${r.name}</strong>
                <span class="tag">Ур. ${lvl}/${r.maxLvl}</span>
              </div>
              <div style="font-size:12px;color:var(--text-muted)">${r.desc}</div>
              <button class="btn btn-sm btn-arcane" data-act="buy-crystal-res" data-id="${r.id}" ${lvl >= r.maxLvl || this.state.shards < cost ? 'disabled' : ''}>
                Изучить (${cost} 🔮)
              </button>
            </div>`;
          }).join('');

          const talentsHtml = Data.MURDOLF_TALENTS.map(t => {
            const owned = !!this.state.talents[t.id];
            return `<div class="card" style="${owned ? 'border-color:var(--gold)' : ''}">
              <div style="display:flex;justify-content:space-between;">
                <strong>${t.icon} ${t.name}</strong>
                <span class="tag">${t.branch}</span>
              </div>
              <div style="font-size:12px;color:var(--text-muted)">${t.desc}</div>
              <button class="btn btn-sm ${owned ? 'btn-gold' : 'btn-arcane'}" data-act="buy-talent" data-id="${t.id}" ${owned || this.state.shards < t.cost ? 'disabled' : ''}>
                ${owned ? '✓ Изучено' : `Открыть (${t.cost} 🔮)`}
              </button>
            </div>`;
          }).join('');

          const staffsHtml = Data.HERO_WEAPONS.map(w => {
            const owned = this.state.ownedStaffs.includes(w.id);
            const eq = this.state.equippedStaff === w.id;
            return `<div class="card" style="${eq ? 'border-color:var(--gold)' : ''}">
              <strong>${w.icon} ${w.name}</strong>
              <div style="font-size:12px;color:var(--text-muted)">${w.desc}</div>
              <button class="btn btn-sm ${eq ? 'btn-gold' : ''}" data-act="buy-staff" data-id="${w.id}" ${!owned && this.state.gold < w.cost ? 'disabled' : ''}>
                ${eq ? '✓ В руках' : (owned ? 'Взять в бой' : `Купить (${w.cost} 🪙)`)}
              </button>
            </div>`;
          }).join('');

          const spellsHtml = Data.HERO_ABILITIES.map(ab => {
            const unlocked = ab.unlocked ||
              (ab.id === 'chain_cataclysm' && this.state.achievementsUnlocked.includes('wave_10')) ||
              (ab.id === 'stasis_seal' && this.state.achievementsUnlocked.includes('wave_20')) ||
              (ab.id === 'soul_harvest' && this.state.achievementsUnlocked.includes('first_fusion'));
            const eq = (this.state.equippedAbilities || []).includes(ab.id);
            return `<div class="card" style="${eq ? 'border-color:#66e0ff' : ''}">
              <div style="display:flex;justify-content:space-between;">
                <strong>${ab.icon} ${ab.name}</strong>
                <span class="tag">КД ${ab.cd}с</span>
              </div>
              <div style="font-size:12px;color:var(--text-muted)">${unlocked ? ab.desc : `🔒 ${ab.unlockHint}`}</div>
              <button class="btn btn-sm ${eq ? 'active-tool' : ''}" data-act="toggle-ability-slot" data-id="${ab.id}" ${!unlocked ? 'disabled' : ''}>
                ${eq ? '✓ В слоте (1–3)' : 'Выбрать в слот'}
              </button>
            </div>`;
          }).join('');

          this.openModal(
            `⚒️ Кузница Цитадели и Гримуар Мурдольфа (${this.state.gold} 🪙 | ${this.state.shards} 🔮)`,
            `<h4 style="color:var(--gold);margin:0 0 8px 0;">Постоянные улучшения за Золото</h4>
            <div class="grid-3">${metaHtml}</div>
            <h4 style="color:var(--shard);margin:16px 0 8px 0;">Исследования Первородного Кристалла (Осколки)</h4>
            <div class="grid-2">${crystalHtml}</div>
            <h4 style="color:var(--gold);margin:16px 0 8px 0;">Древо талантов Архимага Мурдольфа</h4>
            <div class="grid-3">${talentsHtml}</div>
            <h4 style="color:var(--gold);margin:16px 0 8px 0;">Арсенал посохов и Конструктор 3 заклинаний</h4>
            <div class="grid-2">${staffsHtml}</div>
            <div class="grid-3" style="margin-top:10px;">${spellsHtml}</div>`,
            'upgrades'
          );
        }

        _openSettlementModal(tab = 'farm') {
          const s = this.state.settlement;
          const res = s.resources;
          const cap = this.settlement.getStorageCap();
          const tabs = `
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;">
              <button class="btn btn-sm ${tab === 'farm' ? 'btn-gold' : ''}" data-act="open-settlement" data-tab="farm">🌾 Ферма и Загон</button>
              <button class="btn btn-sm ${tab === 'forge' ? 'btn-gold' : ''}" data-act="open-settlement" data-tab="forge">⚒️ Руническая Кузня</button>
              <button class="btn btn-sm ${tab === 'kitchen' ? 'btn-gold' : ''}" data-act="open-settlement" data-tab="kitchen">🍲 Кухня и Алхимия</button>
              <button class="btn btn-sm ${tab === 'buildings' ? 'btn-gold' : ''}" data-act="open-settlement" data-tab="buildings">🏗️ Постройки и Рынок</button>
              <button class="btn btn-sm ${tab === 'caravan' ? 'btn-gold' : ''}" data-act="open-settlement" data-tab="caravan">🐪 Караван и Вылазки</button>
            </div>
            <div class="res-group" style="margin-bottom:12px;">
              <span class="pill">🪵 ${Math.floor(res.wood)}/${cap}</span>
              <span class="pill">🪨 ${Math.floor(res.stone)}/${cap}</span>
              <span class="pill">🥕 ${Math.floor(res.food)}</span>
              <span class="pill">🌾 Корм: ${Math.floor(res.feed)}</span>
              <span class="pill">🎃 ${Math.floor(res.pumpkin || 0)} | 🌱 ${Math.floor(res.mint || 0)}</span>
              <span class="pill">🥚 ${Math.floor(res.eggs || 0)} | 🥛 ${Math.floor(res.milk || 0)} | 🧶 ${Math.floor(res.wool || 0)}</span>
              <span class="pill">🌿 ${Math.floor(res.herbs || 0)} | 🪷 ${Math.floor(res.lotus || 0)}</span>
            </div>`;

          let content = '';
          if (tab === 'farm') {
            const farmLvl = s.buildings.farm || 1;
            const speedMult = 1 + (farmLvl - 1) * 0.08;
            const plotsHtml = s.plots.map(p => {
              if (!p.cropId) {
                const seedBtns = Data.CROPS.filter(c => (s.seeds[c.id] || 0) > 0).map(c =>
                  `<button class="btn btn-sm" data-act="plant-plot" data-plot="${p.id}" data-crop="${c.id}">${c.icon} (${s.seeds[c.id]})</button>`
                ).join('');
                return `<div class="card"><strong>Грядка #${p.id + 1} (Пусто)</strong><div style="display:flex;flex-wrap:wrap;gap:4px;">${seedBtns || '<span style="color:var(--text-muted)">Купите семена ниже</span>'}</div></div>`;
              }
              const crop = Data.CROPS.find(c => c.id === p.cropId);
              const totalSec = (crop?.growSec || 60) / speedMult;
              const elapsed = (Date.now() - p.plantedAt) / 1000;
              const ready = elapsed >= totalSec;
              return `<div class="card" style="${ready ? 'border-color:var(--xp)' : ''}">
                <strong>${crop?.icon} ${crop?.name}</strong>
                <div style="font-size:12px;color:var(--text-muted)">${ready ? '✨ Созрело!' : `Осталось: ${Math.ceil(totalSec - elapsed)} сек.`}</div>
                <button class="btn btn-sm ${ready ? 'btn-gold' : ''}" data-act="harvest-plot" data-plot="${p.id}" ${!ready ? 'disabled' : ''}>Собрать урожай</button>
              </div>`;
            }).join('');

            const seedsHtml = Data.CROPS.map(c =>
              `<button class="btn btn-sm" data-act="buy-seed" data-crop="${c.id}">${c.icon} ${c.name} (${c.seedCost}🪙 | есть: ${s.seeds[c.id] || 0})</button>`
            ).join('');

            const animalsHtml = s.animals.map(a => {
              const def = Data.ANIMALS.find(x => x.id === a.typeId);
              const elapsed = (Date.now() - a.lastCollectedAt) / 1000;
              const ready = elapsed >= (def?.cycleSec || 90);
              return `<div class="card">
                <strong>${def?.icon} ${def?.name}</strong>
                <div style="font-size:12px;color:var(--text-muted)">${ready ? `Готово: ${def?.productName}` : `Осталось: ${Math.ceil((def?.cycleSec || 90) - elapsed)} сек.`}</div>
                <button class="btn btn-sm ${ready ? 'btn-gold' : ''}" data-act="collect-animal" data-uid="${a.uid}" ${!ready ? 'disabled' : ''}>Собрать (1🌾 корм)</button>
              </div>`;
            }).join('');

            const buyAnimalBtns = Data.ANIMALS.map(a =>
              `<button class="btn btn-sm" data-act="buy-animal" data-id="${a.id}">${a.icon} ${a.name} (${a.buyCost}🪙)</button>`
            ).join('');

            content = `<div class="grid-3">${plotsHtml}</div>
              <div style="margin:12px 0;display:flex;flex-wrap:wrap;gap:6px;">${seedsHtml}</div>
              <h4 style="color:var(--gold);margin:10px 0 6px 0;">Загон прислужников (${s.animals.length}/${this.settlement.getMaxAnimals()})</h4>
              <div class="grid-3">${animalsHtml}</div>
              <div style="margin-top:10px;display:flex;flex-wrap:wrap;gap:6px;">${buyAnimalBtns}</div>`;
          } else if (tab === 'forge') {
            const slotCards = Object.values(Data.RELIC_SLOTS).map(sl => {
              const eqUid = this.state.equippedRelics[sl.id];
              const eqRel = this.state.relicInventory.find(r => r.uid === eqUid);
              return `<div class="card">
                <strong>${sl.icon} ${sl.name}</strong>
                <div style="font-size:12px;color:var(--text-muted)">${sl.desc}</div>
                <div style="font-size:12px;color:var(--gold)">Надето: ${eqRel ? `${eqRel.icon} ${eqRel.name}` : 'Ничего'}</div>
                <button class="btn btn-sm btn-arcane" data-act="forge-relic" data-slot="${sl.id}">Выковать (12🪵 10🪨 2🧶 3🔮)</button>
              </div>`;
            }).join('');

            const invHtml = this.state.relicInventory.map(r => {
              const isEq = this.state.equippedRelics[r.slot] === r.uid;
              const rarCol = Data.RARITY_CONFIG[r.rarity]?.color || '#fff';
              return `<div class="card" style="border-color:${isEq ? 'var(--gold)' : rarCol}">
                <div style="display:flex;justify-content:space-between;">
                  <strong style="color:${rarCol}">${r.icon} ${r.name}</strong>
                  <span class="tag">${Data.RARITY_CONFIG[r.rarity]?.name}</span>
                </div>
                <div style="font-size:12px;">${r.effectDesc}</div>
                <div style="font-size:11px;color:#66e0ff;">${r.affixes.map(a => `✦ ${a.label}`).join('<br>')}</div>
                <div style="display:flex;gap:5px;flex-wrap:wrap;">
                  <button class="btn btn-sm ${isEq ? 'btn-gold' : ''}" data-act="equip-relic" data-uid="${r.uid}">${isEq ? '✓ Надето' : 'Надеть'}</button>
                  <button class="btn btn-sm" data-act="reforge-relic" data-uid="${r.uid}">Перековать (1🧶 5🪨 2🔮)</button>
                  <button class="btn btn-sm btn-danger" data-act="dismantle-relic" data-uid="${r.uid}">♻️ +2🔮</button>
                </div>
              </div>`;
            }).join('');

            content = `<div class="grid-3">${slotCards}</div>
              <h4 style="color:var(--gold);margin:14px 0 8px 0;">Хранилище реликвий (${this.state.relicInventory.length})</h4>
              <div class="grid-2">${invHtml || '<div style="color:var(--text-muted)">Выкуйте первую реликвию Архимага выше!</div>'}</div>`;
          } else if (tab === 'kitchen') {
            const mealsHtml = Data.MEAL_RECIPES.map(m => {
              const count = this.state.meals[m.id] || 0;
              const reqTxt = Object.entries(m.req).map(([k, v]) => `${v} ${k}`).join(', ');
              return `<div class="card">
                <div style="display:flex;justify-content:space-between;">
                  <strong>${m.icon} ${m.name}</strong>
                  <span class="tag">Запас: ${count}</span>
                </div>
                <div style="font-size:12px;color:var(--text-muted)">${m.desc}</div>
                <div style="font-size:11px;color:var(--gold)">Ингредиенты: ${reqTxt}</div>
                <button class="btn btn-sm btn-gold" data-act="cook-meal" data-id="${m.id}">Приготовить</button>
              </div>`;
            }).join('');

            const potionsHtml = Data.POTION_RECIPES.map(p => {
              const count = this.state.potions[p.id] || 0;
              return `<div class="card">
                <div style="display:flex;justify-content:space-between;">
                  <strong>${p.icon} ${p.name}</strong>
                  <span class="tag">Запас: ${count}</span>
                </div>
                <div style="font-size:12px;color:var(--text-muted)">${p.desc}</div>
                <button class="btn btn-sm btn-arcane" data-act="brew-potion" data-id="${p.id}">Сварить (${p.brewGold}🪙 + травы/еда)</button>
              </div>`;
            }).join('');

            content = `<h4 style="color:var(--gold);margin:0 0 8px 0;">🍲 Кухня Тёмного Очага (походные блюда)</h4>
              <div class="grid-2">${mealsHtml}</div>
              <h4 style="color:var(--shard);margin:14px 0 8px 0;">🧪 Алхимический котёл (боевые эликсиры)</h4>
              <div class="grid-3">${potionsHtml}</div>`;
          } else if (tab === 'buildings') {
            const remQuota = this.settlement.getRemainingQuota();
            const bHtml = Data.BUILDINGS.map(b => {
              const lvl = s.buildings[b.id] || 0;
              const gCost = Formulas.calcBuildingUpgradeCost(b.basePrice, lvl);
              return `<div class="card">
                <div style="display:flex;justify-content:space-between;">
                  <strong>${b.icon} ${b.name}</strong>
                  <span class="tag">Ур. ${lvl}/${b.maxLvl}</span>
                </div>
                <div style="font-size:12px;color:var(--text-muted)">${b.desc}</div>
                <button class="btn btn-sm btn-gold" data-act="upgrade-building" data-id="${b.id}" ${lvl >= b.maxLvl ? 'disabled' : ''}>
                  ${lvl >= b.maxLvl ? 'Макс. уровень' : `Улучшить (${gCost}🪙 ${lvl * 8}🪵 ${lvl * 6}🪨)`}
                </button>
              </div>`;
            }).join('');

            const sellItems = [
              { k: 'food', name: '🥕 Еда (1🪙)' }, { k: 'wood', name: '🪵 Дерево (1🪙)' },
              { k: 'stone', name: '🪨 Камень (1🪙)' }, { k: 'eggs', name: '🥚 Яйца (2🪙)' },
              { k: 'milk', name: '🥛 Молоко (2🪙)' }, { k: 'wool', name: '🧶 Шерсть (3🪙)' },
              { k: 'lotus', name: '🪷 Лотос (5🪙)' }
            ].map(it =>
              `<button class="btn btn-sm" data-act="sell-res" data-res="${it.k}" ${(res[it.k] || 0) < 1 || remQuota < 1 ? 'disabled' : ''}>Продать ${it.name}</button>`
            ).join('');

            content = `<div class="grid-3">${bHtml}</div>
              <h4 style="color:var(--gold);margin:14px 0 8px 0;">🎪 Торговая площадка (Остаток часовой квоты: ${remQuota} 🪙)</h4>
              <div style="display:flex;flex-wrap:wrap;gap:6px;">${sellItems}</div>`;
          } else if (tab === 'caravan') {
            const exp = s.expedition;
            const expRem = exp.active ? Math.max(0, Math.ceil((exp.endsAt - Date.now()) / 1000)) : 0;
            const car = s.caravan;
            const lotPrice = car.lotteryBought === 0 ? 35 : 55;

            const fragItems = [
              ...Data.LOTTERY_SCROLLS.map(x => ({ ...x, pool: 'scroll' })),
              ...Data.LOTTERY_TARP_ITEMS.map(x => ({ ...x, pool: 'tarp' }))
            ].map(it => {
              const owned = it.pool === 'scroll'
                ? this.state.unlockedScrolls.includes(it.id)
                : this.state.unlockedTarpItems.includes(it.id);
              return `<div class="card" style="${owned ? 'border-color:var(--xp)' : ''}">
                <strong>${it.name}</strong>
                <div style="font-size:11px;color:var(--text-muted)">${it.desc}</div>
                <button class="btn btn-sm" data-act="exchange-fragment" data-pool="${it.pool}" data-id="${it.id}" ${owned || (this.state.researchFragments || 0) < 3 ? 'disabled' : ''}>
                  ${owned ? '✓ Изучено' : 'Обменять (3📜)'}
                </button>
              </div>`;
            }).join('');

            content = `<div class="grid-2">
              <div class="card">
                <h4 style="margin:0;color:var(--gold)">👺 Вылазки прислужника Хаоса</h4>
                ${exp.active
                  ? `<div>Статус: ${expRem > 0 ? `В пути (${expRem} сек.)` : '✨ Вернулся с добычей!'}</div>
                     <button class="btn btn-gold" data-act="claim-expedition" ${expRem > 0 ? 'disabled' : ''}>Забрать трофеи</button>`
                  : `<div style="display:flex;gap:6px;flex-wrap:wrap;">
                       <button class="btn btn-sm" data-act="start-expedition" data-sec="60">Разведка (60с)</button>
                       <button class="btn btn-sm btn-gold" data-act="start-expedition" data-sec="180">Поход (3 мин)</button>
                       <button class="btn btn-sm btn-arcane" data-act="start-expedition" data-sec="300">Глубокий рейд (5 мин)</button>
                     </div>`}
              </div>
              <div class="card">
                <h4 style="margin:0;color:var(--gold)">🐪 Таинственный Караван (Попыток: ${car.lotteryBought}/2)</h4>
                <div style="font-size:12px;color:var(--text-muted)">Гарант редкого артефакта: ${car.pityCounter || 0}/9 | Фрагменты: ${this.state.researchFragments || 0}📜</div>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  <button class="btn btn-sm btn-gold" data-act="caravan-lottery" data-pool="scroll" ${car.lotteryBought >= 2 ? 'disabled' : ''}>📜 Свиток (${lotPrice}🪙)</button>
                  <button class="btn btn-sm btn-arcane" data-act="caravan-lottery" data-pool="tarp" ${car.lotteryBought >= 2 ? 'disabled' : ''}>🏺 Артефакт (${lotPrice}🪙)</button>
                </div>
              </div>
            </div>
            <h4 style="color:var(--gold);margin:14px 0 8px 0;">📜 Архив Фрагментов исследований</h4>
            <div class="grid-3">${fragItems}</div>`;
          }

          this.openModal('🏘️ Поселение Цитадели и Тёмный Очаг', tabs + content, 'settlement');
        }

        _openCodexModal() {
          const q = (this.codexSearch || '').toLowerCase().trim();
          const filter = this.codexFilter || 'all';
          const pinned = this.state.pinnedFusions || [];

          const baseName = (id) => Data.BASE_MODULES.find(m => m.id === id)?.name || id;
          const evoName = (id) => Data.FUSION_RECIPES.find(r => r.id === id)?.name || id;

          const evoList = Data.FUSION_RECIPES.filter(r => {
            if (filter === 'mythic') return false;
            if (filter === 'pinned' && !pinned.includes(r.id)) return false;
            if (q && !r.name.toLowerCase().includes(q) && !r.desc.toLowerCase().includes(q)) return false;
            return true;
          }).map(r => {
            const isPin = pinned.includes(r.id);
            const disc = this.state.discoveredFusions.includes(r.id);
            return `<div class="card" style="${isPin ? 'border-color:#66e0ff' : ''}">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong>${r.icon} ${r.name}</strong>
                <button class="btn btn-sm ${isPin ? 'active-tool' : ''}" data-act="toggle-pin-fusion" data-id="${r.id}">${isPin ? '📌 Закреплено' : '📌 В фокус'}</button>
              </div>
              <div style="font-size:12px;color:var(--gold)">Рецепт (III ранг): ${baseName(r.a)} + ${baseName(r.b)}</div>
              <div style="font-size:12px;color:var(--text-muted)">${r.desc}</div>
              <div style="font-size:11px;color:#ffd740;">${r.star3Desc}</div>
              <div style="font-size:11px;color:${disc ? 'var(--xp)' : 'var(--text-muted)'}">${disc ? '✓ Открыто в коллекции' : '○ Ещё не собрано'}</div>
            </div>`;
          }).join('');

          const mythicList = (filter === 'all' || filter === 'mythic' || filter === 'pinned')
            ? Data.MYTHIC_FUSIONS.filter(m => {
                if (filter === 'pinned' && !pinned.includes(m.id)) return false;
                if (q && !m.name.toLowerCase().includes(q) && !m.desc.toLowerCase().includes(q)) return false;
                return true;
              }).map(m => {
                const isPin = pinned.includes(m.id);
                return `<div class="card" style="border-color:#ff4d6d;">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <strong style="color:#ff80ab">${m.icon} ${m.name} (IV Ранг)</strong>
                    <button class="btn btn-sm ${isPin ? 'active-tool' : ''}" data-act="toggle-pin-fusion" data-id="${m.id}">${isPin ? '📌 Закреплено' : '📌 В фокус'}</button>
                  </div>
                  <div style="font-size:12px;color:var(--gold)">Катаклизм: ${evoName(m.evo)} (III) + ${baseName(m.base)} (III)</div>
                  <div style="font-size:12px;color:var(--text-muted)">${m.desc}</div>
                </div>`;
              }).join('')
            : '';

          this.openModal(
            `📖 Гримуар Эволюций и Мифов (${this.state.discoveredFusions.length}/${Data.FUSION_RECIPES.length + Data.MYTHIC_FUSIONS.length})`,
            `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;align-items:center;">
              <input type="text" data-input="codex-search" value="${String(this.codexSearch || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}" placeholder="Поиск эволюции..." style="flex:1;min-width:180px;" />
              <button class="btn btn-sm ${filter === 'all' ? 'btn-gold' : ''}" data-act="codex-filter" data-filter="all">Все (54)</button>
              <button class="btn btn-sm ${filter === 'mythic' ? 'btn-mythic' : ''}" data-act="codex-filter" data-filter="mythic">❖ Колоссы IV (9)</button>
              <button class="btn btn-sm ${filter === 'pinned' ? 'active-tool' : ''}" data-act="codex-filter" data-filter="pinned">📌 Закреплённые (${pinned.length}/2)</button>
            </div>
            <div class="grid-2">${mythicList}${evoList}</div>`,
            'codex'
          );
        }

        _openTrophiesModal() {
          const biomesHtml = Data.BIOMES.map(b => {
            const busts = b.bosses.map((bName, idx) => {
              const key = `${b.id}_${idx + 1}`;
              const unlocked = this.state.defeatedBosses.includes(key);
              return `<div class="trophy-bust ${unlocked ? 'unlocked' : ''}">
                <div>${unlocked ? '👑' : '🔒'}</div>
                <div style="font-weight:700;margin-top:2px;">${bName}</div>
              </div>`;
            }).join('');
            return `<div class="card" style="margin-bottom:10px;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong>${b.icon} Биом ${b.id}: ${b.name}</strong>
                <span class="tag" style="color:var(--gold)">Бонус за каждый бюст: ${b.trophyBonus.label}</span>
              </div>
              <div class="grid-4" style="grid-template-columns:repeat(5, minmax(0, 1fr));">${busts}</div>
            </div>`;
          }).join('');

          const scenariosHtml = Data.STORY_SCENARIOS.map(sc => {
            const done = this.state.completedScenarios.includes(sc.id);
            return `<div class="card" style="${done ? 'border-color:var(--xp)' : ''}">
              <div style="display:flex;justify-content:space-between;">
                <strong>${sc.icon} ${sc.name}</strong>
                <span class="tag">${done ? '✓ Пройдено' : `Цель: ${sc.targetWave} волн`}</span>
              </div>
              <div style="font-size:12px;color:var(--text-muted)">${sc.desc}</div>
              <div style="font-size:12px;color:var(--seal)">Награда: +${sc.rewardShards}🔮 и +${sc.rewardSeals}💮</div>
              <button class="btn btn-sm btn-gold" data-act="start-scenario" data-id="${sc.id}">Начать испытание</button>
            </div>`;
          }).join('');

          this.openModal(
            `🏆 Зал Трофеев (${this.state.defeatedBosses.length}/50) и Сюжетные Испытания`,
            `<h4 style="color:var(--gold);margin:0 0 8px 0;">Сюжетные испытания Архимага (Награда: Печати Вознесения)</h4>
            <div class="grid-3" style="margin-bottom:16px;">${scenariosHtml}</div>
            <h4 style="color:var(--gold);margin:0 0 8px 0;">Галерея поверженных боссов Ордена Света</h4>
            ${biomesHtml}`,
            'trophies'
          );
        }

        _openAscensionModal() {
          const specsHtml = Data.SPIRE_SPECIALIZATIONS.map(sp => {
            const active = this.state.spireSpec === sp.id;
            return `<div class="card" style="${active ? 'border-color:var(--gold)' : ''}">
              <strong>${sp.icon} ${sp.name}</strong>
              <div style="font-size:12px;color:var(--text-muted)">${sp.desc}</div>
              <button class="btn btn-sm ${active ? 'btn-gold' : ''}" data-act="select-spire-spec" data-id="${sp.id}">
                ${active ? '✓ Активная специализация' : 'Выбрать шпиль'}
              </button>
            </div>`;
          }).join('');

          const constHtml = Data.ASCENSION_CONSTELLATIONS.map(c => {
            const owned = !!this.state.constellations[c.id];
            return `<div class="card" style="${owned ? 'border-color:var(--seal)' : ''}">
              <strong>${c.icon} ${c.name}</strong>
              <div style="font-size:12px;color:var(--text-muted)">${c.desc}</div>
              <button class="btn btn-sm ${owned ? 'btn-gold' : 'btn-ascend'}" data-act="buy-constellation" data-id="${c.id}" ${owned || this.state.ascensionSeals < c.cost ? 'disabled' : ''}>
                ${owned ? '✓ Пробуждено' : `Активировать (${c.cost} 💮)`}
              </button>
            </div>`;
          }).join('');

          const ritualsHtml = Data.DARK_RITUALS.map(r => {
            const active = (this.state.activeRituals || []).includes(r.id);
            return `<div class="card" style="${active ? 'border-color:#ff4d6d' : ''}">
              <strong>${r.icon} ${r.name}</strong>
              <div style="font-size:12px;color:var(--text-muted)">${r.desc}</div>
              <button class="btn btn-sm ${active ? 'btn-danger' : ''}" data-act="toggle-ritual" data-id="${r.id}">
                ${active ? '✓ Ритуал активен' : 'Принять проклятие'}
              </button>
            </div>`;
          }).join('');

          const estSeals = Math.max(1, Math.floor((this.state.unlockedBiome - 1) * 2 + (this.state.stats.bestWave || 1) / 15));

          this.openModal(
            `💮 Алтарь Вознесения (Ступень ${this.state.ascensionLevel} | Печати: ${this.state.ascensionSeals} 💮)`,
            `<div class="card" style="border-color:var(--seal);margin-bottom:14px;">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
                <div>
                  <strong style="color:var(--seal);font-size:15px;">Ритуал Великого Вознесения</strong>
                  <div style="font-size:12px;color:var(--text-muted)">Сбрасывает золото и прогресс биомов, даруя +5% урона/HP за ступень и <strong>+${estSeals} 💮 Печатей</strong>.</div>
                </div>
                <button class="btn btn-ascend" data-act="perform-ascension">💮 Совершить Вознесение (+${estSeals} 💮)</button>
              </div>
              <div style="margin-top:8px;display:flex;align-items:center;gap:10px;">
                <span>Уровень Одержимости (усложнение врагов ради бонуса наград): <strong>${this.state.obsessionTier || 0}/10</strong></span>
                <input type="range" min="0" max="10" value="${this.state.obsessionTier || 0}" data-change="obsession-tier" />
              </div>
            </div>
            <h4 style="color:var(--gold);margin:0 0 8px 0;">Специализация Чёрного Шпиля</h4>
            <div class="grid-3">${specsHtml}</div>
            <h4 style="color:var(--seal);margin:14px 0 8px 0;">Астральные Созвездия (навсегда)</h4>
            <div class="grid-2">${constHtml}</div>
            <h4 style="color:#ff4d6d;margin:14px 0 8px 0;">Тёмные Ритуалы (Риск / Награда в вылазках)</h4>
            <div class="grid-2">${ritualsHtml}</div>`,
            'ascension'
          );
        }

        _openJukeboxModal() {
          const tracks = this.audio.getTracks();
          const cur = this.audio.getCurrentTrack();

          const tracksHtml = tracks.map(tr => {
            const isCur = cur.id === tr.id;
            return `<div class="track-card ${isCur ? 'active-track' : ''}">
              <div>
                <strong>${isCur ? '🔊' : '🎵'} ${tr.title}</strong>
                <div style="font-size:11px;color:var(--text-muted)">${tr.subtitle} • ${tr.bpm} BPM (${tr.keyName})</div>
              </div>
              <button class="btn btn-sm ${isCur && cur.isManual ? 'btn-gold' : ''}" data-act="play-track" data-id="${tr.id}">
                ${isCur && cur.isManual ? 'Закреплено' : 'Включить'}
              </button>
            </div>`;
          }).join('');

          this.openModal(
            '🎵 Соборный Орган Бездны и Настройки',
            `<div class="card" style="margin-bottom:12px;">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
                <span>Режим композиций: <strong>${cur.isManual ? cur.title : 'Авто-смена по локации и бою'}</strong></span>
                <div style="display:flex;gap:6px;">
                  <button class="btn btn-sm ${!cur.isManual ? 'btn-gold' : ''}" data-act="play-track" data-id="auto">🔄 Авто-тема</button>
                  <button class="btn btn-sm" data-act="toggle-mute">${this.audio.muted ? '🔇 Включить звук' : '🔊 Выключить звук'}</button>
                </div>
              </div>
              <div class="grid-3" style="margin-top:10px;">
                <label>Общая громкость <input type="range" min="0" max="1" step="0.05" value="${this.state.settings.masterVol}" data-input="vol-master" /></label>
                <label>Музыка <input type="range" min="0" max="1" step="0.05" value="${this.state.settings.musicVol}" data-input="vol-music" /></label>
                <label>Звуки боя <input type="range" min="0" max="1" step="0.05" value="${this.state.settings.sfxVol}" data-input="vol-sfx" /></label>
              </div>
            </div>
            ${tracksHtml}
            <div class="card" style="margin-top:14px;">
              <h4 style="margin:0;color:var(--gold)">💾 Управление сохранением</h4>
              <textarea id="saveJsonBox" placeholder="Нажмите «Экспорт», чтобы получить код сохранения, или вставьте код сюда для импорта..."></textarea>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button class="btn btn-sm btn-gold" data-act="export-save">📤 Экспорт JSON</button>
                <button class="btn btn-sm btn-arcane" data-act="import-save">📥 Импорт JSON</button>
                <button class="btn btn-sm btn-danger" data-act="reset-save">🗑️ Сбросить прогресс</button>
              </div>
            </div>`,
            'jukebox'
          );
        }

        _openBattleStatsModal() {
          const b = this.battle;
          if (!b) return;
          const synHtml = Data.SYNERGY_DEFS.map(sd => {
            const cnt = b.synergies[sd.element] || 0;
            return `<div class="card" style="${cnt >= 2 ? 'border-color:var(--gold)' : ''}">
              <div style="display:flex;justify-content:space-between;">
                <strong>${sd.icon} ${sd.name}</strong>
                <span class="tag">${cnt} сфер</span>
              </div>
              <div style="font-size:12px;color:${cnt >= 2 ? 'var(--xp)' : 'var(--text-muted)'}">2+: ${sd.desc}</div>
              <div style="font-size:11px;color:${cnt >= 4 ? '#66e0ff' : 'var(--text-muted)'}">${sd.tier4Desc}</div>
              <div style="font-size:11px;color:${cnt >= 6 ? '#ffd740' : 'var(--text-muted)'}">${sd.tier6Desc}</div>
            </div>`;
          }).join('');

          const rxHtml = Data.ELEMENTAL_REACTIONS.map(rx =>
            `<div class="card">
              <strong>${rx.icon} ${rx.name} (${rx.combo})</strong>
              <div style="font-size:12px;color:var(--text-muted)">${rx.desc}</div>
              <div style="font-size:11px;color:var(--gold)">Сработало в бою: ${b.reactionCounts[rx.id] || 0} раз</div>
            </div>`
          ).join('');

          this.openModal(
            '📊 Стихийные Синергии и Реакции Цитадели',
            `<div class="grid-3">${synHtml}</div>
            <h4 style="color:var(--gold);margin:14px 0 8px 0;">Стихийные реакции</h4>
            <div class="grid-2">${rxHtml}</div>`
          );
        }

        _openAboutModal() {
          this.openModal(
            '👤 Об авторе',
            `<div class="about-author-wrap">
              <div class="author-qr-card">
                <img class="author-qr" src="data:image/webp;base64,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" alt="QR-код автора @CRAZYINESS" />
                <div class="author-chip">📲 @CRAZYINESS</div>
                <div style="font-size:12px;color:var(--text-muted);text-align:center;">Telegram • Отсканируйте QR-код, чтобы перейти к автору.</div>
              </div>
              <div class="card author-info-card" style="min-height:100%;justify-content:flex-start;">
                <h3 style="margin:0;color:var(--gold)">Создатель проекта</h3>
                <div class="author-role-line">Дизайнер, Автор и Разработчик: Crazyiness</div>
                <div style="font-size:13px;line-height:1.6;color:var(--text-main);">Evil Tower: Age of Ascension</div>
                <div style="display:flex;flex-wrap:wrap;gap:8px;">
                  <span class="pill">🧙 Мурдольф и Цитадель</span>
                  <span class="pill" style="color:var(--gold)">✨ Visual Plus 13</span>
                </div>
                <div class="author-boosty">
                  <div class="author-boosty-head">
                    <img class="author-boosty-icon" src="data:image/png;base64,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" alt="Логотип Boosty" width="48" height="48" />
                    <div><div class="author-boosty-name">Boosty</div><div class="author-boosty-note">Поддержка автора</div></div>
                  </div>
                  <img class="author-boosty-qr" src="data:image/webp;base64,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" alt="QR-код Boosty автора Crazyiness" width="1155" height="1155" />
                  <p class="author-boosty-note" style="text-align:center;">Отсканируйте QR-код, чтобы перейти на Boosty.</p>
                </div>
              </div>
            </div>`,
            'about'
          );
        }

        renderUI() {
          if (!this.uiLayer) return;
          this.renderedDraft = this.battle?.tower.activeChoices || null;
          if (this.battle) {
            this._renderBattleHUD();
          } else {
            this._renderLobbyUI();
          }
        }

        _renderLobbyUI() {
          const s = this.state;
          const biomeOpts = Data.BIOMES.map(b =>
            `<option value="${b.id}" ${s.selectedBiome === b.id ? 'selected' : ''} ${b.id > s.unlockedBiome ? 'disabled' : ''}>
              ${b.id}. ${b.icon} ${b.name} ${b.id > s.unlockedBiome ? '🔒' : ''}
            </option>`
          ).join('');

          const startModOpts = Data.BASE_MODULES.filter(m => m.orbitRing === 'outer').map(m =>
            `<option value="${m.id}" ${s.startingModuleId === m.id ? 'selected' : ''}>${m.icon} ${m.name}</option>`
          ).join('');

          const staffOpts = Data.HERO_WEAPONS.filter(w => s.ownedStaffs.includes(w.id)).map(w =>
            `<option value="${w.id}" ${s.equippedStaff === w.id ? 'selected' : ''}>${w.icon} ${w.name}</option>`
          ).join('');

          const famOpts = Data.FAMILIARS.map(f =>
            `<option value="${f.id}" ${s.selectedFamiliar === f.id ? 'selected' : ''}>${f.icon} ${f.name}</option>`
          ).join('');

          const mealOpts = `<option value="">Без блюда</option>` + Data.MEAL_RECIPES.map(m => {
            const cnt = s.meals?.[m.id] || 0;
            return `<option value="${m.id}" ${s.activeMeal === m.id ? 'selected' : ''} ${cnt <= 0 ? 'disabled' : ''}>
              ${m.icon} ${m.name} (ост. ${cnt})
            </option>`;
          }).join('');

          const docHtml = Data.BATTLE_DOCTRINES.map(d =>
            `<label style="display:flex;align-items:center;gap:6px;font-size:12px;cursor:pointer;" title="${d.desc}">
              <input type="checkbox" data-change="toggle-doctrine" data-id="${d.id}" ${s.doctrines?.[d.id] ? 'checked' : ''} />
              <span>${d.icon} ${d.name}</span>
            </label>`
          ).join('');

          const curTrack = this.audio.getCurrentTrack();
          const curBiome = Data.BIOMES.find(b => b.id === s.selectedBiome) || Data.BIOMES[0];

          this.uiLayer.innerHTML = `
            <div class="hud-top interactive">
              <div class="res-group">
                <span class="pill" style="color:var(--gold)">🪙 ${Math.floor(s.gold)}</span>
                <span class="pill" style="color:var(--shard)">🔮 ${Math.floor(s.shards)}</span>
                <span class="pill" style="color:var(--seal)">💮 ${s.ascensionSeals || 0}</span>
                <span class="pill">👑 Вознесение: ${s.ascensionLevel || 0}</span>
              </div>
              <div class="res-group">
                <button class="music-widget" data-act="open-jukebox">🎵 ${curTrack.title}</button>
                <button class="btn btn-sm" data-act="toggle-mute">${this.audio.muted ? '🔇' : '🔊'}</button>
              </div>
            </div>

            <div class="center-screen interactive">
              <h1 class="title-logo">EVIL TOWER: AGE OF ASCENSION</h1>
              <p class="subtitle">Тёмный Архимаг Мурдольф и орбитальные конструкты против Ордена Света (v4.0)</p>

              <div class="grid-2" style="margin-bottom:14px;">
                <div class="card">
                  <strong style="color:var(--gold)">🗺️ Подготовка к обороне Цитадели</strong>
                  <label style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                    <span>Биом:</span>
                    <select data-change="select-biome">${biomeOpts}</select>
                  </label>
                  <div style="font-size:12px;color:var(--text-muted)">${curBiome.icon} ${curBiome.mech}</div>
                  <label style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                    <span>Стартовый модуль:</span>
                    <select data-change="select-start-mod">${startModOpts}</select>
                  </label>
                  <label style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                    <span>Посох Мурдольфа:</span>
                    <select data-change="select-staff">${staffOpts}</select>
                  </label>
                </div>

                <div class="card">
                  <strong style="color:var(--gold)">👺 Спутник, Очаг и Боевые Доктрины</strong>
                  <label style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                    <span>Прислужник:</span>
                    <select data-change="select-familiar">${famOpts}</select>
                  </label>
                  <label style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                    <span>Блюдо очага:</span>
                    <select data-change="select-meal">${mealOpts}</select>
                  </label>
                  <div style="display:flex;flex-direction:column;gap:4px;margin-top:4px;">
                    ${docHtml}
                  </div>
                </div>
              </div>

              <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-bottom:16px;">
                <button class="btn btn-gold" style="font-size:15px;padding:12px 22px;" data-act="start-standard">⚔️ В БОЙ: ОБОРОНА ШПИЛЯ</button>
                <button class="btn btn-arcane" data-act="start-endless">♾️ Бесконечный режим (Рекорд: ${s.bestEndlessWave || 1})</button>
                <button class="btn" data-act="start-daily">📅 Ежедневный забег</button>
                <button class="btn" data-act="start-sandbox">🧪 Песочница</button>
              </div>

              <div class="grid-4">
                <button class="btn" data-act="open-upgrades">⚒️ Кузница и Таланты</button>
                <button class="btn" data-act="open-settlement">🏘️ Поселение и Очаг</button>
                <button class="btn" data-act="open-codex">📖 Гримуар Эволюций</button>
                <button class="btn" data-act="open-trophies">🏆 Трофеи и Сценарии</button>
                <button class="btn btn-ascend" data-act="open-ascension">💮 Алтарь Вознесения</button>
                <button class="btn" data-act="open-jukebox">🎵 Орган и Сохранение</button>
                <button class="btn btn-arcane" data-act="open-about">👤 Об авторе</button>
              </div>
            </div>

            <div style="text-align:center;font-size:11px;color:var(--text-muted);">
              Нажимайте на арену для удара Первородным Кристаллом • Собирайте тактические сферы и аномалии
            </div>
          `;
        }

        _renderBattleHUD() {
          const b = this.battle;
          const hpPct = Math.max(0, Math.min(100, (b.tower.hp / Math.max(1, b.tower.maxHp)) * 100));
          const shPct = b.tower.maxShield > 0 ? Math.max(0, Math.min(100, (b.tower.shield / b.tower.maxShield) * 100)) : 0;
          const xpPct = Math.max(0, Math.min(100, (b.tower.xp / Math.max(1, b.tower.xpToNext)) * 100));

          const boss = b.enemies.find(e => e.isBoss && e.hp > 0);
          const bossHtml = boss ? `
            <div class="boss-bar interactive">
              <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;color:#ff80ab;margin-bottom:4px;">
                <span>👑 ${boss.name}</span>
                <span>${Math.ceil(boss.hp)} / ${boss.maxHp} HP</span>
              </div>
              <div class="bar-wrap" style="width:100%;height:12px;">
                <div class="bar-fill" style="width:${Math.max(0, (boss.hp / boss.maxHp) * 100)}%;background:linear-gradient(90deg,#a61c3c,#ff4d6d);"></div>
              </div>
            </div>` : '';

          // Level-Up Draft Overlay
          let draftHtml = '';
          if (b.tower.activeChoices) {
            const cardsHtml = b.tower.activeChoices.map((c, idx) => {
              const rar = Data.RARITY_CONFIG[c.rarity] || Data.RARITY_CONFIG.common;
              return `<div class="card choice-card levelup-card ${c.isPinned ? 'pinned-card' : ''}" data-act="draft-pick" data-idx="${idx}" style="animation-delay:${(idx * 0.08).toFixed(2)}s;">
                <div>
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                    <span class="tag" style="color:${rar.color}">${rar.badge} ${rar.name}</span>
                    ${c.isPinned ? '<span class="tag" style="color:#66e0ff">📌 Фокус</span>' : ''}
                  </div>
                  <div style="font-size:24px;margin-bottom:4px;">${c.icon}</div>
                  <strong style="color:var(--gold);font-size:14px;">${c.title}</strong>
                  <div style="font-size:12px;color:var(--text-muted);margin-top:6px;">${c.desc}</div>
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;">
                  <span style="font-size:11px;color:var(--xp)">Клавиша [${idx + 1}]</span>
                  <button class="btn btn-sm btn-danger" data-act="draft-banish" data-idx="${idx}">🚫 Изгнать</button>
                </div>
              </div>`;
            }).join('');

            draftHtml = `<div class="center-screen interactive levelup-draft" style="max-width:860px;">
              <div class="draft-atmosphere" aria-hidden="true"></div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px;">
                <h3 class="levelup-title" style="margin:0;color:var(--gold)">✨ Новый уровень Цитадели (${b.tower.level})! Выберите усиление:</h3>
                <button class="btn btn-sm btn-arcane" data-act="draft-reroll" ${b.tower.rerollsLeft <= 0 ? 'disabled' : ''}>
                  🎲 Переброс (${b.tower.rerollsLeft})
                </button>
              </div>
              <div class="grid-3">${cardsHtml}</div>
            </div>`;
          }

          // Orbiting Modules Chips
          const readyFusions = b.getAvailableFusions();
          const readyMythics = b.getAvailableMythicFusions();
          const fusionModUids = new Set();
          readyFusions.forEach(f => { fusionModUids.add(f.modA.uid); fusionModUids.add(f.modB.uid); });
          readyMythics.forEach(m => { fusionModUids.add(m.evoMod.uid); fusionModUids.add(m.baseMod.uid); });

          const modChips = b.modules.map(m => {
            const def = b._getModuleDef(m.id);
            const rankStr = m.isMythic ? 'IV❖' : (m.isEvolved ? (Data.STAR_LABELS[m.stars || 1] || '★') : (Data.ROMAN_LEVELS[m.level] || 'I'));
            const cls = [
              'mod-chip',
              b.selectedModUid === m.uid ? 'selected-chip' : '',
              fusionModUids.has(m.uid) ? 'fusion-ready' : '',
              m.isMythic ? 'mythic-chip' : ''
            ].filter(Boolean).join(' ');
            return `<div class="${cls}" data-act="select-mod" data-uid="${m.uid}">
              <span>${def?.icon || '🔮'}</span>
              <span>${def?.name || m.id}</span>
              <strong style="color:var(--gold)">${rankStr}</strong>
            </div>`;
          }).join('');

          // Selected Module Inspector Strip
          let inspectorHtml = '';
          if (b.selectedModUid) {
            const sel = b.modules.find(m => m.uid === b.selectedModUid);
            if (sel) {
              const def = b._getModuleDef(sel.id);
              const canStar = sel.isEvolved && !sel.isMythic && (sel.stars || 1) < 3;
              const starCost = b.getStarUpgradeCost(sel);
              inspectorHtml = `<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;padding:6px 10px;background:rgba(20,36,52,0.95);border:1px solid #66e0ff;border-radius:8px;font-size:12px;">
                <div>
                  <strong>${def?.icon} ${def?.name}</strong> — <span style="color:var(--text-muted)">${def?.desc}</span>
                  ${sel.isEvolved && !sel.isMythic ? `<span style="color:#ffd740;margin-left:6px;">(${def?.star3Desc})</span>` : ''}
                </div>
                <div style="display:flex;gap:6px;">
                  ${canStar ? `<button class="btn btn-sm btn-gold" data-act="upgrade-star" data-uid="${sel.uid}" ${b.runStats.scrap < starCost && !b.sandboxMode ? 'disabled' : ''}>⭐ Звезда (${starCost}🔧)</button>` : ''}
                  <button class="btn btn-sm btn-danger" data-act="smelt-mod" data-uid="${sel.uid}">♻️ Переплавить</button>
                </div>
              </div>`;
            }
          }

          // Ready Fusions & Mythics Action Buttons
          const fusionBtns = [
            ...readyMythics.map(mf =>
              `<button class="btn btn-sm btn-mythic" data-act="fuse-mythic" data-id="${mf.recipe.id}">❖ ПРОБУДИТЬ КОЛОССА: ${mf.recipe.icon} ${mf.recipe.name}</button>`
            ),
            ...readyFusions.map(rf =>
              `<button class="btn btn-sm btn-gold" data-act="fuse-recipe" data-id="${rf.recipe.id}">✨ СЛИЯНИЕ: ${rf.recipe.icon} ${rf.recipe.name}</button>`
            )
          ].join('');

          // Sandbox quick spawn bar
          const sandboxBar = b.sandboxMode ? `
            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;padding:5px 8px;background:rgba(93,43,140,0.3);border:1px solid #b86bff;border-radius:8px;font-size:11px;">
              <strong>🧪 Песочница:</strong>
              <button class="btn btn-sm" data-act="sandbox-spawn-wave">+5 Волн</button>
              <button class="btn btn-sm" data-act="sandbox-spawn-mod" data-id="ballista">+Баллиста III</button>
              <button class="btn btn-sm" data-act="sandbox-spawn-mod" data-id="lightning_totem">+Гроза III</button>
              <button class="btn btn-sm" data-act="sandbox-spawn-mod" data-id="solar_prism">+Призма III</button>
              <button class="btn btn-sm" data-act="sandbox-spawn-mod" data-id="fire_crystal">+Огонь III</button>
              <button class="btn btn-sm" data-act="sandbox-spawn-mod" data-id="watchtower">+Око III</button>
            </div>` : '';

          const formDef = Data.ORBIT_FORMATIONS.find(f => f.id === b.orbitFormation) || Data.ORBIT_FORMATIONS[0];
          const crysDef = Data.CRYSTAL_MODES.find(c => c.id === b.tower.crystalMode) || Data.CRYSTAL_MODES[0];
          const prioLabels = { closest: '🎯 Ближний', dangerous: '⚠️ Опасный', boss: '👑 Босс', healer: '✨ Целитель' };

          const spellsHtml = b.hero.abilities.map((ab, i) => {
            const ready = ab.curCd <= 0 || b.sandboxMode;
            return `<button class="btn btn-sm ${ready ? 'btn-arcane' : ''}" data-act="cast-ability" data-idx="${i}" ${!ready ? 'disabled' : ''} title="${ab.desc}">
              ${ab.icon} [${i + 1}] ${ready ? '' : `${Math.ceil(ab.curCd)}с`}
            </button>`;
          }).join('');

          const potionsHtml = b.battlePotions.map(p =>
            `<button class="btn btn-sm" data-act="use-potion" data-id="${p.id}" ${p.used ? 'disabled' : ''} title="${p.desc}">
              ${p.icon} ${p.used ? '✓' : (b.sandboxMode ? '∞' : (this.state.potions[p.id] || 0))}
            </button>`
          ).join('');

          const manaCosts = {
            power: Math.floor(15 * Math.pow(1.32, b.manaUpgrades.power)),
            rate: Math.floor(18 * Math.pow(1.34, b.manaUpgrades.rate)),
            walls: Math.floor(14 * Math.pow(1.30, b.manaUpgrades.walls)),
            flow: Math.floor(20 * Math.pow(1.36, b.manaUpgrades.flow))
          };
          const repairCost = this.state.spireSpec === 'magoforge' ? 9 : 12;

          this.uiLayer.innerHTML = `
            <div>
              <div class="hud-top interactive">
                <div class="res-group">
                  <div class="bar-wrap" title="Прочность Цитадели">
                    <div class="bar-fill" style="width:${hpPct}%;background:linear-gradient(90deg,#9e1c1c,#e64545);"></div>
                    <div class="bar-text">❤️ ${Math.ceil(b.tower.hp)} / ${b.tower.maxHp}</div>
                  </div>
                  ${b.tower.maxShield > 0 ? `
                    <div class="bar-wrap" style="width:116px;" title="Энергетический щит">
                      <div class="bar-fill" style="width:${shPct}%;background:linear-gradient(90deg,#1c6b9e,#45b8e6);"></div>
                      <div class="bar-text">🛡️ ${Math.ceil(b.tower.shield)} / ${b.tower.maxShield}</div>
                    </div>` : ''}
                  <div class="bar-wrap" style="width:120px;" title="Опыт Цитадели">
                    <div class="bar-fill" style="width:${xpPct}%;background:linear-gradient(90deg,#238c47,#4cd97b);"></div>
                    <div class="bar-text">Ур.${b.tower.level} (${Math.floor(xpPct)}%)</div>
                  </div>
                </div>

                <div class="res-group">
                  <span class="pill">${b.biome.icon} Волна ${b.wave}${b.mode === 'standard' ? '/50' : (b.scenario ? `/${b.scenario.targetWave}` : '')}</span>
                  <span class="pill" style="color:var(--mana)">💧 ${Math.floor(b.mana)}/${b.maxMana}</span>
                  <span class="pill" style="color:var(--scrap)">🔧 ${b.runStats.scrap}</span>
                  <span class="pill" style="color:var(--gold)">🪙 +${b.runStats.goldEarned}</span>
                  <span class="pill" style="color:var(--shard)">🔮 +${b.runStats.shardsEarned}</span>
                </div>

                <div class="res-group">
                  <button class="btn btn-sm" data-act="open-battle-stats" title="Стихийные синергии">📊</button>
                  <button class="btn btn-sm" data-act="cycle-speed">⏩ ${b.speedMult}x</button>
                  <button class="btn btn-sm" data-act="toggle-pause">${b.paused ? '▶️' : '⏸️'}</button>
                  <button class="btn btn-sm" data-act="open-jukebox">🎵</button>
                  <button class="btn btn-sm btn-danger" data-act="retreat-battle" title="Завершить вылазку">🏳️</button>
                </div>
              </div>
              ${bossHtml}
            </div>

            ${draftHtml}

            <div class="hud-bottom interactive">
              ${sandboxBar}
              ${inspectorHtml}
              ${fusionBtns ? `<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">${fusionBtns}</div>` : ''}

              <div class="battle-dock">
                <div class="module-strip">
                  <span class="tag">Орбита ${b.modules.length}/${b.maxModuleSlots}</span>
                  ${modChips || '<span style="color:var(--text-muted);font-size:12px;">Нет установленных сфер</span>'}
                </div>

                <div class="res-group">
                  <button class="btn btn-sm" data-act="cycle-orbit" title="${formDef.desc}">${formDef.icon} ${formDef.name} [Q]</button>
                  <button class="btn btn-sm" data-act="cycle-crystal" title="${crysDef.desc}">💎 ${crysDef.name} [E]</button>
                  <button class="btn btn-sm ${b.tower.crystalCharge >= 100 ? 'btn-mythic' : ''}" data-act="crystal-overload" ${b.tower.crystalCharge < 100 && !b.sandboxMode ? 'disabled' : ''}>
                    ⚡ Гнев ${Math.floor(b.tower.crystalCharge)}% [R]
                  </button>
                  <button class="btn btn-sm" data-act="cycle-target">${prioLabels[b.targetPriority] || '🎯 Цель'}</button>
                </div>
              </div>

              <div class="battle-dock">
                <div class="res-group">
                  ${spellsHtml}
                  ${potionsHtml}
                  <button class="btn btn-sm ${b.activeTrapTool === 'fire_mine' ? 'active-tool' : ''}" data-act="toggle-trap" data-id="fire_mine" title="Установить огненную мину (18💧)">🔥 Мина</button>
                  <button class="btn btn-sm ${b.activeTrapTool === 'frost_ward' ? 'active-tool' : ''}" data-act="toggle-trap" data-id="frost_ward" title="Установить ледяную печать (16💧)">❄️ Печать</button>
                  <button class="btn btn-sm ${b.activeTrapTool === 'void_snare' ? 'active-tool' : ''}" data-act="toggle-trap" data-id="void_snare" title="Установить капкан бездны (22💧)">🌀 Капкан</button>
                </div>

                <div class="res-group">
                  <button class="btn btn-sm" data-act="mana-upg" data-id="power" ${b.mana < manaCosts.power ? 'disabled' : ''}>⚔️ Урон (${manaCosts.power}💧)</button>
                  <button class="btn btn-sm" data-act="mana-upg" data-id="rate" ${b.mana < manaCosts.rate ? 'disabled' : ''}>⚡ Темп (${manaCosts.rate}💧)</button>
                  <button class="btn btn-sm" data-act="mana-upg" data-id="walls" ${b.mana < manaCosts.walls ? 'disabled' : ''}>🧱 Стены (${manaCosts.walls}💧)</button>
                  <button class="btn btn-sm" data-act="mana-upg" data-id="flow" ${b.mana < manaCosts.flow ? 'disabled' : ''}>💧 Поток (${manaCosts.flow}💧)</button>
                  <button class="btn btn-sm btn-gold" data-act="scrap-repair" ${b.runStats.scrap < repairCost || b.tower.hp >= b.tower.maxHp || b.scrapRepairCd > 0 ? 'disabled' : ''}>🔧 Ремонт ${b.scrapRepairCd > 0 ? '[' + b.scrapRepairCd.toFixed(1) + 'с]' : '(' + repairCost + ')'}</button>
                </div>
              </div>
            </div>
          `;
        }

        _loop(now) {
          const dt = Math.min(0.033, Math.max(0.001, (now - this.lastFrameTime) / 1000));
          this.lastFrameTime = now;

          this.settlement.tick(dt);
          if (this.battle) {
            this.battle.update(dt);
            if (this.battle && (this.renderedDraft !== this.battle.tower.activeChoices ||
                (now - this.lastHudSync >= 180 && !this.battle.tower.activeChoices && !this.hudPointerHeld))) {
              this.lastHudSync = now;
              this.renderUI();
            }
          }

          if (now - this.lastAutoSave >= 15000) {
            this.lastAutoSave = now;
            this.saveMgr.save(this.state);
          }

          const previewBiome = Data.BIOMES.find(b => b.id === this.state.selectedBiome) || Data.BIOMES[0];
          this.renderer.render(this.battle, previewBiome, this.state, dt);

          requestAnimationFrame((t) => this._loop(t));
        }
      }

      return { EvilTowerGame };
    })();

});
