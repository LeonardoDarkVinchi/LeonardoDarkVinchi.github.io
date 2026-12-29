"""Real UI events, page reloads, cross-profile JSON, sandbox isolation and one-time payout."""
from bench import *

def verify(browser,game,w,h):
    errors=[]
    p=browser.new_page(viewport=dict(width=w,height=h),is_mobile=w<900,has_touch=True,reduced_motion='reduce')
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.set_default_timeout(6500)
    p.add_init_script('window.requestAnimationFrame=()=>0')
    p.goto(Path(game).resolve().as_uri())
    ev=p.evaluate
    def connect():
        assert ev("window.g=__evilTowerApp;g.audio.setMuted(true);g.audio.unlock=()=>{};g.state.settings.muted=true;!g.saveMgr.loadError")
    def tap(act):
        p.locator('[data-act="'+act+'"]:visible').first.tap()
    def reload():
        p.reload()
        connect()
    connect()
    tap('open-jukebox')
    p.locator('[data-change=slowSiege]').check()
    p.locator('#modalCloseBtn').tap()
    ev("g.state.meals.dark_omelet=1;g.state.activeMeal='dark_omelet'")
    tap('start-standard')
    tap('use-potion')
    tap('cycle-speed')
    ev("""() => {
      const b=g.battle;
      b.runStats.goldEarned=52;b.runStats.shardsEarned=7;
      b.wave=10;b.spawnQueue=[];b._prepareWave(b.wave);
      for(let i=0;i<50;i++)b.update(1/60);
      b._tickSiege(1);b._tickSiege(.25);g.renderUI();
    }""")
    assert ev('!!g.battle.siegeCast && g.battle.currentSpeed===1 && g.battle.speedMult===2')
    tap('toggle-pause')
    assert ev("JSON.parse(localStorage.getItem('evil_tower_ascension_v43')).checkpoint.wave===10")
    tap('suspend-run')
    assert ev("g.state.checkpoint.wave===10 && !g.battle && !g.state.stats.runsCompleted")
    assert ev("g.state.meals.dark_omelet===0 && g.state.potions.berserk===0")
    assert p.locator('.run-warning').is_visible()
    tap('open-settlement')
    p.locator('[data-act=open-settlement][data-tab=caravan]').tap()
    assert p.locator('[data-act=start-caravan]').is_disabled()
    ev("g._handleAction('start-caravan',{})")
    assert ev("!g.battle && !g.state.settlement.caravanRaid.readyAt")
    p.locator('#modalCloseBtn').tap()
    tap('start-sandbox')
    assert ev("g.battle.sandboxMode && !!g.state.checkpoint")
    tap('retreat-battle');tap('confirm-retreat');p.locator('#modalCloseBtn').tap()
    assert ev("!!g.state.checkpoint && !g.state.stats.runsCompleted")
    reload()
    tap('resume-run')
    assert ev("g.battle.paused && g.battle.wave===10 && g.battle.siegeCast && g.battle.battlePotions[0].used && !g.state.checkpoint")
    tap('unpause')
    tap('break-seal')
    assert ev("!g.battle.siegeCast && g.battle.currentSpeed===2 && g.battle.runStats.interrupts===1")
    ev("g.battle.tower.pendingLevelUps=1;g.battle._openNextLevelUpDraft();g.renderUI()")
    tap('draft-reroll');tap('draft-banish')
    cards=ev("g.battle.tower.activeChoices.map(x=>x.title)")
    tap('draft-suspend')
    reload()
    assert ev("g.state.checkpoint.tower.bannedCardIds.length===1 && !g.state.stats.runsCompleted")
    tap('resume-run')
    assert ev("g.battle.tower.activeChoices.map(x=>x.title)")==cards
    tap('draft-pick')
    assert ev("g.battle.paused && !g.battle.tower.activeChoices")
    tap('open-jukebox')
    with p.expect_download() as dl:tap('download-save')
    profile=Path(dl.value.path()).read_bytes()
    assert json.loads(profile)['checkpoint']['wave']==10
    p.locator('#modalCloseBtn').tap();tap('unpause')
    ev("g.battle.update(.075);window.prevTime=g.battle.timeElapsed")
    now=ev('prevTime')
    reload()
    assert ev('g.state.checkpoint.timeElapsed')==now
    tap('cash-run')
    p.keyboard.press('Escape')
    assert ev('g.state.stats.runsCompleted===0 && g.state.checkpoint.wave===10')
    tap('cash-run');tap('confirm-cash-run')
    assert ev("!g.state.checkpoint && !g.battle && g.state.gold===112 && g.state.shards===13 && g.state.stats.runsCompleted===1")
    reload()
    assert ev("!g.state.checkpoint && g.state.gold===112 && g.state.stats.runsCompleted===1")
    tap('open-jukebox')
    p.locator('input[type=file]').set_input_files({'name':'test.json','mimeType':'application/json','buffer':profile})
    tap('commit-import')
    tap('resume-run')
    assert ev("g.battle.paused && g.battle.wave===10 && g.state.gold===60 && g.state.stats.runsCompleted===0")
    ev("g.battle._damageTower(1e8)")
    reload()
    assert ev('!g.state.checkpoint && g.state.stats.runsCompleted===1 && g.state.gold===112')
    assert not errors,errors
    print(w,h,'PASS pause, boss, sandbox, draft, reload, cash out, JSON, defeat',flush=True)
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(**({'executable_path':EXE} if EXE else {}))
        for w,h in [(393,852),(1366,768),(667,375),(320,568)]:
            verify(browser,sys.argv[1],w,h)
        browser.close()
