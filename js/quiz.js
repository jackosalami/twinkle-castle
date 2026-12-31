// "Find it" rounds shared by several activities. No fail state: a wrong tap names what was tapped,
// and the answer starts to glow after two misses or a few idle seconds.
import { h, $$, L, say, sfx, burstAt, idleHint, wait } from './core.js';

/**
 * @param stage  element to draw in
 * @param api    activity api from app.js
 * @param opts   { rounds, makeRound(level, i) -> { prompt, choices:[{key, html, name, the?}], answer, found?, after? }, onDone }
 */
export function quiz(stage, api, { rounds = 4, makeRound, onDone }) {
  let i = 0, stopIdle = null, dead = false;

  async function round() {
    if (dead || !api.alive()) return;
    stopIdle && stopIdle();
    const r = makeRound(api.level, i);
    let misses = 0, locked = false;
    stage.innerHTML = '';
    stage.dataset.answer = r.answer; // read by the automated play test
    const row = h(`<div class="choices n${r.choices.length}">${r.choices.map((c) =>
      `<button class="choice" data-key="${c.key}"><span class="choice-art">${c.html}</span></button>`).join('')}</div>`);
    stage.appendChild(row);
    const btnFor = (key) => row.querySelector(`[data-key="${CSS.escape(String(key))}"]`);
    const hint = () => api.point(btnFor(r.answer));
    stopIdle = idleHint(stage, () => { if (!locked) { say(r.prompt); hint(); } }, 6500);

    $$('.choice', row).forEach((b) => b.addEventListener('pointerdown', async (e) => {
      e.preventDefault();
      if (locked) return;
      const c = r.choices.find((x) => String(x.key) === b.dataset.key);
      if (c.key === r.answer) {
        locked = true; stopIdle();
        sfx.good(); burstAt(b, 16);
        b.classList.add('right');
        $$('.choice', row).forEach((o) => o !== b && o.classList.add('fade'));
        await say(r.found || { en: `Yes! ${cap(L(c.the || c.name))}!`, es: `¡Sí! ¡${cap(L(c.the || c.name))}!` });
        if (r.after) await say(r.after);
        await wait(350);
        if (dead || !api.alive()) return;
        i++;
        if (i >= rounds) { stopIdle(); (onDone || (() => {}))(); } else round();
      } else {
        misses++;
        sfx.oops();
        b.classList.remove('wobble'); void b.offsetWidth; b.classList.add('wobble');
        await say({ en: `That is ${L(c.the || c.name)}.`, es: `Es ${L(c.the || c.name)}.` });
        if (locked || dead) return;
        if (misses >= 2) hint();
        say(r.prompt);
      }
    }));
    await api.prompt(r.prompt);
  }
  round();
  return () => { dead = true; stopIdle && stopIdle(); };
}

const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);

/** Number of choices for a level: 2, then 3, then 4. */
export const choicesFor = (level) => Math.min(4, 2 + Math.floor(level));

/**
 * Explore a set of picture cards (tap to hear the name and a fact); after a few taps, play "find it" rounds.
 * opts: { ids, cardHtml(id), nameOf(id), theOf(id), factOf(id), promptOf(id), intro, taps, rounds, pool }
 */
export function exploreThenQuiz(stage, api, o) {
  let stop = null, dead = false;
  function explore() {
    if (dead) return;
    const seen = new Set();
    let busy = 0;
    stage.innerHTML = '';
    const grid = h(`<div class="cards c${o.ids.length}">${o.ids.map((id) =>
      `<button class="card-btn" data-id="${id}"><span class="choice-art">${o.cardHtml(id)}</span></button>`).join('')}</div>`);
    stage.appendChild(grid);
    const stopIdle = idleHint(stage, () => { const left = $$('.card-btn:not(.seen)', grid); api.point(left[0] || grid.firstElementChild); say(o.intro); }, 7000);
    stop = stopIdle;
    $$('.card-btn', grid).forEach((b) => b.addEventListener('pointerdown', async (e) => {
      e.preventDefault();
      const id = b.dataset.id, mine = ++busy;
      sfx.pop(); burstAt(b, 8);
      $$('.card-btn', grid).forEach((x) => x.classList.remove('zoom'));
      void b.offsetWidth; b.classList.add('zoom', 'seen');
      seen.add(id);
      api.prompt(o.nameOf(id), { speak: false });
      await say(o.nameOf(id));
      if (mine !== busy || dead) return;
      const fact = o.factOf(id);
      if (fact) await say(fact);
      if (mine !== busy || dead || !api.alive()) return;
      b.classList.remove('zoom');
      if (seen.size >= (o.taps || 5)) {
        stopIdle();
        await say({ en: "Now let's play a game!", es: '¡Ahora vamos a jugar!' });
        if (!dead && api.alive()) play();
      }
    }));
    api.prompt(o.intro);
  }
  function play() {
    const pool = o.pool ? o.pool(api.level) : o.ids;
    let last = null;
    stop = quiz(stage, api, {
      rounds: o.rounds || 4,
      makeRound(level) {
        let answer;
        do { answer = pool[Math.floor(Math.random() * pool.length)]; } while (answer === last && pool.length > 1);
        last = answer;
        const n = Math.min(choicesFor(level), pool.length);
        const others = pool.filter((x) => x !== answer).sort(() => Math.random() - 0.5).slice(0, n - 1);
        const ids = [answer, ...others].sort(() => Math.random() - 0.5);
        return {
          prompt: o.promptOf(answer), answer, after: o.factOf(answer),
          choices: ids.map((id) => ({ key: id, html: o.cardHtml(id), name: o.nameOf(id), the: o.theOf ? o.theOf(id) : null })),
        };
      },
      onDone() { api.level = Math.min(3, api.level + 1); api.reward(explore); },
    });
  }
  explore();
  return () => { dead = true; stop && stop(); };
}
