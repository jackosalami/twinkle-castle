// Animal world art, set 2. Pure data: no imports. See tools/ART_STYLE.md.
const O = 'stroke="#4a3560" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"';
const INK = '#4a3560';

// Reference face parts (same proportions as princessLuna), with adjustable eye spacing.
const eye = (x, y) =>
  `<ellipse cx="${x}" cy="${y}" rx="8" ry="10" fill="${INK}"/><circle cx="${x + 3}" cy="${y - 4}" r="3.2" fill="#fff"/>`;
const eyes = (cx, cy, d = 24) => eye(cx - d, cy) + eye(cx + d, cy);
const cheek = (x, y) => `<circle cx="${x}" cy="${y}" r="11" fill="#ff8fab" opacity=".65"/>`;
const cheeks = (cx, cy, d = 44) => cheek(cx - d, cy) + cheek(cx + d, cy);
const smile = (cx, cy, w = 12, h = 13) =>
  `<path d="M${cx - w} ${cy} Q${cx} ${cy + h} ${cx + w} ${cy}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;

// One wavy jellyfish tentacle (closed ribbon) hanging from y=185.
const tentacle = (x, s, fill, len = 0) => `<path class="f" fill="${fill}" d="M${x - 16} 185 C${x - 16 - 24 * s} 230 ${x - 16 + 24 * s} 262 ${x - 16} ${305 + len} C${x - 22} ${330 + len} ${x - 16} ${348 + len} ${x - 10} ${358 + len} C${x - 4} ${370 + len} ${x + 12} ${368 + len} ${x + 14} ${354 + len} C${x + 16} ${340 + len} ${x + 10} ${325 + len} ${x + 16} ${305 + len} C${x + 16 + 24 * s} 262 ${x + 16 - 24 * s} 230 ${x + 16} 185Z"/>`;

// A chunky tapering tube along a bezier centre line with a round tip.
const bez = (P, t) => {
  let pts = P;
  while (pts.length > 1) pts = pts.slice(1).map((p, i) => [pts[i][0] + (p[0] - pts[i][0]) * t, pts[i][1] + (p[1] - pts[i][1]) * t]);
  return pts[0];
};
const r1 = (n) => Math.round(n * 10) / 10;
const tube = (P, w0, w1) => {
  const N = 28, L = [], R = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, p = bez(P, t);
    const a = bez(P, Math.max(0, t - 0.01)), b = bez(P, Math.min(1, t + 0.01));
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len, w = (w0 + (w1 - w0) * t) / 2;
    L.push([r1(p[0] + nx * w), r1(p[1] + ny * w)]);
    R.push([r1(p[0] - nx * w), r1(p[1] - ny * w)]);
  }
  return `M${L[0]} ` + L.slice(1).map((p) => `L${p}`).join(' ') + ` A${w1 / 2} ${w1 / 2} 0 0 0 ${R[N]} ` + R.slice(0, N).reverse().map((p) => `L${p}`).join(' ') + 'Z';
};
const scallop = (cx, cy, R, n) => {
  const pt = (i) => [r1(cx + R * Math.cos((i * 2 * Math.PI) / n - Math.PI / 2)), r1(cy + R * Math.sin((i * 2 * Math.PI) / n - Math.PI / 2))];
  const r = r1(R * Math.sin(Math.PI / n) * 1.03);
  let d = `M${pt(0)}`;
  for (let i = 1; i <= n; i++) d += ` A${r} ${r} 0 0 1 ${pt(i % n)}`;
  return d + 'Z';
};

export default {
  cow: {
    name: { en: 'Cow', es: 'Vaca' },
    cat: 'animal',
    say: { en: 'The cow says moo!', es: '¡La vaca dice mu!' },
    svg: `
<g ${O}>
  <ellipse class="f" fill="#6b5b73" cx="156" cy="360" rx="32" ry="16"/>
  <ellipse class="f" fill="#6b5b73" cx="244" cy="360" rx="32" ry="16"/>
  <ellipse class="f" fill="#fffaf2" cx="200" cy="298" rx="92" ry="70"/>
  <path class="f" fill="#3f3647" d="M236 262 C264 256 284 284 277 310 C264 328 238 322 230 300 C224 284 226 268 236 262Z"/>
  <path class="f" fill="#3f3647" d="M126 292 C138 280 158 290 156 308 C151 324 130 324 123 310 C120 303 121 297 126 292Z"/>
  <path class="f" fill="#f3e3c0" d="M146 86 C130 74 122 54 128 34 C148 42 166 58 174 78Z"/>
  <path class="f" fill="#f3e3c0" d="M254 86 C270 74 278 54 272 34 C252 42 234 58 226 78Z"/>
  <ellipse class="f" fill="#fffaf2" cx="88" cy="126" rx="42" ry="25" transform="rotate(-18 88 126)"/>
  <ellipse class="f" fill="#3f3647" cx="312" cy="126" rx="42" ry="25" transform="rotate(18 312 126)"/>
  <ellipse class="f" fill="#fffaf2" cx="200" cy="150" rx="102" ry="84"/>
  <path class="f" fill="#3f3647" d="M224 84 C252 78 282 98 284 122 C276 136 254 136 240 124 C226 114 218 96 224 84Z"/>
  <ellipse class="f" fill="#ffb3c1" cx="200" cy="208" rx="68" ry="40"/>
  <circle class="f" fill="#ffd23f" cx="200" cy="264" r="18"/>
</g>
<g fill="${INK}"><ellipse cx="176" cy="198" rx="7" ry="9"/><ellipse cx="224" cy="198" rx="7" ry="9"/></g>
${eyes(200, 146, 42)}${cheeks(200, 176, 82)}${smile(200, 216, 14, 12)}`,
  },

  frog: {
    name: { en: 'Frog', es: 'Rana' },
    cat: 'animal',
    say: { en: 'The frog says ribbit!', es: '¡La rana dice croac!' },
    svg: `
<g ${O}>
  <ellipse class="f" fill="#3fae5a" cx="92" cy="310" rx="58" ry="52"/>
  <ellipse class="f" fill="#3fae5a" cx="308" cy="310" rx="58" ry="52"/>
  <ellipse class="f" fill="#2f9149" cx="78" cy="362" rx="46" ry="16"/>
  <ellipse class="f" fill="#2f9149" cx="322" cy="362" rx="46" ry="16"/>
  <ellipse class="f" fill="#5cc96b" cx="200" cy="285" rx="104" ry="86"/>
  <ellipse class="f" fill="#d9f5a6" cx="200" cy="302" rx="62" ry="60"/>
  <ellipse class="f" fill="#2f9149" cx="150" cy="362" rx="34" ry="16"/>
  <ellipse class="f" fill="#2f9149" cx="250" cy="362" rx="34" ry="16"/>
  <ellipse class="f" fill="#5cc96b" cx="200" cy="178" rx="138" ry="80"/>
  <circle class="f" fill="#5cc96b" cx="132" cy="100" r="50"/>
  <circle class="f" fill="#5cc96b" cx="268" cy="100" r="50"/>
  <circle class="f" fill="#ffffff" cx="132" cy="100" r="30"/>
  <circle class="f" fill="#ffffff" cx="268" cy="100" r="30"/>
</g>
<g fill="${INK}"><ellipse cx="134" cy="102" rx="13" ry="16"/><ellipse cx="266" cy="102" rx="13" ry="16"/><circle cx="190" cy="168" r="4"/><circle cx="210" cy="168" r="4"/></g>
<g fill="#fff"><circle cx="139" cy="95" r="5"/><circle cx="271" cy="95" r="5"/></g>
${cheeks(200, 196, 96)}
<path d="M140 196 Q200 244 260 196" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`,
  },

  bear: {
    name: { en: 'Bear', es: 'Oso' },
    cat: 'animal',
    say: { en: 'The bear loves sweet honey.', es: 'Al oso le encanta la miel.' },
    svg: `
<g ${O}>
  <circle class="f" fill="#a9713f" cx="118" cy="78" r="38"/>
  <circle class="f" fill="#a9713f" cx="282" cy="78" r="38"/>
  <circle class="f" fill="#e9c193" cx="118" cy="80" r="19"/>
  <circle class="f" fill="#e9c193" cx="282" cy="80" r="19"/>
  <ellipse class="f" fill="#a9713f" cx="200" cy="292" rx="96" ry="82"/>
  <ellipse class="f" fill="#e9c193" cx="200" cy="304" rx="56" ry="56"/>
  <circle class="f" fill="#a9713f" cx="126" cy="342" r="36"/>
  <circle class="f" fill="#a9713f" cx="274" cy="342" r="36"/>
  <circle class="f" fill="#e9c193" cx="126" cy="344" r="19"/>
  <circle class="f" fill="#e9c193" cx="274" cy="344" r="19"/>
  <ellipse class="f" fill="#a9713f" cx="108" cy="272" rx="25" ry="44" transform="rotate(20 108 272)"/>
  <ellipse class="f" fill="#a9713f" cx="292" cy="272" rx="25" ry="44" transform="rotate(-20 292 272)"/>
  <circle class="f" fill="#a9713f" cx="200" cy="142" r="96"/>
  <ellipse class="f" fill="#e9c193" cx="200" cy="178" rx="46" ry="36"/>
  <ellipse fill="${INK}" cx="200" cy="162" rx="15" ry="11"/>
</g>
${eyes(200, 128, 40)}${cheeks(200, 162, 68)}${smile(200, 184, 12, 12)}`,
  },

  fox: {
    name: { en: 'Fox', es: 'Zorro' },
    cat: 'animal',
    say: { en: 'The fox has a big fluffy tail.', es: 'El zorro tiene una cola grande y esponjosa.' },
    svg: `
<g ${O}>
  <path class="f" fill="#f58a2c" d="M236 360 C300 392 378 350 376 276 C340 262 300 280 262 312Z"/>
  <path class="f" fill="#fffaf2" d="M376 276 C376 240 360 212 340 196 C322 226 300 262 290 290 C320 272 350 268 376 276Z"/>
  <path class="f" fill="#f58a2c" d="M148 232 C120 278 114 336 124 372 L276 372 C286 336 280 278 252 232Z"/>
  <path class="f" fill="#fffaf2" d="M162 246 C150 290 172 334 200 344 C228 334 250 290 238 246Z"/>
  <ellipse class="f" fill="#6b4226" cx="160" cy="364" rx="28" ry="14"/>
  <ellipse class="f" fill="#6b4226" cx="240" cy="364" rx="28" ry="14"/>
  <path class="f" fill="#f58a2c" d="M92 160 C76 110 80 62 96 30 C136 44 170 70 190 100Z"/>
  <path class="f" fill="#f58a2c" d="M308 160 C324 110 320 62 304 30 C264 44 230 70 210 100Z"/>
  <path class="f" fill="#6b4226" d="M108 122 C102 96 104 76 110 60 C130 68 148 82 160 98Z"/>
  <path class="f" fill="#6b4226" d="M292 122 C298 96 296 76 290 60 C270 68 252 82 240 98Z"/>
  <path class="f" fill="#f58a2c" d="M200 76 C262 76 302 112 306 158 L340 192 C304 236 248 254 200 254 C152 254 96 236 60 192 L94 158 C98 112 138 76 200 76Z"/>
  <path class="f" fill="#fffaf2" d="M60 192 C112 196 158 184 200 166 C242 184 288 196 340 192 C304 236 248 254 200 254 C152 254 96 236 60 192Z"/>
  <ellipse fill="${INK}" cx="200" cy="212" rx="14" ry="10"/>
</g>
${eyes(200, 148, 42)}${cheeks(200, 214, 72)}${smile(200, 228, 11, 10)}`,
  },

  koala: {
    name: { en: 'Koala', es: 'Koala' },
    cat: 'animal',
    say: { en: 'The koala sleeps in a tree.', es: 'El koala duerme en un árbol.' },
    svg: `
<g ${O}>
  <circle class="f" fill="#9aa3b5" cx="86" cy="112" r="60"/>
  <circle class="f" fill="#9aa3b5" cx="314" cy="112" r="60"/>
  <circle class="f" fill="#f6d3de" cx="88" cy="116" r="34"/>
  <circle class="f" fill="#f6d3de" cx="312" cy="116" r="34"/>
  <ellipse class="f" fill="#9aa3b5" cx="200" cy="300" rx="88" ry="74"/>
  <ellipse class="f" fill="#eef0f5" cx="200" cy="312" rx="52" ry="52"/>
  <ellipse class="f" fill="#9aa3b5" cx="140" cy="356" rx="36" ry="20"/>
  <ellipse class="f" fill="#9aa3b5" cx="260" cy="356" rx="36" ry="20"/>
  <ellipse class="f" fill="#9aa3b5" cx="116" cy="282" rx="24" ry="42" transform="rotate(20 116 282)"/>
  <ellipse class="f" fill="#9aa3b5" cx="284" cy="282" rx="24" ry="42" transform="rotate(-20 284 282)"/>
  <ellipse class="f" fill="#9aa3b5" cx="200" cy="158" rx="106" ry="90"/>
  <ellipse class="f" fill="#4b4257" cx="200" cy="172" rx="24" ry="32"/>
</g>
<ellipse cx="192" cy="158" rx="6" ry="9" fill="#fff" opacity=".55"/>
${eyes(200, 150, 52)}${cheeks(200, 188, 72)}${smile(200, 216, 12, 11)}`,
  },

  iguana: {
    name: { en: 'Iguana', es: 'Iguana' },
    cat: 'animal',
    say: { en: 'The iguana loves to lie in the sun.', es: 'A la iguana le encanta tomar el sol.' },
    svg: `
<g ${O}>
  <path class="f" fill="#4fbf5b" d="${tube([[128, 226], [50, 212], [2, 268], [28, 326], [48, 368], [96, 376], [118, 350]], 48, 12)}"/>
  <path class="f" fill="#ff9f43" d="M318 104 L300 62 L282 106 L262 70 L246 114 L222 82 L210 124 L182 98 L176 138 L146 118 L146 158 L114 146 L120 184 L160 200 L318 150Z"/>
  <path class="f" fill="#ffd23f" d="M262 190 C258 226 284 244 312 232 C326 224 330 208 326 194Z"/>
  <ellipse class="f" fill="#5cc96b" cx="196" cy="206" rx="116" ry="62" transform="rotate(-12 196 206)"/>
  <circle class="f" fill="#2f9149" cx="150" cy="208" r="17"/>
  <circle class="f" fill="#2f9149" cx="202" cy="186" r="17"/>
  <ellipse class="f" fill="#4fbf5b" cx="150" cy="268" rx="26" ry="38" transform="rotate(-8 150 268)"/>
  <ellipse class="f" fill="#4fbf5b" cx="246" cy="262" rx="24" ry="38" transform="rotate(12 246 262)"/>
  <ellipse class="f" fill="#2f9149" cx="156" cy="306" rx="34" ry="14"/>
  <ellipse class="f" fill="#2f9149" cx="256" cy="300" rx="34" ry="14"/>
  <path class="f" fill="#5cc96b" d="M246 150 C246 112 276 92 312 94 C352 96 378 122 378 150 C378 180 352 200 312 200 C276 202 246 186 246 150Z"/>
</g>
${eye(322, 138)}${cheek(304, 168)}
<circle cx="366" cy="140" r="3.5" fill="${INK}"/>
<path d="M330 172 Q352 182 368 164" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`,
  },

  jellyfish: {
    name: { en: 'Jellyfish', es: 'Medusa' },
    cat: 'animal',
    say: { en: 'The jellyfish floats in the sea.', es: 'La medusa flota en el mar.' },
    svg: `
<g ${O}>
  ${tentacle(110, 1, '#b98cf2', -22)}
  ${tentacle(290, -1, '#b98cf2', -22)}
  ${tentacle(170, -1, '#ffb3dc', 12)}
  ${tentacle(230, 1, '#ffb3dc', 12)}
  <path class="f" fill="#ff8fc8" d="M62 186 C58 92 122 32 200 32 C278 32 342 92 338 186 Q304 226 268 196 Q234 228 200 198 Q166 228 132 196 Q96 226 62 186Z"/>
  <path class="f" fill="#c79bf7" d="M62 186 C62 174 63 164 66 154 C140 174 260 174 334 154 C337 164 338 174 338 186 Q304 226 268 196 Q234 228 200 198 Q166 228 132 196 Q96 226 62 186Z"/>
</g>
<g fill="#fff" opacity=".7"><ellipse cx="124" cy="82" rx="12" ry="18" transform="rotate(35 124 82)"/><circle cx="148" cy="58" r="6"/></g>
${eyes(200, 108, 28)}${cheeks(200, 130, 52)}${smile(200, 130, 12, 13)}`,
  },

  duck: {
    name: { en: 'Duck', es: 'Pato' },
    cat: 'animal',
    say: { en: 'The duck says quack!', es: '¡El pato dice cuac!' },
    svg: `
<g ${O}>
  <path class="f" fill="#ff9f1c" d="M118 360 C116 346 140 336 166 340 C190 344 198 358 190 368 C176 376 162 366 154 374 C142 378 120 374 118 360Z"/>
  <path class="f" fill="#ff9f1c" d="M282 360 C284 346 260 336 234 340 C210 344 202 358 210 368 C224 376 238 366 246 374 C258 378 280 374 282 360Z"/>
  <ellipse class="f" fill="#ffd93b" cx="200" cy="286" rx="94" ry="74"/>
  <ellipse class="f" fill="#fff3a8" cx="200" cy="300" rx="52" ry="50"/>
  <path class="f" fill="#f7b500" d="M112 240 C76 262 70 306 96 334 C122 324 134 284 112 240Z"/>
  <path class="f" fill="#f7b500" d="M288 240 C324 262 330 306 304 334 C278 324 266 284 288 240Z"/>
  <path class="f" fill="#ffd93b" d="M186 58 C176 44 180 28 194 22 C196 34 204 38 210 30 C222 36 222 52 214 60Z"/>
  <circle class="f" fill="#ffd93b" cx="200" cy="142" r="94"/>
  <path class="f" fill="#ff9f1c" d="M146 176 C146 156 172 148 200 148 C228 148 254 156 254 176 C254 198 230 210 200 210 C170 210 146 198 146 176Z"/>
</g>
<path d="M152 180 Q200 196 248 180" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
<g fill="${INK}"><circle cx="190" cy="162" r="3.5"/><circle cx="210" cy="162" r="3.5"/></g>
${eyes(200, 122, 40)}${cheeks(200, 156, 72)}`,
  },

  pig: {
    name: { en: 'Pig', es: 'Cerdito' },
    cat: 'animal',
    say: { en: 'The pig says oink!', es: '¡El cerdito dice oinc!' },
    svg: `
<path d="M292 322 C332 330 368 306 360 274 C352 248 316 254 320 280 C324 302 354 300 374 280" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
<g ${O}>
  <ellipse class="f" fill="#ffb3c6" cx="200" cy="298" rx="96" ry="72"/>
  <ellipse class="f" fill="#ffd3de" cx="200" cy="312" rx="52" ry="46"/>
  <ellipse class="f" fill="#e8708f" cx="154" cy="362" rx="32" ry="16"/>
  <ellipse class="f" fill="#e8708f" cx="246" cy="362" rx="32" ry="16"/>
  <ellipse class="f" fill="#ffb3c6" cx="112" cy="282" rx="24" ry="40" transform="rotate(20 112 282)"/>
  <ellipse class="f" fill="#ffb3c6" cx="288" cy="282" rx="24" ry="40" transform="rotate(-20 288 282)"/>
  <path class="f" fill="#ff8fab" d="M110 118 C84 92 82 56 96 36 C128 40 158 56 172 80Z"/>
  <path class="f" fill="#ff8fab" d="M290 118 C316 92 318 56 304 36 C272 40 242 56 228 80Z"/>
  <circle class="f" fill="#ffb3c6" cx="200" cy="146" r="98"/>
  <ellipse class="f" fill="#ff8fab" cx="200" cy="176" rx="50" ry="36"/>
</g>
<g fill="${INK}"><ellipse cx="184" cy="176" rx="7" ry="11"/><ellipse cx="216" cy="176" rx="7" ry="11"/></g>
${eyes(200, 124, 44)}${cheeks(200, 170, 76)}${smile(200, 220, 12, 11)}`,
  },

  rabbit: {
    name: { en: 'Rabbit', es: 'Conejo' },
    cat: 'animal',
    say: { en: 'The rabbit hops and eats carrots.', es: 'El conejo salta y come zanahorias.' },
    svg: `
<g ${O}>
  <circle class="f" fill="#ffffff" cx="284" cy="336" r="24"/>
  <ellipse class="f" fill="#fbead0" cx="158" cy="98" rx="30" ry="76" transform="rotate(-10 158 98)"/>
  <ellipse class="f" fill="#fbead0" cx="242" cy="98" rx="30" ry="76" transform="rotate(10 242 98)"/>
  <ellipse class="f" fill="#ffb3c6" cx="158" cy="102" rx="14" ry="52" transform="rotate(-10 158 102)"/>
  <ellipse class="f" fill="#ffb3c6" cx="242" cy="102" rx="14" ry="52" transform="rotate(10 242 102)"/>
  <ellipse class="f" fill="#fbead0" cx="200" cy="310" rx="80" ry="64"/>
  <ellipse class="f" fill="#ffffff" cx="200" cy="322" rx="46" ry="44"/>
  <ellipse class="f" fill="#fbead0" cx="152" cy="360" rx="36" ry="17"/>
  <ellipse class="f" fill="#fbead0" cx="248" cy="360" rx="36" ry="17"/>
  <ellipse class="f" fill="#fbead0" cx="200" cy="198" rx="92" ry="78"/>
  <path fill="#ff8fab" d="M188 206 Q200 198 212 206 Q206 220 200 222 Q194 220 188 206Z"/>
</g>
<path d="M200 222 L200 230 M184 234 Q192 244 200 232 Q208 244 216 234" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
${eyes(200, 188, 38)}${cheeks(200, 216, 64)}`,
  },

  rhea: {
    name: { en: 'Rhea', es: 'Ñandú' },
    cat: 'animal',
    say: { en: 'The rhea is a big bird that runs very fast.', es: 'El ñandú es un ave grande que corre muy rápido.' },
    svg: `
<g ${O}>
  <path class="f" fill="#8a796c" d="M112 212 C84 198 62 208 54 230 C72 234 80 244 74 262 C92 266 110 254 118 236Z"/>
  <rect class="f" fill="#e8b676" x="128" y="280" width="28" height="86" rx="12"/>
  <rect class="f" fill="#e8b676" x="182" y="280" width="28" height="86" rx="12"/>
  <ellipse class="f" fill="#e8b676" cx="148" cy="366" rx="30" ry="12"/>
  <ellipse class="f" fill="#e8b676" cx="204" cy="366" rx="30" ry="12"/>
  <path class="f" fill="#d3c7b8" d="${tube([[210, 226], [236, 196], [266, 160], [264, 100]], 46, 36)}"/>
  <path class="f" fill="#9c8b7d" d="${scallop(164, 240, 70, 11)}"/>
  <path class="f" fill="#bdae9e" d="M126 222 C164 208 204 230 200 268 C164 284 124 264 126 222Z"/>
  <path class="f" fill="#9c8b7d" d="M250 44 C246 30 254 20 264 18 C274 20 282 30 278 44Z"/>
  <circle class="f" fill="#d3c7b8" cx="264" cy="82" r="46"/>
  <path class="f" fill="#f2a93b" d="M249 90 Q264 83 279 90 Q273 110 264 110 Q255 110 249 90Z"/>
</g>
${eyes(264, 74, 22)}${cheek(232, 96)}${cheek(296, 96)}`,
  },
};
