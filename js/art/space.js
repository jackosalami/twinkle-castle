// Space world art. Pure data: no imports. See tools/ART_STYLE.md.
const O = 'stroke="#4a3560" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"';

const face = (cx, cy) => `
<g fill="#4a3560"><ellipse cx="${cx - 24}" cy="${cy}" rx="8" ry="10"/><ellipse cx="${cx + 24}" cy="${cy}" rx="8" ry="10"/></g>
<g fill="#fff"><circle cx="${cx - 21}" cy="${cy - 4}" r="3.2"/><circle cx="${cx + 27}" cy="${cy - 4}" r="3.2"/></g>
<g fill="#ff8fab" opacity=".65"><circle cx="${cx - 44}" cy="${cy + 20}" r="11"/><circle cx="${cx + 44}" cy="${cy + 20}" r="11"/></g>
<path d="M${cx - 12} ${cy + 22} Q${cx} ${cy + 35} ${cx + 12} ${cy + 22}" fill="none" stroke="#4a3560" stroke-width="5" stroke-linecap="round"/>`;

// Sleepy face (closed eyes) for the Moon.
const sleepy = (cx, cy) => `
<g fill="none" stroke="#4a3560" stroke-width="5" stroke-linecap="round">
<path d="M${cx - 30} ${cy} Q${cx - 20} ${cy + 11} ${cx - 10} ${cy}"/><path d="M${cx + 10} ${cy} Q${cx + 20} ${cy + 11} ${cx + 30} ${cy}"/>
<path d="M${cx - 10} ${cy + 24} Q${cx} ${cy + 35} ${cx + 10} ${cy + 24}"/></g>
<g fill="#ff8fab" opacity=".65"><circle cx="${cx - 36}" cy="${cy + 20}" r="10"/><circle cx="${cx + 36}" cy="${cy + 20}" r="10"/></g>`;

const n = (v) => Math.round(v * 10) / 10;

// Shapes fitted by hand-maths inside a disc centred on (200, 200) with radius R, so nothing pokes outside.
const hw = (y, R) => Math.sqrt(R * R - (y - 200) * (y - 200));
const edgeLR = (y, R, a, b) => `C130 ${y + a} 270 ${y + b} ${n(200 + hw(y, R))} ${y}`;
const edgeRL = (y, R, a, b) => `C270 ${y + b} 130 ${y + a} ${n(200 - hw(y, R))} ${y}`;
const band = (fill, y1, y2, R = 160, a = 0, b = a) =>
  `<path class="f" fill="${fill}" d="M${n(200 - hw(y1, R))} ${y1} ${edgeLR(y1, R, a, b)} A${R} ${R} 0 0 1 ${n(200 + hw(y2, R))} ${y2} ${edgeRL(y2, R, a, b)} A${R} ${R} 0 0 1 ${n(200 - hw(y1, R))} ${y1}Z"/>`;
const capTop = (fill, y, R = 160, a = 0, b = a) =>
  `<path class="f" fill="${fill}" d="M${n(200 - hw(y, R))} ${y} ${edgeLR(y, R, a, b)} A${R} ${R} 0 0 0 ${n(200 - hw(y, R))} ${y}Z"/>`;
const capBottom = (fill, y, R = 160, a = 0, b = a) =>
  `<path class="f" fill="${fill}" d="M${n(200 - hw(y, R))} ${y} ${edgeLR(y, R, a, b)} A${R} ${R} 0 0 1 ${n(200 - hw(y, R))} ${y}Z"/>`;
const disc = (fill, R = 160) => `<circle class="f" fill="${fill}" cx="200" cy="200" r="${R}"/>`;

// Ringed planet, drawn in a rotated frame. The ball's near side is a separate piece that ends exactly on the
// ring's inner front edge, so the ring passes behind the ball at the back and in front of it at the front.
const ell = (rx, ry) => `M${200 - rx} 200 a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
const ringed = ({ rot, R, rings, ballBack, ballFront, cap, capY }) => {
  const [ia, ib] = rings[rings.length - 1].slice(0, 2);
  const y = Math.sqrt((1 - (R * R) / (ia * ia)) / (1 / (ib * ib) - 1 / (ia * ia)));
  const x = Math.sqrt(R * R - y * y);
  let s = `<g transform="rotate(${rot} 200 200)">${disc(ballBack, R)}`;
  for (let i = 0; i < rings.length - 1; i++) {
    s += `<path class="f" fill="${rings[i][2]}" fill-rule="evenodd" d="${ell(rings[i][0], rings[i][1])} ${ell(rings[i + 1][0], rings[i + 1][1])}"/>`;
  }
  s += `<path class="f" fill="${ballFront}" d="M${n(200 - x)} ${n(200 + y)} A${R} ${R} 0 1 1 ${n(200 + x)} ${n(200 + y)} A${ia} ${ib} 0 0 1 ${n(200 - x)} ${n(200 + y)}Z"/>`;
  s += capTop(cap, capY, R, 8);
  return s + '</g>';
};

const poly = (pts, t) => {
  // Closed polygon with softly rounded corners.
  let d = '';
  const L = pts.length;
  for (let i = 0; i < L; i++) {
    const p = pts[(i + L - 1) % L], v = pts[i], q = pts[(i + 1) % L];
    const a = [v[0] + (p[0] - v[0]) * t, v[1] + (p[1] - v[1]) * t];
    const b = [v[0] + (q[0] - v[0]) * t, v[1] + (q[1] - v[1]) * t];
    d += `${i ? 'L' : 'M'}${n(a[0])} ${n(a[1])} Q${n(v[0])} ${n(v[1])} ${n(b[0])} ${n(b[1])} `;
  }
  return d + 'Z';
};
const starPts = (cx, cy, ro, ri) => Array.from({ length: 10 }, (_, i) => {
  const r = i % 2 ? ri : ro, a = (-90 + i * 36) * Math.PI / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
});
const sparkle = (fill, cx, cy, s) => {
  const k = s * 0.22;
  return `<path class="f" fill="${fill}" d="M${cx} ${cy - s} Q${cx + k} ${cy - k} ${cx + s} ${cy} Q${cx + k} ${cy + k} ${cx} ${cy + s} Q${cx - k} ${cy + k} ${cx - s} ${cy} Q${cx - k} ${cy - k} ${cx} ${cy - s}Z"/>`;
};
const rays = (fill) => Array.from({ length: 8 }, (_, i) => {
  const p = (deg, r) => `${n(200 + r * Math.cos(deg * Math.PI / 180))} ${n(200 + r * Math.sin(deg * Math.PI / 180))}`;
  const a = i * 45 - 90;
  return `<path class="f" fill="${fill}" d="M${p(a - 19, 100)} L${p(a, 176)} L${p(a + 19, 100)}Z"/>`;
}).join('');

// Crescent moon: outer circle (185,200) r160 minus inner circle (268,185) r125.
const crescent = (() => {
  const x1 = 185, y1 = 200, r1 = 160, x2 = 268, y2 = 185, r2 = 125;
  const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy);
  const a = (d * d + r1 * r1 - r2 * r2) / (2 * d), h = Math.sqrt(r1 * r1 - a * a);
  const mx = x1 + (a * dx) / d, my = y1 + (a * dy) / d;
  const top = [mx + (h * dy) / d, my - (h * dx) / d], bot = [mx - (h * dy) / d, my + (h * dx) / d];
  return `M${n(top[0])} ${n(top[1])} A${r1} ${r1} 0 1 0 ${n(bot[0])} ${n(bot[1])} A${r2} ${r2} 0 1 1 ${n(top[0])} ${n(top[1])}Z`;
})();

export default {
  mercury: {
    name: { en: 'Mercury', es: 'Mercurio' },
    cat: 'planet',
    say: { en: 'Mercury is the closest planet to the Sun.', es: 'Mercurio es el planeta más cercano al Sol.' },
    svg: `
<g ${O}>
  ${disc('#bdb8c6', 140)}
  <circle class="f" fill="#948ea3" cx="125" cy="130" r="26"/>
  <circle class="f" fill="#948ea3" cx="255" cy="113" r="20"/>
  <circle class="f" fill="#948ea3" cx="302" cy="190" r="15"/>
  <circle class="f" fill="#948ea3" cx="126" cy="272" r="20"/>
  <circle class="f" fill="#948ea3" cx="240" cy="296" r="23"/>
</g>${face(200, 200)}`,
  },
  venus: {
    name: { en: 'Venus', es: 'Venus' },
    cat: 'planet',
    say: { en: 'Venus is very, very hot.', es: 'Venus es muy, muy caliente.' },
    svg: `
<g ${O}>
  ${disc('#f8d978')}
  ${capTop('#f2b45c', 78, 160, 16, -16)}
  ${band('#fff3c4', 100, 142, 160, -26, 26)}
  ${band('#fff3c4', 262, 300, 160, 26, -26)}
  ${capBottom('#f2b45c', 322, 160, -16, 16)}
  <ellipse class="f" fill="#f2b45c" cx="291" cy="184" rx="26" ry="13"/>
  <ellipse class="f" fill="#f2b45c" cx="109" cy="230" rx="26" ry="13"/>
</g>${face(200, 200)}`,
  },
  earth: {
    name: { en: 'Earth', es: 'Tierra' },
    cat: 'planet',
    say: { en: 'Earth is our home.', es: 'La Tierra es nuestro hogar.' },
    svg: `
<g ${O}>
  ${disc('#4aa8ff')}
  <path class="f" fill="#5fcf6b" d="M40.6 213.9 A160 160 0 0 1 132.4 55 C172 78 164 118 136 134 C114 148 122 184 96 198 C76 210 56 204 40.6 213.9Z"/>
  <path class="f" fill="#5fcf6b" d="M357.6 227.8 A160 160 0 0 1 227.8 357.6 C214 330 234 310 255 300 C280 288 270 262 295 250 C320 240 340 245 357.6 227.8Z"/>
  <path class="f" fill="#ffffff" d="M222 132 a16 16 0 0 1 4 -31 a22 22 0 0 1 40 -6 a17 17 0 0 1 14 37Z"/>
  <path class="f" fill="#ffffff" d="M104 298 a15 15 0 0 1 4 -29 a20 20 0 0 1 36 -5 a16 16 0 0 1 13 34Z"/>
</g>${face(200, 200)}`,
  },
  mars: {
    name: { en: 'Mars', es: 'Marte' },
    cat: 'planet',
    say: { en: 'Mars is the red planet.', es: 'Marte es el planeta rojo.' },
    svg: `
<g ${O}>
  ${disc('#f06f3f')}
  ${capTop('#fff3ea', 76, 160, 14, -10)}
  <path class="f" fill="#c9482a" d="M85 255 C100 235 140 240 150 262 C160 285 135 305 110 300 C90 297 75 275 85 255Z"/>
  <path class="f" fill="#c9482a" d="M250 110 C275 95 310 115 305 140 C300 160 265 160 250 145 C240 135 238 120 250 110Z"/>
  <ellipse class="f" fill="#c9482a" cx="252" cy="302" rx="36" ry="21"/>
  <circle class="f" fill="#c9482a" cx="108" cy="150" r="19"/>
</g>${face(200, 200)}`,
  },
  jupiter: {
    name: { en: 'Jupiter', es: 'Júpiter' },
    cat: 'planet',
    say: { en: 'Jupiter is the biggest planet.', es: 'Júpiter es el planeta más grande.' },
    svg: `
<g ${O}>
  ${disc('#fbdca4')}
  ${capTop('#d6925c', 84, 160, 12)}
  ${band('#fbe9c8', 84, 120, 160, 12)}
  ${band('#eba25a', 120, 154, 160, 12)}
  ${band('#eba25a', 250, 292, 160, 12)}
  ${band('#fbe9c8', 292, 326, 160, 12)}
  ${capBottom('#d6925c', 326, 160, 12)}
  <ellipse class="f" fill="#e2503c" cx="272" cy="282" rx="38" ry="23"/>
</g>${face(200, 196)}`,
  },
  saturn: {
    name: { en: 'Saturn', es: 'Saturno' },
    cat: 'planet',
    say: { en: 'Saturn has beautiful rings.', es: 'Saturno tiene anillos hermosos.' },
    svg: `
<g ${O}>
  ${ringed({ rot: -18, R: 124, rings: [[187, 64, '#f0a36b'], [164, 48, '#fde7ae'], [141, 32]], ballBack: '#e9b04e', ballFront: '#f6cd6c', cap: '#fbe29a', capY: 124 })}
</g>${face(200, 168)}`,
  },
  uranus: {
    name: { en: 'Uranus', es: 'Urano' },
    cat: 'planet',
    say: { en: 'Uranus spins on its side.', es: 'Urano gira de lado.' },
    svg: `
<g ${O}>
  ${ringed({ rot: -62, R: 132, rings: [[184, 50, '#8fa8e0'], [152, 28]], ballBack: '#7fd6dc', ballFront: '#a9eef0', cap: '#d3faf7', capY: 104 })}
</g>${face(158, 178)}`,
  },
  neptune: {
    name: { en: 'Neptune', es: 'Neptuno' },
    cat: 'planet',
    say: { en: 'Neptune is far away and very windy.', es: 'Neptuno está muy lejos y tiene mucho viento.' },
    svg: `
<g ${O}>
  ${disc('#3f63e0')}
  ${band('#7aa2ff', 92, 124, 160, 14, -14)}
  ${band('#7aa2ff', 268, 300, 160, -14, 14)}
  ${capBottom('#2c45b4', 330, 160, -10, 10)}
  <ellipse class="f" fill="#2c45b4" cx="278" cy="158" rx="28" ry="18"/>
  <ellipse class="f" fill="#ffffff" cx="112" cy="165" rx="30" ry="12"/>
</g>${face(200, 200)}`,
  },
  sun: {
    name: { en: 'Sun', es: 'Sol' },
    cat: 'space',
    say: { en: 'The Sun is a star. It gives us light.', es: 'El Sol es una estrella. Nos da luz.' },
    svg: `
<g ${O}>
  ${rays('#ff9838')}
  ${disc('#ffd23f', 114)}
</g>${face(200, 200)}`,
  },
  moon: {
    name: { en: 'Moon', es: 'Luna' },
    cat: 'space',
    say: { en: 'The Moon shines at night.', es: 'La Luna brilla de noche.' },
    svg: `
<g ${O}>
  <path class="f" fill="#fff0b3" d="${crescent}"/>
  <circle class="f" fill="#f1d684" cx="150" cy="84" r="18"/>
  <circle class="f" fill="#f1d684" cx="140" cy="318" r="20"/>
  <circle class="f" fill="#f1d684" cx="80" cy="270" r="14"/>
  <path class="f" fill="#ffd23f" d="${poly(starPts(290, 190, 50, 27), 0.3)}"/>
</g>${sleepy(86, 185)}`,
  },
  star: {
    name: { en: 'Star', es: 'Estrella' },
    cat: 'space',
    say: { en: 'Stars twinkle in the sky.', es: 'Las estrellas brillan en el cielo.' },
    svg: `
<g ${O}>
  <path class="f" fill="#ffd23f" d="${poly(starPts(200, 212, 172, 98), 0.32)}"/>
  ${sparkle('#fff3a8', 300, 82, 28)}
  ${sparkle('#8fdcff', 96, 96, 22)}
  ${sparkle('#fff3a8', 200, 352, 22)}
</g>${face(200, 208)}`,
  },
  rocket: {
    name: { en: 'Rocket', es: 'Cohete' },
    cat: 'space',
    say: { en: 'The rocket flies to space.', es: 'El cohete vuela al espacio.' },
    svg: `
<g ${O}>
  <path class="f" fill="#ff9838" d="M158 310 C146 350 180 362 200 384 C220 362 254 350 242 310Z"/>
  <path class="f" fill="#ffd23f" d="M178 312 C172 338 190 346 200 360 C210 346 228 338 222 312Z"/>
  <path class="f" fill="#ff5a5f" d="M138 208 C96 236 80 288 86 330 C104 304 124 296 144 292Z"/>
  <path class="f" fill="#ff5a5f" d="M262 208 C304 236 320 288 314 330 C296 304 276 296 256 292Z"/>
  <path class="f" fill="#c9d6e8" d="M156 292 L244 292 L252 322 L148 322Z"/>
  <path class="f" fill="#f7f9fd" d="M200 24 C175 46 155 80 146 116 C132 170 130 240 142 300 L258 300 C270 240 268 170 254 116 C245 80 225 46 200 24Z"/>
  <path class="f" fill="#ff5a5f" d="M200 24 C175 46 155 80 146 116 Q200 100 254 116 C245 80 225 46 200 24Z"/>
  <circle class="f" fill="#c9d6e8" cx="200" cy="178" r="38"/>
  <circle class="f" fill="#6fd3ff" cx="200" cy="178" r="23"/>
  <path class="f" fill="#ff5a5f" d="M200 238 C186 258 186 290 200 308 C214 290 214 258 200 238Z"/>
</g>`,
  },
  astronaut: {
    name: { en: 'Astronaut', es: 'Astronauta' },
    cat: 'space',
    say: { en: 'Astronauts travel to space.', es: 'Los astronautas viajan al espacio.' },
    svg: `
<g ${O}>
  <rect class="f" fill="#c9d6e8" x="120" y="204" width="160" height="108" rx="22"/>
  <path class="f" fill="#f4f6fb" d="M152 212 C120 220 100 254 96 284 C108 300 128 298 136 286 C140 266 150 254 164 248Z"/>
  <circle class="f" fill="#ff5a5f" cx="112" cy="294" r="21"/>
  <path class="f" fill="#f4f6fb" d="M244 214 C270 212 292 194 302 166 C312 154 334 160 334 176 C326 222 294 250 246 252Z"/>
  <circle class="f" fill="#ff5a5f" cx="322" cy="154" r="21"/>
  <rect class="f" fill="#f4f6fb" x="148" y="286" width="50" height="72" rx="14"/>
  <rect class="f" fill="#f4f6fb" x="202" y="286" width="50" height="72" rx="14"/>
  <rect class="f" fill="#ff5a5f" x="140" y="340" width="60" height="36" rx="16"/>
  <rect class="f" fill="#ff5a5f" x="200" y="340" width="60" height="36" rx="16"/>
  <rect class="f" fill="#f4f6fb" x="140" y="198" width="120" height="124" rx="34"/>
  <rect class="f" fill="#6fd3ff" x="172" y="240" width="56" height="40" rx="10"/>
  <rect class="f" fill="#ff5a5f" x="98" y="108" width="26" height="46" rx="10"/>
  <rect class="f" fill="#ff5a5f" x="276" y="108" width="26" height="46" rx="10"/>
  <circle class="f" fill="#f4f6fb" cx="200" cy="130" r="90"/>
  <ellipse class="f" fill="#f6cfb4" cx="200" cy="134" rx="68" ry="62"/>
  <path class="f" fill="#8a5a3c" d="M135.300 115 A68 62 0 0 1 264.700 115 C240 112 216 102 206 88 C192 106 166 114 135.300 115Z"/>
</g>${face(200, 142)}`,
  },
};
