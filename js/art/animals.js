// Animal world art. Pure data: no imports. See tools/ART_STYLE.md.
const O = 'stroke="#4a3560" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"';
const INK = '#4a3560';
const r1 = (n) => Math.round(n * 10) / 10;

// ---- face parts (never colorable, drawn after the outlined group) ----
const eyes = (cx, cy, d = 24) => `
<g fill="${INK}"><ellipse cx="${cx - d}" cy="${cy}" rx="8" ry="10"/><ellipse cx="${cx + d}" cy="${cy}" rx="8" ry="10"/></g>
<g fill="#fff"><circle cx="${cx - d + 3}" cy="${cy - 4}" r="3.2"/><circle cx="${cx + d + 3}" cy="${cy - 4}" r="3.2"/></g>`;
const cheeks = (cx, cy, d = 44, r = 11) => `
<g fill="#ff8fab" opacity=".65"><circle cx="${cx - d}" cy="${cy}" r="${r}"/><circle cx="${cx + d}" cy="${cy}" r="${r}"/></g>`;
const smile = (cx, cy, w = 12) => `
<path d="M${cx - w} ${cy} Q${cx} ${cy + 13} ${cx + w} ${cy}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
const line = (d) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;

// ---- shape helpers (return path data) ----
const bez = (P, t) => {
  let pts = P;
  while (pts.length > 1) pts = pts.slice(1).map((p, i) => [pts[i][0] + (p[0] - pts[i][0]) * t, pts[i][1] + (p[1] - pts[i][1]) * t]);
  return pts[0];
};
// A chunky tube along a bezier centre line, round tip, optional round start.
const tube = (P, w0, w1, capStart = false) => {
  const N = 20, L = [], R = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, p = bez(P, t);
    const a = bez(P, Math.max(0, t - 0.01)), b = bez(P, Math.min(1, t + 0.01));
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len, w = (w0 + (w1 - w0) * t) / 2;
    L.push([r1(p[0] + nx * w), r1(p[1] + ny * w)]);
    R.push([r1(p[0] - nx * w), r1(p[1] - ny * w)]);
  }
  let d = `M${L[0]} ` + L.slice(1).map((p) => `L${p}`).join(' ');
  d += ` A${w1 / 2} ${w1 / 2} 0 0 0 ${R[N]} ` + R.slice(0, N).reverse().map((p) => `L${p}`).join(' ');
  if (capStart) d += ` A${w0 / 2} ${w0 / 2} 0 0 0 ${L[0]}`;
  return d + 'Z';
};
const scallop = (cx, cy, R, n) => {
  const pt = (i) => [r1(cx + R * Math.cos((i * 2 * Math.PI) / n - Math.PI / 2)), r1(cy + R * Math.sin((i * 2 * Math.PI) / n - Math.PI / 2))];
  const r = r1(R * Math.sin(Math.PI / n) * 1.03);
  let d = `M${pt(0)}`;
  for (let i = 1; i <= n; i++) d += ` A${r} ${r} 0 0 1 ${pt(i % n)}`;
  return d + 'Z';
};
// Vertical stripe across an ellipse, its ends exactly on the ellipse edge.
const band = (cx, cy, rx, ry, x1, x2, b = 0) => {
  const h = (x) => ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2));
  return `M${x1} ${r1(cy - h(x1))} A${rx} ${ry} 0 0 1 ${x2} ${r1(cy - h(x2))} Q${x2 + b} ${cy} ${x2} ${r1(cy + h(x2))} A${rx} ${ry} 0 0 1 ${x1} ${r1(cy + h(x1))} Q${x1 + b} ${cy} ${x1} ${r1(cy - h(x1))}Z`;
};
// Triangle stripe that starts on the ellipse edge (angles in degrees) and points inwards.
const wedge = (cx, cy, rx, ry, a1, a2, depth) => {
  const P = (a, k = 1) => [r1(cx + rx * k * Math.cos((a * Math.PI) / 180)), r1(cy + ry * k * Math.sin((a * Math.PI) / 180))];
  return `M${P(a1)} A${rx} ${ry} 0 0 1 ${P(a2)} L${P((a1 + a2) / 2, 1 - depth)}Z`;
};
const hex = (cx, cy, r) => {
  const p = [];
  for (let i = 0; i < 6; i++) p.push([r1(cx + r * Math.cos((i * Math.PI) / 3)), r1(cy + r * Math.sin((i * Math.PI) / 3))]);
  return `M${p.join(' L')}Z`;
};

const sitBody = 'M132 350 C120 290 150 220 200 220 C250 220 280 290 268 350 C266 374 240 376 200 376 C160 376 134 374 132 350Z';

export default {
  cat: {
    name: { en: 'Cat', es: 'Gato' },
    cat: 'animal',
    say: { en: 'The cat says meow!', es: '¡El gato dice miau!' },
    svg: `
<g ${O}>
  <path class="f" fill="#ffa24a" d="${tube([[250, 345], [335, 362], [350, 285], [312, 250]], 30, 26)}"/>
  <path class="f" fill="#ffa24a" d="${sitBody}"/>
  <ellipse class="f" fill="#ffe6c4" cx="200" cy="312" rx="40" ry="46"/>
  <ellipse class="f" fill="#ffe6c4" cx="170" cy="361" rx="26" ry="15"/>
  <ellipse class="f" fill="#ffe6c4" cx="230" cy="361" rx="26" ry="15"/>
  <path class="f" fill="#ffa24a" d="M110 128 C100 92 100 62 104 38 C132 44 166 62 186 78Z"/>
  <path class="f" fill="#ffa24a" d="M290 128 C300 92 300 62 296 38 C268 44 234 62 214 78Z"/>
  <path class="f" fill="#ffb3c7" d="M126 100 C120 84 119 72 120 60 C134 64 146 72 156 82Z"/>
  <path class="f" fill="#ffb3c7" d="M274 100 C280 84 281 72 280 60 C266 64 254 72 244 82Z"/>
  <ellipse class="f" fill="#ffa24a" cx="200" cy="150" rx="100" ry="84"/>
  <path class="f" fill="#e8782a" d="${wedge(200, 150, 100, 84, -98, -82, 0.42)}"/>
  <path class="f" fill="#e8782a" d="${wedge(200, 150, 100, 84, -122, -107, 0.36)}"/>
  <path class="f" fill="#e8782a" d="${wedge(200, 150, 100, 84, -73, -58, 0.36)}"/>
  <path class="f" fill="#e8782a" d="${wedge(200, 150, 100, 84, 172, 190, 0.3)}"/>
  <path class="f" fill="#e8782a" d="${wedge(200, 150, 100, 84, -10, 8, 0.3)}"/>
</g>${eyes(200, 152, 32)}${cheeks(200, 176, 58)}
<path d="M191 168 L209 168 L200 178Z" fill="#ff7d9c" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
${line('M186 186 Q193 197 200 186 Q207 197 214 186')}`,
  },

  dog: {
    name: { en: 'Dog', es: 'Perro' },
    cat: 'animal',
    say: { en: 'The dog says woof!', es: '¡El perro dice guau!' },
    svg: `
<g ${O}>
  <path class="f" fill="#c98a4b" d="${tube([[250, 345], [320, 350], [340, 310], [330, 268]], 28, 20)}"/>
  <path class="f" fill="#c98a4b" d="${sitBody}"/>
  <ellipse class="f" fill="#fbe8cc" cx="200" cy="312" rx="40" ry="46"/>
  <ellipse class="f" fill="#fbe8cc" cx="170" cy="361" rx="26" ry="15"/>
  <ellipse class="f" fill="#fbe8cc" cx="230" cy="361" rx="26" ry="15"/>
  <ellipse class="f" fill="#c98a4b" cx="200" cy="146" rx="94" ry="86"/>
  <path class="f" fill="#fbe8cc" d="M167.8 65.2 A94 86 0 0 1 232.2 65.2 Q228 118 200 120 Q172 118 167.8 65.2Z"/>
  <path class="f" fill="#8a5a3c" d="M132 74 C84 62 56 126 66 190 C72 232 112 236 124 198 C132 170 124 128 152 96Z"/>
  <path class="f" fill="#8a5a3c" d="M268 74 C316 62 344 126 334 190 C328 232 288 236 276 198 C268 170 276 128 248 96Z"/>
  <ellipse class="f" fill="#fbe8cc" cx="200" cy="186" rx="46" ry="34"/>
</g>${eyes(200, 138, 34)}${cheeks(200, 176, 64)}
<path d="M191 198 Q191 218 200 218 Q209 218 209 198Z" fill="#ff7d9c" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
${line('M200 178 L200 190 M184 190 Q192 201 200 190 Q208 201 216 190')}
<ellipse cx="200" cy="170" rx="15" ry="11" fill="${INK}"/>`,
  },

  elephant: {
    name: { en: 'Elephant', es: 'Elefante' },
    cat: 'animal',
    say: { en: 'The elephant has a long trunk!', es: '¡El elefante tiene una trompa larga!' },
    svg: `
<g ${O}>
  <ellipse class="f" fill="#9db7d5" cx="200" cy="302" rx="92" ry="70"/>
  <rect class="f" fill="#9db7d5" x="120" y="316" width="64" height="62" rx="18"/>
  <rect class="f" fill="#9db7d5" x="216" y="316" width="64" height="62" rx="18"/>
  <ellipse class="f" fill="#9db7d5" cx="92" cy="150" rx="68" ry="80"/>
  <ellipse class="f" fill="#9db7d5" cx="308" cy="150" rx="68" ry="80"/>
  <ellipse class="f" fill="#f7b6c8" cx="96" cy="152" rx="42" ry="54"/>
  <ellipse class="f" fill="#f7b6c8" cx="304" cy="152" rx="42" ry="54"/>
  <ellipse class="f" fill="#9db7d5" cx="200" cy="150" rx="94" ry="88"/>
  ${line('M152 200 Q200 236 248 200')}
  <path class="f" fill="#b3c9e2" d="${tube([[200, 168], [200, 232], [198, 286], [238, 290]], 54, 40, true)}"/>
</g>${eyes(200, 146, 46)}${cheeks(200, 176, 66)}`,
  },

  fish: {
    name: { en: 'Fish', es: 'Pez' },
    cat: 'animal',
    say: { en: 'The fish swims in the water!', es: '¡El pez nada en el agua!' },
    svg: `
<g ${O}>
  <path class="f" fill="#f47a1f" d="M296 200 C328 180 348 144 364 126 C380 170 380 230 364 274 C348 256 328 220 296 200Z"/>
  <path class="f" fill="#f47a1f" d="M116 122 C138 46 232 50 262 124Z"/>
  <path class="f" fill="#f47a1f" d="M146 282 C162 348 226 348 242 280Z"/>
  <ellipse class="f" fill="#ff9a3c" cx="178" cy="200" rx="135" ry="98"/>
  <path class="f" fill="#ffffff" d="${band(178, 200, 135, 98, 140, 180, 14)}"/>
  <path class="f" fill="#ffffff" d="${band(178, 200, 135, 98, 242, 274, 12)}"/>
  <path class="f" fill="#f47a1f" d="M196 214 C218 204 236 220 234 246 C216 250 202 238 196 214Z"/>
</g>
<ellipse cx="96" cy="178" rx="9" ry="11" fill="${INK}"/><circle cx="99" cy="174" r="3.4" fill="#fff"/>
<circle cx="110" cy="214" r="11" fill="#ff8fab" opacity=".65"/>
${line('M60 222 Q74 240 94 234')}`,
  },

  giraffe: {
    name: { en: 'Giraffe', es: 'Jirafa' },
    cat: 'animal',
    say: { en: 'The giraffe has a very long neck!', es: '¡La jirafa tiene el cuello muy largo!' },
    svg: `
<g ${O}>
  <path class="f" fill="#ffd66b" d="${tube([[306, 286], [340, 292], [346, 318], [340, 336]], 14, 12)}"/>
  <ellipse class="f" fill="#a8642c" cx="339" cy="346" rx="13" ry="17"/>
  <rect class="f" fill="#ffd66b" x="148" y="300" width="32" height="78" rx="13"/>
  <rect class="f" fill="#ffd66b" x="190" y="300" width="32" height="78" rx="13"/>
  <rect class="f" fill="#ffd66b" x="242" y="300" width="32" height="78" rx="13"/>
  <rect class="f" fill="#ffd66b" x="284" y="300" width="32" height="78" rx="13"/>
  <path class="f" fill="#ffd66b" d="M150 110 L210 110 C210 190 214 232 242 242 C292 238 322 262 322 292 C322 322 292 342 230 342 C170 342 140 322 140 292 C148 250 150 180 150 110Z"/>
  <ellipse class="f" fill="#d98a3a" cx="181" cy="176" rx="17" ry="15"/>
  <ellipse class="f" fill="#d98a3a" cx="176" cy="222" rx="15" ry="17"/>
  <ellipse class="f" fill="#d98a3a" cx="184" cy="286" rx="20" ry="18"/>
  <ellipse class="f" fill="#d98a3a" cx="232" cy="304" rx="19" ry="17"/>
  <ellipse class="f" fill="#d98a3a" cx="254" cy="266" rx="17" ry="15"/>
  <ellipse class="f" fill="#d98a3a" cx="288" cy="296" rx="16" ry="19"/>
  <path class="f" fill="#ffd66b" d="M152 36 L152 64 L168 64 L168 36Z"/>
  <path class="f" fill="#ffd66b" d="M192 36 L192 64 L208 64 L208 36Z"/>
  <circle class="f" fill="#a8642c" cx="160" cy="33" r="11"/>
  <circle class="f" fill="#a8642c" cx="200" cy="33" r="11"/>
  <path class="f" fill="#ffd66b" d="M128 84 C100 62 82 70 76 84 C90 104 112 106 130 100Z"/>
  <path class="f" fill="#ffd66b" d="M232 84 C260 62 278 70 284 84 C270 104 248 106 230 100Z"/>
  <ellipse class="f" fill="#ffd66b" cx="180" cy="104" rx="60" ry="52"/>
  <ellipse class="f" fill="#fff0c4" cx="180" cy="128" rx="44" ry="25"/>
</g>${eyes(180, 90, 26)}${cheeks(180, 112, 46, 9)}
<g fill="${INK}"><circle cx="169" cy="120" r="3.5"/><circle cx="191" cy="120" r="3.5"/></g>${smile(180, 130, 10)}`,
  },

  lion: {
    name: { en: 'Lion', es: 'León' },
    cat: 'animal',
    say: { en: 'The lion says roar!', es: '¡El león ruge muy fuerte!' },
    svg: `
<g ${O}>
  <path class="f" fill="#ffc04d" d="${tube([[252, 348], [322, 356], [344, 300], [330, 268]], 18, 15)}"/>
  <ellipse class="f" fill="#b5602a" cx="328" cy="256" rx="17" ry="22"/>
  <path class="f" fill="#ffc04d" d="${sitBody}"/>
  <ellipse class="f" fill="#ffe9bd" cx="200" cy="318" rx="38" ry="40"/>
  <ellipse class="f" fill="#ffe9bd" cx="170" cy="361" rx="26" ry="15"/>
  <ellipse class="f" fill="#ffe9bd" cx="230" cy="361" rx="26" ry="15"/>
  <path class="f" fill="#e0762a" d="${scallop(200, 152, 98, 12)}"/>
  <circle class="f" fill="#ffc04d" cx="134" cy="86" r="24"/>
  <circle class="f" fill="#ffc04d" cx="266" cy="86" r="24"/>
  <circle class="f" fill="#ffc04d" cx="200" cy="152" r="74"/>
  <ellipse class="f" fill="#ffe9bd" cx="200" cy="184" rx="40" ry="28"/>
</g>${eyes(200, 144, 30)}${cheeks(200, 170, 54)}
<path d="M188 166 L212 166 L200 179Z" fill="#a4552a" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
${line('M186 189 Q193 200 200 189 Q207 200 214 189')}`,
  },

  octopus: {
    name: { en: 'Octopus', es: 'Pulpo' },
    cat: 'animal',
    say: { en: 'The octopus has eight arms!', es: '¡El pulpo tiene ocho brazos!' },
    svg: `
<g ${O}>
  <path class="f" fill="#b98bea" d="${tube([[120, 190], [44, 208], [28, 266], [46, 300]], 44, 32)}"/>
  <path class="f" fill="#b98bea" d="${tube([[280, 190], [356, 208], [372, 266], [354, 300]], 44, 32)}"/>
  <path class="f" fill="#a66de0" d="${tube([[145, 210], [100, 250], [66, 296], [84, 338]], 44, 32)}"/>
  <path class="f" fill="#a66de0" d="${tube([[255, 210], [300, 250], [334, 296], [316, 338]], 44, 32)}"/>
  <path class="f" fill="#b98bea" d="${tube([[168, 220], [150, 270], [112, 316], [130, 354]], 44, 32)}"/>
  <path class="f" fill="#b98bea" d="${tube([[232, 220], [250, 270], [288, 316], [270, 354]], 44, 32)}"/>
  <path class="f" fill="#a66de0" d="${tube([[188, 225], [190, 280], [168, 320], [178, 360]], 44, 32)}"/>
  <path class="f" fill="#a66de0" d="${tube([[212, 225], [210, 280], [232, 320], [222, 360]], 44, 32)}"/>
  <ellipse class="f" fill="#a66de0" cx="200" cy="138" rx="114" ry="104"/>
  <circle class="f" fill="#c9a4f2" cx="142" cy="84" r="17"/>
  <circle class="f" fill="#c9a4f2" cx="258" cy="76" r="15"/>
</g>${eyes(200, 150, 34)}${cheeks(200, 174, 60)}${smile(200, 174, 13)}`,
  },

  turtle: {
    name: { en: 'Turtle', es: 'Tortuga' },
    cat: 'animal',
    say: { en: 'The turtle carries its shell!', es: '¡La tortuga lleva su caparazón!' },
    svg: `
<g ${O}>
  <path class="f" fill="#8bd67c" d="M44 278 Q18 290 22 310 Q46 314 66 294Z"/>
  <rect class="f" fill="#8bd67c" x="70" y="266" width="60" height="90" rx="26"/>
  <rect class="f" fill="#8bd67c" x="208" y="266" width="60" height="90" rx="26"/>
  <path class="f" fill="#2f9e58" d="M36 280 C16 30 324 30 304 280Z"/>
  <path class="f" fill="#6fcf7f" d="${hex(170, 172, 48)}"/>
  <path class="f" fill="#6fcf7f" d="${hex(92, 216, 34)}"/>
  <path class="f" fill="#6fcf7f" d="${hex(248, 216, 34)}"/>
  <rect class="f" fill="#d8ee7a" x="26" y="258" width="288" height="38" rx="19"/>
  <circle class="f" fill="#8bd67c" cx="332" cy="230" r="46"/>
</g>${eyes(336, 224, 18)}${cheeks(336, 243, 30, 8)}${smile(336, 242, 9)}`,
  },

  whale: {
    name: { en: 'Whale', es: 'Ballena' },
    cat: 'animal',
    say: { en: 'The whale is very, very big!', es: '¡La ballena es muy, muy grande!' },
    svg: `
<g ${O}>
  <path class="f" fill="#9fe0ff" d="M150 124 C150 92 124 78 100 92 C92 60 132 40 150 70 C168 40 208 60 200 92 C176 78 150 92 150 124Z"/>
  <path class="f" fill="#3b8fd6" d="M330 214 C296 160 300 122 326 116 C340 116 346 132 346 146 C350 128 362 112 374 122 C384 150 368 190 348 222Z"/>
  <path class="f" fill="#4aa3e8" d="M34 240 C34 160 110 116 196 118 C270 120 312 160 348 204 C330 290 230 330 142 324 C74 318 34 290 34 240Z"/>
  <path class="f" fill="#d7f0ff" d="M38 262 C100 292 220 296 316 252 C286 304 214 328 142 324 C86 320 48 298 38 262Z"/>
  <path class="f" fill="#3b8fd6" d="M176 268 C206 262 232 286 228 318 C204 322 180 304 176 268Z"/>
</g>
<ellipse cx="96" cy="216" rx="8" ry="10" fill="${INK}"/><circle cx="99" cy="212" r="3.2" fill="#fff"/>
<circle cx="112" cy="246" r="11" fill="#ff8fab" opacity=".65"/>
${line('M44 250 Q62 262 88 254')}`,
  },

  zebra: {
    name: { en: 'Zebra', es: 'Cebra' },
    cat: 'animal',
    say: { en: 'The zebra has black and white stripes!', es: '¡La cebra tiene rayas blancas y negras!' },
    svg: `
<g ${O}>
  <path class="f" fill="#ffffff" d="${tube([[252, 346], [322, 356], [346, 304], [332, 272]], 18, 15)}"/>
  <ellipse class="f" fill="#3d3550" cx="330" cy="260" rx="17" ry="22"/>
  <ellipse class="f" fill="#ffffff" cx="200" cy="298" rx="76" ry="78"/>
  <path class="f" fill="#3d3550" d="${wedge(200, 298, 76, 78, 181, 199, 0.5)}"/>
  <path class="f" fill="#3d3550" d="${wedge(200, 298, 76, 78, 153, 171, 0.5)}"/>
  <path class="f" fill="#3d3550" d="${wedge(200, 298, 76, 78, -19, -1, 0.5)}"/>
  <path class="f" fill="#3d3550" d="${wedge(200, 298, 76, 78, 9, 27, 0.5)}"/>
  <ellipse class="f" fill="#3d3550" cx="168" cy="361" rx="28" ry="15"/>
  <ellipse class="f" fill="#3d3550" cx="232" cy="361" rx="28" ry="15"/>
  <path class="f" fill="#3d3550" d="M170 70 C164 40 180 22 200 22 C220 22 236 40 230 70Z"/>
  <ellipse class="f" fill="#ffffff" cx="124" cy="66" rx="25" ry="40" transform="rotate(-22 124 66)"/>
  <ellipse class="f" fill="#ffffff" cx="276" cy="66" rx="25" ry="40" transform="rotate(22 276 66)"/>
  <ellipse class="f" fill="#ffb3c7" cx="124" cy="68" rx="11" ry="23" transform="rotate(-22 124 68)"/>
  <ellipse class="f" fill="#ffb3c7" cx="276" cy="68" rx="11" ry="23" transform="rotate(22 276 68)"/>
  <ellipse class="f" fill="#ffffff" cx="200" cy="138" rx="92" ry="80"/>
  <path class="f" fill="#3d3550" d="${wedge(200, 138, 92, 80, -101, -79, 0.5)}"/>
  <path class="f" fill="#3d3550" d="${wedge(200, 138, 92, 80, -133, -115, 0.4)}"/>
  <path class="f" fill="#3d3550" d="${wedge(200, 138, 92, 80, -65, -47, 0.4)}"/>
  <path class="f" fill="#3d3550" d="${wedge(200, 138, 92, 80, 176, 196, 0.34)}"/>
  <path class="f" fill="#3d3550" d="${wedge(200, 138, 92, 80, -16, 4, 0.34)}"/>
  <ellipse class="f" fill="#c3bccf" cx="200" cy="196" rx="60" ry="40"/>
</g>${eyes(200, 136, 34)}${cheeks(200, 160, 62)}
<g fill="${INK}"><ellipse cx="184" cy="184" rx="5" ry="7"/><ellipse cx="216" cy="184" rx="5" ry="7"/></g>${smile(200, 204, 13)}`,
  },
};
