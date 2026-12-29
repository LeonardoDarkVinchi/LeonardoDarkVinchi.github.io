from bench import *
def verify(browser,old,new):
 errors=[]
 p=browser.new_page()
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.goto(Path(old).resolve().as_uri())
 raw=p.evaluate('''() => {
   let g=__evilTowerApp;
   if (g.state.version>=41) g.state.stats.cycleWave=28;
   g.state.gold=257;g.state.talents.mech_1=true;g.state.stats.bestWave=28;
   g.state.shards=12;g.state.settlement.resources.wool=2;g.audio.setMuted(true);g.settlement.forgeRelic('ring',g.rngPool.get('loot'));
   g.saveMgr.save(g.state);
   return g.saveMgr.exportJson(g.state);
 }''')
 p.close()
 p=browser.new_page(viewport=dict(width=393,height=852),device_scale_factor=2.75,has_touch=True,is_mobile=True)
 p.set_default_timeout(6000)
 p.on('pageerror',lambda e: errors.append(str(e)))
 slot="evil_tower_ascension_v"+str(json.loads(raw)['version'])
 p.add_init_script('localStorage.setItem("'+slot+'",'+json.dumps(raw)+');')
 p.goto(Path(new).resolve().as_uri())
 ev=p.evaluate
 print(ev('window.g=__evilTowerApp;[g.state.gold,g.state.version,g.state.stats.cycleWave,g.state.relicInventory.length,g.state.talents,g.state.achievementsUnlocked,g.saveMgr.loadError]'))
 assert ev('window.g=__evilTowerApp;g.state.gold===317 && g.state.achievementsUnlocked.includes("wave_20") && g.state.version===43 && g.state.stats.cycleWave===28 && g.state.relicInventory.length===1 && g.state.talents.mech_1')
 assert ev('g.saveMgr.save(g.state);localStorage.getItem("'+slot+'")')==raw
 assert ev('!!localStorage.getItem("evil_tower_ascension_v43")')
 print(slot,'legacy read + separate slot PASS')
 p.locator('[data-act=start-standard]').tap()
 p.wait_for_timeout(750)
 assert ev("g.audio.ctx?.state==='running' && g.audio.isPlaying")
 assert ev("g.battle.maxModuleSlots===10")
 p.locator('[data-act=open-jukebox]').tap()
 p.locator('[data-act=toggle-mute]').tap()
 assert ev("g.audio.muted")
 p.locator('#modalCloseBtn').tap()
 p.locator('[data-act=retreat-battle]').tap()
 p.locator('[data-act=confirm-retreat]').tap()
 p.locator('#modalCloseBtn').tap()
 p.locator('.nav-grid [data-act=open-jukebox]').tap()
 p.locator('[type=file]').set_input_files({'name':'test.json','mimeType':'application/json','buffer':raw.encode()})
 p.locator('[data-act=commit-import]').tap()
 assert ev("g.state.stats.runsCompleted===0 && g.state.stats.bestWave===28")
 assert not errors,errors
 print('touch control + audio + importing original profile PASS')
 p.close()
if __name__=='__main__':
 with sync_playwright() as pw:
    browser=pw.chromium.launch(**({'executable_path':EXE} if EXE else {}))
    verify(browser,sys.argv[1],sys.argv[2])
    browser.close()
