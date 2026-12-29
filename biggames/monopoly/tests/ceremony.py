"""Exercise the bankruptcy ending and wait for the full in-game recording to finish."""
import json, os, pathlib, subprocess
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parents[1]
state=subprocess.check_output(['node','-e',"""
const e=require('./engine.cjs');
const g=e.makeGame({mode:'soviet'},[{name:'Алиса'},{name:'Лев'}]);
g.players[0].money=100;
g.props[39].owner=1;
g.phase='resolve';g.queue=[{kind:'done'}];
e.travel(g,g.players[0],39,true);
e.drain(g);
if(g.phase!=='debt')throw Error('Missing debt');
console.log(JSON.stringify({g,left:59000}));
"""],cwd=root,text=True)
errors=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME') or None,args=['--no-sandbox'])
    p=browser.new_page(viewport={'width':1280,'height':720})
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.set_default_timeout(12000)
    p.goto((root/'Monopoly_2.2.html').as_uri())
    p.evaluate("state=>localStorage.setItem('gold_match_v2',state)",state)
    p.reload()
    p.locator('[data-do=resume]').click()
    p.locator('[data-do=surrender]').click()
    p.locator('[data-do=act][data-v=surrender]').click()
    p.wait_for_selector('#spot [data-show=nationalized]')
    assert not p.locator('.finalBanner').count()
    data=p.evaluate("JSON.parse(localStorage.getItem('gold_final_22'))")
    assert data['winner']==1 and data['budgets']['rent']==100 and data['players'][0]['bankrupt']
    print('PASS bankruptcy report saved before closing nationalization',flush=True)
    p.wait_for_selector('[data-do=anthem][data-active=true]')
    start=p.evaluate('performance.now()')
    p.wait_for_selector('[data-do=anthem][data-active=false]',timeout=34000)
    duration=p.evaluate('performance.now()')-start
    assert 20500<duration<29000,duration
    print('PASS automatic playback after nationalization, natural end in',round(duration/1000,2),'seconds')
    assert not errors,errors
    browser.close()
