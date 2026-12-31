// Everyday things, set 2. Pure data: no imports. See tools/ART_STYLE.md.
const O = 'stroke="#4a3560" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"';
const r1 = (n) => Math.round(n * 10) / 10;

// A chunky rounded stick from (x1,y1) to (x2,y2), w wide, as one closed colorable shape.
const stick = (x1, y1, x2, y2, w, fill) => {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const ang = r1((Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI);
  return `<rect class="f" fill="${fill}" x="${x1}" y="${r1(y1 - w / 2)}" width="${r1(len)}" height="${w}" rx="${w / 2}" transform="rotate(${ang} ${x1} ${y1})"/>`;
};

// Five-point star centred on (cx,cy).
const star = (cx, cy, R, fill) => {
  const p = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? R * 0.48 : R;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    p.push(`${r1(cx + rad * Math.cos(a))} ${r1(cy + rad * Math.sin(a))}`);
  }
  return `<path class="f" fill="${fill}" d="M${p.join(' L')}Z"/>`;
};

// Heart centred near (cx,cy); s = 1 is 328 wide.
const heart = (cx, cy, s, fill) => {
  const P = (x, y) => `${r1(cx + (x - 200) * s)} ${r1(cy + (y - 200) * s)}`;
  return `<path class="f" fill="${fill}" d="M${P(200, 364)} C${P(150, 322)} ${P(36, 250)} ${P(36, 142)} C${P(36, 84)} ${P(78, 44)} ${P(126, 44)} C${P(158, 44)} ${P(184, 62)} ${P(200, 90)} C${P(216, 62)} ${P(242, 44)} ${P(274, 44)} C${P(322, 44)} ${P(364, 84)} ${P(364, 142)} C${P(364, 250)} ${P(250, 322)} ${P(200, 364)}Z"/>`;
};

// Raindrop with its round belly centred on (x,y).
const drop = (x, y, fill) =>
  `<path class="f" fill="${fill}" d="M${x} ${y - 44} C${x + 10} ${y - 22} ${x + 26} ${y - 8} ${x + 26} ${y + 8} A26 26 0 1 1 ${x - 26} ${y + 8} C${x - 26} ${y - 8} ${x - 10} ${y - 22} ${x} ${y - 44}Z"/>`;

// Soft white shine, never colorable.
const shine = (cx, cy, rx, ry, rot = -30) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff" opacity=".7" transform="rotate(${rot} ${cx} ${cy})"/>`;

/* ---------- xylophone ---------- */
const xyloColors = ['#ff5a5f', '#ff9f1c', '#ffd23f', '#5fd068', '#4aa8ff', '#a66bff'];
const xyloBars = xyloColors
  .map((c, i) => {
    const x = 30 + i * 58;
    const h = 226 - i * 22;
    const y = 262 - h / 2;
    return `<rect class="f" fill="${c}" x="${x}" y="${y}" width="50" height="${h}" rx="14"/>`;
  })
  .join('');
const xyloPegs = xyloColors
  .map((c, i) => {
    const x = 55 + i * 58;
    const h = 226 - i * 22;
    return `<circle cx="${x}" cy="${262 - h / 2 + 24}" r="6"/><circle cx="${x}" cy="${262 + h / 2 - 24}" r="6"/>`;
  })
  .join('');

/* ---------- flower ---------- */
const petals = Array.from({ length: 8 }, (_, i) => {
  const a = i * 45;
  return `<ellipse class="f" fill="${i % 2 ? '#ff8fc0' : '#ffb3d6'}" cx="200" cy="80" rx="29" ry="52" transform="rotate(${a} 200 142)"/>`;
}).join('');

/* ---------- waffle ---------- */
const waffleSquares = [];
for (let r = 0; r < 3; r++)
  for (let c = 0; c < 3; c++)
    waffleSquares.push(`<rect class="f" fill="#e09a3a" x="${98 + c * 72}" y="${98 + r * 72}" width="60" height="60" rx="12"/>`);

/* ---------- grapes ---------- */
const grapeRows = [
  [336, [200]],
  [276, [163, 237]],
  [216, [126, 200, 274]],
  [156, [89, 163, 237, 311]],
];
let gi = 0;
const grapes = grapeRows
  .map(([y, xs]) => xs.map((x) => `<circle class="f" fill="${gi++ % 2 ? '#a66bff' : '#8e4fe0'}" cx="${x}" cy="${y}" r="41"/>`).join(''))
  .join('');
const grapeShine = grapeRows.map(([y, xs]) => xs.map((x) => shine(x - 14, y - 16, 9, 6)).join('')).join('');

/* ---------- cupcake ---------- */
const wrapX = (t, y) => r1(96 + (30 * (y - 262)) / 114 + t * (208 - (60 * (y - 262)) / 114));
const wrapper = Array.from({ length: 5 }, (_, i) => {
  const a = i / 5;
  const b = (i + 1) / 5;
  return `<path class="f" fill="${i % 2 ? '#bfeaff' : '#5cc3f5'}" d="M${wrapX(a, 262)} 262 L${wrapX(b, 262)} 262 L${wrapX(b, 376)} 376 L${wrapX(a, 376)} 376Z"/>`;
}).join('');
const sprinkle = (x, y, rot, c) =>
  `<rect x="${x - 9}" y="${y - 3.5}" width="18" height="7" rx="3.500" fill="${c}" transform="rotate(${rot} ${x} ${y})"/>`;

export default {
  xylophone: {
    name: { en: 'Xylophone', es: 'Xilófono' },
    cat: 'thing',
    say: { en: 'A xylophone makes music.', es: 'El xilófono hace música.' },
    svg: `
<g ${O}>
  <path class="f" fill="#c98a55" d="M22 178 L372 222 L372 244 L22 204Z"/>
  <path class="f" fill="#c98a55" d="M22 320 L372 280 L372 302 L22 346Z"/>
  ${xyloBars}
  ${stick(120, 108, 268, 52, 14, '#f3d3a2')}
  <circle class="f" fill="#ff5fa2" cx="282" cy="46" r="24"/>
  ${stick(212, 112, 100, 52, 14, '#f3d3a2')}
  <circle class="f" fill="#ff5fa2" cx="88" cy="46" r="24"/>
</g>
<g fill="#4a3560">${xyloPegs}</g>${shine(80, 38, 7, 5)}${shine(274, 38, 7, 5)}`,
  },

  yoyo: {
    name: { en: 'Yo-yo', es: 'Yoyo' },
    cat: 'thing',
    say: { en: 'The yo-yo goes up and down.', es: 'El yoyo sube y baja.' },
    svg: `
<path d="M204 160 C232 128 172 108 200 74" fill="none" stroke="#4a3560" stroke-width="7" stroke-linecap="round"/>
<g ${O}>
  <path class="f" fill="#ffd23f" fill-rule="evenodd" d="M200 22 a27 27 0 1 0 .1 0Z M200 37 a12 12 0 1 1 -.1 0Z"/>
  <circle class="f" fill="#d93a4a" cx="216" cy="264" r="110"/>
  <circle class="f" fill="#ff5a5f" cx="188" cy="256" r="110"/>
  <circle class="f" fill="#6fd3ff" cx="188" cy="256" r="74"/>
  ${star(188, 258, 54, '#ffd23f')}
</g>${shine(118, 196, 20, 9, -45)}`,
  },

  flower: {
    name: { en: 'Flower', es: 'Flor' },
    cat: 'thing',
    say: { en: 'Flowers smell nice.', es: 'Las flores huelen rico.' },
    svg: `
<g ${O}>
  <path class="f" fill="#4caf50" d="M190 230 C194 280 184 330 190 374 C190 384 212 384 212 374 C206 330 216 280 210 230Z"/>
  <path class="f" fill="#6fd06a" d="M196 340 C170 286 110 276 72 292 C92 340 150 362 196 340Z"/>
  <path class="f" fill="#6fd06a" d="M206 318 C226 268 284 252 326 266 C310 314 254 338 206 318Z"/>
  ${petals}
  <circle class="f" fill="#ffd23f" cx="200" cy="142" r="46"/>
</g>
<g fill="none" stroke="#4a3560" stroke-width="5" stroke-linecap="round"><path d="M180 336 C150 316 122 306 100 302"/><path d="M222 312 C250 292 276 282 300 278"/></g>
<g fill="#f2a516"><circle cx="186" cy="130" r="6"/><circle cx="214" cy="134" r="6"/><circle cx="198" cy="158" r="6"/></g>`,
  },

  cheese: {
    name: { en: 'Cheese', es: 'Queso' },
    cat: 'thing',
    say: { en: 'Cheese is yummy.', es: 'El queso es rico.' },
    svg: `
<g ${O}>
  <path class="f" fill="#ffe680" d="M30 216 L282 74 C330 86 362 122 370 170Z"/>
  <path class="f" fill="#ffc933" d="M30 216 L370 170 L370 318 C370 330 362 336 350 336 L50 336 C38 336 30 330 30 318Z"/>
  <circle class="f" fill="#f29f1a" cx="118" cy="272" r="30"/>
  <circle class="f" fill="#f29f1a" cx="238" cy="252" r="36"/>
  <circle class="f" fill="#f29f1a" cx="316" cy="296" r="22"/>
  <ellipse class="f" fill="#f2b632" cx="270" cy="134" rx="30" ry="15" transform="rotate(-12 270 134)"/>
</g>
<g fill="#f29f1a"><circle cx="182" cy="306" r="10"/><circle cx="318" cy="218" r="9"/><circle cx="66" cy="304" r="8"/></g>`,
  },

  waffle: {
    name: { en: 'Waffle', es: 'Wafle' },
    cat: 'thing',
    say: { en: 'Waffles are for breakfast.', es: 'Los wafles son para el desayuno.' },
    svg: `
<g ${O}>
  <circle class="f" fill="#e8a444" cx="200" cy="200" r="168"/>
  <circle class="f" fill="#f7c566" cx="200" cy="200" r="146"/>
  ${waffleSquares.join('')}
  <rect class="f" fill="#fff3a6" x="150" y="140" width="84" height="70" rx="14" transform="rotate(-10 192 175)"/>
  <path class="f" fill="#ff4d5e" d="M286 240 C330 228 358 262 346 300 C336 334 306 358 286 364 C262 354 234 326 228 294 C222 258 254 232 286 240Z"/>
  <path class="f" fill="#4caf50" d="M286 250 C270 236 252 232 238 238 C250 222 268 216 280 222 C282 208 292 200 300 200 C302 212 302 218 298 224 C314 218 332 224 340 238 C324 236 304 240 286 250Z"/>
</g>${shine(172, 160, 12, 6, -10)}
<g fill="#ffe680"><ellipse cx="262" cy="282" rx="4" ry="6"/><ellipse cx="290" cy="296" rx="4" ry="6"/><ellipse cx="318" cy="280" rx="4" ry="6"/><ellipse cx="276" cy="324" rx="4" ry="6"/><ellipse cx="306" cy="322" rx="4" ry="6"/></g>`,
  },

  cloud: {
    name: { en: 'Cloud', es: 'Nube' },
    cat: 'thing',
    say: { en: 'Rain falls from the clouds.', es: 'La lluvia cae de las nubes.' },
    svg: `
<g ${O}>
  <path class="f" fill="#bfe3ff" d="M92 246 C30 246 14 170 76 152 C66 84 150 48 196 96 C232 38 336 62 322 142 C392 150 392 246 318 246Z"/>
  <path class="f" fill="#e3f4ff" d="M92 246 C52 246 44 196 84 188 C92 150 150 146 162 186 C186 166 222 184 218 212 C246 212 250 246 222 246Z"/>
  ${drop(110, 310, '#4aa8ff')}
  ${drop(200, 336, '#4aa8ff')}
  ${drop(290, 310, '#4aa8ff')}
</g>${shine(100, 304, 6, 9, 20)}${shine(190, 330, 6, 9, 20)}${shine(280, 304, 6, 9, 20)}`,
  },

  grapes: {
    name: { en: 'Grapes', es: 'Uvas' },
    cat: 'thing',
    say: { en: 'Grapes are sweet and juicy.', es: 'Las uvas son dulces y jugosas.' },
    svg: `
<g ${O}>
  <path class="f" fill="#5fc45a" d="M206 112 C208 52 268 22 344 34 C352 88 296 136 206 112Z"/>
  <path class="f" fill="#9a6a3f" d="M190 130 L186 52 L160 50 C150 50 150 28 162 28 L214 30 C226 30 226 52 214 52 L210 130Z"/>
  ${grapes}
</g>
<path d="M226 100 C256 76 290 58 322 50" fill="none" stroke="#4a3560" stroke-width="5" stroke-linecap="round"/>${grapeShine}`,
  },

  heart: {
    name: { en: 'Heart', es: 'Corazón' },
    cat: 'thing',
    say: { en: 'A heart means love.', es: 'El corazón significa amor.' },
    svg: `
<g ${O}>
  ${heart(200, 196, 1.03, '#e8283c')}
  ${heart(200, 192, 0.66, '#ff6b7f')}
  <path class="f" fill="#ffd3da" d="M128 150 C128 122 150 106 170 110 C182 114 180 132 168 136 C158 140 154 148 152 158 C148 172 128 168 128 150Z"/>
</g>`,
  },

  cupcake: {
    name: { en: 'Cupcake', es: 'Pastelito' },
    cat: 'thing',
    say: { en: 'A cupcake is a little cake.', es: 'El pastelito es un pastel chiquito.' },
    svg: `
<path d="M204 66 C206 46 218 32 236 26" fill="none" stroke="#4a3560" stroke-width="7" stroke-linecap="round"/>
<g ${O}>
  ${wrapper}
  <path class="f" fill="#ff7fb6" d="M70 240 C70 200 120 190 200 190 C280 190 330 200 330 240 C330 276 290 284 200 284 C110 284 70 276 70 240Z"/>
  <path class="f" fill="#ff9cc8" d="M100 184 C100 150 140 140 200 140 C260 140 300 150 300 184 C300 216 262 224 200 224 C138 224 100 216 100 184Z"/>
  <path class="f" fill="#ffbcdb" d="M134 134 C134 104 164 94 200 94 C236 94 266 104 266 134 C266 162 240 170 200 170 C160 170 134 162 134 134Z"/>
  <circle class="f" fill="#ff3b4e" cx="200" cy="82" r="27"/>
</g>${shine(190, 72, 8, 5)}
${sprinkle(110, 236, -30, '#ffd23f')}${sprinkle(160, 258, 20, '#6fd3ff')}${sprinkle(214, 240, -15, '#5fd068')}${sprinkle(266, 258, 35, '#ffd23f')}${sprinkle(296, 232, -40, '#a66bff')}
${sprinkle(134, 184, 25, '#6fd3ff')}${sprinkle(190, 198, -25, '#ffd23f')}${sprinkle(248, 186, 30, '#5fd068')}
${sprinkle(166, 134, -30, '#a66bff')}${sprinkle(232, 140, 25, '#6fd3ff')}`,
  },

  balloon: {
    name: { en: 'Balloon', es: 'Globo' },
    cat: 'thing',
    say: { en: 'Balloons float up high.', es: 'Los globos flotan muy alto.' },
    svg: `
<g fill="none" stroke="#4a3560" stroke-width="6" stroke-linecap="round">
  <path d="M129 250 C150 290 180 320 200 378"/>
  <path d="M271 250 C250 290 220 320 200 378"/>
  <path d="M200 216 C212 270 188 320 200 378"/>
</g>
<g ${O}>
  <g transform="rotate(-15 104 152)">
    <path class="f" fill="#ff5a5f" d="M104 236 L90 256 L118 256Z"/>
    <ellipse class="f" fill="#ff5a5f" cx="104" cy="152" rx="70" ry="86"/>
  </g>
  <g transform="rotate(15 296 152)">
    <path class="f" fill="#4aa8ff" d="M296 236 L282 256 L310 256Z"/>
    <ellipse class="f" fill="#4aa8ff" cx="296" cy="152" rx="70" ry="86"/>
  </g>
  <path class="f" fill="#ffd23f" d="M200 200 L186 220 L214 220Z"/>
  <ellipse class="f" fill="#ffd23f" cx="200" cy="112" rx="72" ry="90"/>
</g>${shine(62, 112, 10, 20, 15)}${shine(172, 68, 10, 20, 25)}${shine(300, 100, 10, 20, 40)}`,
  },
};
