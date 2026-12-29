'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const engine = require('../engine.cjs');
const source = (name) => fs.readFileSync(path.join(__dirname, '..', 'src', name + '.js'), 'utf8');
const parts = ['catalog', 'icons', 'enamel'].map(source).join('\n');
const { enamel, brandIcons, sovietIcons, SKIN_CATALOG } = Function(
  parts + ';return {enamel,brandIcons,sovietIcons,SKIN_CATALOG}',
)();
for (const mode in engine.GAME_MODES) {
  const g = engine.makeGame({ mode }, [{}, {}, {}]);
  for (const c of g.cells) {
    const symbol =
      c.type === 'firm' ? brandIcons[c.brand] : (mode === 'soviet' && sovietIcons[c.type]) || c.type;
    assert.ok(enamel[symbol], mode + ' · ' + c.id + ' ' + (c.brand || c.type) + ' · ' + symbol);
  }
  console.log('PASS', mode, g.cells.length, 'cells');
}
for (const skin of SKIN_CATALOG) assert.ok(enamel[brandIcons[skin.id]], skin.id);
for (const [id] of Object.values(engine.IDEAS).flat()) assert.ok(enamel[id], id);
console.log(
  'PASS',
  SKIN_CATALOG.length,
  'skins, all comparisons,',
  Object.keys(enamel).length,
  'layered icons',
);
