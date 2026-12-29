from bench import *
def check(browser,game):
 p=browser.new_page(reduced_motion='reduce')
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.add_init_script('window.requestAnimationFrame=()=>0')
 p.goto(Path(game).resolve().as_uri())
 p.evaluate("window.g=__evilTowerApp;window.M=EvilTowerModules;g.audio.setMuted(true);g.state.settings.muted=true")
 for w,h in [(320,568),(360,710),(393,852),(430,932),(568,320),(667,375),(740,360),(741,360),(852,393),(768,1024),(1024,768),(1101,619),(1280,720),(1366,768),(1920,1080),(2560,1440)]:
    p.set_viewport_size(dict(width=w,height=h))
    result=p.evaluate('''() => {
      const bad=[];
      const over=(sel,n)=>{for(const element of document.querySelectorAll(sel))if(element.offsetHeight && element.scrollWidth-element.clientWidth>3)
      bad.push([n,element.className,element.scrollWidth-element.clientWidth])};
      g.battle=null;g.closeModal();
      over('.war-room,.home-scroll,.treasury,.nav-grid,.region','menu');
      for(const act of ['open-help','open-about','open-ascension','open-upgrades','open-trophies','open-codex','open-jukebox','open-settlement']){
        g._handleAction(act,{});
        over('.modal-box,#modalBody',act);
      }
      for(const tab of ['farm','forge','kitchen','buildings','caravan']){
        g._openSettlementModal(tab);over('.modal-box,#modalBody',tab);
      }
      g.closeModal();g.startBattle({mode:'sandbox'});
      const b=g.battle;
      for(const def of M.Data.BASE_MODULES.slice(0,8)) b.installModule(def.id,null,3);
      b._prepareWave(10);b._spawnEnemy(b.spawnQueue[0].archetype,10,true,1);
      b._tickSiege(1);
      b.tower.maxShield=b.tower.shield=225;
      b.hero.abilities=M.Data.HERO_ABILITIES.slice(0,3).map(a=>({...a,curCd:0}));
      let min=1000;
      for(const tab of ['orbit','test','runes','power','magic']){
        g.dockTab=tab;g.renderUI();g.renderer.resize('eco');g.renderer.layout(b,b.biome);
        const r=g.renderer;
        min=Math.min(min,(r.centerY-r.scale*191)-g.hud.head.getBoundingClientRect().bottom,g.hud.bottom.getBoundingClientRect().top-(r.centerY+191*r.scale));
        over('.hud-top,.hud-bottom,.row-main,.actions,.battle-wallet,.tactics,.sandbox-tools,.dock-tabs,.seal-action,.boss-bar,.boss-bar .bar-text',tab);
      }
      g._openBattleStatsModal();over('.modal-box,#modalBody,.metrics,.report-grid','stats');g.closeModal();
      b.tower.activeChoices=b._generateLevelUpCards();g.renderUI();
      over('.levelup-draft,.choice-card','draft');
      return {min:+min.toFixed(1),bad};
    }''')
    print(w,h,result,flush=True)
    assert result["min"]>=0 and not result["bad"]
 assert not errors,errors
 p.close()
if __name__=='__main__':
 with sync_playwright() as pw:
    browser=pw.chromium.launch(**({'executable_path':EXE} if EXE else {}))
    check(browser,sys.argv[1])
    browser.close()
