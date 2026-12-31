// Princess world art. Pure data: no imports. See tools/ART_STYLE.md.
const O = 'stroke="#4a3560" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"';

const face = (cx, cy) => `
<g fill="#4a3560"><ellipse cx="${cx - 24}" cy="${cy}" rx="8" ry="10"/><ellipse cx="${cx + 24}" cy="${cy}" rx="8" ry="10"/></g>
<g fill="#fff"><circle cx="${cx - 21}" cy="${cy - 4}" r="3.2"/><circle cx="${cx + 27}" cy="${cy - 4}" r="3.2"/></g>
<g fill="#ff8fab" opacity=".65"><circle cx="${cx - 44}" cy="${cy + 20}" r="11"/><circle cx="${cx + 44}" cy="${cy + 20}" r="11"/></g>
<path d="M${cx - 12} ${cy + 22} Q${cx} ${cy + 35} ${cx + 12} ${cy + 22}" fill="none" stroke="#4a3560" stroke-width="5" stroke-linecap="round"/>`;

// Small path helpers (strings only, still pure data).
const r1 = (n) => Math.round(n * 10) / 10;
// Fluffy cloud-edged circle: n round bumps around a centre.
const puff = (cx, cy, r, n, rot = 0) => {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = rot + (i / n) * Math.PI * 2;
    pts.push([r1(cx + r * Math.cos(a)), r1(cy + r * Math.sin(a))]);
  }
  const rr = r1(2 * r * Math.sin(Math.PI / n) * 0.6);
  return `M${pts[0][0]} ${pts[0][1]}` + pts.map((_, i) => { const q = pts[(i + 1) % n]; return `A${rr} ${rr} 0 0 1 ${q[0]} ${q[1]}`; }).join('') + 'Z';
};
// Chubby star with n points.
const star = (cx, cy, R, r, n = 5, rot = -90) => {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const a = ((rot + (i * 180) / n) * Math.PI) / 180;
    const d = i % 2 ? r : R;
    pts.push(`${r1(cx + d * Math.cos(a))} ${r1(cy + d * Math.sin(a))}`);
  }
  return 'M' + pts.join('L') + 'Z';
};
// Shared princess body parts so the princesses are a matching set with princessLuna.
const SKIRT = 'M150 252 C108 300 78 345 66 378 L334 378 C322 345 292 300 250 252Z';
const ARM_L = 'M158 232 C128 246 112 272 106 296 C116 310 132 306 136 294 C142 278 154 268 170 262Z';
const ARM_R = 'M242 232 C272 246 288 272 294 296 C284 310 268 306 264 294 C258 278 246 268 230 262Z';
const BODICE = 'M156 222 C172 212 228 212 244 222 L252 262 C226 274 174 274 148 262Z';
const hoof = (x, w) => `M${x} 348 h${w} v8 a16 16 0 0 1 -16 16 h-${w - 32} a16 16 0 0 1 -16 -16Z`;

export default {
  princessLuna: {
    name: { en: 'Princess Luna', es: 'Princesa Luna' },
    cat: 'princess',
    svg: `
<g ${O}>
  <path class="f" fill="#8a5a3c" d="M120 150 C108 60 292 60 280 150 C290 215 302 250 288 280 L112 280 C98 250 110 215 120 150Z"/>
  <path class="f" fill="#ff8fc0" d="M150 252 C108 300 78 345 66 378 L334 378 C322 345 292 300 250 252Z"/>
  <path class="f" fill="#ffc2dd" d="M66 378 C80 360 96 360 110 378 C124 360 140 360 155 378 C170 360 186 360 200 378 C214 360 230 360 245 378 C260 360 276 360 290 378 C304 360 320 360 334 378Z"/>
  <path class="f" fill="#f6cfb4" d="M158 232 C128 246 112 272 106 296 C116 310 132 306 136 294 C142 278 154 268 170 262Z"/>
  <path class="f" fill="#f6cfb4" d="M242 232 C272 246 288 272 294 296 C284 310 268 306 264 294 C258 278 246 268 230 262Z"/>
  <path class="f" fill="#ff5fa2" d="M156 222 C172 212 228 212 244 222 L252 262 C226 274 174 274 148 262Z"/>
  <circle class="f" fill="#f6cfb4" cx="200" cy="150" r="68"/>
  <path class="f" fill="#8a5a3c" d="M133 142 C136 96 180 78 202 84 C242 76 266 104 267 142 C240 136 216 120 206 100 C192 126 162 140 133 142Z"/>
  <path class="f" fill="#ffd23f" d="M158 84 L148 34 L178 58 L200 24 L222 58 L252 34 L242 84Z"/>
  <circle class="f" fill="#6fd3ff" cx="200" cy="64" r="9"/>
  <path class="f" fill="#ffd23f" d="M200 228 l6 12 13 2 -9.500 9 2.500 13 -12 -6.500 -12 6.500 2.500 -13 -9.500 -9 13 -2Z"/>
</g>${face(200, 160)}`,
  },
  princessSol: {
    name: { en: 'Princess Sol', es: 'Princesa Sol' },
    cat: 'princess',
    say: { en: 'Princess Sol loves the sunshine.', es: 'A la princesa Sol le encanta el sol.' },
    svg: `
<g ${O}>
  <path class="f" fill="#4a2f27" d="${puff(108, 92, 48, 9, 0.2)}"/>
  <path class="f" fill="#4a2f27" d="${puff(292, 92, 48, 9, 0.5)}"/>
  <path class="f" fill="#ffd23f" d="${SKIRT}"/>
  <path class="f" fill="#ff9f1c" d="M150 252 C122 284 102 312 90 336 C104 352 120 352 133 337 C146 354 164 354 178 339 C190 356 210 356 222 339 C236 354 254 354 267 337 C280 352 296 352 310 336 C298 312 278 284 250 252Z"/>
  <path class="f" fill="#9a6238" d="${ARM_L}"/>
  <path class="f" fill="#9a6238" d="${ARM_R}"/>
  <path class="f" fill="#ff9f1c" d="${BODICE}"/>
  <circle class="f" fill="#fff3b0" cx="150" cy="242" r="24"/>
  <circle class="f" fill="#fff3b0" cx="250" cy="242" r="24"/>
  <circle class="f" fill="#9a6238" cx="200" cy="150" r="68"/>
  <path class="f" fill="#4a2f27" d="M132 142 C130 98 170 79 200 81 C230 79 270 98 268 142 C258 128 244 124 235 133 C226 116 208 114 200 125 C192 114 174 116 165 133 C156 124 142 128 132 142Z"/>
  <path class="f" fill="#ffd23f" d="M164 90 L170 56 L186 70 L200 42 L214 70 L230 56 L236 90 C214 82 186 82 164 90Z"/>
  <circle class="f" fill="#ff5f8f" cx="200" cy="72" r="8"/>
  <path class="f" fill="#ff5f8f" d="M200 262 C182 248 180 232 191 229 C196 228 199 231 200 235 C201 231 204 228 209 229 C220 232 218 248 200 262Z"/>
</g>${face(200, 160)}`,
  },
  princessMar: {
    name: { en: 'Princess Mar', es: 'Princesa Mar' },
    cat: 'princess',
    say: { en: 'Princess Mar loves the blue sea.', es: 'A la princesa Mar le encanta el mar azul.' },
    svg: `
<g ${O}>
  <path class="f" fill="#3b3350" d="M124 150 C112 58 288 58 276 150 L294 300 L106 300Z"/>
  <path class="f" fill="#2ec4b6" d="${SKIRT}"/>
  <path class="f" fill="#b5f0e6" d="M184 262 C172 300 162 340 158 378 L242 378 C238 340 228 300 216 262Z"/>
  <path class="f" fill="#3a86ff" d="M77 356 C118 344 160 368 200 356 C240 344 282 368 323 356 C328 364 331 371 334 378 L66 378 C69 371 72 364 77 356Z"/>
  <path class="f" fill="#ecc19c" d="${ARM_L}"/>
  <path class="f" fill="#ecc19c" d="${ARM_R}"/>
  <path class="f" fill="#3a86ff" d="${BODICE}"/>
  <circle class="f" fill="#ecc19c" cx="200" cy="150" r="68"/>
  <path class="f" fill="#3b3350" d="M132 156 C128 100 168 79 200 81 C232 79 272 100 268 156 C262 144 256 134 250 128 L150 128 C144 134 138 144 132 156Z"/>
  <path class="f" fill="#bcd9f5" d="M154 88 C146 62 158 50 172 62 C176 40 190 28 200 28 C210 28 224 40 228 62 C242 50 254 62 246 88 C218 80 182 80 154 88Z"/>
  <circle class="f" fill="#ff8fc0" cx="200" cy="60" r="10"/>
  <path class="f" fill="#b5f0e6" d="M200 224 L216 242 L200 262 L184 242Z"/>
</g>${face(200, 160)}`,
  },
  queen: {
    name: { en: 'Queen', es: 'Reina' },
    cat: 'princess',
    say: { en: 'The queen wears a tall crown.', es: 'La reina usa una corona alta.' },
    svg: `
<g ${O}>
  <ellipse class="f" fill="#c9c9d6" cx="200" cy="82" rx="64" ry="32"/>
  <path class="f" fill="#9b5de5" d="M150 240 C108 296 78 345 66 378 L334 378 C322 345 292 296 250 240Z"/>
  <path class="f" fill="#ffffff" d="M73 360 C85 347 98 347 110 359 C124 346 142 346 155 359 C170 346 186 346 200 359 C214 346 230 346 245 359 C260 346 276 346 290 359 C302 347 315 347 327 360 L334 378 L66 378Z"/>
  <circle class="f" fill="#c98f62" cx="121" cy="298" r="15"/>
  <circle class="f" fill="#c98f62" cx="279" cy="298" r="15"/>
  <path class="f" fill="#7b3fc4" d="M158 232 C128 246 112 268 108 288 C116 300 130 300 138 290 C144 278 154 268 170 262Z"/>
  <path class="f" fill="#7b3fc4" d="M242 232 C272 246 288 268 292 288 C284 300 270 300 262 290 C256 278 246 268 230 262Z"/>
  <path class="f" fill="#ffffff" d="M148 226 C164 212 236 212 252 226 C266 234 264 254 249 253 C246 266 226 268 220 257 C214 270 186 270 180 257 C174 268 154 266 151 253 C136 254 134 234 148 226Z"/>
  <circle class="f" fill="#ffd23f" cx="200" cy="278" r="14"/>
  <circle class="f" fill="#c98f62" cx="200" cy="150" r="68"/>
  <path class="f" fill="#c9c9d6" d="M132 148 C132 98 174 79 200 82 C226 79 268 98 268 148 C248 136 220 120 200 98 C180 120 152 136 132 148Z"/>
  <path class="f" fill="#ffd23f" d="M166 90 L158 34 L180 54 L200 22 L220 54 L242 34 L234 90 C212 82 188 82 166 90Z"/>
  <circle class="f" fill="#ff5f8f" cx="200" cy="66" r="9"/>
</g>${face(200, 160)}`,
  },
  castle: {
    name: { en: 'Castle', es: 'Castillo' },
    cat: 'princess',
    say: { en: 'The princess lives in the castle.', es: 'La princesa vive en el castillo.' },
    svg: `
<g ${O}>
  <path fill="none" d="M200 70 L200 26"/>
  <path class="f" fill="#ffd23f" d="M200 26 L240 38 L200 52Z"/>
  <path fill="none" d="M88 124 L88 84"/>
  <path class="f" fill="#6fd3ff" d="M88 84 L122 95 L88 108Z"/>
  <path fill="none" d="M312 124 L312 84"/>
  <path class="f" fill="#6fd3ff" d="M312 84 L346 95 L312 108Z"/>
  <path class="f" fill="#d9c8ff" d="M152 146 L248 146 L248 300 L152 300Z"/>
  <path class="f" fill="#a66bff" d="M134 150 L200 62 L266 150Z"/>
  <path class="f" fill="#efe6ff" d="M122 374 L122 246 L148 246 L148 264 L169 264 L169 246 L190 246 L190 264 L210 264 L210 246 L231 246 L231 264 L252 264 L252 246 L278 246 L278 374Z"/>
  <path class="f" fill="#d9c8ff" d="M50 192 L126 192 L126 374 L50 374Z"/>
  <path class="f" fill="#d9c8ff" d="M274 192 L350 192 L350 374 L274 374Z"/>
  <path class="f" fill="#ff6fa5" d="M34 196 L88 112 L142 196Z"/>
  <path class="f" fill="#ff6fa5" d="M258 196 L312 112 L366 196Z"/>
  <path class="f" fill="#c9834f" d="M166 374 L166 322 A34 34 0 0 1 234 322 L234 374Z"/>
  <circle class="f" fill="#6fd3ff" cx="200" cy="194" r="22"/>
  <path class="f" fill="#6fd3ff" d="M70 290 L70 250 A18 18 0 0 1 106 250 L106 290Z"/>
  <path class="f" fill="#6fd3ff" d="M294 290 L294 250 A18 18 0 0 1 330 250 L330 290Z"/>
</g>`,
  },
  crown: {
    name: { en: 'Crown', es: 'Corona' },
    cat: 'princess',
    say: { en: 'The crown is shiny and gold.', es: 'La corona es brillante y dorada.' },
    svg: `
<g ${O}>
  <path class="f" fill="#ffd23f" d="M72 300 L50 128 L128 196 L200 76 L272 196 L350 128 L328 300Z"/>
  <path class="f" fill="#ffab2e" d="M62 288 L338 288 C348 288 354 296 354 306 L354 338 C354 348 348 356 338 356 L62 356 C52 356 46 348 46 338 L46 306 C46 296 52 288 62 288Z"/>
  <circle class="f" fill="#ff5f8f" cx="50" cy="122" r="22"/>
  <circle class="f" fill="#ff5f8f" cx="350" cy="122" r="22"/>
  <circle class="f" fill="#6fd3ff" cx="200" cy="70" r="24"/>
  <path class="f" fill="#ff4d6d" d="M200 262 C166 236 160 204 180 196 C190 192 198 198 200 206 C202 198 210 192 220 196 C240 204 234 236 200 262Z"/>
  <circle class="f" fill="#6fd3ff" cx="112" cy="322" r="20"/>
  <path class="f" fill="#a66bff" d="M200 296 L226 322 L200 348 L174 322Z"/>
  <circle class="f" fill="#5fd38a" cx="288" cy="322" r="20"/>
</g>`,
  },
  unicorn: {
    name: { en: 'Unicorn', es: 'Unicornio' },
    cat: 'princess',
    say: { en: 'The unicorn has a rainbow mane.', es: 'El unicornio tiene una melena de arcoíris.' },
    svg: `
<g ${O}>
  <path class="f" fill="#ffb3d1" d="M140 306 C112 262 70 244 34 258 C58 270 66 296 98 318Z"/>
  <path class="f" fill="#ffe08a" d="M136 318 C96 294 46 302 24 336 C54 330 78 348 112 348Z"/>
  <path class="f" fill="#a9d4ff" d="M140 330 C104 336 72 354 62 382 C90 366 122 374 150 358Z"/>
  <path class="f" fill="#a9d4ff" d="M246 84 C300 62 344 96 338 142 C320 126 298 128 276 138Z"/>
  <path class="f" fill="#a8ecd0" d="M270 128 C322 114 362 152 350 200 C332 182 308 182 282 190Z"/>
  <path class="f" fill="#ffe08a" d="M276 180 C328 172 360 212 344 258 C328 240 306 236 278 238Z"/>
  <path class="f" fill="#cdb4ff" d="M262 226 C312 224 340 262 322 304 C308 286 288 280 258 276Z"/>
  <path class="f" fill="#ffffff" d="M128 112 C114 76 122 54 138 46 C158 60 168 80 170 98Z"/>
  <path class="f" fill="#ffffff" d="M272 112 C286 76 278 54 262 46 C242 60 232 80 230 98Z"/>
  <ellipse class="f" fill="#ffffff" cx="200" cy="300" rx="82" ry="72"/>
  <ellipse class="f" fill="#ffffff" cx="134" cy="346" rx="38" ry="30"/>
  <ellipse class="f" fill="#cdb4ff" cx="132" cy="348" rx="21" ry="16"/>
  <ellipse class="f" fill="#ffffff" cx="266" cy="346" rx="38" ry="30"/>
  <ellipse class="f" fill="#cdb4ff" cx="268" cy="348" rx="21" ry="16"/>
  <path class="f" fill="#ffffff" d="M156 240 L156 312 a19 19 0 0 0 38 0 L194 240Z"/>
  <path class="f" fill="#cdb4ff" d="M156 298 h38 v14 a19 19 0 0 1 -38 0Z"/>
  <path class="f" fill="#ffffff" d="M206 240 L206 312 a19 19 0 0 0 38 0 L244 240Z"/>
  <path class="f" fill="#cdb4ff" d="M206 298 h38 v14 a19 19 0 0 1 -38 0Z"/>
  <circle class="f" fill="#ffffff" cx="200" cy="162" r="88"/>
  <path class="f" fill="#ffd23f" d="M176 98 L200 20 L224 98 Q200 108 176 98Z"/>
  <path fill="none" d="M186 72 L214 62 M193 48 L207 43"/>
  <path class="f" fill="#cdb4ff" d="M206 94 C168 76 130 94 120 142 C138 124 154 124 164 136 C174 120 190 116 206 118Z"/>
  <path class="f" fill="#ffb3d1" d="M194 94 C242 68 292 100 294 162 C278 140 260 136 246 146 C236 128 218 120 194 118Z"/>
</g>${face(200, 182)}`,
  },
  dragon: {
    name: { en: 'Dragon', es: 'Dragón' },
    cat: 'princess',
    say: { en: 'The baby dragon is friendly.', es: 'El dragón bebé es amistoso.' },
    svg: `
<g ${O}>
  <path class="f" fill="#5fc96a" d="M262 330 C320 356 378 330 366 284 L346 296 C350 318 316 320 280 296Z"/>
  <path class="f" fill="#ffa63d" d="M338 300 L352 256 L380 290Z"/>
  <path class="f" fill="#ffa63d" d="M124 226 C100 180 60 174 38 200 C54 200 62 212 62 224 C76 218 86 226 88 238 C100 232 112 240 122 254Z"/>
  <path class="f" fill="#ffa63d" d="M276 226 C300 180 340 174 362 200 C346 200 338 212 338 224 C324 218 314 226 312 238 C300 232 288 240 278 254Z"/>
  <ellipse class="f" fill="#5fc96a" cx="152" cy="360" rx="36" ry="17"/>
  <ellipse class="f" fill="#5fc96a" cx="248" cy="360" rx="36" ry="17"/>
  <ellipse class="f" fill="#5fc96a" cx="200" cy="282" rx="94" ry="86"/>
  <ellipse class="f" fill="#d9f7a1" cx="200" cy="294" rx="58" ry="62"/>
  <path fill="none" d="M144 288 Q200 304 256 288 M150 322 Q200 338 250 322"/>
  <ellipse class="f" fill="#5fc96a" cx="124" cy="272" rx="20" ry="30" transform="rotate(20 124 272)"/>
  <ellipse class="f" fill="#5fc96a" cx="276" cy="272" rx="20" ry="30" transform="rotate(-20 276 272)"/>
  <path class="f" fill="#ffa63d" d="M178 84 L200 34 L222 84Z"/>
  <path class="f" fill="#fff3b0" d="M128 104 C114 84 116 62 130 48 C150 56 164 70 168 88Z"/>
  <path class="f" fill="#fff3b0" d="M272 104 C286 84 284 62 270 48 C250 56 236 70 232 88Z"/>
  <ellipse class="f" fill="#5fc96a" cx="200" cy="150" rx="96" ry="82"/>
</g><g fill="#fff"><circle cx="156" cy="172" r="11"/><circle cx="244" cy="172" r="11"/></g>${face(200, 152)}`,
  },
  wand: {
    name: { en: 'Magic wand', es: 'Varita mágica' },
    cat: 'princess',
    say: { en: 'The magic wand makes sparkles.', es: 'La varita mágica hace destellos.' },
    svg: `
<g ${O}>
  <g transform="translate(-22 6) rotate(26 200 200)">
    <rect class="f" fill="#ff8fc0" x="188" y="150" width="24" height="226" rx="12"/>
    <path class="f" fill="#a66bff" d="M200 244 C170 214 140 220 138 246 C136 272 170 276 200 244Z"/>
    <path class="f" fill="#a66bff" d="M200 244 C230 214 260 220 262 246 C264 272 230 276 200 244Z"/>
    <path class="f" fill="#cdb4ff" d="M194 250 C182 274 170 288 156 300 L178 304 L184 322 C196 302 202 280 206 252Z"/>
    <path class="f" fill="#cdb4ff" d="M206 250 C218 274 230 288 244 300 L222 304 L216 322 C204 302 198 280 194 252Z"/>
    <circle class="f" fill="#ff5f8f" cx="200" cy="244" r="15"/>
    <path class="f" fill="#ffd23f" d="${star(200, 112, 96, 58)}"/>
    <path class="f" fill="#fff3b0" d="${star(200, 112, 48, 29)}"/>
  </g>
  <path class="f" fill="#6fd3ff" d="${star(84, 96, 30, 11, 4)}"/>
  <path class="f" fill="#ff8fc0" d="${star(330, 262, 26, 10, 4)}"/>
</g>`,
  },
};
