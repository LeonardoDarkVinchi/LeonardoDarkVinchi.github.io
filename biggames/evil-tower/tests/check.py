from bench import *
with sync_playwright() as pw:
 b=pw.chromium.launch(**({'executable_path':EXE} if EXE else {}))
 p=b.new_page()
 p.add_init_script('window.requestAnimationFrame=()=>0')
 p.on('pageerror',lambda e: print(e))
 p.goto(Path(sys.argv[1]).resolve().as_uri())
 rows=p.evaluate(Path(__file__).with_name('sim.js').read_text(encoding='utf-8'))
 rows+=p.evaluate(Path(__file__).with_name('mastery.js').read_text(encoding='utf-8'))
 rows+=p.evaluate(Path(__file__).with_name('siege.js').read_text(encoding='utf-8'))
 rows+=p.evaluate(Path(__file__).with_name('resume.js').read_text(encoding='utf-8'))
 for row in rows: print(*row,flush=True)
 assert all(row[1]=='ok' for row in rows)
 b.close()
