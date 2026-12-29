() => {
  const M=EvilTowerModules,D=M.Data,C=M.Checkpoints,F=M.Save.createDefaultState,results=[];
  const make=(opts={},s=F())=>new M.Battle.BattleSession(s,new M.Core.RNGPool(19222),null,null,null,opts);
  const assert=(cond,msg='failed')=>{if(!cond)throw Error(msg)};
  const equal=(a,b)=>assert(JSON.stringify(a)===JSON.stringify(b),JSON.stringify([a,b]).slice(0,320));
  const test=(label,f)=>{try{results.push([label,'ok',f()])}catch(e){results.push([label,'ERR',e.stack])}};
  const mgr=new M.Save.SaveManager(new M.Core.SafeStorage());
  const pack=b=>{mgr.live=()=>b;return mgr.exportJson(b.state)};
  const restore=raw=>{
    const s=mgr.decode(raw,true);
    const b=C.restore(s,s.checkpoint);
    delete s.checkpoint;
    assert(b.paused);
    return b;
  };
  const same=(a,b)=>{
    const l=C.capture(a),r=C.capture(b);
    for(const k of Object.keys(l)){
      if(k!=='at' && JSON.stringify(l[k])!==JSON.stringify(r[k])){
        let x=JSON.stringify(l[k]),y=JSON.stringify(r[k]),i=0;
        while(x[i]===y[i])i++;
        throw Error('Different '+a.scenarioId+' '+a.wave+' '+k+' at '+i+' '+x.slice(Math.max(0,i-42),i+135)+' vs '+y.slice(Math.max(0,i-42),i+135));
      }
    }
  };
  test('resume / all modes & scenarios / continuous vs restored',()=>{
    let checkpoints=0,maxSize=0;
    for(const opts of [{mode:'standard'},{mode:'endless'},{mode:'caravan_defense'},{mode:'daily'},
        ...D.STORY_SCENARIOS.map(s=>({mode:'scenario',scenarioId:s.id}))]){
      const a=make(opts);
      a.speedMult=3;
      a.state.settings.slowSiege=true;
      let b=restore(pack(a));b.paused=false;
      for(let f=0;f<370 && !a._ended;f++){
        for(const x of [a,b]){
          if(x.tower.activeChoices)x.selectLevelUpChoice(f%x.tower.activeChoices.length);
          if(f%42===11)x.triggerHeroAbility(1);
          if(f%11===5)x.buyManaUpgrade('power');
          x.update(.067);
        }
        assert(a._ended===b._ended,'unequal end');
        if(!a._ended && (f%24===5 || a.tower.activeChoices || f===369)){
          const save=pack(b);maxSize=Math.max(maxSize,save.length);
          b=restore(save);checkpoints++;
          same(a,b);b.paused=false;
        }
      }
      equal(a.runStats,b.runStats);
    }
    return {checkpoints,maxSize};
  });
  test('resume / 50 live siege casts / focus / auto speed',()=>{
    let n=0;
    for(let i=1;i<=5;i++)for(const biome of D.BIOMES){
      const b=make({biomeId:biome.id});
      b.wave=i*10;b.spawnQueue=[];b._prepareWave(b.wave);
      const entry=b.spawnQueue.shift();b._spawnEnemy(entry.archetype,b.wave,true,i);
      b._tickSiege(1);b._tickSiege(.77);
      b.focus=b.enemies[0];b.focusTime=3.25;
      b.speedMult=3;
      assert(b.siegeCast && b.currentSpeed===3);
      b.state.settings.slowSiege=true;
      const r=restore(pack(b));same(b,r);
      assert(r.siegeCast.boss===r.enemies[0] && r.focus===r.enemies[0] && r.siegeCast.skill===D.SIEGE_SKILLS[i-1]);
      r.update(.1);equal(r.timeElapsed,0);r.paused=false;
      r.update(.1);assert(Math.abs(r.timeElapsed-.1)<1e-8 && r.speedMult===3);
      assert(r.breakSeal() && !r.siegeCast && r.currentSpeed===3 && r.runStats.interrupts===1);n++;
    }
    return n;
  });
  test('resume / spent meal, potion, active draft, multiple levels and duplicate modules',()=>{
    const s=F();s.activeMeal='overlord_feast';s.meals.overlord_feast=1;
    const b=make({},s);assert(b.useBattlePotion('stoneskin'));
    b.tower.pendingLevelUps=2;b.installModule('ballista');
    b.tower.activeChoices=[b._draftCandidates().find(c=>c.uid===b.modules[1].uid)];
    b.tower.bannedCardIds.add('new_dmg_reflector');
    const r=restore(pack(b));same(b,r);
    assert(r.tower.bannedCardIds.has('new_dmg_reflector'));
    for(const x of [b,r]){
      x.selectLevelUpChoice(0);
      assert(x.modules[0].level===1 && x.modules[1].level===2);
      assert(x.tower.activeChoices && x.rerollLevelUpChoices() && x.banishLevelUpChoice(0));
    }
    const last=restore(pack(r));same(b,last);
    last.selectLevelUpChoice(0);b.selectLevelUpChoice(0);same(b,last);
    assert(!last.useBattlePotion('stoneskin') && last.state.potions.stoneskin===0);
    assert(last.activeMeal.id==='overlord_feast' && !last.state.meals.overlord_feast && !last.tower.activeChoices);
  });
  test('resume / in-flight projectiles, auras, traps, 3-star effects',()=>{
    const b=make();b.wave=35;b.spawnQueue=[];b._prepareWave(35);
    b.activeTrapTool='void_snare';b.handleCanvasClick(90,35);
    for(const id of ['permafrost','sky_arsenal','gates_of_dead','napalm_destroyer','mirror_bastion','time_glacier']){
      b.installModule(id);b.modules.at(-1).stars=3;
    }
    b._recalcTowerStats();b.tower.xpToNext=1e7;
    for(const a of D.SIEGE_ENEMY_TYPES.concat(D.ENEMY_TYPES)){
      b._spawnEnemy(a,35);
      const e=b.enemies.at(-1);e.x*=.5;e.y*=.5;e.hp=e.maxHp=1e5;
    }
    b.focus=b.enemies[0];b.focusTime=5;
    let r=restore(pack(b));let glacier=0,guided=0,hits=0;
    for(let i=0;i<75;i++){
      r.paused=false;
      for(const x of [b,r])x.update(.076);
      r=restore(pack(r));same(b,r);
      for(const p of r.projectiles){
        if(p.glacier){glacier++;assert(r.modules.includes(p.glacier))}
        if(p.guided){guided++;assert(r.enemies.includes(p.guided))}
        if(p.hitSet){hits++;assert(p.hitSet instanceof Set)}
      }
      assert(r.shieldSources.size && [...r.shieldSources].every(e=>r.enemies.includes(e)));
    }
    assert(glacier && guided && hits,JSON.stringify({glacier,guided,hits}));
    return {glacier,guided,hits};
  });
  test('reserve / full and fractional barn / trade, reload, expansion',()=>{
    const s=F(),st=s.settlement,sys=new M.Settlement.SettlementSystem(s,null);
    const cap=sys.getStorageCap();
    Object.assign(st.resources,{wood:cap,stone:cap-1.6});
    s.gold=5000;
    Object.assign(st.expedition,{active:true,durationSec:300,biomeId:1,endsAt:1});
    const rng={range:()=>10,chance:()=>false};
    assert(sys.claimExpedition(rng) && !sys.claimExpedition(rng));
    equal(st.cargo,{wood:35,stone:34});
    equal(s.gold,5035);
    assert(sys.sellResource('wood',4));
    equal(st.cargo,{wood:31,stone:34});equal(st.resources.wood,cap);
    const next=mgr.decode(mgr.exportJson(s),true);
    const nsys=new M.Settlement.SettlementSystem(next,null);
    equal(next.settlement.cargo,st.cargo);
    assert(nsys.upgradeBuilding('barn'));
    nsys.unloadCargo();nsys.unloadCargo();
    equal(next.settlement.cargo,{wood:0,stone:0});
    equal(next.settlement.resources.wood,cap+35-4-8);
    equal(next.settlement.resources.stone,cap-1.6+35-6);
  });
  test('ranged reflection / no distant thorns / missing shooter',()=>{
    for(const reflect of [true,false]){
      const b=make();
      b.installModule('spiked_walls');
      if(reflect)b.installModule('dmg_reflector');
      b._spawnEnemy(D.ENEMY_TYPES.find(x=>x.id==='archer'),1);
      const e=b.enemies[0];Object.assign(e,{x:52,y:-8,dmg:20,attackCd:0,armor:0});
      b._tickEnemies(1/60);
      let r=restore(pack(b)),target=r.enemies[0];const hp=target.hp;
      for(let i=0;i<15;i++)r._tickProjectiles(1/60);
      assert(r.tower.hp<160);
      assert(Math.abs(hp-target.hp-(reflect?4.4:0))<1e-7);
      b._onEnemyKilled(e);
      for(let i=0;i<15;i++)b._tickProjectiles(1/60);
      assert(b.runStats.kills===1 && b.tower.hp<160);
    }
  });
  test('import / invalid checkpoints refused before replace',()=>{
    const parsed=JSON.parse(pack(make()));
    for(const corrupt of [c=>c.wave=0,c=>c.accumulator=1e8,c=>c.modules[0].id='missing',c=>c.tower.hp=-5,
        c=>c.tower.activeChoices=[{id:'bogus'}],c=>c.rng.states=null,c=>c.enemies=[null],
        c=>c.mode='sandbox',c=>delete c.tower.xpToNext,c=>c.runStats.goldEarned=-2,c=>c.siegeCast={boss:'bad'}]){
      const f=structuredClone(parsed);corrupt(f.checkpoint);
      let refused=false;try{mgr.decode(JSON.stringify(f),true)}catch{refused=true}
      assert(refused,'allowed: '+corrupt);
    }
  });
  test('two tabs / stale auto-save blocked / explicit import',()=>{
    const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),persistent:true};
    const a=new M.Save.SaveManager(storage),b=new M.Save.SaveManager(storage);
    const x=a.load(),y=b.load();
    x.gold=388;y.gold=111;assert(a.save(x));assert(!b.save(y) && b.conflict);
    assert(new M.Save.SaveManager(storage).load().gold===388);
    b.importJson(b.exportJson(y));assert(!b.conflict);
    assert(new M.Save.SaveManager(storage).load().gold===111);
  });
  test('familiar / critical repair priority, full stocks, real gains and glass shield',()=>{
    const orb=(type,x)=>({type,x,y:0,icon:'✧',color:'#ffffff',life:15,bob:0});
    const b=make();b.familiar.x=0;b.familiar.y=0;
    b.tacticalOrbs=[orb('mana',30),orb('repair',-90),orb('fury',10)];
    b.tower.crystalCharge=100;b.tower.hp=24;
    b._tickFamiliar(.05);assert(b.familiar.x<0 && b.tacticalOrbs.length===3);
    b.tower.hp=b.tower.maxHp;b.mana=b.maxMana;
    for(let i=0;i<3;i++)assert(!b._collectTacticalOrb(i));
    assert(b.tacticalOrbs.length===3);
    b.mana-=1;b.tower.hp-=2;b.tower.crystalCharge=97;
    for(let i=0;i<3;i++)assert(b._collectTacticalOrb(0));
    equal(b.floatingTexts.slice(-3).map(t=>t.text),['+1✧','+2✧','+3%💎']);
    equal(b.tower.hp,b.tower.maxHp);equal(b.mana,b.maxMana);equal(b.tower.crystalCharge,100);
    const glass=make({mode:'scenario',scenarioId:'glass_citadel'});
    glass.tacticalOrbs=[orb('repair',0)];glass.tower.shield-=12;
    assert(glass._collectTacticalOrb(0));equal(glass.tower.shield,glass.tower.maxShield);
    equal(glass.tower.hp,1);
  });
  test('lethal blow / void healing cannot revive a fallen tower',()=>{
    const b=make();b.tower.hp=1;b.tower.thorns=21;b.synergies.void=4;
    b._spawnEnemy(D.ENEMY_TYPES[0],1);
    const e=b.enemies[0];e.hp=1;
    b._damageTower(50,'physical',e);
    assert(b._ended && b.tower.hp===0 && e.hp===0);
    equal(b.damageBreakdown.retaliation,1);equal(b.damageBreakdown.chaos,0);
    b._finishBattle(false);equal(b.state.stats.runsCompleted,1);
  });
  test('traps / damage report and reuse between pulses',()=>{
    const b=make();b._spawnEnemy(D.ENEMY_TYPES[0],1);
    const e=b.enemies[0];Object.assign(e,{x:92,y:-3,speed:0,hp:1e4,maxHp:1e4});
    b.activeTrapTool='frost_ward';b.handleCanvasClick(92,-3);
    b.arenaTraps[0].pulseCd=.001;
    b.update(1/60);
    assert(b.damageBreakdown.runes>0 && b.damageBreakdown.staff===0 && b._trapTargets.length===0);
    const r=restore(pack(b));equal(r.damageBreakdown.runes,b.damageBreakdown.runes);
  });
  test('resume / all module definitions under fire',()=>{
    const defs=[...D.BASE_MODULES,...D.FUSION_RECIPES,...D.MYTHIC_FUSIONS];
    let rounds=0;
    for(let i=0;i<defs.length;i+=7){
      const b=make({biomeId:i%10+1});
      b.tower.baseHp=b.tower.maxHp=b.tower.hp=1e7; 
      for(const d of defs.slice(i,i+7)){
        assert(b.installModule(d.id));
        const mod=b.modules.at(-1);if(mod.isEvolved)mod.stars=3;
      }
      b._recalcTowerStats();b.tower.xpToNext=1e7;
      for(let j=0;j<12;j++){
        b._spawnEnemy(D.ENEMY_TYPES[j%8],20);
        const e=b.enemies.at(-1);e.x*=.4;e.y*=.4;e.hp=e.maxHp=1e6;
      }
      for(let k=0;k<36;k++){
        b.update(.1);
        if(k%6===3){
          assert(!b._ended,"Module fixture died early");
          const r=restore(pack(b));same(b,r);rounds++;
        }
      }
    }
    return {modules:defs.length,rounds};
  });
  test('resume / full assisted campaign, save every wave and one payout',()=>{
    let b=make();b.meta.magicDmg+=5000;b.tower.hp=b.tower.maxHp=b.tower.baseHp=1e8;b.speedMult=3;
    let wave=0;
    for(let i=0;i<10000&&!b._ended;i++){
      if(wave!==b.wave){
        assert(b.wave===wave+1);wave++;
        b=restore(pack(b));b.paused=false;
      }
      if(b.tower.activeChoices)b.selectLevelUpChoice(0);
      b.update(.1);
    }
    assert(b._ended && b.state.unlockedBiome===2 && wave===50 && b.runStats.bossKills===5);
    b._finishBattle(true);
    equal(b.state.stats.runsCompleted,1);equal(b.state.gold,60+b.runStats.goldEarned);
    assert(!JSON.parse(pack(b)).checkpoint);
    return {wave,bosses:b.runStats.bossKills,kills:b.runStats.kills};
  });
  return results;
}
