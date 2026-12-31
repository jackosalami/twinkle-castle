// Clean and healthy: brush the germs off the teeth, and wash the germs off dirty hands.
// Both games follow the real routine step by step, and the child does every step.
import { h, $, $$, L, say, sfx, burst, wait, rand, pick } from '../core.js';
import { HY_VIEWBOX, HY_DEFS, MOUTH, HANDS, PROPS } from '../art/hygiene.js';

const NS = 'http://www.w3.org/2000/svg';
const prop = (name, x, y, s = 1, rot = 0) =>
  `<g class="prop" data-prop="${name}" transform="translate(${x} ${y}) scale(${s}) rotate(${rot})"><g class="in">${PROPS[name]}</g></g>`;
const scene = (inner) => `<svg class="hy" viewBox="${HY_VIEWBOX}">${HY_DEFS}${inner}<g class="germs"></g><g class="fx"></g></svg>`;

const T = {
  pick: { en: 'What do you want to clean? Teeth or hands?', es: '¿Qué quieres limpiar? ¿Los dientes o las manos?' },
  // teeth
  paste: { en: 'Oh no, germs on the teeth! Put toothpaste on the toothbrush. Tap the toothpaste!', es: '¡Oh no, hay microbios en los dientes! Pon pasta en el cepillo. ¡Toca la pasta de dientes!' },
  brush: { en: 'Now brush, brush, brush! Scrub every tooth.', es: '¡Ahora cepilla, cepilla, cepilla! Talla todos los dientes.' },
  rinseMouth: { en: 'The germs are gone! Now rinse. Tap the cup of water.', es: '¡Ya no hay microbios! Ahora enjuaga. Toca el vaso de agua.' },
  teethDone: { en: 'Sparkling clean teeth! Brush your teeth in the morning and at night.', es: '¡Dientes limpios y brillantes! Cepilla tus dientes en la mañana y en la noche.' },
  // hands
  water: { en: 'Uh-oh, dirty hands! Turn on the water. Tap the faucet!', es: '¡Uy, manos sucias! Abre el agua. ¡Toca la llave!' },
  soap: { en: 'Now get some soap. Tap the soap!', es: 'Ahora ponte jabón. ¡Toca el jabón!' },
  scrub: { en: 'Scrub, scrub, scrub! Rub your hands all over.', es: '¡Talla, talla, talla! Frota bien tus manos.' },
  rinseHands: { en: 'No more germs! Rinse off the bubbles. Tap the faucet!', es: '¡Ya no hay microbios! Enjuaga las burbujas. ¡Toca la llave!' },
  dry: { en: 'Now dry your hands. Tap the towel!', es: 'Ahora seca tus manos. ¡Toca la toalla!' },
  handsDone: { en: 'Clean hands! Wash your hands before you eat and after you use the bathroom.', es: '¡Manos limpias! Lávate las manos antes de comer y después de ir al baño.' },
  germBye: [{ en: 'Bye bye, germ!', es: '¡Adiós, microbio!' }, { en: 'Pop!', es: '¡Pum!' }, { en: 'Go away, germ!', es: '¡Fuera, microbio!' }],
};

export default {
  id: 'clean', name: { en: 'Clean & healthy', es: 'Limpio y sano' }, tint: '#cdefff',
  icon: () => `<svg class="art" viewBox="${HY_VIEWBOX}">${HY_DEFS}${MOUTH.replaceAll('class="dirty"', 'class="dirty" opacity="0"')}</svg>`,
  start(stage, api) {
    let dead = false, timer = 0, lastAct = Date.now(), hintTarget = () => null, hintText = T.pick;
    const active = () => { lastAct = Date.now(); };
    timer = setInterval(() => {
      if (dead || document.querySelector('.overlay') || Date.now() - lastAct < 7500) return;
      lastAct = Date.now() + 2500;
      const n = hintTarget();
      if (n) api.point(n);
      say(hintText);
    }, 1000);
    const step = (name, text, target) => {
      stage.dataset.step = name; // read by the automated play test
      hintText = text; hintTarget = target; active();
      $$('.prop.want', stage).forEach((n) => n.classList.remove('want'));
      const n = target();
      if (n && n.classList.contains('prop')) n.classList.add('want');
      return api.prompt(text);
    };

    // ---------- shared scene helpers ----------
    function setup(svg) {
      const inv = () => svg.getScreenCTM().inverse();
      const toUser = (x, y) => { const p = new DOMPoint(x, y).matrixTransform(inv()); return [p.x, p.y]; };
      const boxOf = (node) => {
        const r = node.getBoundingClientRect();
        const [x0, y0] = toUser(r.left, r.top), [x1, y1] = toUser(r.right, r.bottom);
        return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
      };
      const fx = $('.fx', svg), germLayer = $('.germs', svg);
      const add = (layer, html, x, y, s, cls) => {
        const g = document.createElementNS(NS, 'g');
        g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(2)})`);
        g.setAttribute('class', cls);
        g.innerHTML = `<g class="in">${html}</g>`;
        layer.appendChild(g);
        return g;
      };
      return {
        toUser, boxOf,
        bubble(x, y, keep = false) {
          const g = add(fx, PROPS.bubble, x + rand(-18, 18), y + rand(-18, 18), rand(0.7, 1.7), keep ? 'bub suds' : 'bub');
          if (!keep) setTimeout(() => g.remove(), 1300);
          return g;
        },
        sparkle(x, y) { const g = add(fx, PROPS.sparkle, x, y, rand(0.8, 1.4), 'spk'); setTimeout(() => g.remove(), 1500); },
        germ(x, y, i) { const g = add(germLayer, PROPS.germs[i % PROPS.germs.length], x, y, 0.85, 'germ'); g._x = x; g._y = y; g._p = 0; return g; },
        pop(g) {
          if (g._gone) return;
          g._gone = true; g.classList.add('gone'); sfx.pop();
          const r = g.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 8);
          setTimeout(() => g.remove(), 380);
        },
      };
    }

    // ---------- chooser ----------
    function chooser() {
      if (dead) return;
      stage.innerHTML = '';
      stage.dataset.step = 'pick';
      const el = h(`<div class="choices n2">
        <button class="choice" data-game="teeth"><span class="choice-art"><svg class="art" viewBox="${HY_VIEWBOX}">${HY_DEFS}${MOUTH}</svg></span></button>
        <button class="choice" data-game="hands"><span class="choice-art"><svg class="art" viewBox="${HY_VIEWBOX}">${HY_DEFS}${HANDS}</svg></span></button></div>`);
      stage.appendChild(el);
      $$('.choice', el).forEach((b) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); sfx.pop(); (b.dataset.game === 'teeth' ? teeth : hands)(); }));
      hintText = T.pick; hintTarget = () => pick($$('.choice', el)); active();
      api.prompt(T.pick);
    }

    // ---------- teeth ----------
    function teeth() {
      stage.innerHTML = '';
      const svg = h(scene(`${MOUTH}${prop('tube', 72, 290, 0.95)}${prop('cup', 728, 400, 0.95)}${prop('brush', 700, 120, 0.8, 20)}`));
      const wrap = h('<div class="hy-wrap"></div>'); wrap.appendChild(svg); stage.appendChild(wrap);
      const S = setup(svg);
      const brush = $('[data-prop="brush"]', svg), tube = $('[data-prop="tube"]', svg), cup = $('[data-prop="cup"]', svg);
      const list = $$('.tooth', svg).map((node) => ({ node, dirt: 1, box: S.boxOf(node), germ: null }));
      list.forEach((t, i) => { if (i % 3 !== 1) t.germ = S.germ(t.box.x + rand(-8, 8), t.box.y + rand(-10, 10), i); });
      let phase = 'paste', down = false, last = null, foam = 0;
      const dirty = () => list.filter((t) => t.dirt > 0);

      function scrub(t, amount, x, y) {
        if (t.dirt <= 0) return;
        t.dirt = Math.max(0, t.dirt - amount);
        $('.dirty', t.node)?.setAttribute('opacity', t.dirt.toFixed(2));
        if (t.dirt > 0) return;
        if (t.germ) { S.pop(t.germ); if (Math.random() < 0.4) say(pick(T.germBye)); }
        sfx.note(12 - dirty().length); S.sparkle(t.box.x, t.box.y - 10);
        stage.dataset.left = dirty().length;
        if (!dirty().length) allClean();
      }
      async function allClean() {
        phase = 'wait';
        brush.setAttribute('transform', 'translate(700 120) scale(0.8) rotate(20)');
        sfx.good();
        await wait(500);
        if (dead) return;
        phase = 'rinse';
        step('rinse', T.rinseMouth, () => cup);
      }
      svg.addEventListener('pointerdown', async (e) => {
        e.preventDefault(); active(); api.unpoint();
        try { svg.setPointerCapture(e.pointerId); } catch { /* synthetic events */ }
        const [x, y] = S.toUser(e.clientX, e.clientY);
        const p = e.target.closest('.prop');
        if (phase === 'paste') {
          if (p === tube) {
            phase = 'brush';
            tube.classList.add('bump'); sfx.drop();
            $('.paste', brush)?.setAttribute('opacity', '1');
            step('brush', T.brush, () => dirty()[0]?.node);
          } else { sfx.tap(); api.point(tube); }
          return;
        }
        if (phase === 'brush') {
          down = true; last = [x, y];
          brush.setAttribute('transform', `translate(${x} ${y}) scale(0.8)`);
          const t = list.find((q) => Math.abs(x - q.box.x) < q.box.w / 2 + 6 && Math.abs(y - q.box.y) < q.box.h / 2 + 6);
          if (t) { scrub(t, 0.34, x, y); S.bubble(x, y); sfx.tap(); }
          return;
        }
        if (phase === 'rinse') {
          if (p !== cup) { sfx.tap(); api.point(cup); return; }
          phase = 'wait';
          cup.classList.add('bump'); sfx.whoosh();
          $$('.bub', svg).forEach((n) => n.remove());
          const m = S.boxOf($('.mouth', svg));
          for (let i = 0; i < 14; i++) setTimeout(() => !dead && S.bubble(m.x + rand(-m.w / 3, m.w / 3), m.y + rand(-m.h / 4, m.h / 4)), i * 70);
          await wait(1200);
          if (dead) return;
          list.forEach((t, i) => setTimeout(() => !dead && S.sparkle(t.box.x, t.box.y), i * 90));
          sfx.sparkle();
          stage.dataset.step = 'done';
          await api.prompt(T.teethDone);
          await wait(900);
          if (!dead && api.alive()) api.reward(chooser);
        }
      });
      svg.addEventListener('pointermove', (e) => {
        if (!down || phase !== 'brush') return;
        active();
        const [x, y] = S.toUser(e.clientX, e.clientY);
        const d = Math.hypot(x - last[0], y - last[1]);
        if (d < 2) return;
        last = [x, y];
        brush.setAttribute('transform', `translate(${x} ${y}) scale(0.8)`);
        foam += d;
        list.forEach((t) => { if (Math.abs(x - t.box.x) < t.box.w / 2 + 14 && Math.abs(y - t.box.y) < t.box.h / 2 + 14) scrub(t, d / 240, x, y); });
        if (foam > 36) { foam = 0; S.bubble(x, y); }
      });
      const up = () => { down = false; };
      svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
      stage.dataset.left = 12;
      step('paste', T.paste, () => tube);
    }

    // ---------- hands ----------
    function hands() {
      stage.innerHTML = '';
      const svg = h(scene(`${HANDS}<g class="stream" transform="translate(400 96)" opacity="0"><path d="M-15 0h30c6 120 34 250 70 400H-85C-49 250-21 120-15 0z" fill="#8fd8ff" opacity=".75"/><path d="M-5 0h10c2 120 10 250 22 400h-54C-15 250-7 120-5 0z" fill="#dff5ff" opacity=".8"/></g>
        ${prop('faucet', 400, 96, 0.82)}${prop('soap', 78, 330, 0.9)}${prop('towel', 728, 290, 0.9)}`));
      const wrap = h('<div class="hy-wrap"></div>'); wrap.appendChild(svg); stage.appendChild(wrap);
      const S = setup(svg);
      const faucet = $('[data-prop="faucet"]', svg), soap = $('[data-prop="soap"]', svg), towel = $('[data-prop="towel"]', svg), stream = $('.stream', svg);
      // Things to scrub away: every mud patch, and a germ sitting on or near each one.
      const spots = [];
      $$('.mud', svg).forEach((node, i) => {
        const box = S.boxOf(node);
        spots.push({ node, x: box.x, y: box.y, p: 0 });
        const g = S.germ(box.x + rand(-26, 26), box.y + rand(-30, 20), i);
        spots.push({ germ: g, x: g._x, y: g._y, p: 0 });
      });
      const handBoxes = $$('.hand', svg).map((n) => S.boxOf(n));
      const left = () => spots.filter((s) => s.p < 1);
      let phase = 'water', down = false, last = null, foam = 0;

      const pour = async () => {
        faucet.classList.add('bump'); sfx.whoosh();
        stream.setAttribute('opacity', '1'); stream.classList.add('flow');
        await wait(1500);
        stream.setAttribute('opacity', '0'); stream.classList.remove('flow'); faucet.classList.remove('bump');
      };
      function rub(s, amount) {
        if (s.p >= 1) return;
        s.p = Math.min(1, s.p + amount);
        if (s.node) s.node.setAttribute('opacity', (1 - s.p).toFixed(2));
        if (s.p < 1) return;
        if (s.germ) { S.pop(s.germ); if (Math.random() < 0.3) say(pick(T.germBye)); } else sfx.note(spots.length - left().length);
        stage.dataset.left = left().length;
        if (!left().length) clean();
      }
      async function clean() {
        phase = 'wait'; sfx.good();
        await wait(500);
        if (dead) return;
        phase = 'rinse';
        step('rinse', T.rinseHands, () => faucet);
      }
      svg.addEventListener('pointerdown', async (e) => {
        e.preventDefault(); active(); api.unpoint();
        try { svg.setPointerCapture(e.pointerId); } catch { /* synthetic events */ }
        const [x, y] = S.toUser(e.clientX, e.clientY);
        const p = e.target.closest('.prop');
        if (phase === 'water') {
          if (p !== faucet) { sfx.tap(); api.point(faucet); return; }
          phase = 'wait'; await pour(); if (dead) return;
          phase = 'soap'; step('soap', T.soap, () => soap);
        } else if (phase === 'soap') {
          if (p !== soap) { sfx.tap(); api.point(soap); return; }
          phase = 'scrub'; soap.classList.add('bump'); sfx.drop();
          handBoxes.forEach((b) => { for (let i = 0; i < 7; i++) S.bubble(b.x + rand(-b.w / 3, b.w / 3), b.y + rand(-b.h / 3, b.h / 4), true); });
          step('scrub', T.scrub, () => { const s = left()[0]; return s ? s.node || s.germ : null; });
        } else if (phase === 'scrub') {
          down = true; last = [x, y];
          let hit = false;
          spots.forEach((s) => { if (Math.hypot(x - s.x, y - s.y) < 52) { rub(s, 0.34); hit = true; } });
          if (hit) { S.bubble(x, y, true); sfx.tap(); }
        } else if (phase === 'rinse') {
          if (p !== faucet) { sfx.tap(); api.point(faucet); return; }
          phase = 'wait';
          setTimeout(() => $$('.bub', svg).forEach((n) => n.classList.add('wash')), 300);
          await pour(); if (dead) return;
          $$('.bub', svg).forEach((n) => n.remove());
          phase = 'dry'; step('dry', T.dry, () => towel);
        } else if (phase === 'dry') {
          if (p !== towel) { sfx.tap(); api.point(towel); return; }
          phase = 'wait'; towel.classList.add('bump'); sfx.whoosh();
          await wait(500);
          if (dead) return;
          handBoxes.forEach((b) => { for (let i = 0; i < 6; i++) setTimeout(() => !dead && S.sparkle(b.x + rand(-b.w / 3, b.w / 3), b.y + rand(-b.h / 3, b.h / 3)), i * 110); });
          sfx.sparkle();
          stage.dataset.step = 'done';
          await api.prompt(T.handsDone);
          await wait(900);
          if (!dead && api.alive()) api.reward(chooser);
        }
      });
      svg.addEventListener('pointermove', (e) => {
        if (!down || phase !== 'scrub') return;
        active();
        const [x, y] = S.toUser(e.clientX, e.clientY);
        const d = Math.hypot(x - last[0], y - last[1]);
        if (d < 2) return;
        last = [x, y]; foam += d;
        spots.forEach((s) => { if (Math.hypot(x - s.x, y - s.y) < 62) rub(s, d / 200); });
        if (foam > 44) { foam = 0; S.bubble(x, y, true); }
      });
      const up = () => { down = false; };
      svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
      stage.dataset.left = spots.length;
      step('water', T.water, () => faucet);
    }

    chooser();
    return () => { dead = true; clearInterval(timer); };
  },
};
