"""Measure only wave queue generation. Use identical seeds and verify each generated entry."""
from bench import *
def verify(browser,path):
    p=browser.new_page()
    p.add_init_script('window.requestAnimationFrame=()=>0')
    p.goto(Path(path).resolve().as_uri())
    res=p.evaluate("""() => {
      const M=EvilTowerModules;
      const b=new M.Battle.BattleSession(M.Save.createDefaultState(),new M.Core.RNGPool(19222),null,null,null,{mode:'sandbox'});
      const build=(count,track=false)=>{
        const queues=[];
        for(let i=0;i<count;i++){
          b.scenario=(Math.floor(i/100)%2)?M.Data.STORY_SCENARIOS.find(x=>x.id==='inquisition_siege'):null;
          b.biomeId=Math.floor(i/200)%10+1;
          b.biome=M.Data.BIOMES[b.biomeId-1];
          b.spawnQueue.length=0;
          b._prepareWave(i%100+1);
          if(track)queues.push(b.spawnQueue.map(q=>q.archetype.id).join('/'));
        }
        return queues;
      };
      const queues=build(2000,true);
      build(3000);const samples=[];
      for(let i=0;i<9;i++){
        const start=performance.now();build(20000);
        samples.push(+(performance.now()-start).toFixed(2));
      }
      return {queues,samples};
    }""")
    p.close()
    print(Path(path).name,'20000 queues / milliseconds',res['samples'],'median',statistics.median(res['samples']))
    return res

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(**({'executable_path':EXE} if EXE else {}))
        print('Chromium',browser.version)
        a,b=[verify(browser,path) for path in sys.argv[1:]]
        assert a['queues']==b['queues']
        print('2000 seeded wave compositions, biomes 1-10, normal and siege pools: match')
        browser.close()
