const fs = require('node:fs');
const path = require('node:path');
const read = (f) => fs.readFileSync(path.join(__dirname, 'src', f), 'utf8');
const parts = (list) => list.map((x) => read(x + '.js')).join('\n');
const core = parts(['catalog', 'ledger', 'moments', 'economy', 'rules', 'strategy']);
const output = (file, str) => fs.writeFileSync(path.join(__dirname, file), str);
output(
  'engine.cjs',
  "'use strict';\n" +
    core +
    '\nmodule.exports={makeGame,taunt,TAUNTS,act,decide,actor,seconds,timeoutAction,motionTime,cleanName,GAME_MODES,owned,wealth,rent,canBuild,exposure,interest,full,live,travel,drain,ledgerReport,IDEAS,purchasingPower};',
);
if (require.main === module && !process.argv.includes('--core')) {
  const css = (read('style.css') + '\n' + read('shows.css') + '\n' + read('finish.css')).replace(
    /url\(([^)]+\.(?:webp|woff))\)/g,
    (_, name) =>
      'url(data:' +
      (name.endsWith('woff') ? 'font/woff' : 'image/webp') +
      ';base64,' +
      fs.readFileSync(path.join(__dirname, 'src', name)).toString('base64') +
      ')',
  );
  const js =
    core +
    '\n' +
    parts([
      'qrcode',
      'sound',
      'profile',
      'icons',
      'enamel',
      'menu',
      'board',
      'dialogs',
      'network',
      'shows',
      'finish',
      'client',
    ]);
  const licenses = ['manrope', 'playfair-display']
    .map((n) => read(n + '-OFL.txt'))
    .concat(read('qr-license.txt'))
    .join('\n');
  output(
    'Monopoly_2.2.html',
    read('index.html')
      .replace('/*STYLES*/', () => css)
      .replace('/*SCRIPT*/', () => js)
      .replace('LICENSES', () => licenses),
  );
}
