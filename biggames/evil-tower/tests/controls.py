from bench import *
def verify(browser,game):
 for width,height in [(393,852),(1366,768),(667,375)]:
    p=browser.new_page(viewport=dict(width=width,height=height),device_scale_factor=2,has_touch=True,reduced_motion='reduce')
    p.set_default_timeout(4000)
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.add_init_script('window.requestAnimationFrame=()=>0')
    p.goto(Path(game).resolve().as_uri())
    ev=p.evaluate
    ev('window.g=__evilTowerApp;g.audio.setMuted(true);g.audio.unlock=()=>{};g.startBattle({mode:"sandbox"});window.b=g.battle;true')
    assert p.locator('#test-mod option').count()==98
    for mod in ['frost_mortar','eye_of_doomsday']:
        p.select_option('#test-mod',mod)
        p.locator('[data-act=sandbox-spawn-mod]').tap()
    assert ev('b.modules[0].stars===3 && b.modules[1].level===4 && b.modules[1].isMythic')
    ev('''() => {
      b._prepareWave(30);b.wave=30;
      b._spawnEnemy(b.spawnQueue.shift().archetype,30,true,3);
      b.spawnQueue=[];b.enemies[0].hp=1e7;
      window.stage=()=>{
        const e=b.enemies[0];e.freezeTimer=0;e.castCd=.1;
        b._tickSiege(.12);g.renderUI();g.renderer.resize();g.renderer.render(b,null,g.state,1/60);
        const r=g.renderer;return {x:r.centerX+b.siegeCast.x*r.scale,y:r.centerY+b.siegeCast.y*r.scale};
      }
    }''')
    pt=ev('stage()')
    y0=ev("document.querySelector('.battle-head').offsetHeight")
    p.touchscreen.tap(**pt)
    assert ev('b.runStats.interrupts===1 && !b.siegeCast')
    assert ev("document.querySelector('.battle-head').offsetHeight")==y0
    ev('stage()')
    p.locator('[data-act=break-seal]').tap()
    assert ev('b.runStats.interrupts===2 && !b.siegeCast')
    ev('stage()')
    p.locator('[data-act=open-battle-stats]').tap()
    p.keyboard.press('f');assert ev('!!b.siegeCast')
    p.locator('#modalCloseBtn').tap()
    p.keyboard.press('Space');p.keyboard.press('f');assert ev('!!b.siegeCast')
    p.keyboard.press('Space');p.keyboard.press('f')
    assert ev('b.runStats.interrupts===3 && !b.siegeCast')
    p.locator('[data-act=retreat-battle]').tap();p.locator('[data-act=confirm-retreat]').tap()
    assert '3 / 3' in p.locator('#modalBody').inner_text()
    assert not errors,errors
    print(width,height,'PASS 98 options, 3-star module, mythic, seal tap, button, F, modal, pause, report')
    p.close()
if __name__=='__main__':
 with sync_playwright() as pw:
    browser=pw.chromium.launch(**({'executable_path':EXE} if EXE else {}))
    verify(browser,sys.argv[1])
    browser.close()
