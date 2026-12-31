// Everyday things art. Pure data: no imports. See tools/ART_STYLE.md.
const O = 'stroke="#4a3560" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"';
const n = (v) => Math.round(v * 10) / 10;

// Beach ball: segments fan out from an off-centre hub so it reads as a sphere.
const ball = (() => {
  const C = [200, 200], R = 160, H = [158, 150];
  const cols = ['#ff5a5f', '#ffd23f', '#4fb8ff', '#ff9a3c', '#5fd38a', '#b78bf0'];
  const pts = cols.map((_, i) => {
    const t = ((i * 60 - 80) * Math.PI) / 180;
    const dx = Math.cos(t), dy = Math.sin(t);
    const fx = H[0] - C[0], fy = H[1] - C[1];
    const b = fx * dx + fy * dy;
    const k = -b + Math.sqrt(b * b - (fx * fx + fy * fy - R * R));
    return [H[0] + dx * k, H[1] + dy * k];
  });
  const ctrl = (p) => {
    const m = [(H[0] + p[0]) / 2, (H[1] + p[1]) / 2];
    return [C[0] + (m[0] - C[0]) * 1.3, C[1] + (m[1] - C[1]) * 1.3];
  };
  const segs = cols.map((c, i) => {
    const a = pts[i], b = pts[(i + 1) % 6], ca = ctrl(a), cb = ctrl(b);
    return `<path class="f" fill="${c}" d="M${H[0]} ${H[1]} Q${n(ca[0])} ${n(ca[1])} ${n(a[0])} ${n(a[1])} A${R} ${R} 0 0 1 ${n(b[0])} ${n(b[1])} Q${n(cb[0])} ${n(cb[1])} ${H[0]} ${H[1]}Z"/>`;
  });
  return `<g ${O}>${segs.join('')}<circle class="f" fill="#ffffff" cx="${H[0]}" cy="${H[1]}" r="27"/></g>`;
})();

// Ice cream scoop with a wavy melted edge.
const scoop = (y, fill) =>
  `<path class="f" fill="${fill}" d="M134 ${y + 8} C130 ${y - 78} 270 ${y - 78} 266 ${y + 8} C272 ${y + 32} 242 ${y + 38} 235 ${y + 20} C228 ${y + 42} 204 ${y + 40} 200 ${y + 22} C194 ${y + 40} 172 ${y + 42} 165 ${y + 20} C158 ${y + 38} 128 ${y + 32} 134 ${y + 8}Z"/>`;

// Puffy cloud sitting on a rainbow end.
const cloud = (x) =>
  `<path class="f" fill="#ffffff" d="M${x - 52} 306 C${x - 86} 306 ${x - 88} 262 ${x - 56} 258 C${x - 58} 222 ${x - 14} 212 ${x + 2} 236 C${x + 22} 214 ${x + 62} 228 ${x + 58} 260 C${x + 88} 262 ${x + 86} 306 ${x + 54} 306Z"/>`;

const band = (R, r, fill) =>
  `<path class="f" fill="${fill}" d="M${200 - R} 280 L${200 - R} 262 A${R} ${R} 0 0 1 ${200 + R} 262 L${200 + R} 280 L${200 + r} 280 L${200 + r} 262 A${r} ${r} 0 0 0 ${200 - r} 262 L${200 - r} 280Z"/>`;

// Scalloped round tree top.
const canopy = (() => {
  const N = 9, R = 116, cx = 200, cy = 160;
  const p = [...Array(N)].map((_, i) => {
    const t = ((i * 360) / N - 90 + 20) * (Math.PI / 180);
    return [n(cx + R * Math.cos(t)), n(cy + R * Math.sin(t))];
  });
  return `M${p[0][0]} ${p[0][1]} ` + p.map((_, i) => { const q = p[(i + 1) % N]; return `A46 46 0 0 1 ${q[0]} ${q[1]}`; }).join(' ') + 'Z';
})();

const bow = (x, y, rot, fill) =>
  `<g transform="rotate(${rot} ${x} ${y})"><path class="f" fill="${fill}" d="M${x} ${y} L${x - 34} ${y - 20} L${x - 34} ${y + 20}Z"/><path class="f" fill="${fill}" d="M${x} ${y} L${x + 34} ${y - 20} L${x + 34} ${y + 20}Z"/><circle fill="#4a3560" cx="${x}" cy="${y}" r="5"/></g>`;

export default {
  apple: {
    name: { en: 'Apple', es: 'Manzana' },
    cat: 'thing',
    say: { en: 'Apples are crunchy and sweet.', es: 'Las manzanas son crujientes y dulces.' },
    svg: `
<g ${O}>
  <path class="f" fill="#8a5a3c" d="M190 150 C190 112 196 78 214 44 L234 54 C218 84 212 114 212 150Z"/>
  <path class="f" fill="#5fc56a" d="M212 100 C218 56 270 32 318 42 C314 86 264 116 212 100Z"/>
  <path fill="none" d="M226 92 C250 76 276 62 300 54"/>
  <path class="f" fill="#f0403f" d="M200 134 C170 98 76 104 70 200 C64 292 128 374 172 370 C186 369 192 362 200 362 C208 362 214 369 228 370 C272 374 336 292 330 200 C324 104 230 98 200 134Z"/>
  <path class="f" fill="#ff8f8a" d="M100 206 C98 170 118 144 146 138 C160 136 164 152 152 158 C136 166 128 184 128 206 C128 224 102 224 100 206Z"/>
  <path fill="none" d="M178 128 C190 142 210 142 222 128"/>
</g>`,
  },

  ball: {
    name: { en: 'Ball', es: 'Pelota' },
    cat: 'thing',
    say: { en: 'A ball can roll and bounce.', es: 'La pelota rueda y rebota.' },
    svg: ball,
  },

  house: {
    name: { en: 'House', es: 'Casa' },
    cat: 'thing',
    say: { en: 'A house keeps us warm and dry.', es: 'La casa nos mantiene calientitos y secos.' },
    svg: `
<g ${O}>
  <path class="f" fill="#c96a4b" d="M262 62 L306 62 L306 170 L262 170Z"/>
  <rect class="f" fill="#e08a68" x="252" y="42" width="64" height="26" rx="8"/>
  <rect class="f" fill="#ffe7a8" x="72" y="180" width="256" height="190" rx="10"/>
  <path class="f" fill="#ef4b4b" d="M200 44 L372 196 C378 204 372 214 362 214 L38 214 C28 214 22 204 28 196Z"/>
  <path class="f" fill="#9a623c" d="M168 370 L168 296 C168 252 232 252 232 296 L232 370Z"/>
  <rect class="f" fill="#9be0ff" x="94" y="246" width="56" height="60" rx="8"/>
  <rect class="f" fill="#9be0ff" x="250" y="246" width="56" height="60" rx="8"/>
  <path fill="none" d="M122 246 L122 306 M94 276 L150 276 M278 246 L278 306 M250 276 L306 276"/>
  <circle class="f" fill="#ffd23f" cx="200" cy="150" r="22"/>
</g>
<circle cx="218" cy="318" r="6" fill="#ffd23f" stroke="#4a3560" stroke-width="4"/>`,
  },

  iceCream: {
    name: { en: 'Ice cream', es: 'Helado' },
    cat: 'thing',
    say: { en: 'Ice cream is cold and yummy.', es: 'El helado es frío y rico.' },
    svg: `
<g ${O}>
  <path class="f" fill="#f4b860" d="M140 236 L260 236 L206 378 C203 384 197 384 194 378Z"/>
  <path fill="none" stroke="#c98838" stroke-width="5" d="M180 236 L220 332 M220 236 L240 284 M220 236 L180 332 M180 236 L160 284"/>
  <path fill="none" d="M140 236 L260 236 L206 378 C203 384 197 384 194 378Z"/>
  ${scoop(226, '#ff9cc4')}
  ${scoop(170, '#fff1b8')}
  ${scoop(114, '#9a6240')}
  <path fill="none" d="M202 44 C204 30 214 22 228 22"/>
  <circle class="f" fill="#ee3d4a" cx="200" cy="58" r="21"/>
</g>
<circle cx="192" cy="51" r="5" fill="#fff" opacity=".85"/>`,
  },

  kite: {
    name: { en: 'Kite', es: 'Cometa' },
    cat: 'thing',
    say: { en: 'A kite flies high in the wind.', es: 'La cometa vuela alto con el viento.' },
    svg: `
<g ${O}>
  <path fill="none" d="M168 250 C148 278 200 292 180 322 C165 346 205 360 190 384"/>
  ${bow(175, 284, 14, '#ff8fc0')}
  ${bow(185, 352, 12, '#b78bf0')}
  <g transform="rotate(18 200 150)">
    <path class="f" fill="#ff5a5f" d="M200 15 L200 125 L85 125Z"/>
    <path class="f" fill="#ffd23f" d="M200 15 L315 125 L200 125Z"/>
    <path class="f" fill="#4fb8ff" d="M85 125 L200 125 L200 255Z"/>
    <path class="f" fill="#5fd38a" d="M200 125 L315 125 L200 255Z"/>
  </g>
</g>`,
  },

  nest: {
    name: { en: 'Nest', es: 'Nido' },
    cat: 'thing',
    say: { en: 'Birds lay their eggs in a nest.', es: 'Los pájaros ponen sus huevos en el nido.' },
    svg: `
<g ${O}>
  <path class="f" fill="#5fc56a" d="M70 252 C34 246 14 208 24 166 C62 174 88 212 70 252Z"/>
  <path fill="none" d="M38 186 C48 204 58 222 64 240"/>
  <path class="f" fill="#5fc56a" d="M330 252 C366 246 386 208 376 166 C338 174 312 212 330 252Z"/>
  <path fill="none" d="M362 186 C352 204 342 222 336 240"/>
  <ellipse class="f" fill="#6b4226" cx="200" cy="232" rx="160" ry="44"/>
  <path class="f" fill="#ffd84a" d="M190 62 C184 44 196 34 204 40 C210 30 224 36 216 62Z"/>
  <circle class="f" fill="#ffd84a" cx="200" cy="122" r="64"/>
  <ellipse class="f" fill="#bfe6f7" cx="112" cy="186" rx="44" ry="56" transform="rotate(-12 112 186)"/>
  <ellipse class="f" fill="#bfe6f7" cx="288" cy="186" rx="44" ry="56" transform="rotate(12 288 186)"/>
  <ellipse class="f" fill="#d3f0fb" cx="200" cy="216" rx="42" ry="52"/>
  <path class="f" fill="#c98a4b" d="M40 228 C40 256 130 276 200 276 C270 276 360 256 360 228 C372 250 362 272 348 284 C300 306 100 306 52 284 C38 272 28 250 40 228Z"/>
  <path class="f" fill="#a8703f" d="M52 284 C100 306 300 306 348 284 C344 312 326 330 312 338 C260 354 140 354 88 338 C74 330 56 312 52 284Z"/>
  <path class="f" fill="#8a5a34" d="M88 338 C140 354 260 354 312 338 C290 366 250 376 200 376 C150 376 110 366 88 338Z"/>
  <path fill="none" stroke="#6b3f20" stroke-width="5" d="M70 258 L84 280 M112 272 L124 292 M158 281 L166 300 M242 281 L234 300 M288 272 L276 292 M330 258 L316 280 M104 322 L118 306 M150 334 L162 317 M200 338 L200 320 M250 334 L238 317 M296 322 L282 306 M160 362 L172 350 M240 362 L228 350"/>
  <path class="f" fill="#ff9a3c" d="M186 138 Q200 128 214 138 Q200 156 186 138Z"/>
</g>
<g fill="#4a3560"><ellipse cx="176" cy="114" rx="8" ry="10"/><ellipse cx="224" cy="114" rx="8" ry="10"/></g>
<g fill="#fff"><circle cx="179" cy="110" r="3.2"/><circle cx="227" cy="110" r="3.2"/></g>
<g fill="#ff8fab" opacity=".65"><circle cx="156" cy="136" r="11"/><circle cx="244" cy="136" r="11"/></g>`,
  },

  rainbow: {
    name: { en: 'Rainbow', es: 'Arcoíris' },
    cat: 'thing',
    say: { en: 'A rainbow comes out after the rain.', es: 'El arcoíris sale después de la lluvia.' },
    svg: `
<g ${O}>
  ${band(168, 144, '#f0403f')}
  ${band(144, 120, '#ff9a3c')}
  ${band(120, 96, '#ffd23f')}
  ${band(96, 72, '#5fd38a')}
  ${band(72, 48, '#4fb8ff')}
  ${band(48, 24, '#a77bea')}
  ${cloud(104)}
  ${cloud(296)}
</g>`,
  },

  tree: {
    name: { en: 'Tree', es: 'Árbol' },
    cat: 'thing',
    say: { en: 'Apples grow on apple trees.', es: 'Las manzanas crecen en los manzanos.' },
    svg: `
<g ${O}>
  <path class="f" fill="#8a5a3c" d="M176 250 L224 250 C224 320 232 352 256 380 L144 380 C168 352 176 320 176 250Z"/>
  <path class="f" fill="#58c26a" d="${canopy}"/>
  <path class="f" fill="#86dd8c" d="M120 150 C112 100 160 62 210 72 C240 78 236 106 208 110 C176 114 164 132 160 156 C156 180 124 178 120 150Z"/>
  <circle class="f" fill="#ee3d4a" cx="262" cy="118" r="20"/>
  <circle class="f" fill="#ee3d4a" cx="136" cy="222" r="20"/>
  <circle class="f" fill="#ee3d4a" cx="218" cy="188" r="20"/>
  <circle class="f" fill="#ee3d4a" cx="286" cy="208" r="20"/>
</g>`,
  },

  umbrella: {
    name: { en: 'Umbrella', es: 'Paraguas' },
    cat: 'thing',
    say: { en: 'An umbrella keeps us dry in the rain.', es: 'El paraguas nos cubre de la lluvia.' },
    svg: `
<g ${O}>
  <rect class="f" fill="#c9c3d6" x="193" y="170" width="14" height="140"/>
  <path class="f" fill="#ff8a3c" d="M190 300 L210 300 L210 336 C210 358 242 358 242 336 C242 322 262 322 262 336 C262 386 190 386 190 336Z"/>
  <rect class="f" fill="#c9c3d6" x="192" y="20" width="16" height="30" rx="8"/>
  <path class="f" fill="#ff5a8a" d="M200 40 A172 172 0 0 0 28 212 Q71 168 114 212 A86 172 0 0 1 200 40Z"/>
  <path class="f" fill="#ffd23f" d="M200 40 A86 172 0 0 0 114 212 Q157 168 200 212Z"/>
  <path class="f" fill="#ff5a8a" d="M200 40 A86 172 0 0 1 286 212 Q243 168 200 212Z"/>
  <path class="f" fill="#ffd23f" d="M200 40 A172 172 0 0 1 372 212 Q329 168 286 212 A86 172 0 0 0 200 40Z"/>
</g>`,
  },

  violin: {
    name: { en: 'Violin', es: 'Violín' },
    cat: 'thing',
    say: { en: 'A violin makes music with a bow.', es: 'El violín hace música con un arco.' },
    svg: `
<g ${O} transform="rotate(50 200 235)">
  <rect class="f" fill="#fff6dc" x="184" y="80" width="16" height="300"/>
  <path class="f" fill="#c2572b" d="M200 58 C208 54 216 58 216 66 L216 412 a8 8 0 0 1 -16 0 L200 92 L182 92 C182 76 190 64 200 58Z"/>
  <rect class="f" fill="#4a2f27" x="176" y="356" width="42" height="44" rx="8"/>
  <circle fill="#fff0c2" cx="193" cy="378" r="7"/>
</g>
<g ${O} transform="rotate(-8 200 200) translate(30 0)">
  <g fill="#4a2f27"><rect x="124" y="50" width="34" height="14" rx="6"/><rect x="182" y="50" width="34" height="14" rx="6"/><rect x="124" y="76" width="34" height="14" rx="6"/><rect x="182" y="76" width="34" height="14" rx="6"/></g>
  <path class="f" fill="#a85a24" d="M154 40 L186 40 L186 150 L154 150Z"/>
  <circle class="f" fill="#cf7a30" cx="170" cy="36" r="20"/>
  <path fill="none" stroke-width="5" d="M170 36 a7 7 0 1 1 7 7"/>
  <path class="f" fill="#d9772b" d="M170 126.6 C215.6 126.6 243 149.4 243 181.4 C243 201.9 236.1 213.3 227 220.1 C206.5 231.5 206.5 258.9 229.3 272.6 C249.8 284 261.2 302.2 261.2 327.3 C261.2 363.8 220.2 382 170 382 C119.8 382 78.8 363.8 78.8 327.3 C78.8 302.2 90.2 284 110.7 272.6 C133.5 258.9 133.5 231.5 113 220.1 C103.9 213.3 97 201.9 97 181.4 C97 149.4 124.4 126.6 170 126.6Z"/>
  <path class="f" fill="#f6a94e" d="M170 149.4 C201.9 149.4 220.2 163.1 220.2 183.6 C220.2 197.3 215.6 204.2 208.8 211 C188.2 229.2 188.2 261.2 211 279.4 C229.3 290.8 238.4 306.8 238.4 327.3 C238.4 350.1 208.8 361.5 170 361.5 C131.2 361.5 101.6 350.1 101.6 327.3 C101.6 306.8 110.7 290.8 129 279.4 C151.8 261.2 151.8 229.2 131.2 211 C124.4 204.2 119.8 197.3 119.8 183.6 C119.8 163.1 138.1 149.4 170 149.4Z"/>
  <path fill="none" stroke="#4a2f27" stroke-width="8" d="M129 288.5 C117.6 299.9 138.1 318.2 126.7 331.8 M211 288.5 C222.4 299.9 201.9 318.2 213.3 331.8"/>
  <path class="f" fill="#4a2f27" d="M159 98 L181 98 L190 250 L150 250Z"/>
  <rect class="f" fill="#fff0c2" x="143" y="284" width="54" height="16" rx="5"/>
  <path class="f" fill="#4a2f27" d="M151.8 318.2 L188.2 318.2 L182.5 370.6 C178 377.4 162 377.4 157.5 370.6Z"/>
  <ellipse class="f" fill="#6b4a3f" cx="118" cy="352" rx="27" ry="17" transform="rotate(24 118 352)"/>
</g>`,
  },
};
