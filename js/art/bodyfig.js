// Body figure for the "My body" activity. Pure data: no imports.
// A semi-realistic, softly shaded child (front view) plus an x-ray layer.
// Structure: <g class="outside"> (tappable parts, data-part=NAME) then
// <g class="inside"> (bones + organs). Every id is prefixed "bf-".
// Animation hooks: .lid (two eyelids, opacity 0) and .mouth-open (opacity 0).

export const BODY_VIEWBOX = '0 0 400 660';

// ---- palette -------------------------------------------------------------
const SK_LINE = '#8f5631';   // skin outline (dark tone of skin)
const SK_SHADE = '#a9693d';
const SK_MID = '#c98b5e';
const HAIR_LINE = '#1d1210';
const SHIRT_LINE = '#bd7f14';
const SHORT_LINE = '#2d4b82';
const BONE = '#fbf4de';
const BONE_LINE = '#cdbb8e';

// ---- helpers (strings only) ------------------------------------------------
// Mirror a left-side drawing to the right side of the figure (axis x = 200).
const mir = (s) => `<g transform="translate(400 0) scale(-1 1)">${s}</g>`;
const both = (s) => s + mir(s);
const pad = (cx, cy, rx, ry) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="transparent"/>`;
// Outlined round "tube" made of two strokes (used for fingers and bones).
const tube = (d, w, fill, line, lw = 1.8) =>
  `<path d="${d}" fill="none" stroke="${line}" stroke-width="${w + lw * 2}" stroke-linecap="round" stroke-linejoin="round"/>` +
  `<path d="${d}" fill="none" stroke="${fill}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

// ---- defs ----------------------------------------------------------------
const DEFS = `
<defs>
  <radialGradient id="bf-face" gradientUnits="userSpaceOnUse" cx="196" cy="76" r="82">
    <stop offset="0" stop-color="#e2ab80"/><stop offset="0.55" stop-color="#d0946a"/><stop offset="1" stop-color="#b57747"/>
  </radialGradient>
  <linearGradient id="bf-limb" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#b87a48"/><stop offset="0.3" stop-color="#d9a379"/><stop offset="0.62" stop-color="#cf9468"/><stop offset="1" stop-color="#b27341"/>
  </linearGradient>
  <linearGradient id="bf-neck" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#9a5d33"/><stop offset="0.5" stop-color="#b87a4b"/><stop offset="1" stop-color="#cd9265"/>
  </linearGradient>
  <radialGradient id="bf-palm" cx="0.5" cy="0.55" r="0.65">
    <stop offset="0" stop-color="#e9b78f"/><stop offset="0.7" stop-color="#d7a078"/><stop offset="1" stop-color="#c28558"/>
  </radialGradient>
  <linearGradient id="bf-foot" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#c4875a" stop-opacity="0"/><stop offset="0.3" stop-color="#c88c5f"/><stop offset="0.7" stop-color="#d59d72"/><stop offset="1" stop-color="#dca97f"/>
  </linearGradient>
  <linearGradient id="bf-palmfade" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#d09669" stop-opacity="0"/><stop offset="0.26" stop-color="#d9a279"/><stop offset="0.6" stop-color="#e6b38b"/><stop offset="1" stop-color="#d49b70"/>
  </linearGradient>
  <linearGradient id="bf-cast" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#6e3a1c" stop-opacity="0.5"/><stop offset="1" stop-color="#6e3a1c" stop-opacity="0"/>
  </linearGradient>
  <radialGradient id="bf-ear" cx="0.4" cy="0.45" r="0.7">
    <stop offset="0" stop-color="#d59a6e"/><stop offset="1" stop-color="#b3733f"/>
  </radialGradient>
  <radialGradient id="bf-blush" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="#e8706a" stop-opacity="0.55"/><stop offset="0.6" stop-color="#e8706a" stop-opacity="0.22"/><stop offset="1" stop-color="#e8706a" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="bf-glow" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="#fff3e2" stop-opacity="0.6"/><stop offset="1" stop-color="#fff3e2" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="bf-shade" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="#7a4222" stop-opacity="0.42"/><stop offset="1" stop-color="#7a4222" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="bf-hair" cx="0.42" cy="0.22" r="0.85">
    <stop offset="0" stop-color="#5f4032"/><stop offset="0.45" stop-color="#3d2820"/><stop offset="1" stop-color="#231613"/>
  </radialGradient>
  <radialGradient id="bf-iris" cx="0.5" cy="0.62" r="0.6">
    <stop offset="0" stop-color="#8a5a34"/><stop offset="0.7" stop-color="#5a3520"/><stop offset="1" stop-color="#3a2014"/>
  </radialGradient>
  <linearGradient id="bf-white" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#d9d3d0"/><stop offset="0.35" stop-color="#fffdf9"/><stop offset="1" stop-color="#fffdf9"/>
  </linearGradient>
  <linearGradient id="bf-shirt" gradientUnits="userSpaceOnUse" x1="146" y1="0" x2="254" y2="0">
    <stop offset="0" stop-color="#e3a226"/><stop offset="0.2" stop-color="#f6c245"/><stop offset="0.5" stop-color="#fdd76a"/><stop offset="0.8" stop-color="#f6c245"/><stop offset="1" stop-color="#e3a226"/>
  </linearGradient>
  <linearGradient id="bf-sleeve" x1="0.1" y1="0" x2="0.9" y2="1">
    <stop offset="0" stop-color="#fbd060"/><stop offset="0.55" stop-color="#f3bb3d"/><stop offset="1" stop-color="#dd9a20"/>
  </linearGradient>
  <radialGradient id="bf-shirtshade" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="#b9720a" stop-opacity="0.4"/><stop offset="1" stop-color="#b9720a" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="bf-shirtfold" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#c9820f" stop-opacity="0"/><stop offset="1" stop-color="#c9820f" stop-opacity="0.34"/>
  </linearGradient>
  <linearGradient id="bf-shorts" gradientUnits="userSpaceOnUse" x1="140" y1="0" x2="260" y2="0">
    <stop offset="0" stop-color="#3b62a6"/><stop offset="0.25" stop-color="#5584cc"/><stop offset="0.5" stop-color="#4a76bd"/><stop offset="0.75" stop-color="#5584cc"/><stop offset="1" stop-color="#3b62a6"/>
  </linearGradient>
  <linearGradient id="bf-shortshade" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#1f3766" stop-opacity="0.5"/><stop offset="1" stop-color="#1f3766" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="bf-mouth" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#5a1c1f"/><stop offset="1" stop-color="#8a2f33"/>
  </linearGradient>
  <radialGradient id="bf-brain" cx="0.42" cy="0.35" r="0.75">
    <stop offset="0" stop-color="#ffc9d6"/><stop offset="0.6" stop-color="#f59ab2"/><stop offset="1" stop-color="#e17a98"/>
  </radialGradient>
  <linearGradient id="bf-lung" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#ffc4bd"/><stop offset="0.6" stop-color="#f79f9c"/><stop offset="1" stop-color="#e98186"/>
  </linearGradient>
  <radialGradient id="bf-heart" cx="0.38" cy="0.32" r="0.8">
    <stop offset="0" stop-color="#ff7a70"/><stop offset="0.5" stop-color="#e53c40"/><stop offset="1" stop-color="#b81f2c"/>
  </radialGradient>
  <radialGradient id="bf-stomach" cx="0.55" cy="0.35" r="0.8">
    <stop offset="0" stop-color="#ffd0a6"/><stop offset="0.6" stop-color="#f6a877"/><stop offset="1" stop-color="#e2825a"/>
  </radialGradient>
  <linearGradient id="bf-skull" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fffaea"/><stop offset="1" stop-color="#efe3c2"/>
  </linearGradient>
</defs>`;

// ---- outside: limbs ------------------------------------------------------
const NECK = `
<g data-part="neck">
  <path d="M184 128 L184 154 C179 160 172 163 162 166 L238 166 C228 163 221 160 216 154 L216 128 Z" fill="url(#bf-neck)" stroke="${SK_LINE}" stroke-width="2" stroke-linejoin="round"/>
  ${pad(200, 156, 23, 14)}
</g>`;

const ARM_L = `
  <path d="M122 198 C115 232 106 254 103.5 270 C98.5 296 93 322 89.4 341 L111 346 C116 324 127 298 131 276 C136 256 144 235 149 204 Z" fill="url(#bf-limb)"/>
  <path d="M122 198 C115 232 106 254 103.5 270 C98.5 296 93 322 89.8 339 M111.4 344 C116 324 127 298 131 276 C136 256 144 235 149 204" fill="none" stroke="${SK_LINE}" stroke-width="1.8" stroke-linecap="round"/>
  <path d="M117.4 218 L146.4 221 L141.6 243 L112.6 240 Z" fill="url(#bf-cast)"/>`;

const ELBOW_L = `
  <ellipse cx="118" cy="272" rx="12" ry="9" fill="url(#bf-shade)" opacity="0.5"/>
  <path d="M110 270.6 Q118 276 127 272.6" fill="none" stroke="${SK_LINE}" stroke-opacity="0.7" stroke-width="1.6" stroke-linecap="round"/>
  ${pad(117.5, 271, 23, 24)}`;

// Hand drawn pointing straight down in local space, then tilted along the arm.
const HAND_TF = 'rotate(13 100.5 340) translate(100.5 340) scale(1.14) translate(-101.5 -339)';
const FL = 1.25; // finger outline
const FINGERS_L = `<g transform="${HAND_TF}">
  ${tube('M91.5 352 C87 356 82 360 78.4 365', 8.4, '#d49c71', SK_LINE, FL)}
  ${tube('M92.2 361 L88 388', 7.2, '#d8a179', SK_LINE, FL)}
  ${tube('M98.8 363 L97.8 393.6', 7.4, '#daa57d', SK_LINE, FL)}
  ${tube('M105.2 363 L107 391', 7.2, '#d8a179', SK_LINE, FL)}
  ${tube('M111 360 L115.6 381', 6.6, '#d49c71', SK_LINE, FL)}
  <g fill="#f3cfae" opacity="0.5">
    <ellipse cx="88.3" cy="385.6" rx="2.2" ry="2.8"/><ellipse cx="97.9" cy="391" rx="2.3" ry="2.9"/><ellipse cx="106.8" cy="388.6" rx="2.2" ry="2.8"/><ellipse cx="115.1" cy="379" rx="2" ry="2.5"/><ellipse cx="80" cy="363.4" rx="2.4" ry="2.4"/>
  </g>
  <g fill="none" stroke="${SK_LINE}" stroke-opacity="0.4" stroke-width="0.9" stroke-linecap="round">
    <path d="M87.2 377.4 l4.6 0.8"/><path d="M95 380.4 l5.2 0.2"/><path d="M103.4 379.4 l5 -0.4"/><path d="M111 372.8 l4.4 -1"/><path d="M83 357.6 l3.2 3.4"/>
  </g>
  <rect x="72" y="348" width="50" height="50" rx="12" fill="transparent"/>
</g>`;
const HAND_L = `<g transform="${HAND_TF}">
  <path d="M93.6 332 C91.6 340 86.4 352 87.6 361 C88.8 369 95 371.6 101.5 371.6 C108 371.6 113.8 369 114.9 361 C116 352 112 340 109.6 332 Z" fill="url(#bf-palmfade)"/>
  <path d="M91 338 C89.6 342.6 88.6 346.6 88 350 M87.4 357.6 C87.4 359 87.4 360 87.6 361 C88 364 89.4 366.6 91.4 368.4 M112.4 367.6 C113.8 366 114.6 363.8 114.9 361 C116 352 113.8 343 112 338" fill="none" stroke="${SK_LINE}" stroke-width="1.7" stroke-linecap="round"/>
  <path d="M91.4 368.4 C94.4 371 98 371.6 101.5 371.6 C105.6 371.6 109.6 370.6 112.4 367.6" fill="none" stroke="${SK_LINE}" stroke-opacity="0.45" stroke-width="1.2" stroke-linecap="round"/>
  <ellipse cx="94" cy="354" rx="5" ry="7.4" fill="#f2c8a3" opacity="0.35" transform="rotate(-18 94 354)"/>
  <g fill="none" stroke="${SK_LINE}" stroke-opacity="0.4" stroke-width="1" stroke-linecap="round">
    <path d="M93 359.6 Q101 353.6 111 357.6"/><path d="M96.4 346 Q97.6 356 103.6 362.6"/><path d="M93.6 340.6 Q101.4 342.4 109.4 340.6"/>
  </g>
  <rect x="81" y="330" width="41" height="42" rx="12" fill="transparent"/>
</g>`;

const LEG_L = `
  <path d="M147 395 C144 440 147 468 150 490 C146 520 150 565 158.6 612 L185.4 612 C188 565 193 522 191 490 C193 462 197 432 198 395 Z" fill="url(#bf-limb)"/>
  <path d="M147 395 C144 440 147 468 150 490 C146 520 150 565 158.2 608 M185.8 608 C188 565 193 522 191 490 C193 462 197 432 198 395" fill="none" stroke="${SK_LINE}" stroke-width="1.8" stroke-linecap="round"/>
  <path d="M145.6 414 L197.6 414 L196 442 L145.6 442 Z" fill="url(#bf-cast)"/>`;

const KNEE_L = `
  <ellipse cx="170.5" cy="489" rx="14" ry="12" fill="url(#bf-glow)" opacity="0.75"/>
  <ellipse cx="170.5" cy="502" rx="13" ry="6" fill="url(#bf-shade)" opacity="0.5"/>
  <path d="M159 480 Q170.5 472.6 182 480" fill="none" stroke="${SK_LINE}" stroke-opacity="0.5" stroke-width="1.5" stroke-linecap="round"/>
  <path d="M161.6 499.6 Q170.5 505 179.4 499.6" fill="none" stroke="${SK_LINE}" stroke-opacity="0.6" stroke-width="1.5" stroke-linecap="round"/>
  ${pad(170.5, 489, 23, 24)}`;

const FOOT_L = `
  <path d="M160.4 597 C159 611 150.6 620 148.4 630 C146.6 638.4 151 642.4 158 642.4 L184 642.4 C190.6 642.4 193 637 191.4 629.6 C189.4 620 185.4 610 184.2 597 Z" fill="url(#bf-foot)"/>
  <path d="M157.6 606 C155.6 616 150.4 622 148.4 630 C146.6 638.4 151 642.4 158 642.4 L184 642.4 C190.6 642.4 193 637 191.4 629.6 C189.6 621 187.2 614 186.4 606" fill="none" stroke="${SK_LINE}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M160.6 611 q3 1.6 3.4 5 M183.4 611 q-3 1.6 -3.4 5" fill="none" stroke="${SK_LINE}" stroke-opacity="0.4" stroke-width="1.2" stroke-linecap="round"/>
  <ellipse cx="172" cy="626" rx="12" ry="8" fill="url(#bf-glow)" opacity="0.5"/>
  <rect x="146" y="596" width="48" height="34" rx="10" fill="transparent"/>`;

const toe = (cx, cy, rx, ry) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#dcaa80" stroke="${SK_LINE}" stroke-width="1.4"/>` +
  `<ellipse cx="${cx}" cy="${(cy - ry * 0.28).toFixed(1)}" rx="${(rx * 0.56).toFixed(1)}" ry="${(ry * 0.42).toFixed(1)}" fill="#f3d3b8" opacity="0.9"/>`;
const TOES_L = `
  ${toe(151.6, 639.4, 3.6, 3.6)}${toe(158.4, 641.6, 4, 4.1)}${toe(166, 642.8, 4.4, 4.5)}${toe(174.6, 642.8, 4.8, 4.8)}${toe(185, 641.6, 6.6, 5.8)}
  <rect x="145" y="628" width="50" height="22" rx="9" fill="transparent"/>`;

const SHORTS = `
  <path d="M144 324 L256 324 C261 352 263 386 261 416 Q232 425 204 417 L200 384 L196 417 Q168 425 139 416 C137 386 139 352 144 324 Z" fill="url(#bf-shorts)" stroke="${SHORT_LINE}" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M144 324 L256 324 C258 336 259.6 346 260.4 356 L139.6 356 C140.4 346 142 336 144 324 Z" fill="url(#bf-shortshade)"/>
  <path d="M200 342 L200 384" fill="none" stroke="${SHORT_LINE}" stroke-opacity="0.6" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M141 408.5 Q168 417 195.4 409.6 M204.6 409.6 Q232 417 259 408.5" fill="none" stroke="#a9c5ee" stroke-opacity="0.75" stroke-width="1.3" stroke-dasharray="3.4 3"/>`;

// ---- outside: shirt --------------------------------------------------------
const SLEEVE_L = `
  <path d="M178 158.5 C165 161 148 164 138 170 C127 177 120 196 114.6 216 Q132 228 150 226 L150.5 206 C158 190 170 173 178 158.5 Z" fill="url(#bf-sleeve)" stroke="${SHIRT_LINE}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M116.6 210.6 Q133 221.6 150 220" fill="none" stroke="#fff3c4" stroke-opacity="0.75" stroke-width="1.2" stroke-dasharray="3.4 3"/>
  <ellipse cx="137" cy="184" rx="9" ry="15" fill="url(#bf-glow)" opacity="0.6" transform="rotate(28 137 184)"/>
  ${pad(146, 186, 25, 24)}`;

const CHEST = `
<g data-part="chest">
  <path d="M178 158.5 Q200 175 222 158.5 C230 173 242 190 249.5 206 L252 247.6 L148 247.6 L150.5 206 C158 190 170 173 178 158.5 Z" fill="url(#bf-shirt)"/>
  <path d="M150.5 206 L148 246.4 M249.5 206 L252 246.4" fill="none" stroke="${SHIRT_LINE}" stroke-width="2" stroke-linecap="butt"/>
  <ellipse cx="200" cy="176" rx="34" ry="16" fill="url(#bf-shirtshade)"/>
  <path d="M175.6 158.4 Q200 183 224.4 158.4 L220.6 156.4 Q200 172 179.4 156.4 Z" fill="#f9d06a" stroke="${SHIRT_LINE}" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M153 214 q5 8 4 20 M247 214 q-5 8 -4 20" fill="none" stroke="#c9820f" stroke-opacity="0.35" stroke-width="2.4" stroke-linecap="round"/>
</g>`;

const TUMMY = `
<g data-part="tummy">
  <path d="M148 246 L252 246 C255.5 276 256.5 308 254.6 336 Q200 346 145.4 336 C143.5 308 144.5 276 148 246 Z" fill="url(#bf-shirt)"/>
  <path d="M146.4 300 C145 312 145 324 145.4 336 Q200 346 254.6 336 C255 324 255 312 253.6 300 Z" fill="url(#bf-shirtfold)"/>
  <ellipse cx="198" cy="286" rx="38" ry="34" fill="url(#bf-glow)" opacity="0.3"/>
  <path d="M148 246 C144.5 276 143.5 308 145.4 336 Q200 346 254.6 336 C256.5 308 255.5 276 252 246" fill="none" stroke="${SHIRT_LINE}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M147 329.6 Q200 339.4 253 329.6" fill="none" stroke="#fff3c4" stroke-opacity="0.75" stroke-width="1.2" stroke-dasharray="3.4 3"/>
  <path d="M160 322 q3 -9 0 -18 M240 322 q-3 -9 0 -18" fill="none" stroke="#c9820f" stroke-opacity="0.3" stroke-width="2.2" stroke-linecap="round"/>
</g>`;

// ---- outside: head ---------------------------------------------------------
const HEAD_D = 'M200 22 C236 22 256 50 255 86 C254 110 244 129 226 139.5 C216 145 208 146.5 200 146.5 C192 146.5 184 145 174 139.5 C156 129 146 110 145 86 C144 50 164 22 200 22 Z';
const HEAD = `
<g data-part="head">
  <path d="${HEAD_D}" fill="url(#bf-face)" stroke="${SK_LINE}" stroke-width="1.8"/>
  <path d="M149 62 C160 60 170 58 176 50 C184 58 198 56 205 47 C212 56 226 58 234 50 C238 58 246 62 252 64 L252 40 L149 40 Z" fill="#7a4222" opacity="0.2"/>
  <path d="M168 133 C180 142 220 142 232 133 C224 141.6 212 145 200 145 C188 145 176 141.6 168 133 Z" fill="#7a4222" opacity="0.14"/>
</g>`;

const EAR_L = `
  <path d="M149 84 C143 78 134.4 80.6 133.4 90 C132.6 98 136 107.6 142 109.6 C146 110.8 149 108 150 104 Z" fill="url(#bf-ear)" stroke="${SK_LINE}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M145.6 87.6 C141 84.6 137.4 88 137.6 93 C137.8 97 139.6 100.6 142.6 102.6" fill="none" stroke="${SK_LINE}" stroke-opacity="0.75" stroke-width="1.5" stroke-linecap="round"/>
  <path d="M144.6 93 q-2.6 2.6 -0.4 6" fill="none" stroke="${SK_LINE}" stroke-opacity="0.5" stroke-width="1.2" stroke-linecap="round"/>
  ${pad(139, 95, 13, 20)}`;

const HAIR = `
<g data-part="hair">
  <path d="M146.6 88 C138 80 133 70 136.4 60 C131 49 138 36 149 31.6 C153 20 167 12 180 14.4 C189 8.6 205 8.6 213.4 12.6 C227 9.4 244 16 250 28 C262 33 268.6 48 264 61 C267.6 71 262.6 81 253.6 88.6 C254.6 78 253 68 250.6 60 C244 60.6 237 55 233 46.6 C225 55 211 53 204.6 43.6 C197 53 183 55 175.4 46.6 C169 55 158 59 150.4 58.6 C147.4 68 146 78 146.6 88 Z" fill="url(#bf-hair)" stroke="${HAIR_LINE}" stroke-width="1.7" stroke-linejoin="round"/>
  <g fill="none" stroke-linecap="round">
    <path d="M160 30 C170 21 186 18 198 21" stroke="#8a6350" stroke-opacity="0.55" stroke-width="3"/>
    <path d="M150 44 C153 36 159 32 165 31" stroke="#8a6350" stroke-opacity="0.4" stroke-width="2.4"/>
    <path d="M206 20 C220 18 236 24 244 34" stroke="#7a5646" stroke-opacity="0.4" stroke-width="2.4"/>
    <path d="M176 44 C180 36 188 31 198 30" stroke="${HAIR_LINE}" stroke-opacity="0.55" stroke-width="1.6"/>
    <path d="M205 41 C208 34 216 30 226 31" stroke="${HAIR_LINE}" stroke-opacity="0.55" stroke-width="1.6"/>
    <path d="M233 44 C236 38 242 36 250 38" stroke="${HAIR_LINE}" stroke-opacity="0.55" stroke-width="1.6"/>
    <path d="M152 56 C152 50 156 44 162 42" stroke="${HAIR_LINE}" stroke-opacity="0.55" stroke-width="1.6"/>
    <path d="M257 44 C260 52 260 60 256 68" stroke="#6b4a3c" stroke-opacity="0.45" stroke-width="2.2"/>
    <path d="M141 60 C140 66 142 72 145 77" stroke="#6b4a3c" stroke-opacity="0.45" stroke-width="2.2"/>
  </g>
</g>`;

const FOREHEAD = `
<g data-part="forehead">
  <ellipse cx="196" cy="62" rx="26" ry="8" fill="url(#bf-glow)" opacity="0.75"/>
  <rect x="158" y="52" width="84" height="17" rx="8" fill="transparent"/>
</g>`;

const CHEEKS = `
<g data-part="cheeks">
  <ellipse cx="164" cy="114" rx="14" ry="10.5" fill="url(#bf-blush)"/>
  <ellipse cx="236" cy="114" rx="14" ry="10.5" fill="url(#bf-blush)"/>
  ${pad(163, 114, 15, 13)}${pad(237, 114, 15, 13)}
</g>`;

const EYEBROWS = `
<g data-part="eyebrows">
  <path d="M163.6 77 Q174 70 188 75" fill="none" stroke="#3a261b" stroke-width="3.6" stroke-linecap="round"/>
  <path d="M236.4 77 Q226 70 212 75" fill="none" stroke="#3a261b" stroke-width="3.6" stroke-linecap="round"/>
  <rect x="158" y="68" width="84" height="12" rx="6" fill="transparent"/>
</g>`;

// One eye centred on cx; dir = -1 for the viewer's left eye, +1 for the right.
const eye = (cx, dir) => {
  const L = cx - 11.5, R = cx + 11.5, oc = dir < 0 ? L : R;
  const lidTop = `M${L} 92 C${L + 2} 81 ${R - 2} 81 ${R} 92`;
  return `
  <path d="${lidTop} C${R - 2.4} 101 ${L + 2.4} 101 ${L} 92 Z" fill="url(#bf-white)"/>
  <circle cx="${cx + 0.4}" cy="91.4" r="6.7" fill="url(#bf-iris)"/>
  <circle cx="${cx + 0.4}" cy="91.4" r="3.2" fill="#170d09"/>
  <circle cx="${cx - 2}" cy="88.8" r="2.1" fill="#fff"/>
  <circle cx="${cx + 3}" cy="94.2" r="1" fill="#fff" opacity="0.6"/>
  <path d="${lidTop}" fill="none" stroke="#2a1a12" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M${oc} 91.6 l${dir * 3} -2.6" fill="none" stroke="#2a1a12" stroke-width="1.8" stroke-linecap="round"/>
  <path d="M${L + 1.6} 95 C${L + 5} 100.4 ${R - 5} 100.4 ${R - 1.6} 95" fill="none" stroke="${SK_LINE}" stroke-opacity="0.55" stroke-width="1.1" stroke-linecap="round"/>
  <path d="M${L + 2} 84.6 Q${cx} 77.6 ${R - 2} 84.6" fill="none" stroke="${SK_LINE}" stroke-opacity="0.3" stroke-width="1.2" stroke-linecap="round"/>`;
};
const lid = (cx, dir) => {
  const L = cx - 11.5, R = cx + 11.5;
  return `<g class="lid" opacity="0">
    <path d="M${L} 92 C${L + 2} 81 ${R - 2} 81 ${R} 92 C${R - 2.4} 101 ${L + 2.4} 101 ${L} 92 Z" fill="url(#bf-face)" stroke="url(#bf-face)" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M${L} 93.6 C${L + 4} 99.6 ${R - 4} 99.6 ${R} 93.6" fill="none" stroke="#2a1a12" stroke-width="2.2" stroke-linecap="round"/>
  </g>`;
};
const EYES = `
<g data-part="eyes">
  ${eye(176.5, -1)}${eye(223.5, 1)}
  ${lid(176.5, -1)}${lid(223.5, 1)}
  <rect x="160" y="80" width="80" height="23" rx="10" fill="transparent"/>
</g>`;

const NOSE = `
<g data-part="nose">
  <ellipse cx="199" cy="106" rx="5" ry="7" fill="url(#bf-glow)" opacity="0.8"/>
  <path d="M193.4 108.6 C191 112.4 193.6 115 196.6 113.6 Q200 116.4 203.4 113.6 C206.4 115 209 112.4 206.6 108.6" fill="none" stroke="#a06338" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  <ellipse cx="200" cy="116.4" rx="5" ry="1.6" fill="#7a4222" opacity="0.16"/>
  <rect x="187" y="98" width="26" height="20" rx="9" fill="transparent"/>
</g>`;

const MOUTH = `
<g data-part="mouth">
  <path d="M181 121 Q200 127.6 219 121 C217.6 131.6 209.6 137.4 200 137.4 C190.4 137.4 182.4 131.6 181 121 Z" fill="url(#bf-mouth)" stroke="#7d3a26" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M190.6 134 Q200 128.4 209.4 134 Q205 136.8 200 136.8 Q195 136.8 190.6 134 Z" fill="#ef7f88"/>
  <g class="mouth-open" opacity="0">
    <path d="M182.6 120.6 Q200 125.6 217.4 120.6 C219.4 131 211.6 140.2 200 140.2 C188.4 140.2 180.6 131 182.6 120.6 Z" fill="url(#bf-mouth)" stroke="#7d3a26" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M189.6 136 Q200 128.6 210.4 136 Q206 139.6 200 139.6 Q194 139.6 189.6 136 Z" fill="#ef7f88"/>
    <path d="M200 133 L200 138.4" fill="none" stroke="#d2616c" stroke-width="1" stroke-linecap="round"/>
  </g>
  <path d="M179 119.6 q-1.6 1 -1.4 3 M221 119.6 q1.6 1 1.4 3" fill="none" stroke="${SK_LINE}" stroke-opacity="0.6" stroke-width="1.3" stroke-linecap="round"/>
  <rect x="177" y="126" width="46" height="15" rx="7" fill="transparent"/>
</g>`;

const TEETH = `
<g data-part="teeth">
  <path d="M184.4 122.9 Q200 128.2 215.6 122.9 C215 125.6 213.8 127.6 212.4 129 Q200 132.6 187.6 129 C186.2 127.6 185 125.6 184.4 122.9 Z" fill="#fffefb" stroke="#e3d9cf" stroke-width="0.7" stroke-linejoin="round"/>
  <path d="M200 127 L200 131.2 M193.6 126.2 L193.9 130.6 M206.4 126.2 L206.1 130.6 M188.6 124.8 L189.4 129.4 M211.4 124.8 L210.6 129.4" fill="none" stroke="#d8cec6" stroke-width="0.8" stroke-linecap="round"/>
  <rect x="180" y="118" width="40" height="13" rx="6" fill="transparent"/>
</g>`;

const CHIN = `
<g data-part="chin">
  <ellipse cx="200" cy="143" rx="9" ry="3.4" fill="url(#bf-glow)" opacity="0.6"/>
  <path d="M193 140.2 Q200 138.4 207 140.2" fill="none" stroke="${SK_LINE}" stroke-opacity="0.35" stroke-width="1.3" stroke-linecap="round"/>
  ${pad(200, 145, 21, 7)}
</g>`;

// ---- inside: x-ray ---------------------------------------------------------
const bone = (d, w) => tube(d, w, BONE, BONE_LINE, 1.3);
const knob = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${BONE}" stroke="${BONE_LINE}" stroke-width="1.3"/>`;
const vertebrae = () => {
  let s = '';
  for (let y = 150; y <= 316; y += 11.8) {
    s += `<rect x="193.6" y="${y.toFixed(1)}" width="12.8" height="9.4" rx="3.4" fill="${BONE}" stroke="${BONE_LINE}" stroke-width="1.2"/>`;
  }
  return s;
};
const ribsL = () => {
  let s = '';
  for (let i = 0; i < 7; i++) {
    const y = 178 + i * 11.2;
    const out = 160 - Math.sin((i / 6) * Math.PI) * 5 + (i > 4 ? 3 : 0);
    const end = i < 5 ? 191 : 178 - (i - 5) * 8;
    s += bone(`M194 ${y.toFixed(1)} C${out + 12} ${(y - 9).toFixed(1)} ${out} ${(y - 1).toFixed(1)} ${out} ${(y + 9).toFixed(1)} C${out + 1} ${(y + 16).toFixed(1)} ${out + 8} ${(y + 17).toFixed(1)} ${end} ${(y + (i < 5 ? 13 : 15)).toFixed(1)}`, 3.4);
  }
  return s;
};
const ARM_BONES_L = `
  ${bone('M142 186 L121 266', 6.4)}${knob(142, 185, 6.4)}${knob(120, 270, 5.6)}
  ${bone('M114 277 L96.6 334', 4)}${bone('M123 279 L106 337', 4)}
  <g transform="${HAND_TF}">
    ${knob(96, 344, 3)}${knob(102, 343.4, 3)}${knob(107.6, 344.6, 3)}
    ${bone('M92 349 L80 362', 2.6)}${bone('M93.6 350 L88.4 386', 2.6)}${bone('M99.4 350 L98 391', 2.6)}${bone('M104.6 350 L106.6 389', 2.6)}${bone('M109 350 L115 379', 2.4)}
  </g>`;
const LEG_BONES_L = `
  ${bone('M180 356 L172.6 480', 7.6)}${knob(182, 352, 7.4)}${knob(172, 482, 6.6)}
  ${bone('M173 500 L172 598', 6)}${bone('M162.4 503 L163.4 598', 3)}
  ${knob(172, 499, 6)}
  <ellipse cx="171.6" cy="490" rx="5.6" ry="6.4" fill="${BONE}" stroke="${BONE_LINE}" stroke-width="1.3"/>
  ${knob(171, 606, 6)}
  ${bone('M166 614 L154.6 638', 2.4)}${bone('M168 615 L160.6 640', 2.4)}${bone('M170.6 616 L167 641', 2.4)}${bone('M173.6 616 L174.6 641', 2.6)}${bone('M177 615 L183.6 640', 3.4)}`;

const BONES = `
<g data-part="bones">
  ${both(LEG_BONES_L)}
  ${both(ARM_BONES_L)}
  <path d="M200 316 C186 309 163 310 155 324 C150 337 159 354 174 361 C184 364.6 193 361 200 352 C207 361 216 364.6 226 361 C241 354 250 337 245 324 C237 310 214 309 200 316 Z" fill="url(#bf-skull)" stroke="${BONE_LINE}" stroke-width="1.6" stroke-linejoin="round"/>
  <ellipse cx="181" cy="344" rx="7" ry="8.6" fill="#d9c9a0" opacity="0.7"/><ellipse cx="219" cy="344" rx="7" ry="8.6" fill="#d9c9a0" opacity="0.7"/>
  ${both(bone('M196 170 C180 166 160 170 144 178', 3.8))}
  ${both(ribsL())}
  <rect x="195" y="172" width="10" height="68" rx="5" fill="${BONE}" stroke="${BONE_LINE}" stroke-width="1.3"/>
  ${vertebrae()}
  <path d="M200 26 C233 26 251 52 250 86 C249.4 100 245 112 238 120 C236 132 226 141 212 142.6 L188 142.6 C174 141 164 132 162 120 C155 112 150.6 100 150 86 C149 52 167 26 200 26 Z" fill="url(#bf-skull)" fill-opacity="0.82" stroke="${BONE_LINE}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M166 121 C176 127 188 129.6 200 129.6 C212 129.6 224 127 234 121" fill="none" stroke="${BONE_LINE}" stroke-width="1.4" stroke-linecap="round"/>
  <path d="M183 126.6 l0.6 7 M191.4 128.6 l0.3 7 M200 129.6 l0 7 M208.6 128.6 l-0.3 7 M217 126.6 l-0.6 7 M180 133.6 Q200 138.6 220 133.6" fill="none" stroke="${BONE_LINE}" stroke-width="1.1" stroke-linecap="round"/>
  <ellipse cx="178" cy="98" rx="11" ry="9.6" fill="#d9c9a0" opacity="0.55"/><ellipse cx="222" cy="98" rx="11" ry="9.6" fill="#d9c9a0" opacity="0.55"/>
  <path d="M200 106 l-4.4 9 q4.4 2.4 8.8 0 Z" fill="#d9c9a0" opacity="0.6"/>
</g>`;

const BRAIN = `
<g data-part="brain">
  <path d="M200 31 C183 24 162 33 158.6 51 C152 61 158 76 171 79.6 C181 86 194 84.6 200 80 C206 84.6 219 86 229 79.6 C242 76 248 61 241.4 51 C238 33 217 24 200 31 Z" fill="url(#bf-brain)" stroke="#c9577a" stroke-width="2" stroke-linejoin="round"/>
  <g fill="none" stroke="#d36a8b" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
    <path d="M200 32 C198 44 202 56 199.6 66 C198.6 71 200 76 200 80"/>
    <path d="M168 44 C174 40 180 44 178 50 C176 56 184 58 188 53"/>
    <path d="M162 60 C168 56 174 60 172 66 C171 70 176 72 180 70"/>
    <path d="M182 36 C186 40 190 38 192 42"/>
    <path d="M184 66 C188 62 192 66 190 72"/>
    <path d="M232 44 C226 40 220 44 222 50 C224 56 216 58 212 53"/>
    <path d="M238 60 C232 56 226 60 228 66 C229 70 224 72 220 70"/>
    <path d="M218 36 C214 40 210 38 208 42"/>
    <path d="M216 66 C212 62 208 66 210 72"/>
  </g>
  <ellipse cx="180" cy="42" rx="12" ry="6" fill="#fff" opacity="0.28"/>
</g>`;

const LUNGS = `
<g data-part="lungs">
  ${tube('M200 158 L200 188', 7, '#f7c9c2', '#d98a8a', 1.4)}
  ${tube('M200 187 L189 198 M200 187 L211 198', 5, '#f7c9c2', '#d98a8a', 1.4)}
  <path d="M196 164.6 h8 M196 170.6 h8 M196 176.6 h8 M196 182.6 h8" fill="none" stroke="#d98a8a" stroke-width="1.2" stroke-linecap="round"/>
  <path d="M191 186 C181 179 166 190 160 210 C154.6 228 155 246 161 252.6 C172 257 188 251 193.6 244 C196 226 196 201 191 186 Z" fill="url(#bf-lung)" stroke="#cf6470" stroke-width="2" stroke-linejoin="round"/>
  <path d="M209 186 C219 179 234 190 240 210 C245.4 228 245 246 239 252.6 C229 257 216 252 208 242 C211 230 205 214 206 200 C206.4 194 207.4 189 209 186 Z" fill="url(#bf-lung)" stroke="#cf6470" stroke-width="2" stroke-linejoin="round"/>
  <g fill="none" stroke="#d9707c" stroke-opacity="0.7" stroke-width="1.5" stroke-linecap="round">
    <path d="M188 200 C180 206 172 214 166 226"/><path d="M190 214 C184 220 178 228 174 240"/><path d="M180 206 C176 204 172 204 169 206"/>
    <path d="M214 198 C222 204 230 212 235 224"/><path d="M224 208 C228 206 232 207 234 209"/><path d="M226 236 C230 240 234 242 238 242"/>
  </g>
  <ellipse cx="172" cy="206" rx="6" ry="12" fill="#fff" opacity="0.25" transform="rotate(18 172 206)"/>
  <ellipse cx="229" cy="204" rx="6" ry="11" fill="#fff" opacity="0.25" transform="rotate(-18 229 204)"/>
</g>`;

const HEART = `
<g data-part="heart">
  <g transform="rotate(-14 208 226)">
    ${tube('M203 212 C203 204 205 200 210 198', 6.4, '#e9575a', '#a61c2a', 1.4)}
    ${tube('M213 211 C213 205 216 202 220 202', 5, '#6f8fd8', '#48659f', 1.3)}
    <path d="M208 213.6 C201 203 186 207 187 221 C188 235 200 243 210 249.6 C220 242 230 232 229 219.6 C228 207 215 203 208 213.6 Z" fill="url(#bf-heart)" stroke="#a61c2a" stroke-width="2" stroke-linejoin="round"/>
    <path d="M208 215 C206 224 210 234 209 244" fill="none" stroke="#a61c2a" stroke-opacity="0.45" stroke-width="1.4" stroke-linecap="round"/>
    <ellipse cx="196.6" cy="219" rx="4.4" ry="6.4" fill="#fff" opacity="0.38" transform="rotate(24 196.6 219)"/>
  </g>
</g>`;

const STOMACH = `
<g data-part="stomach">
  <path d="M208.6 256 L215 256 C215 263 216.4 266.6 219 267 C229 259 245 265 247 281 C248.4 297 235 311.6 219 311.6 C209.6 311.6 203.6 306 199 302.6 C195.4 302.6 191.6 304.6 189.4 308.6 L184 302 C188 295.6 196 293.6 202 293.6 C208 293.6 210.6 285 209 275 C208 267 208.6 261 208.6 256 Z" fill="url(#bf-stomach)" stroke="#c9623f" stroke-width="2" stroke-linejoin="round"/>
  <g fill="none" stroke="#d57a53" stroke-opacity="0.75" stroke-width="1.5" stroke-linecap="round">
    <path d="M221 276 C228 274 236 278 239 285"/><path d="M216 288 C223 286 231 290 234 297"/><path d="M211 299 C216 298 222 301 225 305"/>
  </g>
  <ellipse cx="232" cy="273" rx="7" ry="4.4" fill="#fff" opacity="0.35" transform="rotate(28 232 273)"/>
</g>`;

// ---- assembly --------------------------------------------------------------
export const BODY_SVG = `${DEFS}
<g class="outside">
  ${NECK}
  <g data-part="arms">${both(ARM_L)}</g>
  <g data-part="elbows">${both(ELBOW_L)}</g>
  <g data-part="fingers">${both(FINGERS_L)}</g>
  <g data-part="hands">${both(HAND_L)}</g>
  <g data-part="legs">${both(LEG_L)}${SHORTS}</g>
  <g data-part="knees">${both(KNEE_L)}</g>
  <g data-part="feet">${both(FOOT_L)}</g>
  <g data-part="toes">${both(TOES_L)}</g>
  ${TUMMY}
  ${CHEST}
  <g data-part="shoulders">${both(SLEEVE_L)}</g>
  <g data-part="ears">${both(EAR_L)}</g>
  ${HEAD}
  ${HAIR}
  ${FOREHEAD}
  ${CHEEKS}
  ${EYEBROWS}
  ${EYES}
  ${NOSE}
  ${CHIN}
  ${MOUTH}
  ${TEETH}
</g>
<g class="inside">
  ${BONES}
  ${BRAIN}
  ${LUNGS}
  ${HEART}
  ${STOMACH}
</g>`;
