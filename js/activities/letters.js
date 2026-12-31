// Letters: one big letter at a time with a picture whose name starts with it, then "find the letter".
import { h, $, L, say, sfx, burstAt, settings, store, sample, idleHint } from '../core.js';
import { art, ART } from '../art/index.js';
import { ABC } from '../words.js';
import { quiz } from '../quiz.js';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const arrow = (flip) => `<svg viewBox="0 0 48 48" ${flip ? 'style="transform:scaleX(-1)"' : ''}><path d="M17 8l18 16-18 16z" fill="#fff" stroke="#4a3560" stroke-width="3.500" stroke-linejoin="round"/></svg>`;
const tile = (ch) => `<svg class="art" viewBox="0 0 400 400"><text x="200" y="285" text-anchor="middle" class="letter-big">${ch}</text></svg>`;

export default {
  id: 'letters', name: { en: 'Letters', es: 'Letras' }, tint: '#d5f5d0',
  icon: () => `<svg class="art" viewBox="0 0 400 400"><rect x="40" y="70" width="200" height="200" rx="34" fill="#ff8fc0" stroke="#4a3560" stroke-width="8"/><text x="140" y="225" text-anchor="middle" class="icon-letter">A</text>
    <rect x="170" y="160" width="190" height="190" rx="34" fill="#6fd3ff" stroke="#4a3560" stroke-width="8"/><text x="265" y="310" text-anchor="middle" class="icon-letter">B</text></svg>`,
  start(stage, api) {
    let stop = null, stopIdle = null, dead = false, sinceQuiz = 0;
    const map = ABC[settings.lang] || ABC.en;
    const AZ = settings.lang === 'es' ? 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('') : LETTERS, N = AZ.length;
    const phrase = (ch) => {
      const w = L(ART[map[ch]]?.name || '');
      return { en: `${ch}. ${ch} is for ${w}.`, es: `${ch}. ${ch} de ${w.toLowerCase()}.` };
    };
    function show(i) {
      if (dead) return;
      const pos = ((i % N) + N) % N, ch = AZ[pos];
      store.set('abc.pos', pos);
      const word = L(ART[map[ch]]?.name || '');
      stage.innerHTML = '';
      const el = h(`<div class="abc">
        <button class="round prev" aria-label="${L({ en: 'Back', es: 'Atrás' })}">${arrow(true)}</button>
        <button class="abc-letter"><b>${ch}</b><i>${ch.toLowerCase()}</i></button>
        <button class="abc-pic">${art(map[ch])}<span class="abc-word"><em>${word.charAt(0)}</em>${word.slice(1)}</span></button>
        <button class="round next pulse" aria-label="${L({ en: 'Next letter', es: 'Siguiente letra' })}">${arrow(false)}</button>
      </div>`);
      stage.appendChild(el);
      const speak = (b) => { sfx.pop(); burstAt(b, 8); b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); };
      $('.abc-letter', el).addEventListener('pointerdown', (e) => { e.preventDefault(); speak(e.currentTarget); say(ch + '.'); });
      $('.abc-pic', el).addEventListener('pointerdown', (e) => { e.preventDefault(); speak(e.currentTarget); say(phrase(ch)); });
      $('.prev', el).addEventListener('click', () => { sfx.whoosh(); show(pos - 1); });
      $('.next', el).addEventListener('click', () => {
        sfx.whoosh();
        if (++sinceQuiz >= 4) { sinceQuiz = 0; return game(pos); }
        show(pos + 1);
      });
      stopIdle && stopIdle();
      stopIdle = idleHint(stage, () => { api.point($('.next', el)); say(phrase(ch)); }, 9000);
      api.prompt(phrase(ch));
    }
    function game(pos) {
      stopIdle && stopIdle();
      // Ask for letters the child has just seen.
      const pool = [0, 1, 2, 3].map((k) => AZ[(((pos - k) % N) + N) % N]);
      let last = null;
      stop = quiz(stage, api, {
        rounds: 3,
        makeRound(level) {
          let ans; do { ans = pool[Math.floor(Math.random() * pool.length)]; } while (ans === last); last = ans;
          return {
            prompt: { en: `Where is the letter ${ans}?`, es: `¿Dónde está la letra ${ans}?` }, answer: ans,
            found: { en: `Yes! ${ans}!`, es: `¡Sí! ¡${ans}!` }, after: phrase(ans),
            choices: sample(pool, Math.min(4, 2 + level), ans).map((c) => ({ key: c, html: tile(c), name: { en: `the letter ${c}`, es: `la letra ${c}` } })),
          };
        },
        onDone() { api.level = Math.min(2, api.level + 1); api.reward(() => show(pos + 1)); },
      });
    }
    show(store.get('abc.pos', 0));
    return () => { dead = true; stop && stop(); stopIdle && stopIdle(); };
  },
};
