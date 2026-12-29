"""Integration tests for the final command on both a local table and a two-browser room."""
import json, os, pathlib, subprocess, time
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parents[1]
uri=(root/'Monopoly_2.2.html').as_uri()
errors=[]
def click(p,action,v=None):
    p.locator('[data-do="'+action+'"]'+('' if v is None else '[data-v="'+str(v)+'"]')).first.click()
def read(p,key='gold_final_22'):
    return p.evaluate("k=>JSON.parse(localStorage.getItem(k))",key)
def page(w,h):
    p=browser.new_page(viewport={'width':w,'height':h})
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.set_default_timeout(11000)
    p.add_init_script("""window.nodes=new Set;
    const play=OscillatorNode.prototype.start;
    OscillatorNode.prototype.start=function(...args){
      nodes.add(this);this.addEventListener('ended',()=>nodes.delete(this));
      return play.apply(this,args);
    }""")
    return p
def silent(p):
    p.wait_for_function('nodes.size===0',timeout=3000)
def playing(p):
    p.wait_for_selector('[data-do="anthem"][data-active=true]')
    assert p.evaluate('nodes.size')>50
def fits(p):
    assert p.locator('#modal').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
def local(w,h,mode,muted=False,old=False):
    p=page(w,h)
    state=json.loads(subprocess.check_output(['node','tests/endgame.cjs',mode],cwd=root))
    if old: del state['g']['books']
    p.goto(uri)
    p.evaluate("""([state,muted])=>{
      localStorage.setItem('gold_match_v2',JSON.stringify(state));
      if(muted)localStorage.setItem('gold_prefs',JSON.stringify({speed:0,sound:false,volume:0}));
    }""",[state,muted])
    p.reload();click(p,'resume')
    click(p,'analysis');click(p,'liveReport')
    assert not p.locator('[data-do=anthem]').count() and not read(p)
    assert p.locator('#budgetSource').input_value()=='start'
    click(p,'close');click(p,'act','end')
    p.wait_for_selector('.finalBanner');fits(p)
    d=read(p)
    assert d['winner']==d['order'][0]
    assert p.locator('.finalName').text_content()==d['players'][d['winner']]['name']
    assert p.locator('#budgetSource').input_value()=='total'
    if mode=='soviet':
        if muted:
            silent(p);assert p.locator('[data-do=anthem]').get_attribute('data-active')=='false'
            click(p,'anthem')
        playing(p);click(p,'anthem');silent(p)
        click(p,'restartAnthem');playing(p)
        if muted: assert read(p,'gold_prefs')['sound']==False and read(p,'gold_prefs')['volume']==0
        assert d['budgets']['total']==79100
        assert 'стаканчик'==p.locator('.amount').nth(1).text_content().split()[-1]
    else:
        assert not p.locator('[data-do=anthem]').count();silent(p)
    assert ('spent' in d['budgets'])!=old
    for budget,value in d['budgets'].items():
        p.select_option('#budgetSource',budget)
        assert str(value)==''.join(filter(str.isnumeric,p.locator('#budgetSum').text_content()))
    cards=set()
    for i in range(4):
        cards.update(p.locator('.ideaTitle').all_text_contents())
        fits(p);click(p,'ideaPage','next')
    assert len(cards)==12
    click(p,'reportTab','score');click(p,'scoreSeat',d['winner']);fits(p)
    assert d['players'][d['winner']]['name'] in p.locator('#personal').text_content()
    p.locator('.expenses summary').click();fits(p)
    if not old:
        assert p.locator('#breakdown tbody tr').count()==7
        assert p.locator('#breakdown thead th').nth(1).text_content()==d['players'][d['winner']]['name']
        assert ''.join(filter(str.isnumeric,p.locator('#breakdown tfoot td').last.text_content()))==str(d['budgets']['spent'])
    click(p,'reportTab','curve');fits(p)
    if old:
        assert not p.locator('#roundRead').count()
    else:
        assert p.locator('#dots path').count()==4
        p.locator('#roundRead').press('Home')
        assert p.locator('#whichRound').text_content()=='Старт'
    click(p,'reportTab','prize');fits(p)
    assert d['reward']['drop'] in p.locator('.prizeLabel').inner_text()
    click(p,'quit');silent(p);p.reload();click(p,'lastReport');silent(p)
    assert d==read(p)
    assert read(p,'m1_player_profile_v5')['matchesPlayed']==1
    assert not read(p,'gold_match_v2')
    print('PASS',mode,w,'muted',muted,'legacy',old,'live, archive, tabs, figures, audio, fits and single reward',flush=True)
    p.close()
def network():
    host=page(1366,800);host.goto('http://127.0.0.1:8907')
    click(host,'network');click(host,'create');click(host,'mode','soviet')
    click(host,'count','2');click(host,'host')
    guest=page(393,851);guest.goto(host.locator('#invite').input_value())
    guest.fill('#netName','Антон');click(guest,'join')
    guest.wait_for_selector('#invite');host.wait_for_selector('[data-do=startNet]:enabled')
    click(host,'startNet');click(guest,'act','end')
    for p in (host,guest):
        p.wait_for_selector('.finalBanner');playing(p);fits(p)
    a,b=read(host),read(guest)
    assert a['me']==0 and b['me']==1
    for k in ('id','winner','players','budgets','totals','steps','peak'):
        assert a[k]==b[k],k
    guest.reload();guest.wait_for_selector('.finalBanner');silent(guest)
    assert read(guest)==b and read(guest,'m1_player_profile_v5')['matchesPlayed']==1
    print('PASS shared final, both audio contexts, separate profile seats, silent reconnect, no duplicate reward',flush=True)
    host.close();guest.close()
server=subprocess.Popen(['node','--require','./tests/endgame.cjs','server.js'],cwd=root,env={**os.environ,'HOST':'127.0.0.1','PORT':'8907'})
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROME') or None,args=['--no-sandbox'])
        local(1366,768,'soviet');local(360,800,'soviet',True);local(393,851,'classic',old=True)
        network();browser.close()
        assert not errors,errors
finally:
    print('page errors',errors)
    server.terminate()
