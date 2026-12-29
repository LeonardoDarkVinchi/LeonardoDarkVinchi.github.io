() => {
 const M=EvilTowerModules,D=M.Data,dt=1/60,results=[];
 const assert=(cond,msg='failed')=>{if(!cond)throw Error(msg)};
 const eq=(a,b)=>assert(Math.abs(a-b)<1e-5,a+' != '+b);
 const arena=(biomeId=1)=>new M.Battle.BattleSession(M.Save.createDefaultState(),new M.Core.RNGPool(863),null,null,null,{mode:'sandbox',biomeId});
 function test(name,f){try{results.push([name,'ok',f()])}catch(e){results.push([name,'ERR',e.stack])}}
 function bossAt(i,biomeId=1){
   const b=arena(biomeId);b.wave=i*10;b._prepareWave(b.wave);
   const item=b.spawnQueue.shift();assert(item.isBoss);eq(item.bossIndex,i);
   b._spawnEnemy(item.archetype,b.wave,true,i);b.spawnQueue.length=0;
   const boss=b.enemies[0];b.tower.xpToNext=1e7;
   for(let f=0;f<51;f++)b._tickSiege(dt);
   assert(b.siegeCast?.skill===D.SIEGE_SKILLS[i-1]);
   return {b,boss};
 }
 test('50 bosses / seal interruption / expiry',()=>{
   let cases=0;
   for(let biome of D.BIOMES)for(let i=1;i<=5;i++){
     const {b,boss}=bossAt(i,biome.id);
     const cast=b.siegeCast;
     eq(cast.left,4.5);assert(boss.name===biome.bosses[i-1]);
     b.paused=true;b.update(.1);eq(cast.left,4.5);assert(!b.breakSeal());
     b.paused=false;b.tower.activeChoices=[{}];b.update(.1);assert(!b.breakSeal());b.tower.activeChoices=null;
     boss.freezeTimer=.5;b._tickSiege(.2);eq(cast.left,4.5);boss.freezeTimer=0;
     const c=b.tower.crystalCharge;
     assert(b.handleCanvasClick(cast.x,cast.y) && !b.siegeCast && !b.breakSeal());
     eq(b.tower.crystalCharge,Math.min(100,c+10));eq(b.runStats.interrupts,1);
     eq(boss.freezeTimer,1.25);eq(boss.vulnMarkTimer,4);
     boss.armor=0;eq(b._damageEnemy(boss,10),12);
     boss.freezeTimer=0;b._tickSiege(9);assert(b.siegeCast);
     b._damageEnemy(boss,1e9);assert(!b.siegeCast && !b.bossActive);
     b._tickSiege(10);eq(b.runStats.castsLanded,0);
     cases++;
   }
   return cases;
 });
 test('five unresolved skills',()=>{
   for(let i=1;i<=5;i++){
     const {b,boss}=bossAt(i);
     b.tower.hp=b.tower.maxHp=1e5;b.mana=88;b.tower.crystalCharge=45;
     for(let f=0;f<269;f++)b._tickSiege(dt);
     assert(b.siegeCast);b._tickSiege(dt);
     eq(b.runStats.castsLanded,1);assert(!b.siegeCast && !b.breakSeal());
     switch(i){
       case 1:{
         eq(boss.rush,4);const d=Math.hypot(boss.x,boss.y);b._tickEnemies(dt);
         eq(d-Math.hypot(boss.x,boss.y),boss.speed*1.5*dt);break;
       }
       case 2:boss.armor=0;eq(boss.ward,6);eq(b._damageEnemy(boss,100),65);break;
       case 3:eq(1e5-b.tower.hp,boss.dmg*.8);break;
       case 4:eq(b.mana,68);eq(b.tower.crystalCharge,20);break;
       case 5:eq(1e5-b.tower.hp,boss.dmg*.85);eq(boss.ward,4);break;
     }
   }
   return 5;
 });
 test('actual damage excludes overkill',()=>{
   const b=arena();b._spawnEnemy(D.ENEMY_TYPES[0],1);const e=b.enemies[0];
   b._damageEnemy(e,1e8);eq(b.damageBreakdown.staff,e.maxHp);
   b._spawnEnemy(D.ENEMY_TYPES[0],1);const t=b.enemies[0];t.hp=1;t.burnTimer=1;t.burnDps=5e3;
   b._tickEnemies(dt);eq(b.damageBreakdown.reactions,1);
   b.installModule('abyss_heart');b.modules[0].stars=3;b._recalcTowerStats();
   b._spawnEnemy(D.ENEMY_TYPES[0],1);const q=b.enemies[0];q.maxHp=q.hp=100;q.armor=0;
   b._damageEnemy(q,90);eq(b.damageBreakdown.modules.abyss_heart,10);
   eq(b.runStats.kills,3);
 });
 test('retaliation snapshot',()=>{
   const b=arena();b.installModule('mirror_bastion');b.modules[0].stars=3;b._recalcTowerStats();
   for(let i=0;i<5;i++){
     b._spawnEnemy(D.ENEMY_TYPES[0],1);const e=b.enemies.at(-1);
     Object.assign(e,{x:34,y:0,hp:i===4?1e6:1,attackCd:0,freezeTimer:0});
   }
   b._tickEnemies(dt);eq(b.enemies.length,1);eq(b.enemies[0].attackCd,1.25);
 });
 test('tier 2/4/6 elemental effects and removal',()=>{
   const b=arena();b._spawnEnemy(D.ENEMY_TYPES[0],1);const e=b.enemies[0];
   e.x=162;e.y=0;e.speed=10;e.hp=e.maxHp=1e6;
   const set=(mod,count)=>{
     b.modules.length=0;for(let i=0;i<count;i++)b.installModule(mod);
     b._recalcTowerStats();
   };
   for(let n of [2,6]){
     set('fire_crystal',n);e.burnTimer=4;e.burnDps=10;
     let prev=e.hp;b._tickEnemies(.1);eq(prev-e.hp,n===2?1.18:2);e.burnTimer=0;
     set('ice_obelisk',n);prev=e.x;e.chillTimer=n===2?1:0;e.chillAmount=.4;
     b._tickEnemies(.1);eq(prev-e.x,n===2?1-.40*1.18:.75);e.chillTimer=0;
     set('lightning_totem',n);eq(b._getAuraBonuses().buffRate,.18);
     set('void_obelisk',n);b.tower.hp=70;b._damageEnemy(e,10,'physical',{leech:1});eq(b.tower.hp,70.96);
     set('solar_prism',n);b.mana=0;b._stepSimulation(dt);eq(b.mana,2.4*dt*(n===2?1.18:1.40));
   }
   set('ice_obelisk',4);b.resonanceTimers.frost=0;b._stepSimulation(dt);assert(e.freezeTimer>1.45);
   set('lightning_totem',6);b.resonanceTimers.storm=0;b._stepSimulation(dt);
   assert(b.beams.some(l=>l.y1===-200));
   set('solar_prism',4);b.hero.attackCd=0;b.projectiles.length=0;b._tickHero(dt);eq(b.projectiles.length,2);
   set('ballista',1);eq(b.arcaneBonus,0);eq(b._getAuraBonuses().buffRate,0);
 });
 test('long battle 3x / cleanup / deterministic across frame rates',()=>{
   function simulate(hz){
     const b=arena(7);
     for(const id of ['frost_mortar','napalm_destroyer','sky_arsenal','arc_sawblade','gates_of_dead','chronos_swarm','blood_vortex','iron_porcupine']){
       b.installModule(id);b.modules.at(-1).stars=3;
     }
     b._recalcTowerStats();b.tower.xpToNext=1e12;b.speedMult=3;
     b.tower.hp=b.tower.maxHp=b.tower.baseHp=1e8;
     let peak=0;
     for(let sec=0;sec<120;sec++){
       if(sec%10===0)b._prepareWave(50+sec);
       for(let i=0;i<hz;i++){
         b.update(1/hz);peak=Math.max(peak,b.projectiles.length);
         assert(!b._ended && b.decals.length<=28 && b.particles.length<=180 && b.summons.length<=8);
       }
     }
     eq(b.timeElapsed,360);
     const sig=JSON.stringify([b.tower.hp,b.rngPool.serialize(),b.runStats,b.damageBreakdown,b.reactionCounts]);
     b.spawnQueue=[];b.enemies=[];b.modules=[];b._recalcTowerStats();
     b.bossActive=false;b.siegeCast=null;b.state.spireSpec=null;
     for(let i=0;i<1201;i++)b._stepSimulation(dt);
     for(const key of ['projectiles','beams','rings','particles','floatingTexts','summons','decals'])eq(b[key].length,0);
     return {sig,kills:b.runStats.kills,peak};
   }
   const a=simulate(15),c=simulate(60);
   assert(a.sig===c.sig,'frame-rate divergence');
   return [a.kills,Math.max(a.peak,c.peak)];
 });
 test('fractional loot / spending / boss rewards',()=>{
   const state=M.Save.createDefaultState();
   state.constellations.const_astral_wealth=true;
   const b=new M.Battle.BattleSession(state,new M.Core.RNGPool(457),null,null,null,{mode:'standard'});
   b.tower.xpToNext=1e7;
   const rng=b.rngPool.get('loot');
   rng.chance=()=>true;rng.int=()=>1;
   for(let i=0;i<20;i++){b._spawnEnemy(D.ENEMY_TYPES[0],1);b._onEnemyKilled(b.enemies.at(-1))}
   eq(b.runStats.goldEarned,25);
   const s=M.Save.createDefaultState();s.activeMeal='overlord_feast';s.meals.overlord_feast=1;
   const f=new M.Battle.BattleSession(s,new M.Core.RNGPool(853),null,null,null,{mode:'standard'});
   const start=f.runStats.scrap;
   for(let i=0;i<10;i++){
     f._grantLoot('scrap',1);f._grantLoot('goldEarned',1);
     if(i===2)f.runStats.scrap-=5;
   }
   eq(f.runStats.scrap,start+12-5);eq(f.runStats.goldEarned,12);
   eq(s.meals.overlord_feast,0);
   const pack=M.Save.createDefaultState();pack.activeRituals=['abyss_pact'];
   const bossRun=new M.Battle.BattleSession(pack,new M.Core.RNGPool(886),null,null,null,{mode:'standard'});
   bossRun.spawnQueue.length=0;bossRun._prepareWave(10);
   bossRun._spawnEnemy(bossRun.spawnQueue[0].archetype,10,true,1);
   bossRun._damageEnemy(bossRun.enemies[0],1e8);
   eq(bossRun.runStats.goldEarned,30);eq(bossRun.runStats.shardsEarned,3);
   return [b.runStats.goldEarned,f.runStats.goldEarned,bossRun.runStats.goldEarned];
 });
 return results
}
