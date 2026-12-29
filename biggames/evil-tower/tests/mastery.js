() => {
  const M=EvilTowerModules,D=M.Data,dt=1/60,results=[],tested=new Set();
  const assert=(cond,msg='failed')=>{if(!cond)throw Error(msg)};
  const equal=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' != '+b);
  function test(label,fn){
    try{results.push([label,'ok',fn()])}catch(e){results.push([label,'ERR',e.stack])}
  }
  function arena(id,stars=3){
    const b=new M.Battle.BattleSession(M.Save.createDefaultState(),new M.Core.RNGPool(272),null,null,null,{mode:'sandbox'});
    b.tower.xpToNext=1e9;
    if(id)b.installModule(id,null,3);
    const m=b.modules[0];
    if(m?.isEvolved)while(m.stars<stars)assert(b.upgradeEvolutionStar(m.uid));
    const rng=b.rngPool.get('combat');rng.chance=()=>false;
    const spawn=(x=120,y=-16)=>{
      b._spawnEnemy(D.ENEMY_TYPES[0],1);
      const e=b.enemies.at(-1);
      Object.assign(e,{x,y,hp:1e5,maxHp:1e5,armor:0,magicResist:0,speed:0});
      return e;
    };
    const e=spawn();
    function fire(){
      b.projectiles.length=0;
      m.cd=0;
      b._tickModules(dt);
      return b.projectiles[0];
    }
    function hit(p=fire(),target=e){
      Object.assign(p,{x:target.x,y:target.y});
      b.projectiles=[p];b._tickProjectiles(0);return p;
    }
    return {b,e,m,spawn,fire,hit,rng,def:id?b._getModuleDef(id):null};
  }
  function check(id,f){
    tested.add(id);
    test('mastery/'+id,()=>f(arena(id)));
  }
  check('thunder_ballista',({fire,e,rng})=>{
    rng.chance=()=>true;fire();fire();equal(e.hp,e.maxHp);fire();assert(e.hp<e.maxHp);
  });
  for(const id of ['napalm_destroyer','frost_mortar'])check(id,({hit,b,spawn})=>{
    hit();
    const late=spawn(138),far=spawn(180);
    b._tickFields(dt);b._tickEnemies(dt);
    if(id==='napalm_destroyer'){
      assert(late.burnTimer>0 && late.hp<late.maxHp);
      equal(late.burnDps,20*(1+b.meta.magicDmg));equal(far.burnTimer,0);
    }else{
      assert(late.chillTimer>0 && late.chillAmount===.5);equal(far.chillTimer,0);
    }
    for(let i=0;i<300;i++)b._tickEffects(dt);
    equal(b.decals.length,0);
    assert(!arena(id,2).hit().isStar3);
  });
  check('cryo_artillery',({b,e,def})=>{
    e.chillTimer=2;equal(b._damageEnemy(e,10,'physical',def,false,0,def.id),14);
  });
  check('iron_porcupine',({b,e})=>{
    b.tower.shield=10;b._damageTower(1);equal(b.projectiles.length,0);
    b.tower.shield=0;b._damageTower(20,'physical',e);equal(b.projectiles.length,12);
    for(let i=0;i<40;i++)b._tickProjectiles(dt);
    assert(b.damageBreakdown.modules.iron_porcupine>0);equal(b.projectiles.length,0);
    const low=arena('iron_porcupine',2);low.b._damageTower(10);equal(low.b.projectiles.length,0);
  });
  check('living_heart',({b,hit})=>{
    b.tower.maxShield=25;b.tower.shield=0;hit();assert(b.tower.shield>0);
  });
  for(const [id,n,mult] of [['singularity_cannon',4,2.5],['eternal_gatling',10,3]])check(id,({fire,m})=>{
    const ref=fire();m.shotCount=n-1;const p=fire();equal(p.dmg,ref.dmg*mult);assert(p.isHeavyCataclysm&&p.pierce>=3);
  });
  check('thunder_reactor',({b,hit,spawn,def})=>{
    equal(b._getAuraBonuses().buffDmg,def.buffDmg*2.25*2);
    for(let i=1;i<=10;i++)spawn(120+i*4);
    hit();equal(b.beams.length,8);
  });
  check('gates_of_dead',({b,m,fire,e})=>{
    m.summonCd=0;fire();equal(b.summons.length,2);
    Object.assign(b.summons[0],{x:e.x,y:e.y,life:0});
    b._tickSummons(dt);assert(e.hp<e.maxHp);equal(b.summons.length,1);
  });
  check('solar_spear',({b,fire,e,spawn})=>{
    const a=spawn(145),c=spawn(165),d=spawn(185),f=spawn(145,10);
    fire();assert([e,a,c].every(x=>x.burnTimer>0 && x.hp<x.maxHp));equal(d.hp,d.maxHp);equal(f.hp,f.maxHp);
    equal(b.beams[0].x2,c.x);
  });
  check('time_rift',({b,fire,rng})=>{
    fire();equal(b.projectiles.length,1);rng.chance=p=>p===.35;fire();equal(b.projectiles.length,2);
  });
  check('mirror_bastion',({b,e})=>{e.x=64;b._damageTower(2);assert(e.hp<e.maxHp)});
  check('sky_arsenal',({b,fire,e})=>{
    fire();equal(b.projectiles.length,3);e.y+=80;
    const p=b.projectiles[0],old=p.vy;b._tickProjectiles(dt);assert(p.vy>old&&p.guided===e);
  });
  check('abyss_heart',({b,e,spawn})=>{
    e.hp=14950;b._damageEnemy(e,1);assert(e._dead);
    const boss=spawn();boss.hp=1e4;boss.isBoss=true;b._damageEnemy(boss,2);assert(!boss._dead);
  });
  check('farsight_ballista',({e,fire})=>{const close=fire().dmg;e.x=389;assert(fire().dmg>close*1.4)});
  check('ice_fan',({b,e,fire,rng,hit})=>{
    rng.chance=p=>p===.2;const p=fire();equal(b.projectiles.length,8);hit(p);assert(e.freezeTimer>0);
  });
  for(const [id,n] of [['thunder_salvo',4],['astral_hydra',3],['void_barrage',2],['phantom_reaper',2]])check(id,({b,fire})=>{
    const p=fire();equal(b.projectiles.length,n);
    if(id==='phantom_reaper')equal(p.bounce,6);
  });
  check('titan_breaker',({b,e,def})=>{
    e.isBoss=true;equal(b._damageEnemy(e,100,'physical',def,false,0,def.id),175);
  });
  check('alchemical_flame',({b,e,hit,spawn,rng})=>{
    hit();const near=spawn(145);rng.chance=()=>true;b._tickEnemies(dt);
    assert(near.burnTimer>0 && near.burnDps===e.burnDps);
  });
  check('fortress_ring',({b})=>{
    const t=b.tower;t.hp=100;
    for(let i=0;i<179;i++)b._tickModules(dt);
    equal(t.hp,100);b._tickModules(dt);equal(t.hp,100+t.maxHp*.015);
    t.hp=t.maxHp-1;for(let i=0;i<180;i++)b._tickModules(dt);equal(t.hp,t.maxHp);
  });
  check('seal_of_silence',({b,e,spawn,m})=>{
    e.x=51;e.healer=true;e.healCd=0;m.silenceCd=.01;const ally=spawn(58);ally.hp=100;
    b._tickModules(dt);assert(e.freezeTimer>0);b._tickEnemies(dt);equal(ally.hp,100);
    e.freezeTimer=0;b._tickEnemies(dt);assert(ally.hp>100);
  });
  check('citadel_guardian',({hit,spawn,e})=>{
    const near=spawn(140);hit();assert(e.x>120 && near.x>140 && near.hp<near.maxHp);
  });
  check('aegis_sphere',({b})=>{
    const a=b._getAuraBonuses();b.tower.shield=0;const c=b._getAuraBonuses();
    equal(a.buffDmg-c.buffDmg,.2);equal(a.buffMagic-c.buffMagic,.2);
  });
  check('blood_vortex',({b,fire,hit,e})=>{
    const p=fire();equal(p.bounce,8);hit(p);const before=e.hp;
    b._tickEnemies(dt);equal(before-e.hp,p.dmg*.14*dt);
    for(let i=0;i<190;i++)b._tickEnemies(dt);
    equal(before-e.hp,p.dmg*.14*3);
  });
  check('watch_treasury',({b,e})=>{
    let prob;const loot=b.rngPool.get('loot');
    loot.int=()=>2;loot.chance=x=>{prob??=x;return false};
    const scrap=b.runStats.scrap;b._onEnemyKilled(e);
    equal(b.runStats.scrap-scrap,4);equal(prob,b._getAuraBonuses().bonusGold*2);
  });
  check('crimson_legion',({b,m,e,fire})=>{
    b.tower.hp=80;m.summonCd=0;fire();
    Object.assign(b.summons[0],{x:e.x,y:e.y,attackCd:0});b._tickSummons(dt);equal(b.tower.hp,82.5);
  });
  check('beacon_light',({fire,spawn})=>{
    const near=spawn(146);fire();fire();fire();equal(near.hp,near.maxHp);fire();assert(near.hp<near.maxHp);
  });
  check('permafrost',({hit,fire,e})=>{
    fire();hit();hit();hit();equal(e.freezeTimer,0);hit();equal(e.freezeTimer,1.2);
  });
  check('immortal_phoenix',({b,fire,hit})=>{
    b.tower.hp=60;const p=fire();hit(p);
    equal(b.tower.hp,64+Math.min(8,p.dmg*.5*.08));
  });
  check('plasma_maelstrom',({b,e,hit,spawn})=>{
    hit();equal(b.reactionCounts.plasma_vortex,1);assert(e.x>120);
    e.chillTimer=2;hit();equal(b.reactionCounts.plasma_vortex,2);
    const near=spawn(136);hit();assert(near.burnTimer>0 && e.burnTimer>0);
    equal(b.reactionCounts.plasma_vortex,4); // impact plus one chain on a burning target
  });
  check('time_glacier',({b,e,hit})=>{
    hit();const start=Math.hypot(e.x,e.y);e.speed=20;b._tickEnemies(dt);
    equal(start-Math.hypot(e.x,e.y),20*.35*dt);equal(b.orbitAngle,dt*1.15*1.15);
  });
  check('void_monolith',({spawn,hit})=>{
    const near=spawn(174),far=spawn(180);hit();assert(near.hp<near.maxHp);equal(far.hp,far.maxHp);
  });
  check('storm_bastion',({e,hit})=>{
    hit();equal(Math.hypot(e.x-120,e.y+16),64);equal(e.freezeTimer,.8);
  });
  check('arcane_nexus',({b,def})=>{
    equal(b._getAuraBonuses().buffMagic,def.buffMagic*2.25+.2);
    b.mana=0;b._stepSimulation(dt);equal(b.mana,5.4*dt);
  });
  check('storm_crossbow',({b,hit,spawn})=>{
    for(let i=1;i<=6;i++)spawn(120+i*8);
    for(const n of [2,2,4,2]){b.beams.length=0;hit();equal(b.beams.length,n)}
  });
  check('hellfire_gatling',({m,hit,spawn})=>{
    const near=spawn(142);hit();equal(near.hp,near.maxHp);m.shotCount=5;hit();assert(near.hp<near.maxHp);
  });
  check('dragons_breath',({b,e,fire,hit})=>{
    const p=fire();equal(b.projectiles.length,8);hit(p);assert(e.x>120);
  });
  check('arc_sawblade',({b,spawn,hit})=>{
    const near=spawn(150);const p=hit();
    equal(p.bounce,3);assert(near.hp<near.maxHp&&b.beams.some(x=>x.color==='#ffe184'));
  });
  check('sunfire_avatar',({b,spawn,fire})=>{
    const near=spawn(144);fire();equal(b.beams.length,2);assert(near.burnTimer>0 && near.hp<near.maxHp);
  });
  check('vampire_fang',({m,e,fire,b,def})=>{
    fire();const cd=m.cd;e.x=66;fire();equal(m.cd,cd/2);
    b.tower.hp=40;b._damageEnemy(e,20,'physical',def,false,0,def.id);equal(b.tower.hp,42.4);
  });
  check('chronos_swarm',({b,fire})=>{fire();equal(b.projectiles.length,2);equal(b.orbitAngle,dt*1.15*1.25)});
  test('all mastery cases registered',()=>{
    for(const def of D.FUSION_RECIPES)assert(tested.has(def.id),def.id);
    return tested.size;
  });
  return results;
}
