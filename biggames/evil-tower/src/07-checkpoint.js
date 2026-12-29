    /* Battle snapshots contain data only. Reattach runtime identities and card actions on load. */
    EvilTowerModules.Checkpoints = (() => {
      const {Data, Battle, Core}=EvilTowerModules;
      const numbers=`accumulator entitySerial focusTime biomeId speedMult timeElapsed cameraShake wave
        intermissionTimer spawnTimer mana maxMana scrapRepairCd maxModuleSlots orbitAngle shotCounter
        nextAnomalyWave waveSize shieldFlash`.split(/\s+/);
      const groups=`weather relicBonuses trophyBonuses meta talentBonuses ritualMods runBuffs hero
        activePotionTimers familiar manaUpgrades runStats lootRates lootCarry damageBreakdown
        resonanceTimers reactionCounts`.split(/\s+/);
      const lists=`dailyMutators spawnQueue battlePotions modules enemies beams rings decals particles
        floatingTexts summons tacticalOrbs arenaTraps`.split(/\s+/);
      const fields=[...numbers,...groups,...lists,'mode','scenarioId','dailyInfo','waveState','bossActive',
        'targetPriority','selectedModUid','activeMeal','familiarType','orbitFormation','activeAnomaly',
        'activeTrapTool','hasMirror'];
      const enemyTypes=new Map([...Data.ENEMY_TYPES,...Data.SIEGE_ENEMY_TYPES].map(e=>[e.id,e]));
      const record=x=>x!==null && typeof x==='object' && !Array.isArray(x);
      const valid=ok=>{if(!ok)throw new Error('Не удалось восстановить вылазку. Проверьте файл сохранения.');};
      const finite=(obj,keys)=>valid(record(obj) && keys.every(k=>Number.isFinite(obj[k])));
      const item=(catalog,id)=>{
        const value=catalog.find(x=>x.id===id);
        valid(value);
        return value;
      };

      // This view is serialized immediately by SaveManager. Detach when parking in memory.
      function capture(b){
        valid(!b.sandboxMode && !b._ended);
        const c={format:1,at:Date.now(),rng:b.rngPool.serialize()};
        for(const k of fields)c[k]=b[k];
        // Common archetypes repeat dozens of times in a late wave. Only bosses are generated.
        c.spawnQueue=b.spawnQueue.map(q=>q.isBoss?q:{...q,archetype:q.archetype.id});
        c.focus=b.focus?.uid??null;
        const cast=b.siegeCast;
        c.siegeCast=cast?{boss:cast.boss.uid,x:cast.x,y:cast.y,left:cast.left,duration:cast.duration}:null;
        const t=b.tower;
        c.tower={...t,bannedCardIds:[...t.bannedCardIds],
          activeChoices:t.activeChoices?.map(card=>({id:card.id,uid:card.uid??null}))??null};
        c.projectiles=b.projectiles.map(p=>{
          const bolt={...p};
          if(p.sourceDef && p.sourceDef===Battle.getModuleDef(p.sourceKey))bolt.sourceDef=p.sourceKey;
          if(p.hitSet)bolt.hitSet=[...p.hitSet];
          if(p.guided)bolt.guided=p.guided.uid;
          if(p.glacier)bolt.glacier={uid:p.glacier.uid,hits:p.glacier.hits||0};
          return bolt;
        });
        return c;
      }

      function restore(state,source,audio=null,notify=()=>{},onEnd=()=>{}){
        valid(record(source) && source.format===1);
        const c=JSON.parse(JSON.stringify(source));
        finite(c,[...numbers,'at']);
        valid(Number.isSafeInteger(c.at) && c.at>=0 && c.at<8.64e15);
        valid(groups.every(k=>record(c[k])) && [...lists,'projectiles'].every(k=>
          Array.isArray(c[k]) && c[k].length<=10000 && c[k].every(record)));
        valid(['standard','daily','endless','scenario','caravan_defense'].includes(c.mode));
        valid(Number.isSafeInteger(c.wave) && c.wave>=1 && c.wave<=1e6 && c.timeElapsed>=0 &&
          [1,2,3].includes(c.speedMult) && Math.abs(c.accumulator)<.017 && c.entitySerial>=0);
        valid(typeof c.hasMirror==='boolean' && typeof c.bossActive==='boolean' && c.waveState==='fighting');
        valid(['closest','dangerous','boss','healer'].includes(c.targetPriority));
        valid([null,'fire_mine','frost_ward','void_snare'].includes(c.activeTrapTool));
        valid(c.modules.length<=c.maxModuleSlots && c.maxModuleSlots<=100 && c.spawnQueue.length<=100);
        finite(c.runStats,['goldEarned','shardsEarned','kills','bossKills','scrap','fusions','interrupts','castsLanded']);
        valid(Object.values(c.runStats).every(n=>Number.isSafeInteger(n)&&n>=0));
        finite(c.damageBreakdown,['staff','crystal','chaos','reactions','retaliation','runes']);
        valid(record(c.damageBreakdown.modules));
        finite(c.manaUpgrades,['power','walls','flow','rate']);
        finite(c.familiar,['x','y','stepPhase']);
        finite(c.weather,['strikeCd','windCd']);
        for(const key of ['arenaTraps','tacticalOrbs','summons','particles','floatingTexts','rings','decals']){
          for(const effect of c[key])finite(effect,['x','y','life']);
        }
        for(const trap of c.arenaTraps)valid(['fire_mine','frost_ward','void_snare'].includes(trap.id) &&
          Number.isFinite(trap.radius) && trap.radius>0);
        for(const orb of c.tacticalOrbs)valid(['mana','fury','repair','scrap'].includes(orb.type));
        for(const beam of c.beams)finite(beam,['x1','y1','x2','y2','life']);
        if(c.activeAnomaly!==null)finite(c.activeAnomaly,['x','y','channelRemaining','pulsePhase']);
        for(const entry of c.spawnQueue){
          if(!entry.isBoss)entry.archetype=enemyTypes.get(entry.archetype);
          else valid(Data.SIEGE_SKILLS[entry.bossIndex-1]);
          finite(entry.archetype,['hp','dmg','speed','xp']);
        }
        const t=c.tower;
        finite(t,['hp','baseHp','maxHp','shield','maxShield','level','xp','xpToNext','pendingLevelUps',
          'rerollsLeft','crystalCharge','crystalAutoZapCd','crystalOverloadTimer','manualZapCd','shieldRegenDelay']);
        valid(t.hp>0 && t.hp<=t.maxHp && t.xpToNext>0 && t.level>=1 && t.pendingLevelUps>=0 &&
          Array.isArray(t.bannedCardIds) && t.bannedCardIds.every(id=>typeof id==='string'));

        // Calling the constructor here would spend a second meal and roll a new first wave.
        const b=Object.create(Battle.BattleSession.prototype);
        for(const key of fields)b[key]=c[key];
        Object.assign(b,{state,audio,notify,onEnd,sandboxMode:false,paused:true,_ended:false,
          _enemyFrame:[],_trapTargets:[],tower:t,rngPool:new Core.RNGPool(1)});
        finite(c.rng,['baseSeed']);
        finite(c.rng.states,Object.keys(b.rngPool.streams));
        b.rngPool.restore(c.rng);
        b.biome=item(Data.BIOMES,c.biomeId);
        b.scenario=c.mode==='scenario'?item(Data.STORY_SCENARIOS,c.scenarioId):null;
        if(c.mode==='daily')valid(typeof c.dailyInfo?.dateKey==='string' && c.dailyMutators.length===3);
        b.dailyMutators=c.dailyMutators.map(d=>item(Data.DAILY_MUTATORS,d.id));
        b.activeMeal=c.activeMeal?item(Data.MEAL_RECIPES,c.activeMeal.id):null;
        item(Data.ORBIT_FORMATIONS,c.orbitFormation);
        item(Data.CRYSTAL_MODES,t.crystalMode);
        finite(b.hero,['attackCd','castAnim']);
        b.hero.weapon=item(Data.HERO_WEAPONS,c.hero.weapon?.id);
        valid(Array.isArray(c.hero.abilities) && c.hero.abilities.length<=3);
        b.hero.abilities=c.hero.abilities.map(a=>{
          finite(a,['curCd']);
          return {...item(Data.HERO_ABILITIES,a.id),curCd:a.curCd};
        });
        b.battlePotions=c.battlePotions.map(p=>({...item(Data.POTION_RECIPES,p.id),used:!!p.used}));

        const enemies=new Map(), modules=new Map();
        for(const e of b.enemies){
          finite(e,['x','y','hp','maxHp','radius','speed','attackCd']);
          valid(typeof e.uid==='string' && !enemies.has(e.uid) && (!e.isBoss||Data.SIEGE_SKILLS[e.bossIndex-1]));
          enemies.set(e.uid,e);
        }
        for(const m of b.modules){
          finite(m,['level','cd','x','y']);
          valid(typeof m.uid==='string' && !modules.has(m.uid) && b._getModuleDef(m.id));
          modules.set(m.uid,m);
        }
        b.hasteSources=new Set(b.enemies.filter(e=>e.eliteAffix?.id==='haste_aura'));
        b.shieldSources=new Set(b.enemies.filter(e=>e.auraShield));
        b.focus=enemies.get(c.focus)||null;
        b.siegeCast=null;
        if(c.siegeCast){
          const cast=c.siegeCast,boss=enemies.get(cast.boss);
          finite(cast,['x','y','duration','left']);
          valid(boss?.isBoss && cast.left>0 && cast.duration>0);
          b.siegeCast={...cast,boss,skill:Data.SIEGE_SKILLS[boss.bossIndex-1]};
        }
        b.projectiles=c.projectiles;
        for(const p of b.projectiles){
          finite(p,['x','y','vx','vy','life','dmg']);
          if(typeof p.sourceDef==='string'){
            valid(p.sourceDef===p.sourceKey && Battle.getModuleDef(p.sourceKey));
            p.sourceDef=Battle.getModuleDef(p.sourceKey);
          }
          valid(!p.isStar3 || p.sourceKey!=='permafrost' || p.glacier);
          if(p.hitSet!=null){
            valid(Array.isArray(p.hitSet) && p.hitSet.every(id=>typeof id==='string'));
            p.hitSet=new Set(p.hitSet);
          }
          if(p.guided)p.guided=enemies.get(p.guided)||{uid:p.guided,hp:0};
          if(p.glacier){
            // A module may have been smelted while several bolts were in flight.
            valid(typeof p.glacier.uid==='string' && Number.isFinite(p.glacier.hits));
            if(!modules.has(p.glacier.uid))modules.set(p.glacier.uid,p.glacier);
            p.glacier=modules.get(p.glacier.uid);
          }
        }
        b._recalcTowerStats();
        valid(Number.isFinite(t.hp) && Number.isFinite(t.shield));
        t.bannedCardIds=new Set(t.bannedCardIds);
        if(t.activeChoices!==null){
          valid(Array.isArray(t.activeChoices) && t.activeChoices.length>0 && t.activeChoices.length<=3);
          const pool=b._draftCandidates();
          t.activeChoices=t.activeChoices.map(saved=>{
            const choice=pool.find(x=>x.id===saved.id && (x.uid??null)===saved.uid);
            valid(choice);
            return choice;
          });
        }
        return b;
      }
      return {capture,restore};
    })();

