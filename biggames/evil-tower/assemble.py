"""Assemble Evil Tower into a single portable HTML file. Uses only Python's standard library."""
from pathlib import Path
import base64

root=Path(__file__).resolve().parent
src=root/'src'
modules=['00-start','01-core','02-formulas','03-catalogue','04-audio','05-profile',
         '06-settlement','07-simulation','07-checkpoint','08-renderer','09-application','10-boot']

def read(file):
    return (src/file).read_text(encoding="utf-8")

def assemble():
    game=''.join(read(name+'.js') for name in modules)
    for asset in ('telegram.webp','boosty.png','boosty.webp'):
        game=game.replace('@@'+asset+'@@',base64.b64encode((src/'assets'/asset).read_bytes()).decode('ascii'))
    page=read('shell.html').replace('@@CSS@@',read('game.css')).replace('@@CODE@@',game).replace('@@FX@@',read('ui-effects.js'))
    if '@@' in page:
        raise ValueError('Unresolved placeholder')
    dest=root/'EvilTower_4.3.html'
    dest.write_bytes(page.encode('utf-8'))
    return dest

if __name__=='__main__':print(assemble())
