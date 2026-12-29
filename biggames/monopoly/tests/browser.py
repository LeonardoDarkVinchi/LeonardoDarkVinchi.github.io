"""Integration checks with Playwright, Python 3 and Chromium. Run from the project directory."""
import os,subprocess,time,json,tempfile,pathlib
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parents[1]
port=8906
base='http://127.0.0.1:'+str(port)
errors=[]
def click(p,action,v=None):
    e=p.locator('[data-do="'+action+'"]'+('' if v==None else '[data-v="'+str(v)+'"]')).first
    e.click(timeout=5500)
def view(p,action,v=None):
    p.locator('[data-do="'+action+'"]'+('' if v==None else '[data-v="'+str(v)+'"]')).first.wait_for(timeout=9000)
def call(p,op,**args):
    return p.evaluate("""async b=>(await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...JSON.parse(sessionStorage.getItem('gold_room_v2')),...b})})).json()""",dict(op=op,**args))
def opened(w,h,uri):
    p=browser.new_page(viewport={'width':w,'height':h})
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.set_default_timeout(5000)
    p.goto(uri)
    return p
def shot(p,name):
    if os.getenv('SNAPS'):p.screenshot(path=os.path.join(os.getenv('SNAPS'),name+'.png'))
def test_net():
    host=opened(1366,768,base)
    click(host,'network');click(host,'create')
    click(host,'mode','draft')
    click(host,'host')
    host.wait_for_selector('#invite')
    url=host.locator('#invite').input_value()
    print('Room link',url,flush=True)
    guest=opened(393,851,url)
    guest.fill('#netName','Антон')
    click(guest,'join')
    guest.wait_for_selector('#invite')
    host.wait_for_selector('[data-do=startNet]:enabled')
    shot(host,'waiting')
    click(host,'startNet')
    view(host,'act','roll')
    guest.wait_for_selector('.board')
    s=call(guest,'sync')
    assert s['game']['players'][1]['name']=='Антон' and s['game']['players'][2]['isAI']
    assert 'error' in call(guest,'act',rev=0,action={'type':'roll'})
    assert call(host,'sync')['game']==s['game']
    print('joined, unauthorized turn rejected',flush=True)
    click(host,'reactions')
    host.select_option('#recipient','1')
    click(host,'taunt','lucker')
    host.wait_for_selector('#spot [data-show=lucker]')
    guest.wait_for_selector('#spot [data-show=lucker]')
    for page in [host,guest]:
        assert 'АНТОН' in page.locator('#spot .person').inner_text().upper()
        assert '2' in page.locator('.luckyBadge').inner_text()
        click(page,'skipShow')
    same=call(guest,'sync')['game']
    assert same['revision']==0 and same['players'][1]['luckerBadgeTurns']==2
    assert 'error' in call(guest,'taunt',kind='major',target=19)
    click(guest,'replay')
    guest.wait_for_selector('#spot [data-show=lucker]')
    host.wait_for_timeout(600)
    assert not host.locator('#spot .poster').count()
    assert same==call(host,'sync')['game']
    click(guest,'skipShow')
    print('shared LAN certificate, badge, validated target, private replay, preserved revision',flush=True)
    click(host,'exchange')
    host.locator('[name=give]').first.check()
    v=int(host.locator('[name=give]').first.get_attribute('value'))
    host.fill('#ask',str(s['game']['cells'][v]['price']))
    click(host,'offer')
    view(guest,'act','yes')
    shot(guest,'guesttrade')
    click(guest,'act','yes')
    view(host,'act','roll')
    assert call(host,'sync')['game']['props'][str(v)]['owner']==1
    print('trade accepted by guest',flush=True)
    guest.reload();guest.wait_for_selector('.board')
    assert call(guest,'sync')['game']==call(host,'sync')['game']
    click(host,'act','roll')
    host.wait_for_timeout(3800)
    s=call(guest,'sync')
    assert s['game']['revision']>=3
    assert 'error' in call(host,'act',rev=2,action={'type':'roll'})
    print('reload, stale command rejection, synchronized roll',s['game']['dice'],flush=True)
    shot(guest,'guest')
    shot(host,'host')
    guest.close();host.close()
def test_local():
    url=(root/'Monopoly_2.2.html').as_uri()
    p=opened(390,844,url)
    click(p,'settings');p.select_option('#speed','0');click(p,'close')
    click(p,'inventory');click(p,'equip','sk_skoda');click(p,'close')
    click(p,'awards');click(p,'close')
    p.evaluate('Math.random=()=>.36')
    click(p,'newGame');click(p,'count',2);p.select_option('[data-role="1"]','human');click(p,'begin')
    click(p,'bank');click(p,'act','loan')
    click(p,'bank');click(p,'act','repay')
    for _ in range(8):
        click(p,'act','roll')
        state=lambda:p.evaluate("JSON.parse(localStorage.getItem('gold_match_v2')).g")
        g=state()
        if g['phase']=='buy':break
        if g['phase']=='done':click(p,'act','end')
    assert g['phase']=='buy'
    # The match clock runs until pagehide, which refreshes the previous autosave.
    p.wait_for_timeout(1150)
    p.reload()
    saved=state()
    delta=saved['matchSeconds']-g['matchSeconds']
    assert 1<=delta<=10,delta
    assert saved==dict(g,matchSeconds=saved['matchSeconds']),[k for k in g if g[k]!=saved[k]]
    print('pagehide updated match clock by',delta,'s, no other changes',flush=True)
    click(p,'resume')
    assert state()==saved,[k for k in saved if saved[k]!=state()[k]]
    click(p,'act','skip');view(p,'act','bid')
    click(p,'act','bid');click(p,'act','pass')
    s=state()
    assert s['props'][str(g['players'][g['currentIdx']]['pos'])]['owner']==1-g['currentIdx']
    click(p,'analysis');click(p,'close')
    click(p,'pause');click(p,'quit')
    click(p,'resume')
    after=state()
    assert after['phase']==s['phase'] and after['props']==s['props'] and after['players']==s['players']
    print('local settings, loan, exact save at purchase, hotseat auction',flush=True)
    p.close()
def test_shows():
    p=opened(393,851,(root/'Monopoly_2.2.html').as_uri())
    click(p,'gallery')
    kinds=p.locator('.galleryList button').evaluate_all('(buttons)=>buttons.map(b=>b.dataset.v)')
    assert len(set(kinds))==15
    for k in kinds:
        click(p,'samplePoster',k)
        p.wait_for_selector('#galleryScreen [data-show='+k+']')
    click(p,'close')
    click(p,'settings');p.select_option('#lights','no')
    p.select_option('#inserts','auto')
    click(p,'close');click(p,'gallery');click(p,'samplePoster','obkhss')
    assert not p.locator('.patrol').is_visible()
    assert p.locator('.lightbar i').first.evaluate('e=>getComputedStyle(e).animationName')=='none'
    click(p,'close')
    click(p,'newGame');click(p,'mode','soviet');click(p,'begin')
    p.keyboard.press('r')
    click(p,'taunt','major')
    assert not p.locator('#spot .poster').count()
    assert p.locator('.line.replay').count()==1
    def roll(nums):
        p.evaluate('values=>{const rnd=Math.random;Math.random=()=>values.length?values.shift():rnd()}',nums)
        click(p,'act','roll')
    roll([.99,.99,.1])
    p.wait_for_selector('#spot [data-show=lucker]')
    p.wait_for_timeout(550)
    cert=p.locator('#spot').bounding_box()
    assert cert['y']+cert['height'] < p.locator('.purchase').bounding_box()['y']
    click(p,'act','buy')
    roll([.35,.35])
    p.wait_for_selector('#spot.pin-show')
    view(p,'act','buy');click(p,'act','buy')
    roll([.22,.22])
    p.wait_for_selector('#spot [data-show=obkhss]')
    assert not p.locator('#spot .ray').is_visible()
    assert p.evaluate("JSON.parse(localStorage.getItem('gold_match_v2')).g.players[0].inJail")
    click(p,'skipShow');p.reload();click(p,'resume')
    assert not p.locator('#spot .poster').count()
    click(p,'replay');p.wait_for_selector('#spot [data-show=obkhss]')
    print('15 previews, lamp switch, auto filter, 3 doubles, mobile fit, arrest, save/replay',flush=True)
    p.close()
server=subprocess.Popen(['node','server.js'],cwd=root,env={**os.environ,'HOST':'127.0.0.1','PORT':str(port)})
try:
    time.sleep(.45)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROME') or None,args=['--no-sandbox'])
        test_net();test_local();test_shows()
        assert not errors,errors
        print('Browser tests passed')
        browser.close()
finally:
    print('page errors',errors)
    server.terminate()
