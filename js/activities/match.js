// Matching pairs: the cards show their pictures first, then turn over. Find two that are the same.
import { h, $$, say, sfx, burstAt, idleHint, sample, shuffle, wait } from '../core.js';
import { ART, art } from '../art/index.js';
import { the } from '../words.js';
import { twinkle } from '../app.js';

const pairsFor = (level) => (level < 1 ? 2 : level < 3 ? 3 : 4);
const PROMPT = { en: 'Find two pictures that are the same!', es: '¡Busca dos dibujos iguales!' };

export default {
  id: 'match', name: { en: 'Matching pairs', es: 'Parejas' }, tint: '#e8d9ff',
  icon: () => `<svg class="art" viewBox="0 0 400 400"><g stroke="#4a3560" stroke-width="8" stroke-linejoin="round"><rect x="40" y="80" width="150" height="210" rx="24" fill="#b79bff" transform="rotate(-8 115 185)"/>
    <rect x="210" y="110" width="150" height="210" rx="24" fill="#fff" transform="rotate(8 285 215)"/><path transform="rotate(8 285 215)" d="M285 165l15 31 34 5-25 24 6 34-30-16-30 16 6-34-25-24 34-5z" fill="#ffd23f"/>
    <path transform="rotate(-8 115 185)" d="M115 135l15 31 34 5-25 24 6 34-30-16-30 16 6-34-25-24 34-5z" fill="#fff"/></g></svg>`,
  start(stage, api) {
    let dead = false, stopIdle = null;
    async function build() {
      if (dead) return;
      stopIdle && stopIdle();
      const n = pairsFor(api.level);
      const ids = sample(Object.keys(ART), n);
      const deck = shuffle([...ids, ...ids]);
      let open = [], found = 0, locked = true;
      stage.innerHTML = '';
      const el = h(`<div class="match p${n}">${deck.map((id) =>
        `<button class="mcard up" data-id="${id}"><span class="face front">${art(id)}</span><span class="face back">${twinkle()}</span></button>`).join('')}</div>`);
      stage.appendChild(el);
      $$('.mcard', el).forEach((b) => b.addEventListener('pointerdown', async (e) => {
        e.preventDefault();
        if (locked) { sfx.tap(); b.classList.remove('wobble'); void b.offsetWidth; b.classList.add('wobble'); return; }
        if (b.classList.contains('up')) return;
        b.classList.add('up'); sfx.pop();
        open.push(b);
        if (open.length < 2) { say(ART[b.dataset.id].name); return; }
        const [a, c] = open; open = [];
        if (a.dataset.id === c.dataset.id) {
          a.classList.add('found'); c.classList.add('found');
          sfx.good(); burstAt(a, 10); burstAt(c, 10);
          found++;
          locked = true;
          await say({ en: `They match! ${the(a.dataset.id).en}!`, es: `¡Son iguales! ¡${the(a.dataset.id).es}!` });
          locked = false;
          if (found === n) {
            stopIdle();
            await wait(500);
            if (dead || !api.alive()) return;
            api.level = api.level + 1;
            api.reward(build);
          }
        } else {
          locked = true;
          say(ART[c.dataset.id].name);
          await wait(1300);
          a.classList.remove('up'); c.classList.remove('up');
          locked = false;
        }
      }));
      await api.prompt({ en: 'Look at the pictures!', es: '¡Mira los dibujos!' });
      await wait(1400 + n * 500);
      if (dead || !api.alive()) return;
      $$('.mcard', el).forEach((b) => b.classList.remove('up'));
      sfx.whoosh();
      locked = false;
      stopIdle = idleHint(stage, () => {
        const down = $$('.mcard:not(.up)', el);
        if (!down.length) return;
        // Point at the partner of the open card, or at any hidden card.
        const partner = open[0] && down.find((d) => d.dataset.id === open[0].dataset.id);
        api.point(partner || down[0]); say(PROMPT);
      }, 7000);
      api.prompt(PROMPT);
    }
    build();
    return () => { dead = true; stopIdle && stopIdle(); };
  },
};
