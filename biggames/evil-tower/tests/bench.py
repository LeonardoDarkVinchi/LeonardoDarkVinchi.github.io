from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,os,statistics,json
EXE=os.environ.get('CHROME')
def bench(browser,fn):
    p=browser.new_page(viewport=dict(width=1280,height=720),device_scale_factor=1)
    p.on('pageerror',lambda e: print(e))
    p.add_init_script('window.requestAnimationFrame = ()=>0;')
    p.goto(Path(fn).resolve().as_uri())
    p.evaluate('''() => {
      const g=window.g=__evilTowerApp, M=EvilTowerModules;
      g.audio.setMuted(true);g.audio.unlock=()=>{};g.rngPool=new M.Core.RNGPool(1234);
      g.startBattle({mode:'sandbox'});const b=window.b=g.battle;b.rngPool=new M.Core.RNGPool(1234);
      for(let m of M.Data.BASE_MODULES.slice(0,8)) b.installModule(m.id,null,3);
      for(let i=0;i<36;i++){b._spawnEnemy(M.Data.ENEMY_TYPES[i%8],5);let e=b.enemies.at(-1);e.speed=0;e.dmg=0;e.hp=e.maxHp=1e9;}
      g.renderUI();g.renderer.render(b,null,g.state,1/60);
    }''')
    p.wait_for_timeout(225)
    result=p.evaluate('''() => {
      const median=(fn,n)=>{let v=[];for(let r=0;r<7;r++){const s=performance.now();for(let i=0;i<n;i++)fn(i);v.push(performance.now()-s)}return v.sort((a,b)=>a-b)[3]};
      let replaced=0, btn=document.querySelector('[data-act=toggle-pause]');
      const hud=median(i=>{b.mana=15+i;b.tower.crystalCharge=i%100;b.tower.hp=100+i%30;
        if(g._syncHud)g._syncHud();else g.renderUI();if(!btn.isConnected){replaced++;btn=document.querySelector('[data-act=toggle-pause]')}},100);
       b.tower.hp=b.tower.maxHp=b.tower.baseHp=1e7;
      let sim=median(()=>b._stepSimulation(1/60),600);
      if(b._ended||b.enemies.length!==36)throw Error('Invalid scene');
      const c=g.renderer.ctx;let calls=0;
      for(const key of ['arc','fillText','fill','stroke','fillRect','createRadialGradient','createLinearGradient','drawImage','clearRect']){
        const f=c[key].bind(c);c[key]=(...args)=>{calls++;return f(...args)}
      }
      g.renderer.render(b,null,g.state,1/60);calls=0;
      for(let i=0;i<30;i++){b.timeElapsed+=1/60;g.renderer.render(b,null,g.state,1/60)}
      const commands=calls/30;
      // Fixed projectile scene isolates the renderer, independent of damage and targeting.
      const M=EvilTowerModules;
      window.b=new M.Battle.BattleSession(M.Save.createDefaultState(),new M.Core.RNGPool(1234),null,null,null,{mode:'sandbox'});
      b.rngPool=new M.Core.RNGPool(1234);
      for(const def of M.Data.BASE_MODULES.slice(0,8)) b.installModule(def.id,null,3);
      b._tickModules(1/60);
      for(let i=0;i<36;i++)b._spawnEnemy(M.Data.ENEMY_TYPES[i%8],5);
      const defs=['ballista','mortar','lightning_totem','ice_obelisk','fire_crystal','void_obelisk','solar_prism','gatling_turret'].map(id=>b._getModuleDef(id));
      for(let i=0;i<96;i++){
        const a=i/96*2*Math.PI,def=defs[i%8];
        b.projectiles.push({x:Math.cos(a)*110,y:Math.sin(a)*110,vx:Math.cos(a)*265,vy:Math.sin(a)*265,
           dmg:10,sourceDef:def,sourceKey:def.id,color:def.color,radius:3.4,dmgType:'physical',life:2});
      }
      const draw=()=>{
        b.timeElapsed+=1/60;
        for(const p of b.projectiles){p.x+=p.vx/60;p.y+=p.vy/60;}
        g.renderer.render(b,null,g.state,1/60);
      };
      for(let i=0;i<12;i++)draw();
      calls=0;
      for(let i=0;i<30;i++)draw();
      return {hud100: +hud.toFixed(2),replaced,sim600:+sim.toFixed(2),commands,commands96:calls/30,
              enemies:b.enemies.length,modules:b.modules.length}
    }''')
    p.close()
    return result
if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(**({'executable_path':EXE} if EXE else {}))
        print(browser.version)
        for f in sys.argv[1:]:
            print(f,bench(browser,f),flush=True)
        browser.close()
