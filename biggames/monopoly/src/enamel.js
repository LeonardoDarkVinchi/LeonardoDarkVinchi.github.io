// Два слоя эмали и контур. Пропорции единой сетки сохраняются и на клетке,
// и в увеличенных карточках. Для маленьких значков в ленте используется currentColor.
const sovietIcons = {
  start: 'salary',
  police: 'siren',
  jail: 'files',
  chance: 'plan',
  jackpot: 'ticket',
  portal: 'agit',
};
Object.assign(brandIcons, {
  mercedes: 'car',
  puma: 'clothing',
  vk: 'users',
  rockstar: 'gamedev',
  pepsi: 'drinks',
  lufthansa: 'airlines',
  kfc: 'bucket',
  radisson: 'hotels',
  apple: 'laptop',
  red_moscow: 'perfume',
  triple_cologne: 'cologne',
  moskvich: 'car',
  gum: 'palace',
  detsky_mir: 'blocks',
  mosfilm: 'filmstrip',
  soyuzmult: 'pixel',
  pravda: 'paper',
  tarhun: 'drinks',
  plombir: 'ice',
  transsib: 'train',
  metro: 'metro',
  volga: 'volga',
  pelmennaya: 'dumpling',
  stolovaya: 'bowl',
  sochi_san: 'palm',
  cosmos_hotel: 'hotels',
  electronika: 'electronics',
  sk_tacobell: 'bowl',
  sk_subway: 'burger',
  sk_blackbear: 'bucket',
  sk_sprite: 'soda',
  sk_mtndew: 'bolt',
  sk_mirinda: 'juice',
  sk_drpepper: 'drinks',
  sk_skoda: 'car',
  sk_mazda: 'sports',
  sk_infiniti: 'wheel',
  sk_benefactor: 'truck',
  sk_hm: 'clothing',
  sk_prada: 'shoe',
  sk_mulberry: 'bag',
  sk_balenciaga: 'tie',
  sk_wella: 'perfume',
  sk_yt_gold: 'video',
  sk_eyefind: 'web',
  sk_gameon: 'gamedev',
  sk_zerodmg: 'pixel',
  sk_airfrance: 'airlines',
  sk_airbaltic: 'flight',
  sk_ryanair: 'jet',
  sk_sheraton: 'hotels',
  sk_hyatt: 'hotelKey',
  sk_serenity: 'bed',
  sk_logitech: 'laptop',
  sk_meizu: 'phone',
});
const enamel = {};
function badge(k, a, b, c, accent = '#f29b38') {
  const layer = (path, fill) => (path ? '<path d="' + path + '" fill="' + fill + '"/>' : '');
  enamel[k] = layer(a, 'var(--glaze)') + layer(b, 'var(--flame,' + accent + ')') + layer(c, 'none');
}
badge(
  'ice',
  'M6 11h12l-6 11z',
  'M5 8a7 6 0 0 1 14 0c4 3 0 6-3 4-2 2-6 2-8 0-3 2-7-1-3-4z',
  'M9 6q.7-1.6 3-1.6m-2 11 3 2m1-3-3 2',
  '#ff7e95',
);
badge(
  'rocket',
  'M7 17 4 15Q10 1 22 2q-1 12-13 18z',
  'M7 10l-4 1-2 5 4-1M15 17l-1 4-6 2 2-4M7 17l-5 5m1-4-1 1',
  'M14 7a2 2 0 1 0 2.82 2.82A2 2 0 0 0 14 7M7 12l5 5',
);
badge(
  'palm',
  'M10 19q5-4 2-12c-2-8-9-6-10 1 3-2 5-2 8-1-6-1-8 4-6 8 2-4 6-6 8-7 5 1 7 3 8 6q4-8-6-8 5-2 8 0-2-8-10 0M3 21q7-4 17 0z',
  'M17 3a2 2 0 0 0 3-2',
  'M12 8q6 6 2 11',
);
badge(
  'dumpling',
  'M2 14q10 3 20 0-2 7-10 7T2 14z',
  'M3 14c-2-4 1-7 5-6 0-5 8-6 9 0q7 1 4 6-10 3-18 0Z',
  'M4 13q3-5 7 0m3-1q2-3 5-1m-8-3 2 1',
  '#f4bd6d',
);
badge(
  'satellite',
  'M4 3l6 5-3 4-6-5zm13 9 6 5-4 4-6-5z',
  'M14 4l6 6-10 9-5-5z',
  'M16 5l3-3m-6 6 3 3M5 19q-2-1-2-3m-2 2q1 4 5 5',
  '#77b6ed',
);
badge(
  'ticket',
  'M2 5h20v5a2 2 0 0 0 0 4v5H2v-5a2 2 0 0 0 0-4z',
  'M10 7.5l1.5 3 3.2.5-2.4 2 .7 3-3-1.5L7 16l.7-3-2.4-2 3.2-.5z',
  'M17 6v2m0 3v2m0 3v2',
  '#fa7555',
);
badge(
  'metro',
  'M5 17V6q0-4 7-4t7 4v11z',
  'M7 6h10v5H7z',
  'M12 6v5M8 14h.3m7.4 0h.3M8 17l-4 5m12-5 4 5M6 20h12',
  '#59d9c7',
);
badge(
  'train',
  'M3 17h18l-3-4V8H9V5H2v8zm5-9v5H3',
  'M13 8l-1-5h5l-1 5zM2 5V3h8v2z',
  'M4 18a2.5 2.5 0 1 0 5 0m3 0a2.5 2.5 0 1 0 5 0M3 22h19m-8-11h4m-9 2V8',
  '#fc7551',
);
badge(
  'coffee',
  'M3 9h15v3q0 8-7 8h-1q-7 0-7-8zM18 10h2q5 3-3 6',
  'M3 12h14v3H4z',
  'M2 22h18M7 6q-2-1 0-4m5 4q-2-2 0-5',
);
badge('filmstrip', 'M3 10h18v11H3z', 'M2 6l18-4 1 5-18 3z', 'M6 5l3 3m3-4 3 3m-5 7 4 2-4 2z', '#f57852');
badge(
  'palace',
  'M2 21V8h5V6L12 2l5 4v2h5v13z',
  'M8 20v-6a4 4 0 0 1 8 0v6z',
  'M12 13v7M5 11v2m0 3v1m14-6v2m0 3v1M11 7h2',
);
badge(
  'blocks',
  'M3 12h9v9H3zm9 0h9v9h-9z',
  'M7 3h10v9H7z',
  'M10 9l2-4 2 4M6 15h3v3H6zm10 0a1.5 1.5 0 1 0 .1 0',
  '#e96655',
);
badge(
  'paper',
  'M5 3h16v16q0 2-2 2H4q-2 0-2-2V7h3z',
  'M8 7h5v5H8z',
  'M5 5v13m11-10h2m-2 4h2M8 16h10',
  '#e67f5e',
);
badge('laptop', 'M4 5h16v12H4z', 'M1 17h22l-2 3H3z', 'M10 9l-2 2 2 2m4-4 2 2-2 2', '#56c4d2');
badge('salary', 'M2 5h20v13H2z', 'M16 11.5a4 4 0 1 1-8 0 4 4 0 1 1 8 0', 'M4 21h16M5 10v3m14-3v3');
badge('bowl', 'M2 11h20q-1 8-10 8T2 11', 'M7 19h10v2H7z', 'M4 15h16M7 8q-2-2 0-5m5 5q-2-2 0-6m5 6q-2-3 0-4');
badge(
  'bucket',
  'M3 10h18l-2 12H5z',
  'M2 10h20v3H2zM9 13h6l-1 9h-4z',
  'M5 9Q1 3 8 5q2-6 6 0 7-2 5 5',
  '#fb7750',
);
badge(
  'volga',
  'M2 12l5-1 3-4h7l3 4 2 1v5H2z',
  'M9 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0m11 0a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
  'M7 11h13m-6-4v4',
);
badge('cologne', 'M9 2h6v6l3 4v9H6v-9l3-4z', 'M6 12h12v6H6z', 'M9 5h6m-4 10h2', '#50c6c1');
badge('files', 'M2 5h8l2 3h10v12H2z', 'M5 12h14v8H5z', 'M10 16h4');
badge('plan', 'M5 4h14v18H5z', 'M9 2h6v5H9z', 'M8 16l3 2 5-6M8 10h4');
badge('pauseSong', 'M6 4h4v16H6zM14 4h4v16h-4z', '', '');
badge(
  'music',
  'M9 6l12-3v4L9 10z',
  'M9 18a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0m12-3a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0',
  'M9 18V8m12 7V6',
);
badge(
  'coins',
  'M3 6q0-3 8-3t8 3v9q0 3-8 3t-8-3z',
  'M22 16a6 6 0 1 1-12 0 6 6 0 1 1 12 0',
  'M3 6q8 6 16 0M3 10q2 2 6 2m7 2v4',
);
badge(
  'cup',
  'M6 4H2q0 8 5 8m11-8h4q0 8-5 8',
  'M6 3h12v5c0 11-12 11-12 0ZM8 19h8l2 3H6z',
  'M12 16v3M9 6v3m0 0 .5 1',
  '#f5bd5e',
);
badge('gem', 'M2 9l5-6h10l5 6-10 12z', 'M8 9l4-6 4 6-4 12z', 'M2 9h20', '#82ecdf');
badge('hat', 'M4 15q-8 6 8 6t8-6M5 17 4 5Q12 1 20 5l-1 12z', 'M5 12q7 2 14 0v5q-7 3-14 0z', 'M8 7v3');
badge('boat', 'M2 16h20l-4 5H6zM12 2v14H2z', 'M15 6l6 8h-6z', 'M8 9l2-3', '#69c5df');
badge(
  'car',
  'M2 17v-6l3-1 3-5h8l3 5 3 1v6z',
  'M9 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M20 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
  'M5 10h14m-7-5v5',
);
badge(
  'dice',
  'M7 8l2-6 13 3-3 12-5-1',
  'M2 9h13v13H2z',
  'M5.5 12.5h.3m2.5 3h.3m2.7 3h.3M12 6h.2M18 8h.2M18 13h.2',
  '#ffd58b',
);
badge('case', 'M2 7h20v14H2z', 'M2 7h20v6l-10 2-10-2z', 'M8 7V4h8v3m-4 6v4', '#edab5e');
badge('bank', 'M4 10h16v9H4z', 'M2 8l10-6 10 6zM2 19h20v3H2z', 'M9 10v9m6-9v9M12 6h.1', '#fff0ac');
badge('chart', 'M3 13h4v8H3zm7-3h4v11h-4z', 'M17 6h4v15h-4z', 'M3 9l5-5 4 2 6-4m-4 0h4v2', '#72d9c2');
badge('trade', 'M2 7l7-5v3h12v4H9v3z', 'M22 17l-7-5v3H3v4h12v3z', '', '#79cbbb');
badge(
  'perfume',
  'M6 9h12l2 3v8l-2 2H6l-2-2v-8z',
  'M8 2h8v4H8zM12 12l4 3-4 4-4-4z',
  'M10 6v3m4-3v3',
  '#f789aa',
);
badge(
  'camera',
  'M2 7h5l2-3h6l2 3h5v13H2z',
  'M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  'M18 10h.2m-8 3 1-1',
  '#7dd5eb',
);
badge(
  'burger',
  'M3 10q0-7 9-7t9 7zM3 16h18q0 5-5 5H8q-5 0-5-5z',
  'M2 12h20v3h-7l-3 3-3-3H2z',
  'M8 8h.1m3-2h.1m4 1h.1',
  '#ffbc62',
);
badge(
  'siren',
  'M3 17h18v4H3z',
  'M6 17l1-7a5 5 0 0 1 10 0l1 7z',
  'M10 10l-.5 3M12 1v1M3 4l2 2m14 0 2-2M2 11h1m18 0h1',
  '#ff694f',
);
badge('soda', 'M9 4v3l-2 4v10h10V11l-2-4V4z', 'M7 12h10v5H7z', 'M8 3h8M9 7h6', '#fa6656');
badge('phone', 'M6 2h12v20H6z', 'M8 5h8v11H8z', 'M11 19h2', '#65bece');
badge('hotelKey', 'M13 12l9 9m-4-4-2 2m4 0-2 2', 'M5 8a5 5 0 1 0 10 0A5 5 0 1 0 5 8Z', 'M9 7h.2');
badge('clothing', 'M8 3Q12 9 16 3l6 4-3 5-2-1v10H7V11l-2 1-3-5z', 'M11 11h4v3l-2 1-2-1z', '', '#f28755');
badge(
  'gamedev',
  'M8 6h8c4 0 5 3 6 11 0 5-5 1-7-2H9c-2 3-7 7-7 2C3 9 4 6 8 6Z',
  'M15 11a1 1 0 1 1 .01 0M18 13a1 1 0 1 1 .01 0',
  'M6 11h4m-2-2v4',
);
badge('drinks', 'M5 7h14l-2 15H7z', 'M6 11h12l-.5 6h-11Z', 'M12 7l2-5h5M4 7h16', '#79d49b');
badge('chance', 'M4 2h16v20H4z', '', 'M9 9q0-4 3-4 3 0 3 3 0 2-2 3l-1 2m0 4h.3');
badge('start', 'M3 8h10V4l9 8-9 8v-4H3z', '', 'M2 4h5M2 20h5');
badge('tax', 'M5 3h14v18l-4-2-3 2-3-2-4 2z', '', 'M8 15l8-8m-7 1h.25m5.5 6h.25');
badge('stop', 'M5 5h14v14H5z', '', '');
// Отличительные силуэты каждой отрасли и специальных клеток.
badge(
  'agit',
  'M4 13h16v6H4z',
  'M5 11V3q4-3 9 0t8 0l-2 7q-3 2-7 0T5 9z',
  'M5 9v4m4 0v6m6-6v6M2 19h20M6 22h2m8 0h2',
  '#e55844',
);
badge('tie', 'M10 8l-3 10 5 4 5-4-3-10Z', 'M8 3h8l-1 5H9Z', 'M9 13l6-3m-7 8 8-4', '#6ca9e4');
badge('shoe', 'M3 9l4 2 3-5 5 6 6 2 1 5H2z', 'M2 16q10 2 19-1l1 4H2Z', 'M9 12l3-3m0 5 3-2', '#73caad');
badge('bag', 'M5 8h14l2 13H3z', 'M5 8h14v5H5z', 'M9 9V6a3 3 0 0 1 6 0v3m-4 4h2v2h-2Z', '#ef938c');
badge(
  'users',
  'M13 21H2v-3q0-5 6-5t6 5v3zm-5-10a4 4 0 1 0-.01 0',
  'M18 12a3 3 0 1 0-.01 0m-1 3q5 0 5 5h-5z',
  '',
  '#77b5e9',
);
badge('video', 'M5 4h14q3 0 3 4v8q0 4-3 4H5q-3 0-3-4V8q0-4 3-4Z', 'M10 8v8l6-4Z', '', '#fb6a54');
badge(
  'chat',
  'M5 4h14q3 0 3 4v6q0 3-3 3h-8l-6 5v-5q-3 0-3-4V8q0-4 3-4z',
  'M6 8h11v2H6z',
  'M6 13h7',
  '#53c7de',
);
badge(
  'wheel',
  'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0z',
  'M12 9a3 3 0 1 0 .01 0',
  'M3 9l6 2m6 0 6-2m-9 6v6M5 7q7-7 14 0',
);
badge('juice', 'M3 8h18L12 16z', 'M6 11h12l-6 5Z', 'M12 16v5m-4 0h8M9 8 5 3H3m12 4q2-9 7-2', '#f9b031');
badge('jet', 'M2 12h20l-8-4-4-6H7l1 7-6-2z', 'M9 12l-3 9h4l5-9z', 'M13 7h3m-8 9H4', '#7dbeff');
badge('flight', 'M3 14l-1-4 6 1-3-7h4l6 5 4-2q3 0 3 3l-14 6z', 'M9 13l-2 5h4l5-7z', 'M2 21h20', '#79c8df');
badge('airlines', paths.airlines, 'M10 7V4q2-5 4 0v3Z', 'M7 10v3m10-3v3', '#85dcec');
badge(
  'sports',
  'M2 16v-5l6-1 4-4h5l4 5 1 5z',
  'M6 14a3 3 0 1 0 .01 0m12 0a3 3 0 1 0 .01 0',
  'M8 10h12m-5-4v4',
  '#ed7250',
);
badge('pixel', 'M12 2v3M5 5h14v4h3v7h-3v4h-3v-4H8v4H5v-4H2V9h3z', 'M6 9h3v3H6zm9 0h3v3h-3z', '', '#78d487');
badge('bed', 'M2 12h20v6H2z', 'M11 12V8h7q4 0 4 4zm-5 0a2.5 2.5 0 1 1 .01 0', 'M2 5v16m20-5v5', '#ac9afd');
badge('hotels', 'M5 21V4h14v17H5z', 'M8 2h8v3H8zm2 19v-4h4v4z', 'M3 21h18M9 8v2m6-2v2M9 13v1m6-1v1');
badge(
  'truck',
  'M2 16V5h12v11zm12-8h4l4 5v3h-8z',
  'M6 14a3 3 0 1 0 .01 0m12 0a3 3 0 1 0 .01 0',
  'M15 12h5M5 9h6',
);
badge(
  'electronics',
  'M6 5h12v14H6Z',
  'M9 9h6v6H9Z',
  'M9 2v3m6-3v3M9 19v3m6-3v3M3 9h3m-3 6h3M18 9h3m-3 6h3',
  '#63d4bc',
);
badge('web', 'M2 4h20v14H2z', 'M2 4h20v4H2z', 'M8 21h8M12 18v3M9 11l-2 2 2 2m6-4 2 2-2 2', '#68c9e6');
badge('pizza', 'M2 6q10-8 20 0L12 22z', 'M2 6q10-8 20 0l-2 3q-8-6-16 0z', 'M9 10h1m4 0h1m-4 4h1');
badge('bolt', '', 'M14 2 4 14h7l-1 8L20 9h-7z', '', '#ffc54d');
badge('jail', 'M4 9h16v12H4Z', 'M10 13h4v3h-4z', 'M7 9V7a5 5 0 1 1 10 0v2m-5 7v2');
badge(
  'jackpot',
  'M2 5h18v13H2z',
  'M2 5h18v4H2z',
  'M8 9v9m6-9v9M4 12h2l-1 3m5-3h2l-1 3m5-3h2l-1 3M5 21h12m3-8h2V8',
  '#fc7358',
);
badge(
  'portal',
  'M4 20V10a8 8 0 1 1 16 0v10Z',
  'M8 20V10a4 4 0 1 1 8 0v10Z',
  'M2 21h20M9 13h6m-2-2 2 2-2 2',
  '#b797ff',
);
badge(
  'police',
  'M12 2q4 3 9 3v6q0 6-9 11-9-5-9-11V5q5 0 9-3Z',
  'M12 7l1.5 3 3.5.5-2.5 2.4.5 3.4-3-1.6-3 1.6.5-3.4L7 10.5l3.5-.5Z',
  '',
  '#ffbd50',
);
badge(
  'bonus',
  'M5 11v10h14V11z',
  'M3 8h18v4H3zm7 4h4v9h-4z',
  'M12 8Q3 7 7 3q3-2 5 5 2-7 5-5 4 4-5 5',
  '#e98170',
);
badge(
  'park',
  'M7 16Q0 15 5 9 7 0 12 3q5-2 7 6 5 6-2 7z',
  'M7 16Q0 15 5 9q6 0 7 7Z',
  'M12 22V10l4-3m-4 6-4-4',
  '#77c88b',
);
badge('star', '', 'M12 2l3 7h7l-6 5 2 8-6-4-6 4 2-8-6-5h7Z', '', '#ffc25a');
badge('city', 'M3 21V9h18v12z', 'M8 21V5h8v16z', 'M2 21h20M10 5V3h4v2m-2-2V1m-1 8h2m-2 4h2m-2 4h2');
