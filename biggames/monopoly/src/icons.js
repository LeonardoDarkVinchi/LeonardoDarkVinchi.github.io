// Сетка 24×24. Один набор для меню, поля, фишек и истории.
const paths = {
  city: 'M2 21h20M3 18V9h5m8 0h5v9M8 21V5h8v16M10 5V3h4v2m-2-2V1m-1 7v2m2-2v2m-2 3v2m2-2v2m-1 3v3M5.5 12v4m13-4v4',
  hat: 'M5 17 4 5Q12 1 20 5L19 17M5 13Q12 16 19 13M4 15C-1 16 1 21 12 21S25 16 20 15M5 17Q12 20 19 17',
  car: 'M3 17H2v-5l3-2 3-5h8l3 5 3 2v5h-2M9 17h6M5 10h14m-7-5v5M6.5 14.5a2.5 2.5 0 1 0 .01 0M17.5 14.5a2.5 2.5 0 1 0 .01 0',
  boat: 'M12 2v14H2l10-14zm3 4 6 8h-6zM2 16h20l-4 5H6z',
  gem: 'M2 9l5-6h10l5 6-10 12zM2 9h20M12 21 8 9l4-6 4 6z',
  dice: 'M5 10h8q2 0 2 2v8q0 2-2 2H5q-2 0-2-2v-8q0-2 2-2zM7 7l1-4q.6-2 2.5-1.5l10 3Q22 5 21.5 7l-2.5 8-1 .4M6.1 13h.2M9 16h.2M12 19h.2M11.5 5.3h.2M18 7h.2M17 11h.2',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2C6 7 6 17 12 22c6-5 6-15 0-20Z',
  users: 'M9 4a4 4 0 1 0 .01 0M2 21v-2q0-5 7-5t7 5v2M16 4q6 4 0 8m2 3q4 1 4 6',
  cup: 'M6 3h12v5c0 11-12 11-12 0ZM6 5H2q0 7 5 7m11-7h4q0 7-5 7M12 16v4m-5 1h10M10 7h4',
  case: 'M3 7h18q1 0 1 1v11q0 1-1 1H3q-1 0-1-1V8q0-1 1-1M8 7V4h8v3M2 11q10 5 20 0M12 12v4',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14M5 9l4 1m6 0 4-1M5 13l4 1m6 0 4-1',
  sound: 'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q6 7 0 14',
  mute: 'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m-6 0 6-6',
  settings:
    'M3 6h4m4 0h10M3 12h11m4 0h3M3 18h6m4 0h8M9 4a2 2 0 1 0 .01 0M16 10a2 2 0 1 0 .01 0M11 16a2 2 0 1 0 .01 0',
  right: 'M5 12h14m-6-6 6 6-6 6',
  close: 'M5 5l14 14M5 19 19 5',
  check: 'M3 12l6 6L21 6',
  play: 'M6 3v18l15-9z',
  menu: 'M3 5h18M3 12h18M3 19h18',
  plus: 'M4 12h16M12 4v16',
  bank: 'M2 8l10-6 10 6zM5 11v7m5-7v7m4-7v7m5-7v7M2 21h20',
  trade: 'M3 8h18l-5-5m5 13H3l5 5',
  chart: 'M4 20v-6m6 6V9m6 11V5m5 15H2M3 9l6-6h4',
  clock: 'M12 2a10 10 0 1 0 .01 0M12 6v6l4 2',
  hammer: 'M4 8l6-6 8 8-6 6zM6 10l6-6m-2 10 6-6m-1 6 7 7M2 21h10',
  start: 'M2 12h19M13 4l8 8-8 8M2 8h7M2 16h7',
  chance: 'M7 8c0-7 11-7 10 0-.5 4-5 3-5 8m0 4v.4',
  jackpot: 'M2 5h18v13H2zM2 8h18M8 8v10m6-10v10M4 11h2l-1 4m5-4h2l-1 4m5-4h2l-1 4M20 14l3-3V8M4 21h14',
  portal: 'M4 20V10a8 8 0 1 1 16 0v10H4m4 0V10a4 4 0 1 1 8 0v10m-4-7v7m-5-8h10',
  jail: 'M4 9h16v12H4zM7 9V7a5 5 0 1 1 10 0v2m-5 4v4M8 13v4m8-4v4',
  police:
    'M12 2q4 3 9 3v6q0 6-9 11-9-5-9-11V5q5 0 9-3Zm0 5 1.4 3 3.2.3-2.4 2.2.7 3.3-2.9-1.6-2.9 1.6.7-3.3-2.4-2.2 3.2-.3z',
  tax: 'M5 3h14v18l-4-2-3 2-3-2-4 2zM8 15l8-8m-7 1h.2m5.6 6h.2',
  bonus: 'M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8Q3 7 7 3q3-2 5 5 2-7 5-5 4 4-5 5',
  park: 'M7 16Q0 15 5 9 7 0 12 3q5-2 7 6 5 6-2 7zM12 22V10l4-3m-4 6-4-4',
  perfume: 'M8 2h8v4H8zM10 6v3m4-3v3M6 9h12l2 3v8l-2 2H6l-2-2v-8zM12 12l4 3-4 4-4-4z',
  clothing: 'M8 3Q12 9 16 3l6 4-3 5-2-1v10H7V11l-2 1-3-5z',
  web: 'M2 4h20v14H2zM2 8h20M8 21h8M12 18v3M9 11l-2 2 2 2m6-4 2 2-2 2',
  drinks: 'M5 7h14l-2 15H7zM12 7l2-5h5M4 7h16M9 13h6m-5 4h4',
  airlines: 'M2 12l8-4V4q2-5 4 0v4l8 4v3l-8-2v5l3 2v2l-5-1-5 1v-2l3-2v-5l-8 2z',
  restaurants: 'M6 2v8m-3-8v7q0 4 6 2V2M6 12v10m12 0V2q-6 4-5 12h5',
  hotels: 'M5 21V4h14v17M3 21h18M9 8v2m6-2v2M9 13v1m6-1v1m-5 7v-4h4v4M8 2h8',
  electronics: 'M6 5h12v14H6zM10 9h4v6h-4zM9 2v3m6-3v3M9 19v3m6-3v3M3 9h3m-3 6h3M18 9h3m-3 6h3',
  gamedev: 'M8 6h8c4 0 5 3 6 11 0 5-5 1-7-2H9c-2 3-7 7-7 2C3 9 4 6 8 6ZM6 11h4m-2-2v4m7-3h.2m2.8 2h.2',
  bolt: 'M14 2 4 14h7l-1 8L20 9h-7z',
  star: 'M12 2l3 7h7l-6 5 2 8-6-4-6 4 2-8-6-5h7Z',
  shuffle: 'M2 6h4c6 0 6 12 12 12h4l-3-3m0 6 3-3M2 18h4l3-3m6-6 3-3h4l-3-3m0 6 3-3',
  retro: 'M3 4v6h6M3 10a9 9 0 1 1 1 7m8-9v5l4 2',
  copy: 'M8 8h13v13H8zM4 16H3V3h13v1',
  expand: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  chat: 'M3 4h18v13H9l-6 4zM7 10h.2m4.8 0h.2m4.8 0h.2',
  crown: 'M3 6l5 5 4-8 4 8 5-5-2 11H5zM6 21h12',
  medal: 'M6 2l4 7m8-7-4 7M12 8a7 7 0 1 0 .01 0M9 15l2 2 4-4',
};
paths.auto = paths.car;
const kinds = ['hat', 'car', 'boat', 'gem'],
  colors = ['#f69072', '#71caff', '#b99bff', '#5de0b0'];
function ico(key, cls = '') {
  const art = enamel[key];
  return (
    '<svg class="icon ' +
    cls +
    (art ? ' enamel' : '') +
    '" data-symbol="' +
    esc(key) +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    (art || '<path d="' + (paths[key] || paths.city) + '"/>') +
    '</svg>'
  );
}
function token(id) {
  return '<span class="token" style="--pc:' + colors[id] + '">' + ico(kinds[id]) + '</span>';
}
function crest() {
  return '<svg class="crest" viewBox="0 0 240 60" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M1 48h88l10 8h42l10-8h88M31 42h56l11 8h44l11-8h56M66 36h23l11 8h40l11-8h23M95 40V26l9 5v14m-5-15v12m46-2V26l-9 5v14m5-15v12M108 45V19l12-10 12 10v26M116 13V9l4-6 4 6v4M120 15v31m-7-24v23m14-23v23M82 28l4-4 4 4-4 4zM150 28l4-4 4 4-4 4z"/></svg>';
}
// Разные силуэты помогают распознавать фирмы и на узкой доске без подписей.
Object.assign(paths, {
  tie: 'M8 3h8l-1 5H9zM10 8l-3 10 5 4 5-4-3-10M10 15l4-3',
  shoe: 'M3 9l4 2 3-5 5 6 6 2 1 5H2zm0 7h18m-10-6 2-2m0 5 2-2',
  bag: 'M5 8h14l2 13H3zm3 2V7a4 4 0 0 1 8 0v3',
  video: 'M3 5h18v14H3zm7 4 5 3-5 3z',
  phone: 'M6 3h12v18H6zm4 15h4M10 6h4',
  soda: 'M8 3h8M9 4v3l-2 4v10h10V11l-2-4V4M7 12h10M7 17h10',
  juice: 'M3 8h18L12 16zM12 16v5m-4 0h8M9 8 5 3H3m12 4q2-9 7-2',
  burger: 'M3 11q0-7 9-7t9 7zm0 5h18q0 5-4 5H7q-4 0-4-5zM2 14h6l3 2 3-2h8M9 8h.1m5-1h.1',
  pizza: 'M2 6q10-8 20 0L12 22zm2 3q8-6 16 0M9 10h1m4 0h1m-4 4h1',
  hotelKey: 'M5 8a5 5 0 1 0 10 0A5 5 0 1 0 5 8ZM13 12l8 8m-3-3-2 2m4 0-2 2M8 7h.2',
  bed: 'M2 4v17m20-1v-8H2v5h20M6 8a2 2 0 1 0 .01 0M11 12V8h7q4 0 4 4',
  jet: 'M2 12h20l-8-4-4-6H7l1 7-6-2zM9 12l-3 9h4l5-9',
  flight: 'M2 20h20M3 14l-1-4 6 1-3-7h4l6 5 4-2q3 0 3 3l-14 6z',
  wheel: 'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0zm2-2 6 1m4 0 6-1m-8 4v7m0-12a3 3 0 1 0 .01 0',
  truck: 'M2 16V5h12v11m0-8h4l4 5v3h-2M9 16h6M6 14a3 3 0 1 0 .01 0m12 0a3 3 0 1 0 .01 0',
  sports: 'M2 16v-5l6-1 4-4h5l4 5 1 5h-2M9 16h6M6 14a3 3 0 1 0 .01 0m12 0a3 3 0 1 0 .01 0M8 10h12',
  pixel: 'M12 2v3M5 5h14v4h3v7h-3v4h-3v-4H8v4H5v-4H2V9h3zM8 10h1m6 0h1',
  camera: 'M2 7h5l2-3h6l2 3h5v13H2zm10 2a4 4 0 1 0 .01 0M18 10h.2',
});
const brandIcons = {
  boss: 'tie',
  chanel: 'perfume',
  adidas: 'shoe',
  lacoste: 'bag',
  youtube: 'video',
  twitter: 'chat',
  sk_viber: 'phone',
  cocacola: 'soda',
  fanta: 'juice',
  nokia: 'phone',
  zenit: 'camera',
  bk: 'burger',
  sk_pizzahut: 'pizza',
  holiday: 'bed',
  novotel: 'hotelKey',
  aa: 'jet',
  ba: 'flight',
  audi: 'wheel',
  ford: 'sports',
  landrover: 'truck',
  rovio: 'pixel',
  pravda: 'book',
  aeroflot: 'jet',
  tsum: 'bag',
  detsky_mir: 'bonus',
  sberkassa: 'bank',
  gosstrakh: 'police',
  zhiguli: 'wheel',
  zil: 'truck',
  mosfilm: 'video',
  soyuzmult: 'star',
  baikal: 'soda',
  plombir: 'juice',
  sochi_san: 'park',
  intourist: 'hotelKey',
  cosmos_hotel: 'bed',
};
