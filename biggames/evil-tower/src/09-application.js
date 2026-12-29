    /* ==================== [MODULE 9 & 10: UI CONTROLLER & MAIN GAME APP] ==================== */
    EvilTowerModules.App = (() => {
      const { Core, Data, Formulas, Audio, Save, Settlement, Battle, Renderer } = EvilTowerModules;

      class EvilTowerGame {
        constructor() {
          this.storage = new Core.SafeStorage();
          this.saveMgr = new Save.SaveManager(this.storage);
          this.state = this.saveMgr.load();
          this.saveMgr.live=()=>this.battle;
          this.saveMgr.onConflict=()=>this.notify('Профиль изменён в другой вкладке. Запись остановлена. Скачайте JSON в настройках.');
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
          this.lastAutoSave = this.lastFrameTime;
          this.lastDraw=0;
          this.lastClock=0;
          this.dockTab='magic';
          this.bounds=window.ResizeObserver?new ResizeObserver(()=>{this.renderer.layoutDirty=true;}):null;
          this.storage.onFailure=()=>this.notify('Браузер не записал профиль. Скачайте JSON в настройках.');
          if(!this.storage.persistent)this.storage.onFailure();
          if(this.saveMgr.loadError)this.notify('Не удалось прочитать профиль. Автозапись отключена до импорта или сброса.');

          this._bindEvents();
          this.checkAchievements();
          this.renderUI();
          this.frame=this._loop.bind(this);
          requestAnimationFrame(this.frame);
        }

        notify(msg) {
          if (!this.toastContainer) return;
          const el = document.createElement('div');
          el.className = 'toast';
          el.textContent = msg;
          while(this.toastContainer.children.length>=3)this.toastContainer.firstElementChild.remove();
          this.toastContainer.appendChild(el);
          setTimeout(() => {
            el.style.opacity = '0';
            el.style.transition = 'opacity 0.25s ease';
            setTimeout(() => el.remove(), 260);
          }, 3200);
        }

        checkAchievements() {
          if(this.state.checkpoint)return;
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
          const key=modalKey||'dialog';
          if(!this.activeModal)this.returnTo=document.activeElement;
          if(this.activeModal!==key)this.modalBody.parentElement.scrollTop=0;
          this.activeModal=key;
          this.uiLayer.inert=true;
          this.modalOverlay.inert=false;
          this.modalTitle.textContent = title;
          this.modalBody.innerHTML = html;
          this.modalOverlay.classList.add('open');
          document.getElementById('modalCloseBtn').focus({preventScroll:true});
        }

        closeModal() {
          this.activeModal = null;
          this.modalOverlay.classList.remove('open');
          this.modalOverlay.inert=true;
          this.uiLayer.inert=false;
          this.pendingImport=null;
          this.lastFrameTime=performance.now();
          if(this.returnTo?.isConnected)this.returnTo.focus({preventScroll:true});
          this.dirty=true;
          if(!this.battle)this.renderUI();
        }


        _suspendRun(){
          const b=this.battle;
          if(!b || b.sandboxMode || b._ended || (!b.paused && !b.tower.activeChoices))return;
          const cp=JSON.parse(JSON.stringify(EvilTowerModules.Checkpoints.capture(b)));
          // Keep the live battle available if the snapshot cannot be read back.
          try{ EvilTowerModules.Checkpoints.restore(this.state,cp); }
          catch(err){this.notify(err.message);return;}
          this.state.checkpoint=cp;
          this.battle=null;
          this.audio.setCombatIntensity({boss:false,lowHp:false});
          this.audio.setTheme('lobby');
          if(!this.saveMgr.save(this.state))this.notify('Бой остался в этой вкладке. Скачайте JSON в настройках.');
          this.renderUI();
        }

        _resumeRun(){
          if(this.battle || !this.state.checkpoint)return;
          let b;
          try{
            b=EvilTowerModules.Checkpoints.restore(this.state,this.state.checkpoint,this.audio,
              msg=>this.notify(msg),summary=>this._handleBattleEnd(summary));
          }catch(err){this.notify(err.message);return;}
          delete this.state.checkpoint;
          this.battle=b;
          this.audio.unlock();
          this.audio.setTheme(`biome_${b.biomeId}`);
          this.dockTab=b.selectedModUid?'orbit':b.activeTrapTool?'runes':'magic';
          this.lastFrameTime=this.lastAutoSave=performance.now();
          this.renderUI();
          return b;
        }

        _resumePanel(c,svg,icons){
          const biome=Data.BIOMES.find(x=>x.id===c.biomeId),t=c.tower,r=c.runStats;
          const mode={standard:'Оборона шпиля',daily:'Ежедневный бой',endless:'Бесконечный бой',
            caravan_defense:'Защита каравана',scenario:Data.STORY_SCENARIOS.find(x=>x.id===c.scenarioId)?.name}[c.mode];
          const stamp=new Date(c.at).toLocaleString('ru-RU',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
          const time=Math.floor(c.timeElapsed/60)+' мин '+Math.floor(c.timeElapsed%60)+' с';
          const danger=c.siegeCast?'Печать босса · '+(Math.ceil(c.siegeCast.left*10)/10).toFixed(1).replace('.',',')+' с':c.bossActive?'Босс на поле':'';
          const mods=c.modules.map(m=>{
            const d=Battle.getModuleDef(m.id);
            return `<span title="${d.name} · ${m.level}">${d.icon}</span>`;
          }).join('');
          const safe=this.storage.persistent && !this.saveMgr.loadError && !this.saveMgr.conflict;
          return `<div class="room-heading"><span>${biome.name}</span><small>Волна ${c.wave}</small></div>
            <div class="saved-run">
              <div class="run-line"><strong>${mode}</strong><time>${stamp}</time></div>
              <div class="run-line"><span>Стены &nbsp; ${Math.ceil(t.hp)} / ${t.maxHp}</span>
                <span>${t.maxShield?'Щит '+Math.ceil(t.shield)+' / '+t.maxShield+' · ':''}Ур. ${t.level}</span></div>
              <div class="run-wall"><i style="width:${Math.min(100,t.hp/t.maxHp*100)}%"></i></div>
              <div class="run-line"><span>${time} · Побеждено ${r.kills}</span>
                <span class="run-loot">${svg(icons.gold)}${r.goldEarned} ${svg(icons.shard)}${r.shardsEarned}</span></div>
              ${mods?`<div class="run-mods" aria-label="Модули">${mods}</div>`:''}
              ${danger?`<strong class="run-warning">${danger}</strong>`:''}
              ${t.activeChoices?'<strong class="run-pick">Осталось выбрать усиление</strong>':''}
              ${safe?'':'<strong class="run-warning">Автозапись недоступна. Скачайте JSON в настройках.</strong>'}
            </div>
            <button class="btn deploy" data-act="resume-run">${svg(icons.swords)} Вернуться в бой <span>›</span></button>
            <div class="run-actions">
              <button class="btn" data-act="cash-run">Завершить с добычей</button>
              <button class="btn" data-act="start-sandbox">Песочница</button>
            </div>`;
        }

        startBattle(opts = {}) {
          if(this.battle)return;
          if(this.state.checkpoint && opts.mode!=='sandbox'){
            this.notify('Сначала завершите сохранённую вылазку в Цитадели.');return;
          }
          if(this.activeModal)this.closeModal();
          this.dockTab=opts.mode==='sandbox'?'test':'magic';
          this.lastFrameTime=performance.now();
          this.audio.unlock();
          this.battle = new Battle.BattleSession(
            this.state,
            this.rngPool,
            this.audio,
            (m) => this.notify(m),
            (summary) => this._handleBattleEnd(summary),
            opts
          );
          this.saveMgr.save(this.state);
          this.renderUI();
        }

        _handleBattleEnd(summary) {
          if(summary.mode!=='sandbox')this.checkAchievements();
          this.saveMgr.save(this.state);
          const b = this.battle;
          this.battle = null;
          this.audio.setTheme(summary.victory ? 'victory' : 'defeat');
          this.renderUI();

          this.openModal(
            summary.mode==='sandbox'?'Тренировка завершена':summary.victory?'🏆 Победа Цитадели':b.retreated?'Вылазка завершена':'💀 Стены пали',
            `<div class="grid-2">
              <div class="card">
                <h4 style="margin:0;color:var(--gold)">Итоги вылазки (${summary.biome.icon} ${summary.biome.name})</h4>
                <div>Завершено волн: <strong>${summary.mode==='sandbox'?'тренировка':summary.victory?summary.wave:Math.max(0,summary.wave-1)}</strong></div>
                <div>Уничтожено врагов: <strong>${summary.runStats.kills}</strong> (Боссов: ${summary.runStats.bossKills})</div>
                <div>Выполнено слияний: <strong>${summary.runStats.fusions}</strong></div>
                <div style="margin-top:6px;padding:8px;background:rgba(244,193,80,0.1);border-radius:8px;">
                  ${summary.mode==='sandbox'?'<div>Тренировка не изменяет профиль и не приносит наград.</div>':`
                  <div>Добыто золота: <strong style="color:var(--gold)">+${summary.runStats.goldEarned} 🪙</strong></div>
                  <div>Добыто Осколков: <strong style="color:var(--shard)">+${summary.runStats.shardsEarned} 🔮</strong></div>
                  `}
                  ${summary.victory && summary.scenario ? `<div>Награда сценария: <strong style="color:var(--seal)">+${summary.scenario.rewardSeals} 💮 Печатей</strong></div>` : ''}
                </div>
              </div>
              <div class="card">
                <h4 style="margin:0;color:var(--gold)">📊 Отчёт по урону</h4>
                ${this._damageReport(b)}
              </div>
            </div>
            <div style="margin-top:14px;display:flex;justify-content:flex-end;gap:8px;">
              ${summary.mode!=='caravan_defense'?`<button class="btn" data-act="retry" data-mode="${summary.mode}" data-biome="${summary.biome.id}" data-scenario="${summary.scenario?.id||''}">Повторить</button>`:''}
              <button class="btn btn-gold" data-act="close-modal">В Цитадель</button>
            </div>`
          );
        }

        _bindEvents() {
          window.addEventListener('resize',()=>{this.renderer.resize();this.dirty=true;});
          const save=()=>this.saveMgr.save(this.state);
          window.addEventListener('pagehide',save);
          document.addEventListener('visibilitychange',()=>{
            this.lastFrameTime=performance.now();
            if(document.hidden){
              this.hiddenSince=Date.now();
              if(this.battle && !this.battle.paused){ this.battle.paused=true;this.renderUI(); }
              this.audio.pause();
              save();
            }else{
              if(this.hiddenSince)this.settlement.tick(Math.min(28800,Math.max(0,(Date.now()-this.hiddenSince)/1000)));
              this.hiddenSince=0;
              if(!this.audio.muted)this.audio.resume();
              else this.audio.isPaused=false;
              this.dirty=true;
            }
          });

          document.getElementById('modalCloseBtn').addEventListener('click', () => this.closeModal());
          this.modalOverlay.addEventListener('click', (e) => {
            if (e.target === this.modalOverlay) this.closeModal();
          });

          this.canvas.addEventListener('pointerdown', (e) => {
            this.audio.unlock();
            if (!this.battle || this.battle.paused || this.activeModal || this.renderedDraft) return;
            const world = this.renderer.screenToWorld(e.clientX, e.clientY);
            const previous=this.battle.selectedModUid;
            this.battle.handleCanvasClick(world.x,world.y);
            if(!this.battle)return;
            if(previous!==this.battle.selectedModUid||this.renderedDraft!==this.battle.tower.activeChoices){
              if(this.battle.selectedModUid)this.dockTab='orbit';
              this.renderUI();
            }else this._syncHud();
          });

          window.addEventListener('keydown', (e) => {
            if(e.repeat || e.altKey || e.ctrlKey || e.metaKey)return;
            if(e.key==='Escape'){
              if(this.activeModal){ this.closeModal();return; }
              if(!this.battle || this.renderedDraft)return;
              if(this.battle.activeTrapTool)this.battle.activeTrapTool=null;
              else if(this.battle.selectedModUid)this.battle.selectedModUid=null;
              else this.battle.paused=!this.battle.paused;
              this.saveMgr.save(this.state);
              this.renderUI();return;
            }
            if (!this.battle || this.activeModal || e.target.closest('input,textarea,select')) return;
            if(this.renderedDraft && !['1','2','3'].includes(e.key))return;
            if(e.code==='KeyF' && this.battle.siegeCast){
              e.preventDefault();
              if(this.battle.breakSeal()){this._syncHud();this.saveMgr.save(this.state);}
            } else if (e.code === 'Space') {
              e.preventDefault();
              this.battle.paused = !this.battle.paused;
              this.saveMgr.save(this.state);
              this.renderUI();
            } else if (e.key === '1' || e.key === '2' || e.key === '3') {
              const idx = parseInt(e.key, 10) - 1;
              if (this.battle.tower.activeChoices) {
                this.battle.selectLevelUpChoice(idx);
                this.saveMgr.save(this.state);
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
            if (!btn || btn.disabled || btn.closest('[inert]')) return;
            if(this.renderedDraft && !btn.dataset.act.startsWith('draft-'))return;
            this.audio.unlock();
            this._handleAction(btn.dataset.act, btn.dataset);
          });

          document.body.addEventListener('change', (e) => {
            if(e.target.matches('[data-input^="vol-"]')){this.saveMgr.save(this.state);return;}
            const el = e.target.closest('[data-change]');
            if (!el) return;
            const act = el.dataset.change;
            if(act==='test-mod'){this.trainingId=el.value;return;}
            if(act==='graphics'){
              this.state.settings.quality=el.value;
              this.saveMgr.save(this.state);this.dirty=true;
            }else if(act==='slowSiege'||act==='shake'||act==='matrix'){
              this.state.settings[act]=el.checked;
              if(this.battle?.sandboxMode)this.battle.state.settings[act]=el.checked;
              if(this.battle)this._syncHud();
              this.saveMgr.save(this.state);this.dirty=true;
            }else if(act==='load-file'){
              if(this.battle||!el.files?.length)return;
              const file=el.files[0];el.value='';
              if(file.size>5e6){this.notify('Файл сохранения слишком большой');return;}
              file.text().then(raw=>{if(this.activeModal==='jukebox')this._prepareImport(raw);}).catch(()=>this.notify('Не удалось прочитать файл.'));
            }else if (act === 'select-biome') {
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
            } else if (act === 'vol-music') {
              this.state.settings.musicVol = parseFloat(el.value);
              this.audio.setVolumes({ music: this.state.settings.musicVol });
            } else if (act === 'vol-sfx') {
              this.state.settings.sfxVol = parseFloat(el.value);
              this.audio.setVolumes({ sfx: this.state.settings.sfxVol });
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
          if(this.state.checkpoint && ['start-caravan','perform-ascension','confirm-ascend','select-spire-spec'].includes(act)){
            this.notify('Сначала завершите сохранённую вылазку в Цитадели.');return;
          }
          switch (act) {
            case 'suspend-run':
            case 'draft-suspend':
              this._suspendRun();break;
            case 'resume-run':
              this._resumeRun();break;
            case 'cash-run': {
              const cp=this.state.checkpoint;
              if(!b && cp)this._confirm('cash-run','Завершить вылазку?',
                `Волна ${cp.wave}. Вы получите ${cp.runStats.goldEarned} монет и ${cp.runStats.shardsEarned} осколков. Продолжить эту вылазку будет нельзя.`,
                'confirm-cash-run','Забрать добычу');
              break;
            }
            case 'confirm-cash-run':
              if(!b && this.activeModal==='cash-run'){
                const run=this._resumeRun();
                if(run){run.retreated=true;run._finishBattle(false);}
              }break;
            case 'close-modal':
              this.closeModal();
              break;
            case 'open-help':this._openHelp();break;
            case 'retry':
              this.startBattle({mode:ds.mode,biomeId:Number(ds.biome),scenarioId:ds.scenario||null});break;
            case 'dock':
              this.dockTab=ds.id;
              if(this.dockTab!=='orbit' && b)b.selectedModUid=null;
              if(this.dockTab!=='runes' && b)b.activeTrapTool=null;
              this.renderUI();break;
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
            case 'unpause':
            case 'toggle-pause':
              if (b) { b.paused = !b.paused; this.renderUI(); }
              break;
            case 'cycle-speed':
              if (b) { b.speedMult = b.speedMult === 1 ? 2 : (b.speedMult === 2 ? 3 : 1); this.renderUI(); }
              break;
            case 'retreat-battle':
              if(b)this._confirm('retreat','Закончить вылазку?',b.sandboxMode?'Результаты тренировки не сохраняются.':`Вы получите ${b.runStats.goldEarned} монет и ${b.runStats.shardsEarned} осколков. Продолжить эту вылазку будет нельзя.`,'confirm-retreat','Завершить');
              break;
            case 'confirm-retreat':
              if(b && this.activeModal==='retreat'){ b.retreated=true; b._finishBattle(false); }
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
            case 'break-seal':
              if(!this.activeModal && b?.breakSeal())this._syncHud();
              break;
            case 'sandbox-spawn-mod':
              if (b && b.sandboxMode) {
                this.trainingId=this.uiLayer.querySelector('#test-mod').value;
                const mythic=Data.MYTHIC_FUSIONS.some(m=>m.id===this.trainingId);
                if(!b.installModule(this.trainingId,null,mythic?4:3))this.notify("Орбита заполнена. Переплавьте один из модулей.");
                else {
                  const mod=b.modules.at(-1);
                  if(mod.isEvolved && !mythic){
                    mod.stars=3;
                    b._recalcTowerStats();
                    this.notify(b._getModuleDef(mod.id).star3Desc);
                  }
                }
                this.renderUI();
              }
              break;
            case 'sandbox-spawn-wave':
              if (b && b.sandboxMode) {
                b.wave = Math.floor(b.wave/5)*5+5;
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
              this.settlement.tick(0);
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
            case 'equip-potion': {
              const list=this.state.equippedPotions;
              if(!Data.POTION_RECIPES.some(p=>p.id===ds.id))break;
              if(list.includes(ds.id))this.state.equippedPotions=list.filter(id=>id!==ds.id);
              else if(list.length<2)list.push(ds.id);
              else{this.notify('Доступно два места. Снимите одно зелье.');break;}
              this.saveMgr.save(this.state);
              this._openSettlementModal('kitchen');
              break;
            }
            case 'brew-potion':
              this.settlement.brewPotion(ds.id);
              this.saveMgr.save(this.state);
              this._openSettlementModal('kitchen');
              this.renderUI();
              break;
            case 'start-caravan':
              if(!b && this.activeModal==='settlement' && this.state.settlement.caravanRaid.readyAt<=Date.now()){
                this.state.settlement.caravanRaid.readyAt=Date.now()+1800000;
                this.startBattle({mode:'caravan_defense',biomeId:this.state.selectedBiome});
              }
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
              this._confirm('ascend','Начать новый цикл?',`Биомы закроются, в казне останется 80 монет. ${this.state.constellations.const_crystal_legacy?'Сохранится половина уровней улучшений за золото.':'Улучшения за золото будут сброшены.'}`,'confirm-ascend','Вознестись');
              break;
            case 'confirm-ascend':
              if(this.activeModal==='ascend')this._performAscensionRitual();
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
              if(!this.audio.muted)this.audio.unlock();
              this.saveMgr.save(this.state);
              if (this.activeModal === 'jukebox') this._openJukeboxModal();
              this.renderUI();
              break;
            case 'export-save': {
              const box = document.getElementById('saveJsonBox');
              if (box) {
                box.value = this.saveMgr.exportJson(this.state);
                box.select();
                let ok=false;
                try { ok=document.execCommand('copy'); } catch {}
                this.notify(ok?'Код скопирован.':'Код выделен. Скопируйте его или скачайте JSON.');
              }
              break;
            }
            case 'download-save': {
              const url=URL.createObjectURL(new Blob([this.saveMgr.exportJson(this.state)],{type:'application/json'}));
              const a=document.createElement('a');a.href=url;a.download='EvilTower_'+new Date().toISOString().slice(0,10)+'.json';
              a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
              break;
            }
            case 'import-save':
              this._prepareImport(document.getElementById('saveJsonBox')?.value.trim()||'');break;
            case 'commit-import':
              if(!b && this.activeModal==='confirm-import' && this.pendingImport){
                this._restore(this.saveMgr.importJson(this.pendingImport));
                this.notify('Профиль загружен.');
              }break;
            case 'reset-save':
              if(!b)this._confirm('reset','Сбросить прогресс?','Все достижения, ресурсы и улучшения будут удалены. Сначала можно скачать файл в настройках.','confirm-reset','Сбросить всё');
              break;
            case 'confirm-reset':
              if(!b && this.activeModal==='reset'){
                this._restore(this.saveMgr.reset());this.notify('Создан новый профиль.');
              }break;
          }
          if(b && b===this.battle && !b.sandboxMode && (act.startsWith('draft-') ||
             ['use-potion','toggle-pause','fuse-recipe','fuse-mythic','upgrade-star','smelt-mod',
              'scrap-repair','mana-upg','break-seal'].includes(act)))this.saveMgr.save(this.state);
        }

        _settlementClock(){
          const now=Date.now();
          const timer=this.modalBody.querySelector('[data-caravan-clock]');
          if(timer){
            const s=this.state.settlement;
            if(s.caravan.nextArrivalAt!==this.arrivalShown){this._openSettlementModal('caravan');return;}
            const remaining=until=>{const sec=Math.max(0,Math.ceil((until-now)/1000));
              return Math.floor(sec/60)+' мин '+sec%60+' с';};
            const ready=!this.state.checkpoint && now>=s.caravanRaid.readyAt;
            const raid=this.modalBody.querySelector('[data-raid-clock]');
            const a='Следующее обновление товаров через '+remaining(s.caravan.nextArrivalAt);
            const b=this.state.checkpoint?'Сначала завершите сохранённую вылазку.':ready?'':('Повторная защита через '+remaining(s.caravanRaid.readyAt));
            if(timer.textContent!==a)timer.textContent=a;
            if(raid.textContent!==b)raid.textContent=b;
            if(raid.nextElementSibling.disabled===ready)raid.nextElementSibling.disabled=!ready;
          }
          for(const node of this.modalBody.querySelectorAll('[data-ready-at]')){
            const left=Math.max(0,Math.ceil((+node.dataset.readyAt-now)/1000));
            if(left===0){
              node.textContent=node.dataset.done;
              node.nextElementSibling.disabled=false;
              node.nextElementSibling.classList.add('btn-gold');
              node.parentElement.style.borderColor='var(--xp)';
              node.removeAttribute('data-ready-at');
            }else if(node.dataset.left!==String(left)){
              node.dataset.left=left;
              node.textContent='Осталось '+left+' с';
            }
          }
        }

        _openHelp(){
          this.openModal('Как защищать шпиль',`<div class="guide">
            <strong>Оборона</strong><p>Продержитесь 50 волн. Каждая десятая волна приводит босса. Мурдольф и модули ведут огонь сами. Нажмите на врага, чтобы ударить кристаллом и сосредоточить на нём огонь на 5 секунд. Дальность оружия сохраняется. Касание пустого места снимает метку.</p>
            <strong>Печати осады</strong><p>Босс готовит особый приём 4,5 игровых секунды. Нажмите на печать, на кнопку «Сорвать» под полосой босса или клавишу F. Прерванный босс уязвим 4 секунды, кристалл получает 10% заряда. Подробности и вклад каждого оружия смотрите в сводке ▥.</p>
            <strong>На арене</strong><p>Спутник подбирает полезные сферы. Если у стен осталось меньше 35% прочности, он в первую очередь ищет ремонт. В «Стеклянной цитадели» он следит за щитом. Сферу можно подобрать касанием. Выберите ловушку и укажите точку на поле. Для отмены нажмите ту же кнопку. Мана нужна для ловушек и усилений, металлолом нужен для ремонта и улучшения эволюций. Эти ресурсы действуют до конца боя.</p>
            <strong>Орбита</strong><p>Закрепите до двух рецептов в Гримуаре. Составляющие будут чаще появляться при повышении уровня. Доведите оба модуля до III ранга и нажмите «Слияние». Выбор карты останавливает бой.</p>
            <strong>Управление</strong><p>Пробел — пауза. Клавиши 1–3 выбирают карту или применяют заклинание. Q меняет орбиту, E переключает кристалл, R активирует гнев. Esc закрывает окно или отменяет ловушку. В сводке ▥ видны действующие синергии и условия ежедневного забега.</p>
            <strong>Доктрины</strong>${Data.BATTLE_DOCTRINES.map(d=>`<p>${d.icon} ${d.name}. ${d.desc}</p>`).join('')}
            <strong>Прогресс</strong><p>За завершённую вылазку вы получаете добычу. Песочница изолирована. В настройках можно скачать профиль и перенести его в другой браузер. Одна вылазка сохраняется вместе с профилем. На паузе или при выборе карты нажмите «Сохранить и выйти». Вы сможете вернуться в бой или сразу забрать добычу. При возврате бой будет на паузе.</p>
          </div>`,'help');
        }

        _confirm(key,title,detail,action,label){
          this.openModal(title,`<div class="guide"><p>${detail}</p></div>
            <div style="display:flex;flex-wrap:wrap;justify-content:end;gap:12px">
              <button class="btn" data-act="close-modal">Отмена</button>
              <button class="btn btn-danger" data-act="${action}">${label}</button>
            </div>`,key);
        }

        _restore(state){
          this.state=state;
          this.settlement=new Settlement.SettlementSystem(state,this.audio,msg=>this.notify(msg));
          const cfg=state.settings;
          this.audio.setVolumes({master:cfg.masterVol,music:cfg.musicVol,sfx:cfg.sfxVol});
          this.audio.setMuted(cfg.muted);
          this.audio.unlock();
          this.checkAchievements();
          this.saveMgr.save(state);
          this.closeModal();
        }

        _prepareImport(raw){
          if(this.battle)return;
          try{
            const next=this.saveMgr.decode(raw,true);
            this._confirm('confirm-import','Загрузить профиль?',
              `В новом профиле ${Math.floor(next.gold)} монет, ${Math.floor(next.shards)} осколков. Рекорд — волна ${next.stats.bestWave}. ${next.checkpoint?'Сохранённая вылазка на волне '+next.checkpoint.wave+'. ':''}Текущий профиль${this.state.checkpoint?' и его вылазка будут заменены':' будет заменён'}.`,
              'commit-import','Загрузить');
            this.pendingImport=raw;
          }catch(err){
            this.notify('Не удалось загрузить сохранение. Проверьте JSON и версию игры.');
          }
        }

        _performAscensionRitual() {
          const rewardSeals = Math.max(1, Math.floor((this.state.unlockedBiome - 1) * 2 + (this.state.stats.cycleWave || 1) / 15));
          if (this.state.unlockedBiome < 2 && (this.state.stats.cycleWave || 1) < 25) {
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
          this.state.stats.cycleWave = 1;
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
                <div data-ready-at="${p.plantedAt+totalSec*1000}" data-done="✨ Созрело!" style="font-size:12px;color:var(--text-muted)">${ready ? '✨ Созрело!' : `Осталось: ${Math.ceil(totalSec - elapsed)} сек.`}</div>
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
                <div data-ready-at="${a.lastCollectedAt+(def?.cycleSec || 90)*1000}" data-done="Готово · ${def?.productName}" style="font-size:12px;color:var(--text-muted)">${ready ? `Готово: ${def?.productName}` : `Осталось: ${Math.ceil((def?.cycleSec || 90) - elapsed)} сек.`}</div>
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
              const ingredients={eggs:'яйца',milk:'молоко',mint:'мята',pumpkin:'тыква'};
              const reqTxt = Object.entries(m.req).map(([k,v])=>`${ingredients[k]} ${Math.floor(res[k]||0)}/${v}`).join(' · ');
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
              const equipped=this.state.equippedPotions.includes(p.id);
              return `<div class="card">
                <div style="display:flex;justify-content:space-between;">
                  <strong>${p.icon} ${p.name}</strong>
                  <span class="tag">Запас: ${count}</span>
                </div>
                <div style="font-size:12px;color:var(--text-muted)">${p.desc}</div>
                <button class="btn btn-sm btn-arcane" data-act="brew-potion" data-id="${p.id}">Сварить (${p.brewGold}🪙 · ${p.reqFood}🥕 · ${p.reqHerbs?'1🌿':'1🪷'})</button>
                <button class="btn btn-sm ${equipped?'active-tool':''}" data-act="equip-potion" data-id="${p.id}">${equipped?'✓ В поясе · Снять':'Взять в бой'}</button>
              </div>`;
            }).join('');

            content = `<h4 style="color:var(--gold);margin:0 0 8px 0;">🍲 Кухня Тёмного Очага (походные блюда)</h4>
              <div class="grid-2">${mealsHtml}</div>
              <h4 style="color:var(--shard);margin:14px 0 8px 0;">🧪 Алхимический котёл · В поясе ${this.state.equippedPotions.length}/2</h4>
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
            const cooldown=this.state.checkpoint || s.caravanRaid.readyAt>Date.now();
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
                  ? `<div data-ready-at="${exp.endsAt}" data-done="✨ Вернулся с добычей!">Статус: ${expRem > 0 ? `В пути (${expRem} сек.)` : '✨ Вернулся с добычей!'}</div>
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
            <div class="card" style="margin-top:12px">
              <strong style="color:var(--gold)">Защита каравана · 15 волн</strong>
              <span>Отбейте нападение в выбранном биоме. За победу вы получите дополнительно 35 монет и 4 осколка. Одна попытка каждые 30 минут.</span>
              <div data-raid-clock style="color:#d8badd"></div>
              <button class="btn btn-gold" data-act="start-caravan" ${cooldown?'disabled':''}>Защитить караван</button>
              <small data-caravan-clock></small>
            </div>
            <h4 style="color:var(--gold);margin:14px 0 8px 0;">📜 Архив Фрагментов исследований</h4>
            <div class="grid-3">${fragItems}</div>`;
          }

          if(this.settlementTab!==tab)this.modalBody.parentElement.scrollTop=0;
          this.arrivalShown=s.caravan.nextArrivalAt;
          this.settlementTab=tab;
          const cargo=s.cargo.wood||s.cargo.stone?`<div class="cargo-info">
            <strong>Резерв экспедиции &nbsp; ${s.cargo.wood} 🪵 &nbsp; ${s.cargo.stone} 🪨</strong>
            <small>Груз автоматически займёт свободное место после продажи, строительства или ковки.</small></div>`:'';
          this.openModal('🏘️ Поселение Цитадели и Тёмный Очаг', tabs + cargo + content, 'settlement');
          this._settlementClock();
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
            if (q && !r.name.toLowerCase().includes(q) && !r.desc.toLowerCase().includes(q) && ![baseName(r.a),baseName(r.b)].some(x=>x.toLowerCase().includes(q))) return false;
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
                if (q && !m.name.toLowerCase().includes(q) && !m.desc.toLowerCase().includes(q) && ![baseName(m.base),evoName(m.evo)].some(x=>x.toLowerCase().includes(q))) return false;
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
              <input type="text" data-input="codex-search" value="${String(this.codexSearch || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}" placeholder="Эволюция или компонент…" style="flex:1;min-width:180px;" />
              <button class="btn btn-sm ${filter === 'all' ? 'btn-gold' : ''}" data-act="codex-filter" data-filter="all">Все (54)</button>
              <button class="btn btn-sm ${filter === 'mythic' ? 'btn-mythic' : ''}" data-act="codex-filter" data-filter="mythic">❖ Колоссы IV (9)</button>
              <button class="btn btn-sm ${filter === 'pinned' ? 'active-tool' : ''}" data-act="codex-filter" data-filter="pinned">📌 Закреплённые (${pinned.length}/2)</button>
            </div>
            <div class="grid-2">${(mythicList+evoList) || '<p>Нет рецептов. Измените запрос или выберите «Все».</p>'}</div>`,
            'codex'
          );
        }

        _openTrophiesModal() {
          const achievements=Data.ACHIEVEMENTS.map(ach=>{
            const done=this.state.achievementsUnlocked.includes(ach.id);
            return `<div class="card"><strong style="color:${done?'var(--xp)':'var(--gold)'}">${done?'✓ ':''}${ach.name}</strong>
              <span>${ach.desc}</span><small>${done?'Получено':'Награда'} · ${ach.rewardGold?ach.rewardGold+' 🪙':ach.rewardShards+' 🔮'}</small></div>`;
          }).join('');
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
              <div class="grid-4 gallery" style="grid-template-columns:repeat(5, minmax(0, 1fr));">${busts}</div>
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
              <button class="btn btn-sm btn-gold" data-act="start-scenario" data-id="${sc.id}" ${this.state.checkpoint?'disabled':''}>${this.state.checkpoint?'Вылазка в процессе':'Начать испытание'}</button>
            </div>`;
          }).join('');

          this.openModal(
            `🏆 Зал Трофеев (${this.state.defeatedBosses.length}/50) и Сюжетные Испытания`,
            `<h4 style="color:var(--gold);margin:0 0 8px 0;">Сюжетные испытания Архимага (Награда: Печати Вознесения)</h4>
            <div class="grid-3" style="margin-bottom:16px;">${scenariosHtml}</div>
            <details class="achievement-list"><summary>Достижения · ${this.state.achievementsUnlocked.length}/${Data.ACHIEVEMENTS.length}</summary><div class="grid-2">${achievements}</div></details>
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
              <button class="btn btn-sm ${active ? 'btn-gold' : ''}" data-act="select-spire-spec" ${this.state.checkpoint?'disabled':''} data-id="${sp.id}">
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

          const estSeals = Math.max(1, Math.floor((this.state.unlockedBiome - 1) * 2 + (this.state.stats.cycleWave || 1) / 15));

          this.openModal(
            `💮 Алтарь Вознесения (Ступень ${this.state.ascensionLevel} | Печати: ${this.state.ascensionSeals} 💮)`,
            `<div class="card" style="border-color:var(--seal);margin-bottom:14px;">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
                <div>
                  <strong style="color:var(--seal);font-size:15px;">Ритуал Великого Вознесения</strong> · Лучшая волна цикла ${this.state.stats.cycleWave}
                  <div style="font-size:12px;color:var(--text-muted)">Новый цикл сбросит биомы и улучшения за золото, в казне останется 80 монет. Ритуал даёт +5% урона/HP за ступень и <strong>+${estSeals} 💮 Печатей</strong>.</div>
                </div>
                <button class="btn btn-ascend" data-act="perform-ascension" ${this.state.checkpoint?'disabled':''}>💮 Совершить Вознесение (+${estSeals} 💮)</button>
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
            'Настройки и сохранение',
            `<div class="card" style="margin-bottom:12px">
              <div class="prefs">
                <label>Графика <select data-change="graphics">
                  ${[['auto','Авто'],['high','Высокая'],['eco','Экономия']].map(([id,name])=>`<option value="${id}" ${this.state.settings.quality===id?'selected':''}>${name}</option>`).join('')}
                </select></label>
                <label><input type="checkbox" data-change="matrix" ${this.state.settings.matrix?'checked':''}> Матрица</label>
                <label><input type="checkbox" data-change="shake" ${this.state.settings.shake?'checked':''}> Тряска камеры</label>
                <label><input type="checkbox" data-change="slowSiege" ${this.state.settings.slowSiege?'checked':''}> Снижать скорость до 1× на время печати босса</label>
                <small>Экономия ограничивает отрисовку до 30 кадров/с и отключает матрицу и анимацию погоды. Эффекты погоды в бою сохраняются.</small>
              </div>
            </div>
            <div class="card" style="margin-bottom:12px;">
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
            <div class="card" style="margin-top:14px;">
              <h4 style="margin:0;color:var(--gold)">💾 Управление сохранением</h4>
              <small>${this.saveMgr.conflict?'Профиль изменён в другой вкладке. Запись остановлена. Скачайте JSON.':this.saveMgr.loadError?'Профиль не прочитан. Автозапись отключена до импорта или сброса.':this.storage.persistent?'Вылазка сохраняется при смене волны, на паузе и каждые 10 секунд боя.':'Только текущая вкладка. Скачайте профиль перед выходом.'} Файл JSON включает незавершённую вылазку. Песочница не сохраняется. ${this.battle?'Импорт и сброс доступны в Цитадели.':''}</small>
              <textarea id="saveJsonBox" placeholder="Нажмите «Экспорт», чтобы получить код сохранения, или вставьте код сюда для импорта..."></textarea>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button class="btn btn-sm btn-gold" data-act="export-save">📤 Экспорт JSON</button>
                <button class="btn btn-sm" data-act="download-save">Скачать JSON</button>
                ${this.battle?'':`<button class="btn btn-sm btn-arcane" data-act="import-save">Вставить из поля</button>
                <label class="btn btn-sm">Открыть файл<input hidden data-change="load-file" type="file" accept=".json,application/json"></label>
                <button class="btn btn-sm btn-danger" data-act="reset-save">🗑️ Сбросить прогресс</button>`}
              </div>
            </div><h4 style="color:var(--gold)">Соборный орган Бездны</h4>${tracksHtml}`,
            'jukebox'
          );
        }

        _damageReport(b){
          const d=b.damageBreakdown;
          const rows=[
            ['Посох и заклинания',d.staff,'#d7adff'],['Кристалл',d.crystal,'#7cdaff'],
            ['Спутник и призывы',d.chaos,'#8feac0'],['Реакции и огонь',d.reactions,'#ffb16b'],
            ['Ловушки',d.runes,'#f28a77'],['Шипы и отражение',d.retaliation,'#92d8ff']
          ];
          for(const [id,value] of Object.entries(d.modules)){
            const def=b._getModuleDef(id);
            rows.push([def?.name || 'Другие источники',value,def?.color||'#efcd88']);
          }
          const total=rows.reduce((sum,row)=>sum+row[1],0);
          const stats=b.runStats;
          const metrics=`<div class="metrics">
            <div><small>Урон</small><b>${Math.round(total).toLocaleString('ru-RU')}</b></div>
            <div><small>В секунду</small><b>${Math.round(total/Math.max(1,b.timeElapsed)).toLocaleString('ru-RU')}</b></div>
            <div><small>Срывы</small><b>${stats.interrupts} / ${stats.interrupts+stats.castsLanded}</b></div>
          </div>`;
          if(!total)return metrics+'<small>Здесь появится вклад каждого источника урона.</small>';
          return metrics+rows.filter(row=>row[1]>0).sort((a,b)=>b[1]-a[1]).map(([name,value,color])=>{
            const pct=value*100/total;
            return `<div class="contribution" style="--ink:${color}">
              <span>${name}</span><b>${Math.round(value).toLocaleString('ru-RU')} <small>${pct<1?'&lt;1':Math.round(pct)}%</small></b>
              <i><i style="width:${pct.toFixed(2)}%"></i></i>
            </div>`;
          }).join('');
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
            'Сводка боя',
            `<div class="card" style="margin-bottom:12px"><strong>${b.biome.name} · Волна ${b.wave} · ${Math.floor(b.timeElapsed/60)} мин ${Math.floor(b.timeElapsed%60)} с</strong>
            <div>Уничтожено ${b.runStats.kills} · Боссов ${b.runStats.bossKills} · Слияний ${b.runStats.fusions} · Броня ${b.tower.armor}</div>
            <div>Мана ${Math.floor(b.mana)}/${b.maxMana} · Опыт ${b.tower.xp}/${b.tower.xpToNext} · Погода — ${b.weather.name}</div>
            ${b.dailyMutators.map(m=>`<div>${m.icon} ${m.name} · ${m.desc}</div>`).join('')}
            ${b.hero.abilities.map(a=>`<div>${a.icon} ${a.name} · ${a.desc}</div>`).join('')}</div>
            <div class="grid-2 report-grid">
              <div class="card"><strong>Вклад в урон</strong>${this._damageReport(b)}</div>
              <div class="card"><strong>Печати осады</strong>
                <p>Коснитесь печати на арене или нажмите F до конца отсчёта. Босс замрёт на 1,25 с и получит на 20% больше прямого урона в течение 4 с. Кристалл получит 10% заряда.</p>
                ${Data.SIEGE_SKILLS.map((s,i)=>`<div class="seal-note">
                  <b style="color:${s.color}">${(i+1)*(b.scenario?.id==='twilight_ascension'?5:10)} · ${s.name}</b>
                  <span>${s.desc}</span></div>`).join('')}
              </div>
            </div>
            <h4 style="color:var(--gold);margin:14px 0 8px">Синергии</h4>
            <div class="grid-3">${synHtml}</div>
            <h4 style="color:var(--gold);margin:14px 0 8px 0;">Стихийные реакции</h4>
            <div class="grid-2">${rxHtml}</div>`
          );
        }

        _openAboutModal() {
          this.openModal(
            '👤 Об авторе',
            `<div class="about-author-wrap">
              <div class="author-qr-card">
                <img class="author-qr" src="data:image/webp;base64,@@telegram.webp@@" alt="QR-код автора @CRAZYINESS" />
                <div class="author-chip">📲 @CRAZYINESS</div>
                <div style="font-size:12px;color:var(--text-muted);text-align:center;">Telegram • Отсканируйте QR-код, чтобы перейти к автору.</div>
              </div>
              <div class="card author-info-card" style="min-height:100%;justify-content:flex-start;">
                <h3 style="margin:0;color:var(--gold)">Создатель проекта</h3>
                <div class="author-role-line">Дизайнер, Автор и Разработчик: Crazyiness</div>
                <div style="font-size:13px;line-height:1.6;color:var(--text-main);">Evil Tower: Age of Ascension</div>
                <div style="display:flex;flex-wrap:wrap;gap:8px;">
                  <span class="pill">🧙 Мурдольф и Цитадель</span>
                  <span class="pill" style="color:var(--gold)">✨ 4.3 • Возвращение</span>
                </div>
                <div class="author-boosty">
                  <div class="author-boosty-head">
                    <img class="author-boosty-icon" src="data:image/png;base64,@@boosty.png@@" alt="Логотип Boosty" width="48" height="48" />
                    <div><div class="author-boosty-name">Boosty</div><div class="author-boosty-note">Поддержка автора</div></div>
                  </div>
                  <img class="author-boosty-qr" src="data:image/webp;base64,@@boosty.webp@@" alt="QR-код Boosty автора Crazyiness" width="1155" height="1155" />
                  <p class="author-boosty-note" style="text-align:center;">Отсканируйте QR-код, чтобы перейти на Boosty.</p>
                </div>
              </div>
            </div>`,
            'about'
          );
        }

        renderUI() {
          if (!this.uiLayer) return;
          this.dirty=true;
          this.renderer.layoutDirty=true;
          this.uiLayer.classList.toggle('home', !this.battle);
          if(!this.battle){
            this.bounds?.disconnect();
            this.hud=null;
          }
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

          const doctrineControls=Data.BATTLE_DOCTRINES.map((d,i)=>`<label class="doctrine" title="${d.desc}">
             <input type="checkbox" data-change="toggle-doctrine" data-id="${d.id}" ${s.doctrines[d.id]?'checked':''}>
             ${['Вихрь','Эгида','Катаклизм'][i]}</label>`).join('');
          const curBiome=Data.BIOMES.find(x=>x.id===s.selectedBiome)||Data.BIOMES[0];
          const svg=(path)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
          const icons={
            upgrades:'M4 20L14 10M10 5L13 2L22 11L19 14ZM3 18L6 21L11 16L8 13Z',
            settlement:'M2 21H22M4 21V10H20V21M2 10L8 5L12 8L17 4L22 10M10 21V15H14V21M15 5V2H19V5',
            codex:'M12 6Q6 2 2 5V19Q6 16 12 20Q18 16 22 19V5Q18 2 12 6V20M5 8L9 9M15 9L19 8M15 12L19 11M5 11L9 12',
            trophies:'M7 3H17V9Q17 14 12 15Q7 14 7 9ZM7 5H3Q2 11 8 11M17 5H21Q22 11 16 11M12 15V20M8 21H16',
            ascension:'M12 2L18 11L12 20L6 11ZM12 2V20M6 11H18M3 9L1 14L6 20M21 9L23 14L18 20',
            jukebox:'M3 5H10M14 5H21M3 12H5M9 12H21M3 19H15M19 19H21M10 3V7H14V3ZM5 10V14H9V10ZM15 17V21H19V17Z',
            swords:'M3 3L7 4L19 16L16 19L4 7ZM14 20L20 14M18 18L22 22M3 21L8 16M4 14L10 20M8 18L11 15M14 9L19 4L22 3L21 7L17 11',
            gold:'M20 12A8 8 0 1 1 4 12A8 8 0 1 1 20 12M12 7L15 12L12 17L9 12Z',
            shard:'M12 2L19 9L15 19L10 22L5 14L7 6ZM7 6L14 9L10 22M14 9H19',
            seal:'M12 2L15 7L21 6L19 12L21 18L15 17L12 22L9 17L3 18L5 12L3 6L9 7ZM12 8L15 12L12 16L9 12Z',
            sound:'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q25 12 19 19',
            silence:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M16 15L22 9',
            crown:'M3 6L8 11L12 4L16 11L21 6L18 17H6ZM6 20H18'
          };
          const nav=[['upgrades','Кузница'],['settlement','Поселение'],['codex','Гримуар'],['trophies','Испытания'],['ascension','Вознесение'],['jukebox','Настройки']];
          const record=s.dailyRecord?.dateKey===Core.getDailySeedInfo().dateKey?s.dailyRecord.bestWave:0;
          const previousScroll=this.uiLayer.querySelector('.home-scroll')?.scrollTop||0;
          const panelScroll=this.uiLayer.querySelector('.war-room')?.scrollTop||0;
          this.uiLayer.innerHTML=`
            <header class="treasury interactive">
              <div class="wallet">
                <span title="Золото">${svg(icons.gold)}${Math.floor(s.gold)}</span>
                <span title="Осколки">${svg(icons.shard)}${Math.floor(s.shards)}</span>
                <span title="Печати">${svg(icons.seal)}${s.ascensionSeals}</span>
                <span title="Вознесение">${svg(icons.crown)}<i>Вознесение</i> ${s.ascensionLevel}</span>
              </div>
              <div class="tools">
                <button data-act="open-about">Crazyiness</button>
                <button data-act="open-help" aria-label="Как играть" title="Как играть">?</button>
                <button data-act="toggle-mute" aria-label="${this.audio.muted?'Включить':'Выключить'} звук">${svg(this.audio.muted?icons.silence:icons.sound)}</button>
              </div>
            </header>
            <div class="home-scroll interactive">
              <section class="banner">
                <h1 class="title-logo">EVIL TOWER</h1>
                <div class="strap">AGE OF ASCENSION</div>
                <div class="caption"><div>Шпиль Мурдольфа</div><small>${Data.SPIRE_SPECIALIZATIONS.find(x=>x.id===s.spireSpec)?.name||'Цитадель'} &nbsp; ◆ &nbsp; Рекорд ${s.stats.bestWave}</small></div>
              </section>
              <section class="war-room">
                ${s.checkpoint?this._resumePanel(s.checkpoint,svg,icons):`<div class="room-heading"><span>Оборона шпиля</span><small>50 волн</small></div>
                <div class="region">
                  <label><span>Биом</span><select data-change="select-biome">${biomeOpts}</select></label>
                  <small>${curBiome.mech}</small>
                </div>
                <div class="gear">
                  <label>Модуль<select data-change="select-start-mod">${startModOpts}</select></label>
                  <label>Посох<select data-change="select-staff">${staffOpts}</select></label>
                  <label>Спутник<select data-change="select-familiar">${famOpts}</select></label>
                  <label>Блюдо<select data-change="select-meal">${mealOpts}</select></label>
                </div>
                <div class="doctrines"><button data-act="open-help">Доктрины <b>?</b></button>${doctrineControls}</div>
                <button class="btn deploy" data-act="start-standard">${svg(icons.swords)} В бой <span>›</span></button>
                <div class="modes">
                  <button class="btn" data-act="start-endless">Бесконечный<small>Рекорд ${s.bestEndlessWave}</small></button>
                  <button class="btn" data-act="start-daily">Ежедневный<small>${record?'Рекорд '+record:'3 условия'}</small></button>
                  <button class="btn" data-act="start-sandbox">Песочница<small>Тренировка</small></button>
                </div>
                `}
                <div class="divider">Цитадель</div>
                <div class="nav-grid">${nav.map(([key,name])=>`<button class="btn" data-act="open-${key}">${svg(icons[key])}${name}</button>`).join('')}</div>
              </section>
            </div>
            <footer class="home-foot">EVIL TOWER &nbsp; / &nbsp; 4.3</footer>`;
          this.uiLayer.querySelector('.home-scroll').scrollTop=previousScroll;
          this.uiLayer.querySelector('.war-room').scrollTop=panelScroll;
        }

        _renderBattleHUD() {
          const b = this.battle;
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
                <h3 class="levelup-title" style="margin:0;color:var(--gold)">Уровень ${b.tower.level} · Выберите усиление</h3>
                ${b.sandboxMode?'':'<button class="btn btn-sm" data-act="draft-suspend">Сохранить и выйти</button>'}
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
            return `<button type="button" class="${cls}" data-act="select-mod" data-uid="${m.uid}">
              <span>${def?.icon || '🔮'}</span>
              <span>${def?.name || m.id}</span>
              <strong style="color:var(--gold)">${rankStr}</strong>
            </button>`;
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
            <div class="sandbox-tools">
              <button class="btn btn-sm" data-act="sandbox-spawn-wave">Волна ${Math.floor(b.wave/5)*5+5}</button>
              <select data-change="test-mod" aria-label="Модуль для тренировки" id="test-mod">${[['Базовые · III',Data.BASE_MODULES],['Эволюции · ★★★',Data.FUSION_RECIPES],['Колоссы · IV',Data.MYTHIC_FUSIONS]].map(([label,list])=>
                `<optgroup label="${label}">${list.map(m=>`<option value="${m.id}" ${this.trainingId===m.id?'selected':''}>${m.icon} ${m.name}</option>`).join('')}</optgroup>`).join('')}</select>
              <button class="btn btn-sm" data-act="sandbox-spawn-mod">+ Установить</button>
            </div>` : '';

          const prioLabels = { closest: '🎯 Ближний', dangerous: '⚠️ Опасный', boss: '👑 Босс', healer: '✨ Целитель' };

          const potionsHtml = b.battlePotions.map(p =>
            `<button class="btn btn-sm" data-act="use-potion" data-id="${p.id}" ${p.used || (!b.sandboxMode && !this.state.potions[p.id]) ? 'disabled' : ''} title="${p.name} · ${p.desc}">
              ${p.icon} ${p.used ? '✓' : (b.sandboxMode ? '∞' : (this.state.potions[p.id] || 0))}
            </button>`
          ).join('');

          const manaCosts = b.getManaCosts();
          const repairCost = this.state.spireSpec === 'magoforge' ? 9 : 12;

          const tabs=[['magic','Магия'],['runes','Ловушки'],['power','Усиления'],['orbit','Орбита']];
          if(b.sandboxMode)tabs.push(['test','Тест']);
          const upgrades={power:'Урон',rate:'Темп',walls:'Стены',flow:'Поток'};
          const effect={power:'+8% урона',rate:'+8% скорости атаки',walls:'+25 к прочности, +1,5 брони',flow:'+0,9 маны в секунду'};
          const bar=(key,hue,label)=>`<div class="bar-wrap" title="${label}"><div class="bar-fill" data-h="${key}Bar" style="background:${hue}"></div><div class="bar-text" data-h="${key}"></div></div>`;
          const oldScroll=this.uiLayer.querySelector('.module-strip')?.scrollLeft || 0;
          this.uiLayer.innerHTML=`
            <div class="battle-head">
              <div class="hud-top interactive">
                <div class="vitals">
                  ${bar('hp','#b93e58','Прочность стен')}
                  <div class="shield" data-h="shieldWrap">${bar('shield','#307fa9','Щит')}</div>
                  ${bar('xp','#298667','Опыт')}
                </div>
                <div class="battle-wallet">
                  <span class="waveTag" data-h="wave"></span>
                  <span data-h="mana" style="color:#7dcaff"></span>
                  <span data-h="scrap"></span>
                  <span data-h="gold" style="color:var(--gold)"></span>
                  <span data-h="shards" style="color:#d39ffa"></span>
                </div>
                <div class="actions">
                  <button class="btn btn-sm" data-act="open-battle-stats" title="Сводка и синергии" aria-label="Сводка боя">▥</button>
                  <button class="btn btn-sm" data-act="cycle-speed" data-h="speed" title="Скорость боя">${b.currentSpeed}×</button>
                  <button class="btn btn-sm" data-act="toggle-pause" title="Пауза · Пробел" aria-label="${b.paused?'Продолжить':'Пауза'}">${b.paused?'▶':'Ⅱ'}</button>
                  <button class="btn btn-sm" data-act="open-jukebox" title="Настройки" aria-label="Настройки">⚙</button>
                  <button class="btn btn-sm btn-danger" data-act="retreat-battle" title="Покинуть поле" aria-label="Завершить бой">⚑</button>
                </div>
              </div>
              <div class="wave-line"><div data-h="progress"></div></div>
              <div class="watch">
                <span data-h="waveInfo"></span>
                <span data-h="focus"></span>
              </div>
              <div data-h="bossWrap" class="boss-bar" hidden>${bar('boss','#ba294e','Здоровье босса')}
                <div class="seal-state" data-h="castWait" hidden></div>
                <button data-act="break-seal" class="seal-action interactive" data-h="cast" hidden>
                  <i data-h="castBar"></i><b data-h="castName"></b><span data-h="castTime"></span><strong>Сорвать · F</strong>
                </button>
              </div>
            </div>
            ${draftHtml?`<div class="draft-block interactive">${draftHtml}</div>`:''}
            ${b.paused&&!draftHtml?`<div class="pause-flag interactive">
              <strong>Пауза · Волна ${b.wave}</strong>
              <div><button class="btn btn-gold" data-act="unpause">▶ Продолжить</button>
              ${b.sandboxMode?'':'<button class="btn" data-act="suspend-run">Сохранить и выйти</button>'}</div>
            </div>`:''}
            <div class="hud-bottom interactive" data-tab="${this.dockTab}">
              ${inspectorHtml?`<div class="examine">${inspectorHtml}</div>`:''}
              ${fusionBtns?`<div class="fusion-line">${fusionBtns}</div>`:''}
              <div class="dock-tabs">${tabs.map(([id,text])=>`<button class="btn" data-act="dock" aria-pressed="${this.dockTab===id}" data-id="${id}">${text}</button>`).join('')}</div>
              ${sandboxBar?`<div class="row sandbox" data-group="test">${sandboxBar}</div>`:''}
              <div class="row row-orbit" data-group="orbit">
                <div class="module-strip"><span class="tag">${b.modules.length}/${b.maxModuleSlots}</span>${modChips || '<small>Сфер нет</small>'}</div>
                <div class="tactics">
                  <button class="btn btn-sm" data-act="cycle-orbit" data-h="orbit"></button>
                  <button class="btn btn-sm" data-act="cycle-crystal" data-h="crystal"></button>
                  <button class="btn btn-sm" data-act="cycle-target">${prioLabels[b.targetPriority]}</button>
                </div>
              </div>
              <div class="row row-main">
                <div data-group="magic">
                  ${b.hero.abilities.map((ab,i)=>`<button class="btn btn-sm" data-h="ab${i}" data-act="cast-ability" data-idx="${i}" title="${ab.name} · ${ab.desc}"></button>`).join('')}
                  ${potionsHtml}
                  <button class="btn btn-sm" data-h="overload" data-act="crystal-overload" title="Гнев кристалла · R"></button>
                </div>
                <div data-group="runes">
                  ${[['fire_mine','🔥 Мина',18],['frost_ward','❄️ Печать',16],['void_snare','🌀 Капкан',22]].map(([id,name,cost])=>`<button class="btn btn-sm ${b.activeTrapTool===id?'active-tool':''}" data-act="toggle-trap" data-id="${id}">${name} ${cost}</button>`).join('')}
                </div>
                <div data-group="power">
                  ${Object.keys(upgrades).map(id=>`<button class="btn btn-sm" data-act="mana-upg" data-h="${id}" data-id="${id}" title="${effect[id]} · Ур. ${b.manaUpgrades[id]}">${upgrades[id]} <b>${manaCosts[id]}</b></button>`).join('')}
                  <button class="btn btn-sm btn-gold" data-act="scrap-repair" data-h="repair" title="Восстановить 25% стен"></button>
                </div>
              </div>
            </div>`;
          this.uiLayer.querySelector('.module-strip').scrollLeft=oldScroll;
          this.hud=Object.fromEntries([...this.uiLayer.querySelectorAll('[data-h]')].map(e=>[e.dataset.h,e]));
          this.hud.star=this.uiLayer.querySelector('[data-act="upgrade-star"]');
          this.hud.costs=manaCosts;
          this.hud.repairCost=repairCost;
          this.hud.head=this.uiLayer.querySelector('.battle-head');
          this.hud.bottom=this.uiLayer.querySelector('.hud-bottom');
          this.uiLayer.querySelectorAll('.battle-head,.hud-bottom').forEach(el=>el.inert=!!draftHtml);
          this.bounds?.disconnect();
          this.bounds?.observe(this.hud.head);
          this.bounds?.observe(this.hud.bottom);
          this._syncHud();
        }

        // Fast path. Retain the same controls, horizontal scroll and focus between actions.
        _syncHud(){
          const b=this.battle,h=this.hud;
          if(!b||!h)return;
          const t=b.tower,s=b.runStats;
          const write=(node,value)=>{ if(node.textContent!==value)node.textContent=value; };
          const width=(node,frac)=>{
            const pct=Math.min(100,Math.max(0,Math.round(frac*1000)/10))+'%';
            if(node.style.width!==pct)node.style.width=pct;
          };
          const disable=(node,off)=>{if(node.disabled!==off)node.disabled=off;};
          write(h.speed,b.currentSpeed+'×');
          const slowing=b.speedMult!==b.currentSpeed;
          if(h.speed.classList.contains('slowing')!==slowing)h.speed.classList.toggle('slowing',slowing);
          const tip=slowing?`Печать босса · затем ${b.speedMult}×`:'Скорость боя';
          if(h.speed.title!==tip)h.speed.title=tip;
          write(h.hp,`♥ ${Math.ceil(t.hp)}/${t.maxHp}`);width(h.hpBar,t.hp/t.maxHp);
          if(h.shieldWrap.hidden!==(t.maxShield<=0))h.shieldWrap.hidden=t.maxShield<=0;
          if(t.maxShield>0){write(h.shield,`◈ ${Math.ceil(t.shield)}/${t.maxShield}`);width(h.shieldBar,t.shield/t.maxShield);}
          write(h.xp,`Ур. ${t.level} · ${Math.floor(100*t.xp/t.xpToNext)}%`);width(h.xpBar,t.xp/t.xpToNext);
          write(h.wave,`Волна ${b.wave}${b.mode==='standard'?'/50':b.scenario?'/'+b.scenario.targetWave:b.mode==='caravan_defense'?'/15':''}`);
          write(h.mana,`💧${Math.floor(b.mana)}`);write(h.scrap,`🔧${s.scrap}`);write(h.gold,`🪙${s.goldEarned}`);write(h.shards,`🔮${s.shardsEarned}`);
          const remaining=b.enemies.length+b.spawnQueue.length;
          width(h.progress,b.waveSize?1-remaining/b.waveSize:0);
          const nextBoss=b.scenario?.id==='twilight_ascension'?5:10;
          const cast=b.siegeCast;
          const boss=cast?.boss || (b.bossActive && b.enemies.find(e=>e.isBoss&&e.hp>0));
          if(h.cast.hidden!==!cast)h.cast.hidden=!cast;
          if(h.castWait.hidden!==!!cast)h.castWait.hidden=!!cast;
          if(boss && !cast){
            const name=Data.SIEGE_SKILLS[(boss.bossIndex||1)-1].name;
            const pending=boss.freezeTimer>0 ? 'Заморозка' : 'До печати';
            write(h.castWait,`${pending} · ${Math.ceil(boss.freezeTimer || boss.castCd || .85)} с　◆　${name}`);
          }
          if(cast){
            if(h.lastSkill!==cast.skill){
              h.lastSkill=cast.skill;
              h.cast.style.setProperty('--tone',cast.skill.color);
              write(h.castName,cast.skill.name);
              h.cast.title=cast.skill.desc+' Нажмите для срыва.';
            }
            write(h.castTime,(Math.ceil(cast.left*10)/10).toFixed(1).replace('.',',')+' с');
            width(h.castBar,cast.left/cast.duration);
            disable(h.cast,b.paused);
          }
          if(h.bossWrap.hidden!==!boss)h.bossWrap.hidden=!boss;
          if(boss){
            write(h.boss,`♛ ${boss.name} · ${Math.ceil(boss.hp)}/${boss.maxHp}`);
            width(h.bossBar,boss.hp/boss.maxHp);
          }
          const limit=b.scenario?.targetWave|| (b.mode==='caravan_defense'?15:Infinity);
          const next=(Math.floor(b.wave/nextBoss)+1)*nextBoss;
          const waveNote=b.sandboxMode?'Тренировка':b.wave%nextBoss===0?'Волна босса':
            next>limit?'Финиш · '+limit:'Босс на '+next+'-й';
          write(h.waveInfo,`Врагов ${remaining}  ·  ${waveNote}`);
          const note=cast?(slowing?'Печать · затем '+b.speedMult+'×':'Коснитесь печати'):boss?.vulnMarkTimer>0?'Уязвимость · +20% урона':boss?.ward>0?'Эгида · −35% урона':boss?.rush>0?'Натиск · +50% скорости':b.activeTrapTool?'Выберите точку · повторное нажатие отменит ловушку':b.focus?`◎ ${b.focus.name} · ${Math.ceil(b.focusTime)} с`:b.timeElapsed<7?'Нажмите на врага для фокуса':`Побеждено ${s.kills}`;
          write(h.focus,note);
          if(h.formId!==b.orbitFormation){
            const form=Data.ORBIT_FORMATIONS.find(f=>f.id===b.orbitFormation);
            h.formId=b.orbitFormation;h.orbit.title=form.desc+' · Q';write(h.orbit,`${form.icon} ${form.name}`);
          }
          if(h.crystalId!==t.crystalMode){
            const mode=Data.CRYSTAL_MODES.find(f=>f.id===t.crystalMode);
            h.crystalId=t.crystalMode;h.crystal.title=mode.desc+' · E';write(h.crystal,`💎 ${mode.name}`);
          }
          disable(h.overload,t.crystalCharge<100&&!b.sandboxMode);
          h.overload.classList.toggle('btn-mythic',t.crystalCharge>=100);
          write(h.overload,`⚡ ${t.crystalOverloadTimer>0?Math.ceil(t.crystalOverloadTimer)+'с':Math.floor(t.crystalCharge)+'%'}`);
          for(let i=0;i<b.hero.abilities.length;i++){
            const ab=b.hero.abilities[i],btn=h['ab'+i],ready=b.sandboxMode||ab.curCd<=0;
            disable(btn,!ready);btn.classList.toggle('btn-arcane',ready);
            write(btn,ab.icon+' '+(ready?'['+(i+1)+']':Math.ceil(ab.curCd)+'с'));
          }
          for(const k in h.costs)disable(h[k],b.mana<h.costs[k]);
          disable(h.repair,s.scrap<h.repairCost||t.hp>=t.maxHp||b.scrapRepairCd>0);
          write(h.repair,b.scrapRepairCd>0?b.scrapRepairCd.toFixed(1)+'с':'🔧 '+h.repairCost);
          if(h.star){
            const sel=b.modules.find(m=>m.uid===b.selectedModUid);
            disable(h.star,!b.sandboxMode && s.scrap<b.getStarUpgradeCost(sel));
          }
        }

        _loop(now) {
          requestAnimationFrame(this.frame);
          const elapsed=Math.max(0,(now-this.lastFrameTime)*.001);
          this.lastFrameTime=now;
          if(document.hidden)return;
          this.settlement.tick(Math.min(elapsed,60));
          const modal=this.modalOverlay.classList.contains('open');
          if(this.battle&&!modal){
            const previousWave=this.battle.wave;
            this.battle.update(elapsed);
            if(this.battle){
              const draftChanged=this.renderedDraft!==this.battle.tower.activeChoices;
              if(previousWave!==this.battle.wave || draftChanged){
                this.lastAutoSave=now;
                this.saveMgr.save(this.state);
              }
              if(draftChanged)this.renderUI();
              else if((now-this.lastHudSync>=125 || this.hud?.cast.hidden===!!this.battle.siegeCast) && !this.battle.paused&&!this.renderedDraft){
                this.lastHudSync=now;
                this._syncHud();
              }
            }
          }
          if(this.activeModal==='settlement'&&now-this.lastClock>=400){
            this.lastClock=now;
            this._settlementClock();
          }
          if(now-this.lastAutoSave>=(this.battle?10000:15000)){
            this.lastAutoSave=now;
            this.saveMgr.save(this.state);
          }
          const b=this.battle, settings=this.state.settings;
          const frozen=modal||b?.paused||b?.tower.activeChoices||(!b&&this.renderer.reduced.matches);
          const fps=settings.quality==='eco'?30:b?120:30;
          if(!this.dirty&&!this.renderer.layoutDirty && (frozen||now-this.lastDraw<1000/fps-.8))return;
          const dt=Math.max(0,Math.min(.125,(now-this.lastDraw)*.001));
          this.lastDraw=now;
          this.dirty=false;
          const preview=Data.BIOMES[(this.state.checkpoint?.biomeId||this.state.selectedBiome)-1]||Data.BIOMES[0];
          this.renderer.render(b,preview,this.state,dt);
        }
      }

      return { EvilTowerGame };
    })();

