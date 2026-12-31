// Coloring studio: about 80 paints in seven sets (classic, pastel, neon, skin and earth, metallic, glitter,
// chromatic) and six tools (fill, thick brush that stays inside the shape, thin marker, stamps, eraser, undo).
// Everything is free. Paintings are saved on the device as shapes, so they survive reloads and rotation.
import { h, $, $$, L, say, sfx, burst, store, wait, idleHint } from '../core.js';
import { ART, art, byCat } from '../art/index.js';
import { the, hereIs } from '../words.js';

const NS = 'http://www.w3.org/2000/svg';
const INK = '#4a3560';

// ---------- Paints ----------
const flat = (list) => list.map(([c, en, es]) => ({ fill: c, stroke: c, en, es }));
const metal = (list) => list.map(([key, dark, base, light, en, es]) => ({ key: 'm-' + key, kind: 'metal', dark, base, light, en, es }));
const glit = (list) => list.map(([key, base, light, dark, en, es]) => ({ key: 'gl-' + key, kind: 'glitter', base, light, dark, en, es }));
const grad = (list) => list.map(([key, stops, en, es]) => ({ key: 'g-' + key, kind: 'grad', stops, en, es }));

export const SETS = [
  { name: { en: 'Classic colors', es: 'Colores clásicos' }, paints: flat([
    ['#ff4d4d', 'red', 'rojo'], ['#ff9a3c', 'orange', 'naranja'], ['#ffd93b', 'yellow', 'amarillo'], ['#5fd068', 'green', 'verde'],
    ['#62c8ff', 'light blue', 'azul claro'], ['#3d7bff', 'blue', 'azul'], ['#a66bff', 'purple', 'morado'], ['#ff7fbf', 'pink', 'rosa'],
    ['#9a6238', 'brown', 'café'], ['#4a4458', 'black', 'negro'], ['#aab0bd', 'gray', 'gris'], ['#ffffff', 'white', 'blanco']]) },
  { name: { en: 'Pastel colors', es: 'Colores pastel' }, paints: flat([
    ['#ffc6dc', 'baby pink', 'rosa bebé'], ['#ffd8b8', 'peach', 'durazno'], ['#fff2a8', 'butter yellow', 'amarillo mantequilla'], ['#c4f2cf', 'mint', 'menta'],
    ['#c2e6ff', 'sky blue', 'azul cielo'], ['#dccbff', 'lavender', 'lavanda'], ['#f0c6f5', 'lilac', 'lila'], ['#b8f0ea', 'aqua', 'aguamarina'],
    ['#fff6e0', 'cream', 'crema'], ['#f7a8b8', 'rose', 'rosado'], ['#b9c4ff', 'periwinkle', 'azul lavanda'], ['#cfe3b4', 'sage green', 'verde salvia']]) },
  { name: { en: 'Neon colors', es: 'Colores neón' }, paints: flat([
    ['#ff2bd6', 'neon pink', 'rosa neón'], ['#ff1744', 'neon red', 'rojo neón'], ['#ff7a00', 'neon orange', 'naranja neón'], ['#f6ff00', 'neon yellow', 'amarillo neón'],
    ['#a6ff00', 'lime', 'verde limón'], ['#39ff14', 'neon green', 'verde neón'], ['#00ffb3', 'neon turquoise', 'turquesa neón'], ['#00fff0', 'cyan', 'cian'],
    ['#00b7ff', 'electric blue', 'azul eléctrico'], ['#4d4dff', 'neon blue', 'azul neón'], ['#b300ff', 'neon violet', 'violeta neón'], ['#ff5e7a', 'neon coral', 'coral neón']]) },
  { name: { en: 'Skin and earth colors', es: 'Colores de piel y tierra' }, paints: flat([
    ['#fde3d0', 'light skin', 'piel clara'], ['#f6cfb4', 'peach skin', 'piel durazno'], ['#e8b48c', 'tan skin', 'piel canela'], ['#c98f62', 'brown skin', 'piel morena'],
    ['#9a6238', 'dark brown skin', 'piel café'], ['#5e3b28', 'deep brown skin', 'piel café oscuro'], ['#e9d8a6', 'sand', 'arena'], ['#6b4226', 'chocolate', 'chocolate'],
    ['#8a9a3b', 'olive', 'verde olivo'], ['#2f7d4f', 'forest green', 'verde bosque'], ['#2ec4b6', 'turquoise', 'turquesa'], ['#22306b', 'navy blue', 'azul marino']]) },
  { name: { en: 'Metallic colors', es: 'Colores metálicos' }, paints: metal([
    ['gold', '#b8860b', '#f2c12e', '#fff3b0', 'gold', 'oro'], ['silver', '#7d8590', '#c3cad3', '#ffffff', 'silver', 'plata'],
    ['bronze', '#7a4a1e', '#c58a4a', '#f3d2a2', 'bronze', 'bronce'], ['copper', '#8f3d1c', '#e0763f', '#ffc9a6', 'copper', 'cobre'],
    ['rose', '#b0607a', '#f2a3b8', '#ffe1ea', 'rose gold', 'oro rosa'], ['steel', '#2f5d8c', '#6fa3d8', '#d9ecff', 'metallic blue', 'azul metálico'],
    ['emerald', '#0f6b47', '#33b57e', '#c2f5dc', 'metallic green', 'verde metálico'], ['ruby', '#8c1230', '#e03e63', '#ffc2d0', 'metallic red', 'rojo metálico'],
    ['amethyst', '#4f2a8c', '#9a6be0', '#e3d2ff', 'metallic purple', 'morado metálico'], ['pearl', '#c9bfd9', '#f4eefb', '#ffffff', 'pearl', 'perla'],
    ['teal', '#0d6e73', '#35b9bf', '#c8f6f7', 'metallic turquoise', 'turquesa metálico'], ['onyx', '#17151f', '#4a4658', '#a9a4bd', 'metallic black', 'negro metálico']]) },
  { name: { en: 'Glitter colors', es: 'Colores con brillos' }, paints: glit([
    ['gold', '#f6c21c', '#fff6c9', '#d99a00', 'gold glitter', 'brillos dorados'], ['silver', '#c3cad3', '#ffffff', '#8b93a0', 'silver glitter', 'brillos plateados'],
    ['pink', '#ff6fb1', '#ffe3f1', '#e03a8c', 'pink glitter', 'brillos rosas'], ['red', '#f04a5a', '#ffd6da', '#b81f33', 'red glitter', 'brillos rojos'],
    ['orange', '#ff9838', '#ffe6c9', '#d96a00', 'orange glitter', 'brillos naranjas'], ['green', '#4cc86a', '#dcffe4', '#1f9440', 'green glitter', 'brillos verdes'],
    ['turq', '#2ec4b6', '#d6fffa', '#12897e', 'turquoise glitter', 'brillos turquesa'], ['blue', '#55b6ff', '#e6f5ff', '#1f86de', 'blue glitter', 'brillos azules'],
    ['purple', '#a66bff', '#efe3ff', '#6f33d6', 'purple glitter', 'brillos morados'], ['black', '#3b3548', '#d8d2ee', '#15121d', 'black glitter', 'brillos negros'],
    ['white', '#fbf8ff', '#ffffff', '#c9bfe6', 'white glitter', 'brillos blancos'], ['rainbow', 'rainbow', '#ffffff', '#ffffff', 'rainbow glitter', 'brillos arcoíris']]) },
  { name: { en: 'Magic colors', es: 'Colores mágicos' }, paints: grad([
    ['rainbow', ['#ff5d5d', '#ffa23f', '#ffe14d', '#6fdc6f', '#5db8ff', '#b57bff'], 'rainbow', 'arcoíris'],
    ['unicorn', ['#ffc6dc', '#fff2a8', '#c4f2cf', '#c2e6ff', '#dccbff'], 'unicorn rainbow', 'arcoíris de unicornio'],
    ['sunset', ['#ffd93b', '#ff8a3c', '#ff4d8d', '#8a4dff'], 'sunset', 'atardecer'],
    ['ocean', ['#b8fff0', '#2ec4b6', '#3d7bff', '#22306b'], 'ocean', 'océano'],
    ['galaxy', ['#1b1448', '#5a2ca0', '#d04ed6', '#ff9ad5'], 'galaxy', 'galaxia'],
    ['holo', ['#c8fff4', '#ffd1f7', '#d6d1ff', '#c2f0ff', '#fff6c2', '#ffd1f7'], 'holographic', 'holográfico'],
    ['fire', ['#fff27a', '#ffb02e', '#ff5a1f', '#c81e1e'], 'fire', 'fuego'],
    ['candy', ['#ff7fbf', '#ffffff', '#62c8ff', '#ffffff', '#ff7fbf'], 'cotton candy', 'algodón de azúcar'],
    ['forest', ['#eaff8f', '#7ddc5a', '#2f9d5f', '#0f5c4a'], 'forest', 'bosque'],
    ['berry', ['#ff9ad5', '#e0489a', '#8a2fb0', '#3b1d73'], 'berry', 'frutos rojos'],
    ['ice', ['#ffffff', '#d6f3ff', '#8fd3ff', '#b9c4ff'], 'ice', 'hielo'],
    ['peachy', ['#fff2a8', '#ffc9a6', '#ff9aa8', '#ffc6dc'], 'peach sunrise', 'amanecer durazno']]) },
];

/** Build the gradient and glitter definitions once; give every paint its fill (for shapes) and stroke (for brushes). */
function ensureDefs() {
  if ($('#paint-defs')) return;
  let defs = '';
  const stopsOf = (colors) => colors.map((c, i) => `<stop offset="${(i / (colors.length - 1)).toFixed(3)}" stop-color="${c}"/>`).join('');
  const sparkles = (light, dark) => `<g fill="${light}"><path d="M10 4l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><circle cx="30" cy="8" r="2.200"/><circle cx="36" cy="26" r="3"/><circle cx="8" cy="34" r="2"/><path d="M26 28l1.500 4 4 1.500-4 1.500-1.500 4-1.500-4-4-1.500 4-1.500z"/></g>
    <g fill="${dark}"><circle cx="22" cy="16" r="2.400"/><circle cx="14" cy="24" r="1.800"/><circle cx="38" cy="40" r="2.200"/><circle cx="40" cy="14" r="1.600"/></g>`;
  for (const set of SETS) for (const p of set.paints) {
    if (!p.kind) continue;
    if (p.kind === 'grad') {
      // Shapes take the whole gradient; brush strokes read it across the page so a straight line still shows color.
      defs += `<linearGradient id="${p.key}" x1="0" y1="0" x2="1" y2="1">${stopsOf(p.stops)}</linearGradient>`;
      defs += `<linearGradient id="${p.key}-u" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="170" y2="170" spreadMethod="reflect">${stopsOf(p.stops)}</linearGradient>`;
    } else if (p.kind === 'metal') {
      const s = [p.dark, p.base, p.light, '#ffffff', p.light, p.base, p.dark];
      defs += `<linearGradient id="${p.key}" x1="0" y1="0" x2="1" y2="1">${stopsOf(s)}</linearGradient>`;
      defs += `<linearGradient id="${p.key}-u" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="90" y2="90" spreadMethod="reflect">${stopsOf(s)}</linearGradient>`;
    } else if (p.kind === 'glitter') {
      const base = p.base === 'rainbow'
        ? `<linearGradient id="${p.key}-b" x1="0" y1="0" x2="1" y2="1">${stopsOf(['#ff7a7a', '#ffc15a', '#fff07a', '#8be28b', '#7ac6ff', '#c79bff'])}</linearGradient>`
        : '';
      defs += `${base}<pattern id="${p.key}" width="44" height="44" patternUnits="userSpaceOnUse"><rect width="44" height="44" fill="${base ? `url(#${p.key}-b)` : p.base}"/>${sparkles(p.light, base ? '#ffffff' : p.dark)}</pattern>`;
    }
    p.fill = `url(#${p.key})`;
    p.stroke = p.kind === 'glitter' ? p.fill : `url(#${p.key}-u)`;
  }
  document.body.appendChild(h(`<svg id="paint-defs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${defs}</defs></svg>`));
}

// ---------- Stamps (centered on 0,0, about 60 units wide) ----------
const STAMPS = [
  'M0-30l8.800 18 19.800 2.800-14.300 14 3.400 19.700L0 15.200l-17.700 9.300 3.400-19.700-14.300-14 19.800-2.800z',
  'M0 27C-22 10-30-3-26-15c4-12 20-13 26-2 6-11 22-10 26 2 4 12-4 25-26 42z',
  'M0-9a10 10 0 1 1 9.500-13A10 10 0 1 1 21-4 10 10 0 1 1 13 15 10 10 0 1 1-13 15 10 10 0 1 1-21-4 10 10 0 1 1-9.500-22 10 10 0 0 1 0-9z',
  'M-26 20l-6-38 17 14L0-26l15 22 17-14-6 38z',
  'M8-28a28 28 0 1 0 18 46A24 24 0 0 1 8-28z',
  'M0-6c-6-18-26-22-28-8-2 12 10 18 22 16-12 4-18 14-10 20 8 5 14-4 16-14 2 10 8 19 16 14 8-6 2-16-10-20 12 2 24-4 22-16C26-28 6-24 0-6z',
];

const ORDER = ['princess', 'animal', 'planet', 'space', 'thing'];
const allIds = () => ORDER.flatMap((c) => byCat(c));
const load = (id) => {
  const v = store.get('paint.' + id, null);
  if (!v) return { f: [], s: [] };
  return Array.isArray(v) ? { f: v, s: [] } : { f: v.f || [], s: v.s || [] };
};

let uid = 0;
/**
 * A layered picture: colored shapes at the bottom, brush strokes and stamps in the middle, the ink lines on top.
 * Call paper.mount() once the element is in the page (the brush clip shapes need real geometry).
 */
function makePaper(id, cls = '') {
  const n = ++uid, inner = ART[id].svg, saved = load(id);
  const svg = h(`<svg class="art ${cls}" viewBox="-14 -14 428 428" data-art="${id}"><defs></defs><g class="base">${inner}</g><g class="paint"></g><g class="lines">${inner}</g></svg>`);
  const shapes = $$('.base .f', svg);
  shapes.forEach((s, i) => { s.setAttribute('fill', saved.f[i] || '#ffffff'); s.dataset.i = i; });
  $$('.lines .f', svg).forEach((s) => { s.setAttribute('fill', 'none'); s.classList.remove('f'); });
  const layer = $('.paint', svg);
  const paper = {
    id, svg, shapes, layer,
    mount() {
      const inv = svg.getScreenCTM()?.inverse();
      if (!inv) return;
      const defs = $('defs', svg);
      shapes.forEach((s, i) => {
        const m = inv.multiply(s.getScreenCTM());
        const clone = s.cloneNode(false);
        clone.removeAttribute('class'); clone.removeAttribute('data-i'); clone.removeAttribute('stroke');
        clone.setAttribute('transform', `matrix(${m.a} ${m.b} ${m.c} ${m.d} ${m.e} ${m.f})`);
        const cp = document.createElementNS(NS, 'clipPath');
        cp.id = `clip${n}-${i}`;
        cp.appendChild(clone); defs.appendChild(cp);
      });
      saved.s.forEach((op) => paper.add(op));
    },
    /** Draw one saved or new operation: a stroke { c, p, w, d } or a stamp { k, x, y, p }. */
    add(op) {
      let node;
      if (op.d) {
        node = document.createElementNS(NS, 'path');
        node.setAttribute('d', op.d); node.setAttribute('fill', 'none'); node.setAttribute('stroke', op.p);
        node.setAttribute('stroke-width', op.w); node.setAttribute('stroke-linecap', 'round'); node.setAttribute('stroke-linejoin', 'round');
        if (op.c >= 0) node.setAttribute('clip-path', `url(#clip${n}-${op.c})`);
        node.setAttribute('class', 'st');
      } else {
        node = document.createElementNS(NS, 'path');
        node.setAttribute('d', STAMPS[op.k % STAMPS.length]); node.setAttribute('transform', `translate(${op.x} ${op.y})`);
        node.setAttribute('fill', op.p); node.setAttribute('stroke', INK); node.setAttribute('stroke-width', 3.5); node.setAttribute('stroke-linejoin', 'round');
        node.setAttribute('class', 'stamp');
      }
      node._op = op;
      layer.appendChild(node);
      return node;
    },
    save() {
      const s = [...layer.children].map((nd) => nd._op).slice(-320);
      store.set('paint.' + id, { f: shapes.map((x) => x.getAttribute('fill')), s });
    },
    /** How much of the picture has been colored: filled shapes plus shapes brushed inside. */
    progress() {
      const brushed = new Set([...layer.children].map((nd) => nd._op.c).filter((c) => c >= 0));
      return shapes.filter((s, i) => s.getAttribute('fill') !== '#ffffff' || brushed.has(i)).length / Math.max(1, shapes.length);
    },
  };
  return paper;
}

const TOOLS = [
  ['fill', '🪣', { en: 'Fill', es: 'Rellenar' }],
  ['brush', '🖌️', { en: 'Big brush', es: 'Pincel grande' }],
  ['marker', '🖍️', { en: 'Crayon', es: 'Crayón' }],
  ['stamp', '⭐', { en: 'Stamps', es: 'Sellos' }],
  ['eraser', '🧽', { en: 'Eraser', es: 'Borrador' }],
];

export default {
  id: 'color', name: { en: 'Coloring', es: 'Colorear' }, tint: '#ffd1e6',
  icon: () => art('princessLuna'),
  start(stage, api) {
    ensureDefs();
    let setIdx = store.get('paint.set', 0) % SETS.length, paint = SETS[0].paints[7], tool = 'fill';
    let paper = null, celebrated = false, stampTurn = 0;
    const undo = [];
    const el = h(`<div class="color-wrap">
      <div class="tools">
        <button class="round tool pics-btn" aria-label="${L({ en: 'Pictures', es: 'Dibujos' })}"><svg viewBox="0 0 48 48"><rect x="7" y="9" width="34" height="30" rx="5" fill="#fff" stroke="#4a3560" stroke-width="3.500"/><circle cx="18" cy="20" r="4" fill="#ffd23f" stroke="#4a3560" stroke-width="3"/><path d="M9 35l11-10 8 7 5-4 8 7" fill="none" stroke="#4a3560" stroke-width="3.500" stroke-linejoin="round"/></svg></button>
        ${TOOLS.map(([k, icon, name]) => `<button class="round tool" data-tool="${k}" aria-label="${L(name)}"><span>${icon}</span></button>`).join('')}
        <button class="round tool undo-btn" aria-label="${L({ en: 'Undo', es: 'Deshacer' })}"><span>↩️</span></button>
      </div>
      <div class="canvas"><button class="round done-btn" aria-label="${L({ en: 'I am finished', es: 'Ya terminé' })}"><span>✅</span></button></div>
      <div class="pal">
        <div class="pal-nav"><button class="round prev" aria-label="${L({ en: 'Other colors', es: 'Otros colores' })}"><span>◀</span></button>
          <div class="pal-dots"></div>
          <button class="round next" aria-label="${L({ en: 'More colors', es: 'Más colores' })}"><span>▶</span></button></div>
        <div class="pal-grid"></div>
      </div>
    </div>`);
    stage.appendChild(el);
    const canvas = $('.canvas', el), grid = $('.pal-grid', el);

    // ----- palette -----
    function showSet(i, speak = true) {
      setIdx = (i + SETS.length) % SETS.length;
      store.set('paint.set', setIdx);
      const set = SETS[setIdx];
      grid.innerHTML = set.paints.map((p, k) => `<button class="sw" data-k="${k}" aria-label="${L(p)}"><svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="25" fill="${p.fill}" stroke="${INK}" stroke-width="4"/></svg></button>`).join('');
      $('.pal-dots', el).innerHTML = SETS.map((_, k) => `<i class="${k === setIdx ? 'on' : ''}"></i>`).join('');
      $$('.sw', grid).forEach((b) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); choose(+b.dataset.k); }));
      mark();
      if (speak) { sfx.whoosh(); say(set.name); }
    }
    const mark = () => $$('.sw', grid).forEach((b) => b.classList.toggle('on', SETS[setIdx].paints[+b.dataset.k] === paint));
    function choose(k, speak = true) {
      paint = SETS[setIdx].paints[k];
      mark();
      if (tool === 'eraser') setTool('fill', false);
      if (speak) { sfx.tap(); say(paint); }
    }
    $('.pal .prev', el).addEventListener('click', () => showSet(setIdx - 1));
    $('.pal .next', el).addEventListener('click', () => showSet(setIdx + 1));

    // ----- tools -----
    function setTool(t, speak = true) {
      tool = t;
      $$('[data-tool]', el).forEach((b) => b.classList.toggle('on', b.dataset.tool === t));
      paper && paper.svg.setAttribute('data-tool', t);
      if (speak) { sfx.tap(); say(TOOLS.find((x) => x[0] === t)[2]); }
    }
    $$('[data-tool]', el).forEach((b) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); setTool(b.dataset.tool); }));
    $('.undo-btn', el).addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const u = undo.pop();
      if (!u) { sfx.oops(); return; }
      sfx.whoosh();
      if (u.type === 'fill') u.shape.setAttribute('fill', u.prev);
      else if (u.type === 'add') u.node.remove();
      else if (u.type === 'rm') paper.layer.appendChild(u.node);
      paper.save();
    });
    $('.done-btn', el).addEventListener('click', () => { if (!celebrated) { celebrated = true; finish(); } });

    // ----- drawing -----
    const toUser = (e) => {
      const m = paper.svg.getScreenCTM().inverse();
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
      return [Math.round(p.x * 10) / 10, Math.round(p.y * 10) / 10];
    };
    /** The shape under the finger, forgiving near misses on lines and tiny shapes. */
    function shapeAt(x, y) {
      for (const [dx, dy] of [[0, 0], [0, -16], [0, 16], [-16, 0], [16, 0], [-12, -12], [12, -12], [-12, 12], [12, 12]]) {
        const hit = document.elementsFromPoint(x + dx, y + dy).find((n) => n.classList?.contains('f') && paper.svg.contains(n));
        if (hit) return hit;
      }
      return null;
    }
    function erase(e) {
      const hit = document.elementsFromPoint(e.clientX, e.clientY).find((n) => (n.classList?.contains('st') || n.classList?.contains('stamp')) && paper.svg.contains(n));
      if (hit) { hit.remove(); undo.push({ type: 'rm', node: hit }); sfx.tap(); return true; }
      return false;
    }
    function attach() {
      const svg = paper.svg;
      let active = null, stroke = null, pts = null;
      svg.addEventListener('pointerdown', (e) => {
        if (active !== null) return;
        e.preventDefault();
        active = e.pointerId;
        try { svg.setPointerCapture(active); } catch { /* synthetic events */ }
        const shape = shapeAt(e.clientX, e.clientY);
        const [x, y] = toUser(e);
        if (tool === 'fill') {
          if (!shape) return;
          undo.push({ type: 'fill', shape, prev: shape.getAttribute('fill') });
          shape.setAttribute('fill', paint.fill);
          sfx.pop(); burst(e.clientX, e.clientY, 7);
        } else if (tool === 'stamp') {
          const node = paper.add({ k: stampTurn++, x, y, p: paint.fill });
          undo.push({ type: 'add', node });
          sfx.note(stampTurn); burst(e.clientX, e.clientY, 6);
        } else if (tool === 'eraser') {
          if (!erase(e) && shape && shape.getAttribute('fill') !== '#ffffff') {
            undo.push({ type: 'fill', shape, prev: shape.getAttribute('fill') });
            shape.setAttribute('fill', '#ffffff'); sfx.tap();
          }
        } else {
          // Big brush stays inside the shape it starts in; the crayon goes anywhere.
          const op = { c: tool === 'brush' && shape ? +shape.dataset.i : -1, p: paint.stroke, w: tool === 'brush' ? 30 : 9, d: `M${x} ${y}l0.01 0` };
          stroke = paper.add(op); pts = [[x, y]];
          undo.push({ type: 'add', node: stroke });
          sfx.tap();
        }
        after();
      });
      svg.addEventListener('pointermove', (e) => {
        if (e.pointerId !== active) return;
        if (tool === 'eraser') { erase(e); return; }
        if (!stroke) return;
        const [x, y] = toUser(e), last = pts[pts.length - 1];
        if (Math.hypot(x - last[0], y - last[1]) < 3) return;
        pts.push([x, y]);
        stroke._op.d = 'M' + pts.map((p) => p.join(' ')).join('L');
        stroke.setAttribute('d', stroke._op.d);
      });
      const end = (e) => {
        if (e.pointerId !== active) return;
        active = null; stroke = null; pts = null;
        after();
      };
      svg.addEventListener('pointerup', end);
      svg.addEventListener('pointercancel', end);
    }
    function after() {
      if (undo.length > 60) undo.shift();
      paper.save();
      if (!celebrated && paper.progress() >= 0.8) { celebrated = true; finish(); }
    }

    function open(id) {
      store.set('paint.last', id);
      undo.length = 0;
      $$('svg.paper', canvas).forEach((n) => n.remove());
      paper = makePaper(id, 'paper');
      canvas.appendChild(paper.svg);
      paper.mount();
      paper.svg.setAttribute('data-tool', tool);
      celebrated = paper.progress() >= 0.8;
      attach();
      api.prompt({ en: `${hereIs(id).en}! Pick a color and paint.`, es: `¡${hereIs(id).es}! Elige un color y pinta.` });
    }
    async function finish() {
      canvas.classList.add('done');
      sfx.sparkle();
      await say({ en: `Beautiful! You colored ${the(paper.id).en}!`, es: '¡Qué bonito! ¡Terminaste tu dibujo!' });
      await wait(900);
      canvas.classList.remove('done');
      if (api.alive()) api.reward(picker);
    }

    function picker() {
      const ov = h('<div class="overlay picker"><div class="card scroll"><div class="thumbs"></div></div></div>');
      const box = $('.thumbs', ov);
      document.body.appendChild(ov);
      allIds().forEach((pid) => {
        const b = h(`<button class="thumb" data-id="${pid}" aria-label="${L(ART[pid].name)}"></button>`);
        const p = makePaper(pid);
        b.appendChild(p.svg); box.appendChild(b);
        if (load(pid).s.length) p.mount();
        b.addEventListener('click', () => { ov.remove(); sfx.pop(); open(pid); });
      });
      ov.addEventListener('click', (e) => { if (e.target === ov) ov.remove(); });
      api.prompt({ en: 'Which picture do you want to color?', es: '¿Qué dibujo quieres colorear?' });
    }
    $('.pics-btn', el).addEventListener('click', () => { sfx.pop(); picker(); });

    let hintTurn = 0;
    const stopIdle = idleHint(stage, () => {
      if (document.querySelector('.overlay')) return;
      const blank = paper.shapes.find((s) => s.getAttribute('fill') === '#ffffff');
      api.point(hintTurn++ % 2 ? blank || paper.svg : $('.sw:not(.on)', el));
      say({ en: 'Pick a color and paint the picture!', es: '¡Elige un color y pinta el dibujo!' });
    }, 8000);

    showSet(setIdx, false);
    setTool('fill', false);
    const last = store.get('paint.last', null);
    open(last && ART[last] ? last : 'princessLuna');
    if (setIdx === 0) { paint = SETS[0].paints[7]; mark(); } else choose(0, false);
    return () => { stopIdle(); $$('.picker').forEach((n) => n.remove()); };
  },
};
