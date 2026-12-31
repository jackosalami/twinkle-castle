// Art for the hygiene activities (tooth brushing + hand washing).
// Pure data: no imports. Every id is prefixed "hy-" and lives in HY_DEFS,
// which must be inlined once in the page that uses MOUTH / HANDS / PROPS.
//
// MOUTH : <g class="mouth"> ... <g class="tooth" data-tooth="u1..u6|l1..l6">
//           clean tooth, then <g class="dirty"> (fade it out to clean the tooth)
// HANDS : <g class="hands"> <g class="hand" data-hand="l|r"> ...
//           then <g class="mud" data-mud="1..8"> (fade each out to wash)
// PROPS : each drawn around its own origin (see comments below).
//         brush contains <g class="paste" opacity="0">.

export const HY_VIEWBOX = '0 0 800 520';

// ---- palette ---------------------------------------------------------------
const SK_LINE = '#8f5631'; // same skin outline as the body figure
const LIP_LINE = '#8c3038';
const GUM_LINE = '#cf5f74';
const T_LINE = '#aaa791';
const CHROME_LINE = '#5d6b7a';

// ---- helpers (strings only) --------------------------------------------------
const r1 = (n) => Math.round(n * 10) / 10;
// Small deterministic random generator so the "hand made" wobble is stable.
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// Smooth closed curve through the midpoints of a point list.
function smooth(pts) {
  const n = pts.length;
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const m0 = mid(pts[n - 1], pts[0]);
  let d = `M${r1(m0[0])} ${r1(m0[1])}`;
  for (let i = 0; i < n; i++) {
    const m = mid(pts[i], pts[(i + 1) % n]);
    d += ` Q${r1(pts[i][0])} ${r1(pts[i][1])} ${r1(m[0])} ${r1(m[1])}`;
  }
  return d + ' Z';
}
// Irregular soft blob that stays inside the rx/ry ellipse.
function blob(cx, cy, rx, ry, seed, n = 9, jit = 0.3) {
  const R = rng(seed);
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + (R() - 0.5) * 0.3;
    const k = (1 - jit + R() * jit) * 1.12;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return smooth(pts);
}

// Lips: outer silhouette and the mouth opening (the lip ring is drawn last).
const LIP_OUT = 'M146 240 C158 152 232 84 318 78 C352 76 382 78 400 88 C418 78 448 76 482 78 C568 84 642 152 654 240 C658 372 606 468 506 477 C450 482 350 482 294 477 C194 468 142 372 146 240 Z';
const LIP_IN = 'M164 240 C166 172 198 130 272 122 C340 114 460 114 528 122 C602 130 634 172 636 240 C642 356 622 432 524 438 C460 443 340 443 276 438 C178 432 158 356 164 240 Z';

// ---- defs --------------------------------------------------------------------
export const HY_DEFS = `<defs>
  <clipPath id="hy-mouthclip"><path d="${LIP_OUT}"/></clipPath>
  <radialGradient id="hy-skin" gradientUnits="userSpaceOnUse" cx="400" cy="250" r="300">
    <stop offset="0" stop-color="#e0a87d"/><stop offset="0.7" stop-color="#d0946a"/><stop offset="1" stop-color="#b87a4a"/>
  </radialGradient>
  <linearGradient id="hy-lip" gradientUnits="userSpaceOnUse" x1="0" y1="76" x2="0" y2="480">
    <stop offset="0" stop-color="#ef9a90"/><stop offset="0.1" stop-color="#de7472"/><stop offset="0.5" stop-color="#c9595f"/><stop offset="0.9" stop-color="#ea8d86"/><stop offset="1" stop-color="#cf6266"/>
  </linearGradient>
  <radialGradient id="hy-inside" gradientUnits="userSpaceOnUse" cx="400" cy="270" r="250">
    <stop offset="0" stop-color="#5a1426"/><stop offset="0.5" stop-color="#7d2236"/><stop offset="1" stop-color="#9c3146"/>
  </radialGradient>
  <linearGradient id="hy-gum" gradientUnits="userSpaceOnUse" x1="0" y1="100" x2="0" y2="185">
    <stop offset="0" stop-color="#e2607a"/><stop offset="0.5" stop-color="#f58fa2"/><stop offset="1" stop-color="#ffa9b7"/>
  </linearGradient>
  <linearGradient id="hy-gum2" gradientUnits="userSpaceOnUse" x1="0" y1="380" x2="0" y2="455">
    <stop offset="0" stop-color="#ffa9b7"/><stop offset="0.5" stop-color="#f58fa2"/><stop offset="1" stop-color="#e2607a"/>
  </linearGradient>
  <radialGradient id="hy-tongue" gradientUnits="userSpaceOnUse" cx="400" cy="330" r="150">
    <stop offset="0" stop-color="#ff9fb0"/><stop offset="0.6" stop-color="#f47d95"/><stop offset="1" stop-color="#dc5f7c"/>
  </radialGradient>
  <radialGradient id="hy-tooth" cx="0.42" cy="0.45" r="0.75">
    <stop offset="0" stop-color="#ffffff"/><stop offset="0.55" stop-color="#fbfaf2"/><stop offset="1" stop-color="#dfddc9"/>
  </radialGradient>
  <radialGradient id="hy-plaque" cx="0.5" cy="0.5" r="0.75">
    <stop offset="0" stop-color="#f0d264"/><stop offset="0.6" stop-color="#e3bb45"/><stop offset="1" stop-color="#c79a2c"/>
  </radialGradient>
  <linearGradient id="hy-finger" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#c08250"/><stop offset="0.3" stop-color="#e4b18a"/><stop offset="0.65" stop-color="#dfa880"/><stop offset="1" stop-color="#bf804e"/>
  </linearGradient>
  <linearGradient id="hy-palm" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#dba57c" stop-opacity="0"/><stop offset="0.15" stop-color="#dfaa82"/><stop offset="0.5" stop-color="#e8b78f"/><stop offset="0.8" stop-color="#d9a076"/><stop offset="1" stop-color="#c98b5e"/>
  </linearGradient>
  <radialGradient id="hy-glow" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="#fbe0c6" stop-opacity="0.7"/><stop offset="1" stop-color="#fbe0c6" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="hy-shade" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="#7a4222" stop-opacity="0.4"/><stop offset="1" stop-color="#7a4222" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="hy-mud" cx="0.45" cy="0.4" r="0.65">
    <stop offset="0" stop-color="#8a5a30"/><stop offset="0.6" stop-color="#6e4424"/><stop offset="1" stop-color="#553218"/>
  </radialGradient>
  <linearGradient id="hy-brush" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#7ff0e6"/><stop offset="0.4" stop-color="#2fd0c8"/><stop offset="1" stop-color="#109c9c"/>
  </linearGradient>
  <linearGradient id="hy-bristle" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#ffffff"/><stop offset="0.7" stop-color="#eef5fa"/><stop offset="1" stop-color="#c9d9e6"/>
  </linearGradient>
  <linearGradient id="hy-tube" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#d5e3ec"/><stop offset="0.25" stop-color="#ffffff"/><stop offset="0.7" stop-color="#f4f9fc"/><stop offset="1" stop-color="#c3d3de"/>
  </linearGradient>
  <linearGradient id="hy-cap" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#2567c4"/><stop offset="0.3" stop-color="#5a9df0"/><stop offset="0.7" stop-color="#3b82e0"/><stop offset="1" stop-color="#1f56a8"/>
  </linearGradient>
  <linearGradient id="hy-mint" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#37bfa0"/><stop offset="0.3" stop-color="#7fe8cc"/><stop offset="0.7" stop-color="#57d6b6"/><stop offset="1" stop-color="#2aa98c"/>
  </linearGradient>
  <linearGradient id="hy-glass" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#bfe3f7" stop-opacity="0.75"/><stop offset="0.25" stop-color="#ffffff" stop-opacity="0.55"/><stop offset="0.75" stop-color="#e3f3fc" stop-opacity="0.4"/><stop offset="1" stop-color="#a9d5f0" stop-opacity="0.75"/>
  </linearGradient>
  <linearGradient id="hy-water" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#6cc4f5" stop-opacity="0.8"/><stop offset="1" stop-color="#2f8fe0" stop-opacity="0.85"/>
  </linearGradient>
  <linearGradient id="hy-chrome" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#f7fbfe"/><stop offset="0.35" stop-color="#cfdae4"/><stop offset="0.6" stop-color="#9eacba"/><stop offset="1" stop-color="#c9d5df"/>
  </linearGradient>
  <linearGradient id="hy-chromeh" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#a9b6c3"/><stop offset="0.3" stop-color="#f7fbfe"/><stop offset="0.65" stop-color="#c5d0da"/><stop offset="1" stop-color="#8e9cab"/>
  </linearGradient>
  <linearGradient id="hy-soap" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#ffc3da"/><stop offset="1" stop-color="#ff8fb8"/>
  </linearGradient>
  <linearGradient id="hy-towel" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#3fb9ae"/><stop offset="0.3" stop-color="#7fe0d4"/><stop offset="0.7" stop-color="#63d2c5"/><stop offset="1" stop-color="#37ab a0"/>
  </linearGradient>
  <linearGradient id="hy-towelshade" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#136e68" stop-opacity="0.45"/><stop offset="1" stop-color="#136e68" stop-opacity="0"/>
  </linearGradient>
  <radialGradient id="hy-bubble" cx="0.4" cy="0.38" r="0.65">
    <stop offset="0" stop-color="#ffffff" stop-opacity="0.15"/><stop offset="0.7" stop-color="#d8f1ff" stop-opacity="0.35"/><stop offset="1" stop-color="#8fd3f7" stop-opacity="0.8"/>
  </radialGradient>
  <radialGradient id="hy-spark" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="#ffffff"/><stop offset="0.45" stop-color="#fff6c4"/><stop offset="1" stop-color="#ffcf3f"/>
  </radialGradient>
  <radialGradient id="hy-germ1" cx="0.4" cy="0.35" r="0.75">
    <stop offset="0" stop-color="#d6f76a"/><stop offset="0.6" stop-color="#a3dc2c"/><stop offset="1" stop-color="#76b51b"/>
  </radialGradient>
  <radialGradient id="hy-germ2" cx="0.4" cy="0.35" r="0.75">
    <stop offset="0" stop-color="#d9a8ff"/><stop offset="0.6" stop-color="#a964e8"/><stop offset="1" stop-color="#7c3cc0"/>
  </radialGradient>
  <radialGradient id="hy-germ3" cx="0.4" cy="0.35" r="0.75">
    <stop offset="0" stop-color="#8ff2e6"/><stop offset="0.6" stop-color="#2cc7bd"/><stop offset="1" stop-color="#14968f"/>
  </radialGradient>
  <radialGradient id="hy-germ4" cx="0.4" cy="0.35" r="0.75">
    <stop offset="0" stop-color="#ffd27a"/><stop offset="0.6" stop-color="#ff9a2e"/><stop offset="1" stop-color="#e86f10"/>
  </radialGradient>
</defs>`.replace('#37ab a0', '#37aba0');

// =============================================================================
// MOUTH
// =============================================================================
function toothPath(cx, y0, w, h, d) {
  const b = w / 2;
  const a = w * 0.4;
  const y = (t) => r1(y0 + d * t * h);
  const x = (k) => r1(cx + k);
  return `M${x(-a)} ${y(0.02)} C${x(-b)} ${y(0.2)} ${x(-b)} ${y(0.45)} ${x(-b)} ${y(0.66)} C${x(-b)} ${y(0.9)} ${x(-b * 0.74)} ${y(1)} ${x(-b * 0.34)} ${y(1)} L${x(b * 0.34)} ${y(1)} C${x(b * 0.74)} ${y(1)} ${x(b)} ${y(0.9)} ${x(b)} ${y(0.66)} C${x(b)} ${y(0.45)} ${x(b)} ${y(0.2)} ${x(a)} ${y(0.02)} Q${x(0)} ${y(-0.05)} ${x(-a)} ${y(0.02)} Z`;
}

const SPECK = ['#a67a26', '#8f9440', '#b0802c', '#9a8a36'];
function tooth(id, cx, y0, w, h, d, seed) {
  const R = rng(seed);
  const y = (t) => y0 + d * t * h;
  const p = toothPath(cx, y0, w, h, d);
  let specks = '';
  const n = 2 + (seed % 2);
  for (let i = 0; i < n; i++) {
    const sx = cx + (i - (n - 1) / 2) * w * 0.3 + (R() - 0.5) * w * 0.12;
    const sy = y(0.36 + R() * 0.42);
    const sr = 4.6 + R() * 2.8;
    specks += `<path d="${blob(sx, sy, sr * 1.25, sr, seed * 7 + i, 7, 0.3)}" fill="${SPECK[(seed + i) % SPECK.length]}" opacity="0.8"/>`;
  }
  return `<g class="tooth" data-tooth="${id}">
    <path d="${p}" fill="url(#hy-tooth)" stroke="${T_LINE}" stroke-width="2.2" stroke-linejoin="round"/>
    <ellipse cx="${r1(cx)}" cy="${r1(y(0.1))}" rx="${r1(w * 0.3)}" ry="${r1(h * 0.07)}" fill="#cfcbb0" opacity="0.35"/>
    <path d="M${r1(cx - w * 0.27)} ${r1(y(0.3))} C${r1(cx - w * 0.31)} ${r1(y(0.45))} ${r1(cx - w * 0.31)} ${r1(y(0.6))} ${r1(cx - w * 0.25)} ${r1(y(0.74))}" fill="none" stroke="#ffffff" stroke-width="${r1(w * 0.11)}" stroke-linecap="round"/>
    <circle cx="${r1(cx - w * 0.2)}" cy="${r1(y(0.86))}" r="${r1(w * 0.045)}" fill="#ffffff"/>
    <g class="dirty">
      <path d="${p}" fill="url(#hy-plaque)" opacity="0.86" stroke="#a88428" stroke-width="2.2" stroke-linejoin="round"/>
      <ellipse cx="${r1(cx)}" cy="${r1(y(0.13))}" rx="${r1(w * 0.33)}" ry="${r1(h * 0.09)}" fill="#b98a26" opacity="0.5"/>
      <path d="M${r1(cx - w * 0.27)} ${r1(y(0.34))} C${r1(cx - w * 0.3)} ${r1(y(0.45))} ${r1(cx - w * 0.3)} ${r1(y(0.55))} ${r1(cx - w * 0.26)} ${r1(y(0.66))}" fill="none" stroke="#fff3b8" stroke-opacity="0.45" stroke-width="${r1(w * 0.07)}" stroke-linecap="round"/>
      ${specks}
    </g>
  </g>`;
}

const U_W = [63, 66, 70, 70, 66, 63];
const U_H = [74, 80, 85, 85, 80, 74];
const U_Y = [168, 153, 146, 146, 153, 168];
const L_W = [63, 65, 66, 66, 65, 63];
const L_H = [72, 75, 77, 77, 75, 72];
const L_Y = [398, 412, 418, 418, 412, 398];
const GAP = 4;
function row(ws) {
  const total = ws.reduce((a, b) => a + b, 0) + GAP * (ws.length - 1);
  let x = 400 - total / 2;
  return ws.map((w) => {
    const cx = x + w / 2;
    x += w + GAP;
    return cx;
  });
}
const U_X = row(U_W);
const L_X = row(L_W);

// Gum band with a scalloped edge: dips into every gap between two teeth.
function gum(xs, ws, ys, d, yEdge) {
  const pts = [];
  const far = d > 0 ? 60 : 500; // hidden under the lips
  pts.push([140, yEdge], [140, far], [660, far], [660, yEdge]);
  const n = xs.length;
  pts.push([xs[n - 1] + ws[n - 1] / 2 + 10, ys[n - 1] + d * 14]);
  for (let i = n - 1; i >= 0; i--) {
    pts.push([xs[i], ys[i] - d * 2]);
    if (i > 0) {
      const gx = (xs[i] - ws[i] / 2 + xs[i - 1] + ws[i - 1] / 2) / 2;
      const gy = d > 0 ? Math.max(ys[i], ys[i - 1]) + 26 : Math.min(ys[i], ys[i - 1]) - 26;
      pts.push([gx, gy]);
    }
  }
  pts.push([xs[0] - ws[0] / 2 - 10, ys[0] + d * 14]);
  return smooth(pts);
}


export const MOUTH = `<g class="mouth">
  <g clip-path="url(#hy-mouthclip)">
    <path d="${LIP_OUT}" fill="url(#hy-inside)"/>
    <ellipse cx="400" cy="268" rx="150" ry="56" fill="#3d0c1a" opacity="0.45"/>
    <path d="M258 440 C240 340 314 292 400 292 C486 292 560 340 542 440 Z" fill="url(#hy-tongue)" stroke="#c24e6c" stroke-width="2.4"/>
    <path d="M400 306 C396 332 398 352 400 366" fill="none" stroke="#c24e6c" stroke-opacity="0.55" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="350" cy="318" rx="34" ry="11" fill="#ffd0d8" opacity="0.5" transform="rotate(-14 350 318)"/>
    <path d="${gum(U_X, U_W, U_Y, 1, 158)}" fill="url(#hy-gum)" stroke="${GUM_LINE}" stroke-width="2"/>
    <path d="${gum(L_X, L_W, L_Y, -1, 404)}" fill="url(#hy-gum2)" stroke="${GUM_LINE}" stroke-width="2"/>
  </g>
  ${U_X.map((cx, i) => tooth('u' + (i + 1), cx, U_Y[i], U_W[i], U_H[i], 1, 11 + i)).join('\n  ')}
  ${L_X.map((cx, i) => tooth('l' + (i + 1), cx, L_Y[i], L_W[i], L_H[i], -1, 31 + i)).join('\n  ')}
  <path d="${LIP_OUT} ${LIP_IN}" fill="url(#hy-lip)" fill-rule="evenodd" stroke="${LIP_LINE}" stroke-width="2.8" stroke-linejoin="round"/>
  <path d="M400 88 C398 97 398 106 400 116" fill="none" stroke="${LIP_LINE}" stroke-opacity="0.35" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M262 100 C300 90 346 88 382 97" fill="none" stroke="#ffe0d8" stroke-opacity="0.6" stroke-width="6" stroke-linecap="round"/>
  <path d="M418 97 C454 88 500 90 538 100" fill="none" stroke="#ffe0d8" stroke-opacity="0.6" stroke-width="6" stroke-linecap="round"/>
  <path d="M318 462 C370 469 430 469 482 462" fill="none" stroke="#ffe8e0" stroke-opacity="0.7" stroke-width="7" stroke-linecap="round"/>
  <path d="M141 220 C133 234 133 248 141 262" fill="none" stroke="${SK_LINE}" stroke-opacity="0.7" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M659 220 C667 234 667 248 659 262" fill="none" stroke="${SK_LINE}" stroke-opacity="0.7" stroke-width="2.6" stroke-linecap="round"/>
</g>`;

// =============================================================================
// HANDS
// =============================================================================
// One hand in local space: centre line x = 0, thumb on +x, fingers up.
// [baseX, baseY, angle, length, width]
const FINGERS = [
  [-66, 318, -13, 92, 35],
  [-25, 310, -5, 124, 38],
  [17, 308, 2.5, 138, 39],
  [58, 314, 11.5, 118, 38],
];
const THUMB = [70, 416, 33, 100, 39];
const PALM = 'M-83 296 L-83 322 C-88 372 -84 432 -54 474 L-50 534 L50 534 L52 478 C86 462 104 436 99 404 C96 380 84 350 78 320 L77 296 Z';
const fingerRect = ([bx, by, a, len, w], extra) =>
  `<rect x="${-w / 2}" y="${-len}" width="${w}" height="${len + 34}" rx="${w / 2}" transform="translate(${bx} ${by}) rotate(${a})" ${extra}/>`;
const fingerMarks = ([bx, by, a, len, w], joints) =>
  `<g transform="translate(${bx} ${by}) rotate(${a})">
    <ellipse cx="0" cy="${r1(-len + w * 0.62)}" rx="${r1(w * 0.27)}" ry="${r1(w * 0.36)}" fill="#f8d8ba" opacity="0.55"/>
    ${joints.map((t) => `<path d="M${r1(-w * 0.3)} ${r1(-len * t)} q${r1(w * 0.3)} 4.5 ${r1(w * 0.6)} 0" fill="none" stroke="${SK_LINE}" stroke-opacity="0.45" stroke-width="2" stroke-linecap="round"/>`).join('')}
  </g>`;
const ALL_FINGERS = [...FINGERS, THUMB];
const HAND = `
  <g fill="${SK_LINE}" stroke="${SK_LINE}" stroke-width="5.4" stroke-linejoin="round">
    ${ALL_FINGERS.map((f) => fingerRect(f, '')).join('')}
    <path d="${PALM}"/>
  </g>
  <path d="${PALM}" fill="#d9a279"/>
  ${ALL_FINGERS.map((f) => fingerRect(f, 'fill="url(#hy-finger)"')).join('')}
  <path d="${PALM}" fill="url(#hy-palm)"/>
  <ellipse cx="58" cy="412" rx="34" ry="46" fill="url(#hy-glow)" transform="rotate(24 58 412)"/>
  <ellipse cx="-34" cy="354" rx="42" ry="20" fill="url(#hy-glow)" opacity="0.7"/>
  <ellipse cx="-44" cy="430" rx="26" ry="36" fill="url(#hy-glow)" opacity="0.6" transform="rotate(-18 -44 430)"/>
  <ellipse cx="0" cy="526" rx="60" ry="16" fill="url(#hy-shade)" opacity="0.6"/>
  ${FINGERS.map((f) => fingerMarks(f, [0.04, 0.38, 0.68])).join('')}
  ${fingerMarks(THUMB, [0.5])}
  <g fill="none" stroke="${SK_LINE}" stroke-linecap="round">
    <path d="M-76 368 C-44 350 8 344 64 362" stroke-opacity="0.42" stroke-width="2.4"/>
    <path d="M-73 400 C-38 382 4 378 42 374" stroke-opacity="0.38" stroke-width="2.2"/>
    <path d="M70 352 C32 372 18 420 30 468" stroke-opacity="0.45" stroke-width="2.4"/>
    <path d="M-44 484 C-14 491 14 491 46 484" stroke-opacity="0.4" stroke-width="2.2"/>
    <path d="M-46 304 L-45 318 M-4 300 L-4 314 M38 301 L37 315" stroke-opacity="0.5" stroke-width="2.2"/>
  </g>`;

const HAND_LX = 251; // local x = 0 for the left hand; right hand is its mirror
function mud(n, cx, cy, rx, ry, seed) {
  const R = rng(seed * 13 + 5);
  let specks = '';
  for (let i = 0; i < 4; i++) {
    const a = R() * Math.PI * 2;
    const k = 0.82 + R() * 0.2;
    specks += `<circle cx="${r1(cx + Math.cos(a) * rx * k)}" cy="${r1(cy + Math.sin(a) * ry * k)}" r="${r1(2.2 + R() * 2.4)}" fill="#5e3a1d" opacity="0.85"/>`;
  }
  return `<g class="mud" data-mud="${n}">
    <path d="${blob(cx, cy, rx, ry, seed, 10, 0.26)}" fill="#7a4e28" opacity="0.4"/>
    <path d="${blob(cx, cy, rx * 0.84, ry * 0.84, seed + 50, 9, 0.3)}" fill="url(#hy-mud)" opacity="0.94"/>
    <path d="${blob(cx + rx * 0.14, cy + ry * 0.16, rx * 0.42, ry * 0.4, seed + 90, 7, 0.34)}" fill="#472a13" opacity="0.5"/>
    <path d="M${r1(cx - rx * 0.42)} ${r1(cy - ry * 0.26)} q${r1(rx * 0.16)} ${r1(-ry * 0.24)} ${r1(rx * 0.42)} ${r1(-ry * 0.24)}" fill="none" stroke="#b98a5c" stroke-opacity="0.7" stroke-width="3.4" stroke-linecap="round"/>
    ${specks}
  </g>`;
}
const RX = 800 - HAND_LX;
const MUD = [
  mud(1, HAND_LX - 16, 410, 40, 34, 3),
  mud(2, HAND_LX + 36, 238, 33, 28, 8),
  mud(3, HAND_LX + 86, 392, 28, 30, 12),
  mud(4, HAND_LX - 62, 284, 28, 30, 17),
  mud(5, RX + 22, 382, 38, 30, 23),
  mud(6, RX + 4, 226, 30, 32, 29),
  mud(7, RX - 96, 372, 27, 28, 34),
  mud(8, RX + 28, 452, 36, 27, 41),
].join('\n  ');

export const HANDS = `<g class="hands">
  <g class="hand" data-hand="l"><g transform="translate(${HAND_LX} 0)">${HAND}</g></g>
  <g class="hand" data-hand="r"><g transform="translate(${RX} 0) scale(-1 1)">${HAND}</g></g>
  ${MUD}
</g>`;

// =============================================================================
// PROPS
// =============================================================================
// ---- toothbrush: bristle head centred on (0,0), handle goes down-right -----
const tuft = (x) => `<rect x="${x - 6.9}" y="-25" width="13.8" height="34" rx="4" fill="url(#hy-bristle)" stroke="#9db3c6" stroke-width="1.6"/><path d="M${x - 2.4} -20 v20 M${x + 2.4} -20 v20" stroke="#c5d5e2" stroke-width="1" stroke-linecap="round"/>`;
const BRUSH = `<g transform="rotate(35)">
  <path d="M-40 14 C-40 6 -34 5 -28 5 L30 5 C44 5 58 8 76 10 C120 13 160 2 204 2 C236 2 262 6 262 19 C262 32 236 36 204 36 C160 36 120 26 76 26 C56 26 44 27 30 27 L-28 27 C-36 27 -40 24 -40 14 Z" fill="url(#hy-brush)" stroke="#0b7f82" stroke-width="2.6" stroke-linejoin="round"/>
  <path d="M-30 10 L30 10 C50 10 62 13 80 14 C120 16 160 7 204 7 C224 7 242 9 250 13" fill="none" stroke="#d6fffb" stroke-opacity="0.75" stroke-width="3.4" stroke-linecap="round"/>
  <g fill="#fff7c9" stroke="#e0b93c" stroke-width="1.4">
    <rect x="150" y="9" width="9" height="20" rx="4.5"/><rect x="168" y="8" width="9" height="22" rx="4.5"/><rect x="186" y="8" width="9" height="22" rx="4.5"/>
  </g>
  ${[-27.6, -13.8, 0, 13.8, 27.6].map(tuft).join('')}
  <rect x="-20.7" y="-25" width="13.8" height="11" rx="4" fill="#9fece4" opacity="0.85"/>
  <rect x="6.9" y="-25" width="13.8" height="11" rx="4" fill="#9fece4" opacity="0.85"/>
  <g class="paste" opacity="0">
    <path d="M-32 -27 C-36 -42 -18 -44 -8 -38 C0 -46 16 -46 22 -38 C30 -46 42 -36 34 -28 C38 -24 34 -21 28 -22 L-28 -22 C-34 -21 -36 -25 -32 -27 Z" fill="#ffffff" stroke="#8fb8dc" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M-27 -27 C-28 -36 -18 -38 -11 -33" fill="none" stroke="#3b9bf0" stroke-width="4" stroke-linecap="round"/>
    <path d="M-4 -28 C-2 -38 12 -40 18 -32" fill="none" stroke="#3b9bf0" stroke-width="4" stroke-linecap="round"/>
    <path d="M24 -28 C26 -34 32 -36 33 -32" fill="none" stroke="#3b9bf0" stroke-width="4" stroke-linecap="round"/>
  </g>
</g>`;

// ---- toothpaste tube: 110 x 210, cap on top ---------------------------------
const TOOTH_ICON = 'M-12 -8 C-12 -17 -4 -16 0 -13 C4 -16 12 -17 12 -8 C12 0 9 4 8 12 C7 17 4 16 3 9 C2 5 -2 5 -3 9 C-4 16 -7 17 -8 12 C-9 4 -12 0 -12 -8 Z';
const TUBE = `<g>
  <path d="M-48 -48 C-48 -58 -30 -64 -22 -70 L22 -70 C30 -64 48 -58 48 -48 L55 92 L-55 92 Z" fill="url(#hy-tube)" stroke="#7d97ab" stroke-width="2.6" stroke-linejoin="round"/>
  <path d="M-49.4 -20 C-20 -34 20 -6 49.4 -20 L52.6 44 C22 58 -22 30 -52.6 44 Z" fill="url(#hy-mint)"/>
  <path d="M-52.8 50 C-22 36 22 64 52.8 50 L53.4 62 C22 76 -22 48 -53.4 62 Z" fill="#3b82e0"/>
  <circle cx="0" cy="12" r="25" fill="#ffffff" stroke="#2aa98c" stroke-width="2.4"/>
  <path d="${TOOTH_ICON}" transform="translate(0 12) scale(1.25)" fill="#ffffff" stroke="#3b82e0" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M-6 3 q3 -4 7 -3" fill="none" stroke="#9cc6f5" stroke-width="2" stroke-linecap="round"/>
  <rect x="-56" y="90" width="112" height="15" rx="4" fill="#c9d8e3" stroke="#7d97ab" stroke-width="2.4"/>
  <path d="M-40 93 v9 M-24 93 v9 M-8 93 v9 M8 93 v9 M24 93 v9 M40 93 v9" stroke="#8fa6b8" stroke-width="2" stroke-linecap="round"/>
  <rect x="-20" y="-105" width="40" height="36" rx="6" fill="url(#hy-cap)" stroke="#1a4a94" stroke-width="2.6"/>
  <path d="M-10 -99 v24 M0 -99 v24 M10 -99 v24" stroke="#1a4a94" stroke-opacity="0.5" stroke-width="2" stroke-linecap="round"/>
  <path d="M-36 -44 C-37 -20 -40 40 -43 82" fill="none" stroke="#ffffff" stroke-opacity="0.8" stroke-width="5" stroke-linecap="round"/>
</g>`;

// ---- cup of water: 120 x 140 -----------------------------------------------
const CUP = `<g>
  <path d="M-58 -62 L-46 62 C-46 72 46 72 46 62 L58 -62 Z" fill="url(#hy-glass)"/>
  <path d="M-54.4 -24 L-46.4 58 C-46 67 46 67 46.4 58 L54.4 -24 C54 -15 -54 -15 -54.4 -24 Z" fill="url(#hy-water)"/>
  <ellipse cx="0" cy="-24" rx="54.4" ry="9" fill="#a9defc" stroke="#4aa5e8" stroke-width="1.8"/>
  <path d="M-30 -25 q10 -4 22 -2" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M-58 -62 L-46 62 C-46 72 46 72 46 62 L58 -62" fill="none" stroke="#5f9fcc" stroke-width="2.6" stroke-linejoin="round"/>
  <ellipse cx="0" cy="-62" rx="58" ry="8" fill="#ffffff" fill-opacity="0.35" stroke="#5f9fcc" stroke-width="2.6"/>
  <path d="M-42 -40 L-34 44" fill="none" stroke="#ffffff" stroke-opacity="0.85" stroke-width="6" stroke-linecap="round"/>
  <circle cx="18" cy="14" r="4" fill="#ffffff" opacity="0.6"/><circle cx="28" cy="34" r="2.6" fill="#ffffff" opacity="0.6"/>
</g>`;

// ---- faucet: spout opening at (0,0), water falls down from there ------------
const FAUCET = `<g>
  <rect x="170" y="-128" width="18" height="86" rx="8" fill="url(#hy-chromeh)" stroke="${CHROME_LINE}" stroke-width="2.6"/>
  <rect x="140" y="-104" width="34" height="38" fill="url(#hy-chrome)" stroke="${CHROME_LINE}" stroke-width="2.6"/>
  <path d="M112 -85 L44 -85 Q0 -85 0 -44 L0 -10" fill="none" stroke="${CHROME_LINE}" stroke-width="41" stroke-linejoin="round"/>
  <path d="M112 -85 L44 -85 Q0 -85 0 -44 L0 -10" fill="none" stroke="#b4c1ce" stroke-width="35.6" stroke-linejoin="round"/>
  <path d="M112 -76 L46 -76 Q10 -76 10 -44 L10 -12" fill="none" stroke="#93a2b2" stroke-width="12" stroke-linejoin="round" opacity="0.7"/>
  <path d="M112 -93 L42 -93 Q-8 -93 -8 -44 L-8 -14" fill="none" stroke="#f7fbfe" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="-23" y="-17" width="46" height="17" rx="6" fill="url(#hy-chromeh)" stroke="${CHROME_LINE}" stroke-width="2.6"/>
  <rect x="96" y="-116" width="52" height="64" rx="12" fill="url(#hy-chromeh)" stroke="${CHROME_LINE}" stroke-width="2.6"/>
  <rect x="112" y="-128" width="20" height="14" fill="url(#hy-chromeh)" stroke="${CHROME_LINE}" stroke-width="2.6"/>
  <rect x="84" y="-144" width="76" height="20" rx="10" fill="url(#hy-chrome)" stroke="${CHROME_LINE}" stroke-width="2.6"/>
  <circle cx="122" cy="-134" r="7" fill="#4aa5e8" stroke="#1f6fb8" stroke-width="2"/>
  <path d="M92 -138 h18 M134 -138 h18" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
  <path d="M104 -104 v38" stroke="#ffffff" stroke-opacity="0.8" stroke-width="5" stroke-linecap="round"/>
</g>`;

// ---- soap bar: 150 x 95 ------------------------------------------------------
const bub = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#hy-bubble)" stroke="#7cc6ef" stroke-width="1.6"/><path d="M${r1(x - r * 0.55)} ${r1(y - r * 0.15)} A${r1(r * 0.6)} ${r1(r * 0.6)} 0 0 1 ${r1(x - r * 0.05)} ${r1(y - r * 0.6)}" fill="none" stroke="#ffffff" stroke-width="${r1(Math.max(1.6, r * 0.2))}" stroke-linecap="round"/>`;
const SOAP = `<g>
  <rect x="-74" y="-26" width="148" height="72" rx="26" fill="#e7669a" stroke="#c2477c" stroke-width="2.6"/>
  <rect x="-74" y="-40" width="148" height="72" rx="26" fill="url(#hy-soap)" stroke="#c2477c" stroke-width="2.6"/>
  <rect x="-50" y="-24" width="100" height="40" rx="18" fill="none" stroke="#f277a6" stroke-width="3"/>
  <path d="M-56 -22 C-50 -30 -36 -33 -20 -33" fill="none" stroke="#ffffff" stroke-opacity="0.85" stroke-width="5" stroke-linecap="round"/>
  ${bub(38, -34, 13)}${bub(56, -18, 8)}${bub(22, -44, 6)}
</g>`;

// ---- towel: 150 x 200, hanging over a rail -----------------------------------
const TOWEL = `<g>
  <rect x="-75" y="-100" width="150" height="10" rx="5" fill="url(#hy-chrome)" stroke="${CHROME_LINE}" stroke-width="2.4"/>
  <path d="M-54 -96 L58 -96 L60 84 C44 92 28 80 12 84 C-8 90 -34 80 -56 88 Z" fill="#43b5aa" stroke="#167a72" stroke-width="2.6" stroke-linejoin="round"/>
  <path d="M-53.8 62 L58.4 62 L58.5 72 L-54 72 Z" fill="#ffffff" opacity="0.75"/>
  <path d="M-53.4 36 L58.2 36 L58.4 60 L-53.8 60 Z" fill="url(#hy-towelshade)" opacity="0.8"/>
  <path d="M-62 -97 C-62 -102 -58 -103 -54 -103 L52 -103 C56 -103 58 -101 58 -97 L61 38 C40 46 20 34 0 38 C-22 43 -44 34 -65 42 Z" fill="url(#hy-towel)" stroke="#167a72" stroke-width="2.6" stroke-linejoin="round"/>
  <path d="M-60.6 -96 L56.8 -96 L57.3 -70 L-61.1 -70 Z" fill="url(#hy-towelshade)"/>
  <path d="M-62.4 -12 L58.5 -12 L58.7 -1 L-62.7 -1 Z" fill="#ffffff" opacity="0.92"/>
  <path d="M-62.8 4 L58.8 4 L59 12 L-63 12 Z" fill="#ff8f7a" opacity="0.95"/>
  <path d="M-63.1 17 L59.1 17 L59.3 28 L-63.3 28 Z" fill="#ffffff" opacity="0.92"/>
  <path d="M-30 -64 C-32 -30 -30 0 -32 36 M22 -64 C24 -30 22 0 24 34" fill="none" stroke="#167a72" stroke-opacity="0.22" stroke-width="3" stroke-linecap="round"/>
  <path d="M-52 -62 C-53 -44 -52 -30 -53 -20" fill="none" stroke="#ffffff" stroke-opacity="0.55" stroke-width="5" stroke-linecap="round"/>
</g>`;

// ---- bubble (r 16) and sparkle (44 across) -----------------------------------
const BUBBLE = `<g>
  <circle cx="0" cy="0" r="15" fill="url(#hy-bubble)" stroke="#6fc0ee" stroke-width="1.8"/>
  <path d="M-9.5 -2.5 A10 10 0 0 1 -1.5 -10" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
  <circle cx="6.5" cy="7" r="1.8" fill="#ffffff" opacity="0.8"/>
</g>`;
const SPARKLE = `<g>
  <path d="M0 -22 Q3.4 -3.4 22 0 Q3.4 3.4 0 22 Q-3.4 3.4 -22 0 Q-3.4 -3.4 0 -22 Z" fill="url(#hy-spark)" stroke="#f0b429" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M0 -11 Q1.6 -1.6 11 0 Q1.6 1.6 0 11 Q-1.6 1.6 -11 0 Q-1.6 -1.6 0 -11 Z" fill="#ffffff"/>
</g>`;

// ---- germs: four friendly rascals, each about 58 across ----------------------
const eye = (x, y, r, px = 1.2, py = 0.8, line = '#2a2a2a') =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff" stroke="${line}" stroke-width="1.3"/><circle cx="${r1(x + px)}" cy="${r1(y + py)}" r="${r1(r * 0.5)}" fill="#1f1a1a"/><circle cx="${r1(x + px - r * 0.2)}" cy="${r1(y + py - r * 0.22)}" r="${r1(r * 0.18)}" fill="#ffffff"/>`;
const brows = (x1, y1, x2, y2, line) =>
  `<path d="M${-x1} ${y1} L${-x2} ${y2} M${x1} ${y1} L${x2} ${y2}" fill="none" stroke="${line}" stroke-width="2.4" stroke-linecap="round"/>`;
const grin = (y, w, depth, line) =>
  `<path d="M${-w} ${y} Q0 ${y + depth * 2} ${w} ${y} Q0 ${r1(y + depth * 0.5)} ${-w} ${y} Z" fill="#5a1a22" stroke="${line}" stroke-width="1.4" stroke-linejoin="round"/><rect x="-2.6" y="${r1(y + depth * 0.32)}" width="5.2" height="3.6" rx="1.2" fill="#ffffff"/>`;

function cilia(n, r0, r1_, line, w, off = 0) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + off;
    d += `M${r1(Math.cos(a) * r0)} ${r1(Math.sin(a) * r0)} L${r1(Math.cos(a) * r1_)} ${r1(Math.sin(a) * r1_)} `;
  }
  return `<path d="${d}" fill="none" stroke="${line}" stroke-width="${w}" stroke-linecap="round"/>`;
}
function spiky(n, rOut, rIn) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 ? rIn : rOut;
    pts.push(`${r1(Math.cos(a) * r)} ${r1(Math.sin(a) * r)}`);
  }
  return 'M' + pts.join(' L') + ' Z';
}
function knobs(n, r0, r1_, rb, fill, line) {
  let s = cilia(n, r0, r1_, line, 3, 0.2);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + 0.2;
    s += `<circle cx="${r1(Math.cos(a) * r1_)}" cy="${r1(Math.sin(a) * r1_)}" r="${rb}" fill="${fill}" stroke="${line}" stroke-width="1.4"/>`;
  }
  return s;
}

const GERM1 = `<g>
  ${cilia(13, 18, 27, '#5a9a1a', 3.2, 0.1)}
  <path d="${blob(0, 0, 20.5, 20.5, 5, 9, 0.12)}" fill="url(#hy-germ1)" stroke="#4f8a17" stroke-width="2"/>
  <ellipse cx="-8" cy="-12" rx="6" ry="3" fill="#f2ffc0" opacity="0.6" transform="rotate(-25 -8 -12)"/>
  ${eye(-7, -3, 5.8, 1.4, 0.8, '#3d6a12')}${eye(7, -3, 5.8, -0.6, 0.8, '#3d6a12')}
  ${brows(13, -12, 4, -10.5, '#35600f')}
  ${grin(5.5, 10, 4.6, '#35600f')}
</g>`;
const GERM2 = `<g>
  <path d="${spiky(9, 27.5, 19)}" fill="url(#hy-germ2)" stroke="#5e2a92" stroke-width="2.2" stroke-linejoin="round"/>
  <ellipse cx="-7" cy="-12" rx="5.5" ry="2.8" fill="#f3dcff" opacity="0.6" transform="rotate(-25 -7 -12)"/>
  ${eye(-6.5, -3, 6.8, 1.6, 1, '#4a1f78')}${eye(7.5, -2, 4.6, -0.8, 0.6, '#4a1f78')}
  ${brows(13, -12, 3, -9.5, '#431a6e')}
  <path d="M-8 7 Q2 15 10 5" fill="none" stroke="#431a6e" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M10 5 q2.4 -0.6 2.6 -3" fill="none" stroke="#431a6e" stroke-width="2" stroke-linecap="round"/>
</g>`;
const GERM3 = `<g>
  <path d="M-21 -2 C-25 -5 -27 -9 -26 -13 M21 0 C25 -2 28 -5 27.5 -10" fill="none" stroke="#0f7f7a" stroke-width="3.2" stroke-linecap="round"/>
  <path d="M-8 17 C-9 22 -12 24 -15 26 M8 17 C9 22 12 24 15 26" fill="none" stroke="#0f7f7a" stroke-width="3.2" stroke-linecap="round"/>
  <path d="M-22 2 C-24 -12 -14 -21 -2 -19 C4 -23 16 -20 21 -11 C26 -2 24 12 14 17 C6 21 -6 21 -13 17 C-18 14 -21 9 -22 2 Z" fill="url(#hy-germ3)" stroke="#0f7f7a" stroke-width="2.2" stroke-linejoin="round"/>
  <ellipse cx="-9" cy="-12" rx="6" ry="2.8" fill="#dffffb" opacity="0.6" transform="rotate(-22 -9 -12)"/>
  <circle cx="14" cy="8" r="2.2" fill="#14968f" opacity="0.6"/><circle cx="-15" cy="9" r="1.8" fill="#14968f" opacity="0.6"/>
  ${eye(-6, -4, 5.4, 1, 1.2, '#0b5f5b')}${eye(6.5, -4, 5.4, -1, 1.2, '#0b5f5b')}
  ${brows(12.5, -12.6, 3.5, -10.8, '#0b5f5b')}
  <path d="M-9.5 4.5 Q0 8.5 9.5 4.5 Q0 20 -9.5 4.5 Z" fill="#5a1a22" stroke="#0b5f5b" stroke-width="1.4" stroke-linejoin="round"/>
  <path d="M-3.6 10.6 Q0 8.6 3.6 10.6 Q0 14.6 -3.6 10.6 Z" fill="#ff8fa6"/>
</g>`;
const GERM4 = `<g>
  ${knobs(9, 17, 24.5, 3.6, '#ffb347', '#c9590c')}
  <circle cx="0" cy="0" r="19" fill="url(#hy-germ4)" stroke="#c9590c" stroke-width="2.2"/>
  <ellipse cx="-7" cy="-11" rx="5.5" ry="2.8" fill="#fff0c9" opacity="0.65" transform="rotate(-25 -7 -11)"/>
  ${eye(-6.5, -3, 5.6, 0.6, 1.4, '#a34708')}${eye(6.5, -3, 5.6, 0.6, 1.4, '#a34708')}
  <path d="M-12.6 -3.6 A5.9 5.9 0 0 1 -0.4 -3.6 Z M0.4 -3.6 A5.9 5.9 0 0 1 12.6 -3.6 Z" fill="#f08a1c" stroke="#a34708" stroke-width="1.3" stroke-linejoin="round"/>
  <path d="M-9.5 5.5 Q0 16 9.5 5.5 Z" fill="#5a1a22" stroke="#a34708" stroke-width="1.4" stroke-linejoin="round"/>
  <rect x="-4.6" y="5.9" width="4" height="3.6" rx="1" fill="#ffffff"/><rect x="0.6" y="5.9" width="4" height="3.6" rx="1" fill="#ffffff"/>
</g>`;

export const PROPS = {
  brush: BRUSH,
  tube: TUBE,
  cup: CUP,
  faucet: FAUCET,
  soap: SOAP,
  towel: TOWEL,
  bubble: BUBBLE,
  sparkle: SPARKLE,
  germs: [GERM1, GERM2, GERM3, GERM4],
};
