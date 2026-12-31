// Counting: tap each picture once. Every tap says the next number; the last number is how many there are.
import { h, $, $$, L, say, sfx, burstAt, idleHint, pick, shuffle, wait } from '../core.js';
import { ART, art } from '../art/index.js';

const THINGS = {
  apple: { en: 'apples', es: 'manzanas' }, star: { en: 'stars', es: 'estrellas' }, heart: { en: 'hearts', es: 'corazones' },
  fish: { en: 'fish', es: 'peces' }, flower: { en: 'flowers', es: 'flores' }, duck: { en: 'ducks', es: 'patos' },
  cupcake: { en: 'cupcakes', es: 'pastelitos' }, crown: { en: 'crowns', es: 'coronas' }, frog: { en: 'frogs', es: 'ranas' },
};
const ONE = { apple: ['one apple', 'una manzana'], star: ['one star', 'una estrella'], heart: ['one heart', 'un corazón'], fish: ['one fish', 'un pez'],
  flower: ['one flower', 'una flor'], duck: ['one duck', 'un pato'], cupcake: ['one cupcake', 'un pastelito'], crown: ['one crown', 'una corona'], frog: ['one frog', 'una rana'] };
const NUM = { en: ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'], es: ['uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'] };
const maxFor = (level) => (level < 1 ? 3 : level < 3 ? 5 : level < 5 ? 7 : 10);

export default {
  id: 'count', name: { en: 'Counting', es: 'Contar' }, tint: '#ffd9d2',
  icon: () => `<svg class="art" viewBox="0 0 400 400">${[['1', 110, 170, '#ff8fc0'], ['2', 290, 170, '#6fd3ff'], ['3', 200, 320, '#ffd23f']].map(([n, x, y, c]) =>
    `<circle cx="${x}" cy="${y - 45}" r="82" fill="${c}" stroke="#4a3560" stroke-width="8"/><text x="${x}" y="${y}" text-anchor="middle" class="icon-letter">${n}</text>`).join('')}</svg>`,
  start(stage, api) {
    let dead = false, stopIdle = null, round = 0, lastN = 0;
    function build() {
      if (dead) return;
      stopIdle && stopIdle();
      const kinds = Object.keys(THINGS).filter((id) => ART[id]);
      const id = pick(kinds.length ? kinds : ['apple']);
      const max = maxFor(api.level);
      let n; do { n = 1 + Math.floor(Math.random() * max); } while (n === lastN && max > 1);
      lastN = n;
      let counted = 0;
      stage.innerHTML = '';
      const el = h(`<div class="count-wrap"><div class="count-items k${n}">${shuffle([...Array(n).keys()]).map(() =>
        `<button class="count-item">${art(id)}<b class="badge"></b></button>`).join('')}</div><div class="count-total" hidden></div></div>`);
      stage.appendChild(el);
      const prompt = { en: `How many ${THINGS[id].en}? Tap each one!`, es: ONE[id][1].startsWith('una') ? `¿Cuántas ${THINGS[id].es} hay? ¡Toca cada una!` : `¿Cuántos ${THINGS[id].es} hay? ¡Toca cada uno!` };
      $$('.count-item', el).forEach((b) => b.addEventListener('pointerdown', async (e) => {
        e.preventDefault();
        if (b.classList.contains('counted')) { sfx.tap(); return; }
        b.classList.add('counted');
        counted++;
        $('.badge', b).textContent = counted;
        sfx.note(counted - 1); burstAt(b, 8);
        const speaking = say({ en: NUM.en[counted - 1], es: NUM.es[counted - 1] });
        if (counted < n) return;
        stopIdle();
        await speaking; await wait(250);
        if (dead || !api.alive()) return;
        const total = $('.count-total', el);
        total.textContent = n; total.hidden = false;
        sfx.good();
        await say(n === 1 ? { en: `${ONE[id][0]}!`, es: `¡${ONE[id][1]}!` } : { en: `${NUM.en[n - 1]} ${THINGS[id].en}!`, es: `¡${NUM.es[n - 1]} ${THINGS[id].es}!` });
        await wait(600);
        if (dead || !api.alive()) return;
        if (++round % 3 === 0) { api.level = api.level + 1; api.reward(build); } else build();
      }));
      stopIdle = idleHint(stage, () => { api.point($('.count-item:not(.counted)', el)); say(prompt); }, 6500);
      api.prompt(prompt);
    }
    build();
    return () => { dead = true; stopIdle && stopIdle(); };
  },
};
