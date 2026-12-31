// Star shapes: tap the shining star, a line appears, and the hidden picture is revealed.
import { h, $, $$, say, sfx, burstAt, idleHint, wait } from '../core.js';
import { art } from '../art/index.js';
import { the } from '../words.js';

const SHAPES = [
  ['kite', [[200, 40], [330, 180], [200, 360], [70, 180]]],
  ['house', [[100, 350], [100, 190], [200, 80], [300, 190], [300, 350]]],
  ['star', [[200, 40], [294, 330], [48, 150], [352, 150], [106, 330]]],
  ['heart', [[200, 350], [60, 200], [95, 85], [200, 130], [305, 85], [340, 200]]],
  ['fish', [[55, 200], [160, 110], [265, 160], [345, 95], [345, 305], [265, 240], [160, 290]]],
  ['crown', [[85, 310], [60, 120], [140, 205], [200, 85], [260, 205], [340, 120], [315, 310]]],
  ['rocket', [[200, 30], [272, 140], [272, 275], [325, 360], [75, 360], [128, 275], [128, 140]]],
];
const NUM = { en: ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'], es: ['Uno', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete', 'Ocho'] };
const STAR = 'M0-26l7.600 15.500 17.100 2.500-12.400 12 2.900 17-15.200-8-15.200 8 2.900-17-12.400-12 17.100-2.500z';
const CLOSE = { en: 'Now tap the first star to close the shape!', es: '¡Ahora toca la primera estrella para cerrar la figura!' };
const PROMPT = { en: 'Tap the shining star!', es: '¡Toca la estrella que brilla!' };

export default {
  id: 'stars', name: { en: 'Star shapes', es: 'Estrellas' }, tint: '#d9d2ff', scene: 'night',
  icon: () => `<svg class="art" viewBox="0 0 400 400"><rect x="30" y="30" width="340" height="340" rx="60" fill="#3b2f78" stroke="#4a3560" stroke-width="8"/>
    <path d="M200 95 300 190 255 310 145 310 100 190z" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="4 16" stroke-linecap="round"/>
    ${[[200, 95], [300, 190], [255, 310], [145, 310], [100, 190]].map(([x, y]) => `<path transform="translate(${x} ${y}) scale(1.500)" d="${STAR}" fill="#ffd23f" stroke="#4a3560" stroke-width="4" stroke-linejoin="round"/>`).join('')}</svg>`,
  start(stage, api) {
    let stopIdle = null, dead = false;
    function build() {
      if (dead) return;
      stopIdle && stopIdle();
      const idx = api.level % SHAPES.length;
      const [id, pts] = SHAPES[idx];
      let next = 0, misses = 0;
      stage.innerHTML = '';
      const svg = h(`<svg class="constellation" viewBox="0 0 400 400">
        <g class="lines"></g>
        ${pts.map(([x, y], i) => `<g class="cstar" data-i="${i}" transform="translate(${x} ${y})"><circle r="46" fill="transparent"/><path class="glowring" d="${STAR}" transform="scale(1.700)"/><path class="body" d="${STAR}"/><text y="7" text-anchor="middle">${i + 1}</text></g>`).join('')}
      </svg>`);
      const wrap = h('<div class="sky-wrap"></div>');
      wrap.appendChild(svg);
      stage.appendChild(wrap);
      const mark = () => $$('.cstar', svg).forEach((g) => g.classList.toggle('next', +g.dataset.i === want()));
      const line = (a, b) => {
        const l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        l.setAttribute('x1', a[0]); l.setAttribute('y1', a[1]); l.setAttribute('x2', b[0]); l.setAttribute('y2', b[1]);
        $('.lines', svg).appendChild(l);
      };
      // The child closes the shape: after the last star, the first star shines again and waits for a tap.
      let closing = false;
      const want = () => (closing ? 0 : next);
      $$('.cstar', svg).forEach((g) => g.addEventListener('pointerdown', async (e) => {
        e.preventDefault();
        const i = +g.dataset.i;
        if (i !== want()) {
          sfx.tap();
          if (++misses >= 2) api.point($(`.cstar[data-i="${want()}"]`, svg));
          return;
        }
        misses = 0;
        if (closing) {
          closing = false; next = -1; mark();
          stopIdle();
          line(pts[pts.length - 1], pts[0]);
          sfx.note(pts.length); burstAt(g, 14); sfx.sparkle();
          svg.classList.add('closed');
          await wait(1100);
          if (dead || !api.alive()) return;
          svg.classList.add('fadeout');
          const pic = h(`<div class="reveal">${art(id)}</div>`);
          wrap.appendChild(pic);
          sfx.good();
          await say({ en: `You made a shape! It is ${the(id).en}!`, es: `¡Hiciste una figura! ¡Es ${the(id).es}!` });
          await wait(700);
          if (dead || !api.alive()) return;
          api.level = api.level + 1;
          api.reward(build);
          return;
        }
        g.classList.add('lit'); sfx.note(i); burstAt(g, 8);
        if (i > 0) line(pts[i - 1], pts[i]);
        next++;
        if (next === pts.length) {
          closing = true; mark();
          await say({ en: NUM.en[i], es: NUM.es[i] });
          if (closing && !dead) api.prompt(CLOSE);
        } else { mark(); say({ en: NUM.en[i], es: NUM.es[i] }); }
      }));
      mark();
      stopIdle = idleHint(stage, () => { api.point($(`.cstar[data-i="${want()}"]`, svg)); say(closing ? CLOSE : PROMPT); }, 6500);
      api.prompt(PROMPT);
    }
    build();
    return () => { dead = true; stopIdle && stopIdle(); };
  },
};
