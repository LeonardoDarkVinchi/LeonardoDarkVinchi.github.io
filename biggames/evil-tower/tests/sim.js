() => {
 const M=EvilTowerModules, D=M.Data,g=__evilTowerApp, F=M.Save.createDefaultState, results=[];
 const assert=(test,msg)=>{if(!test)throw new Error(msg)};
 const battle=(opts={},s=F(),end)=>new M.Battle.BattleSession(s,new M.Core.RNGPool(12345),null,null,end,opts);
 const test=(label,f)=>{try{let result=f();results.push([label,'ok',result])}catch(e){results.push([label,'ERR',e.stack])}};
 test('save',()=>{
   let s=F();s.talents.test=true;
   s.shards=200;s.settlement.resources.wool=25;s.settlement.resources.wood=240;s.settlement.resources.stone=200;
   let sys=new M.Settlement.SettlementSystem(s,null,()=>{});let rng=new M.Core.SeededRandom(123);
   for(let i=0;i<9;i++) sys.forgeRelic(['mantle','ring','tome'][i%3],rng);
   let save=g.saveMgr.exportJson(s),res=g.saveMgr.decode(save,true);
   assert(res.talents.test && res.relicInventory.length===9,'roundtrip');
   for(let text of ['{}','{"gold":42}',JSON.stringify({...s,settlement:{...s.settlement,plots:[null]}}),JSON.stringify({...s,achievementsUnlocked:5}),JSON.stringify({...s,stats:{totalKills:-1}})]){
     let failed=false;try{g.saveMgr.importJson(text)}catch{failed=true}
     assert(failed,'should reject '+text);
   }
   return res.relicInventory.length;
 });
 test('fixed step',()=>{
  let snaps=[];
  for(let hz of [15,30,60,90,120,144]){
    let b=battle({mode:'daily'});b.tower.xpToNext=999999;
    for(let i=0;i<10*hz;i++)b.update(1/hz);
    snaps.push(JSON.stringify([b.wave,b.tower.hp,b.runStats,b.timeElapsed,b.rngPool.serialize(),b.enemies.map(e=>[e.id,e.hp,e.x,e.y])]));
  }
  assert(new Set(snaps).size===1,'diverged');return snaps.length;
 });
 test('sandbox',()=>{
  let s=F(),before=JSON.stringify(s),b=battle({mode:'sandbox'},s);
  b.installModule('ballista',null,4);b._prepareWave(10);let a=b.spawnQueue[0];
  b._spawnEnemy(a.archetype,10,true,1);b._damageEnemy(b.enemies[0],1e6);b.useBattlePotion('berserk');b._finishBattle(false);
  assert(before===JSON.stringify(s),'mutated profile');assert(b.runStats.bossKills===1,'sandbox kill');
 });
 test('base modules',()=>{
   const all=[...D.BASE_MODULES,...D.FUSION_RECIPES,...D.MYTHIC_FUSIONS];
   for(let def of all){
     let b=battle({mode:'sandbox'}); b.tower.xpToNext=1e6; b.installModule(def.id,null,3);
     if(b.modules[0].isEvolved&&!b.modules[0].isMythic){b.upgradeEvolutionStar(b.modules[0].uid);b.upgradeEvolutionStar(b.modules[0].uid)}
     for(let i=0;i<10;i++){b._spawnEnemy(D.ENEMY_TYPES[i%8],5);let e=b.enemies.at(-1);e.x*=.45;e.y*=.45;e.hp=e.maxHp=1e4;}
     for(let i=0;i<180;i++)b.update(1/30);
     assert(b.enemies.every(e=>[e.x,e.y,e.hp].every(Number.isFinite)) && b.projectiles.every(p=>[p.x,p.y,p.dmg].every(Number.isFinite)) && Number.isFinite(b.tower.hp) && Object.values(b.damageBreakdown.modules).every(Number.isFinite),'broken module '+def.id);
   }
   return all.length;
 });
 test('recipes',()=>{
  for(let def of D.FUSION_RECIPES){
    const b=battle({mode:'sandbox'});b.installModule(def.a,null,3);b.installModule(def.b,null,3);assert(b.evolveModules(def.id),def.id);
  }
  for(let def of D.MYTHIC_FUSIONS){
    const b=battle({mode:'sandbox'});b.installModule(def.evo,null,3);b.installModule(def.base,null,3);assert(b.evolveMythicColossus(def.id),def.id);
  }
  return [D.FUSION_RECIPES.length,D.MYTHIC_FUSIONS.length];
 });
 test('daily rank',()=>{let s=F();s.dailyRecord={dateKey:'old',bestWave:99};const b=battle({mode:'daily'},s);assert(s.dailyRecord.bestWave===1,'daily best');});
 test('biomes',()=>{
    for(const biome of D.BIOMES){
      const b=battle({mode:'sandbox',biomeId:biome.id});
      for(const type of [...D.ENEMY_TYPES,...D.SIEGE_ENEMY_TYPES])b._spawnEnemy(type,8);
      b._prepareWave(10);b._spawnEnemy(b.spawnQueue[0].archetype,10,true,1);
      g.renderer.render(b,null,b.state,1/60);
    }return D.BIOMES.length;
 });
 test('focus',()=>{
   let b=battle({mode:'sandbox'});b._spawnEnemy(D.ENEMY_TYPES[1],20);b._spawnEnemy(D.ENEMY_TYPES[1],20);
   b.enemies[0].x=0;b.enemies[0].y=30;let target=b.enemies[1];target.x=120;target.y=0;target.hp=1000;
   b.handleCanvasClick(120,0);assert(b._selectTarget(0,0,185)===target&&b._selectTarget(0,0,90)===b.enemies[0],'range');
   b._onEnemyKilled(target);assert(!b.focus,'stale focus');
 });
 test('organic runs',()=>{
   let out=[];
   for(let opts of [{mode:'standard'},{mode:'daily'},{mode:'endless'},...D.STORY_SCENARIOS.map(s=>({mode:'scenario',scenarioId:s.id}))]){
     let b=battle(opts);b.speedMult=3;
     for(let i=0;i<3000&&!b._ended;i++){
       if(b.tower.activeChoices)b.selectLevelUpChoice(0);
       if(i%20===0){b.triggerHeroAbility(0);b.triggerHeroAbility(1);b.triggerCrystalOverload()}
       if(i%10===0){b.buyManaUpgrade('power');b.buyManaUpgrade('rate')}
       b.update(.1);
     }
     assert(Number.isFinite(b.tower.hp)&&b.timeElapsed>0,'run');
     out.push([opts.scenarioId||opts.mode,b.wave,b.runStats.kills,b._ended]);
   }return out;
 });
 test('victory/save',()=>{
    const s=F();let summary,calls=0;
    const b=battle({mode:'standard'},s,v=>{summary=v;calls++});
    b.meta.magicDmg+=5000;b.tower.hp=b.tower.maxHp=b.tower.baseHp=1e8;b.speedMult=3;
    for(let i=0;i<10000&&!b._ended;i++){
      if(b.tower.activeChoices)b.selectLevelUpChoice(0);
      b.update(.1);
    }
    assert(summary?.victory && s.unlockedBiome===2 && summary.wave===50 && b.runStats.bossKills===5,'no win');
    b._finishBattle(true);assert(calls===1 && s.gold===60+b.runStats.goldEarned,'duplicate');
    assert(g.saveMgr.decode(g.saveMgr.exportJson(s),true).stats.runsCompleted===1,'completed');return [summary.wave,b.runStats.kills,b.runStats.bossKills];
 });
 test('caravan bounty',()=>{
    const s=F();const b=battle({mode:'caravan_defense'},s);
    b.wave=15;b.spawnQueue.length=0;b.update(1/60);
    assert(b._ended && s.gold===95 && s.shards===10 && s.unlockedBiome===1,'caravan award');
 });
 test('bonuses and cache',()=>{
    const s=F();s.activeMeal='pumpkin_pie';s.meals.pumpkin_pie=1;
    const b=battle({mode:'standard'},s);
    assert(b.tower.maxHp===192&&s.meals.pumpkin_pie===0,'meal');
    b.tower.hp=100;b.mana=200;
    b.buyManaUpgrade('walls');assert(b.tower.hp===125,'double heal');
    const before=b._getAuraBonuses().buffMagic;
    b.buyManaUpgrade('power');assert(b._getAuraBonuses().buffMagic===before+.08,'mana');
    b.installModule('solar_prism');b.installModule('solar_prism');
    assert(b.arcaneBonus===.18,'arcane');
    b.useBattlePotion('berserk');const rate=b._getAuraBonuses().buffRate;
    b.activePotionTimers.berserk=0;assert(Math.abs(rate-b._getAuraBonuses().buffRate-.35)<1e-8,'berserk');
    b.smeltModule(b.modules.at(-1).uid);assert(!b.arcaneBonus,'old aura');
 });
 test('beacon',()=>{
   const b=battle({mode:'sandbox'});b.installModule('beacon_light');
   let m=b.modules[0];b.upgradeEvolutionStar(m.uid);b.upgradeEvolutionStar(m.uid);
   b._spawnEnemy(D.ENEMY_TYPES[0],10);let e=b.enemies[0];e.x=10;e.y=2;e.hp=1e6;
   for(let i=0;i<4;i++){m.cd=0;b._tickModules(1/60);}
   assert(b.rings.filter(r=>r.maxR===42&&r.color==='#ea80fc'&&r.x===10).length===1,'missing burst '+JSON.stringify([m,b.rings]));
 });
 test('capacity',()=>{
    const s=F(),st=s.settlement;
    const sys=new M.Settlement.SettlementSystem(s,null,()=>{});
    st.resources.eggs=st.resources.feed=sys.getStorageCap();
    st.animals[0].lastCollectedAt=0;
    assert(!sys.harvestPlot(0)&&st.plots[0].cropId==='wheat','crop');
    assert(!sys.collectAnimal('ani_1')&&st.resources.feed===sys.getStorageCap(),'animal');
 });
 test('storage unavailable',()=>{
    const storage=new M.Core.SafeStorage();storage.persistent=false;
    const mgr=new M.Save.SaveManager(storage);const s=F();s.gold=111;
    assert(!mgr.save(s)&&mgr.load().gold===111,'memory fallback');
    storage.setItem('evil_tower_ascension_v43','{corrupt');
    const safe=mgr.load();assert(mgr.loadError&&!mgr.save(safe)&&storage.getItem('evil_tower_ascension_v43')==='{corrupt','overwritten');
 });
 return results
}
