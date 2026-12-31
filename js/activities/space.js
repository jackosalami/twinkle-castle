// Space: a moving solar system made of real NASA photographs. Tap the Sun, the Moon or a planet to fly in
// for a close-up and hear about it; after a few visits, find the one Twinkle asks for.
import { h, $, $$, L, say, sfx, burstAt, idleHint, pick, wait } from '../core.js';
import { ART, art } from '../art/index.js';
import { the, where } from '../words.js';

// size: picture size on screen (not to scale, but in the right order); orbit: ring number; period: seconds per lap;
// earths: how many Earths wide it really is.
const BODIES = {
  sun: { size: 150, earths: 109, facts: [
    { en: 'The Sun is a star.', es: 'El Sol es una estrella.' },
    { en: 'It is very big and very hot.', es: 'Es muy grande y muy caliente.' },
    { en: 'It gives us light and keeps us warm.', es: 'Nos da luz y calor.' }] },
  mercury: { size: 46, orbit: 0, period: 34, earths: 0.38, facts: [
    { en: 'Mercury is the smallest planet.', es: 'Mercurio es el planeta más pequeño.' },
    { en: 'It is the closest planet to the Sun.', es: 'Es el planeta más cercano al Sol.' },
    { en: 'It has lots of craters, like the Moon.', es: 'Tiene muchos cráteres, como la Luna.' }] },
  venus: { size: 58, orbit: 1, period: 50, earths: 0.95, facts: [
    { en: 'Venus is the hottest planet.', es: 'Venus es el planeta más caliente.' },
    { en: 'It is covered with thick clouds.', es: 'Está cubierto de nubes muy gruesas.' },
    { en: 'Venus is almost as big as Earth.', es: 'Venus es casi tan grande como la Tierra.' }] },
  earth: { size: 62, orbit: 2, period: 68, earths: 1, facts: [
    { en: 'Earth is our home.', es: 'La Tierra es nuestro hogar.' },
    { en: 'It has water, air, plants and animals.', es: 'Tiene agua, aire, plantas y animales.' },
    { en: 'Earth has one moon.', es: 'La Tierra tiene una luna.' }] },
  mars: { size: 52, orbit: 3, period: 90, earths: 0.53, facts: [
    { en: 'Mars is the red planet.', es: 'Marte es el planeta rojo.' },
    { en: 'It is cold and dusty.', es: 'Es frío y tiene mucho polvo.' },
    { en: 'Robots drive around on Mars to explore it.', es: 'Hay robots que pasean por Marte para explorarlo.' }] },
  jupiter: { size: 108, orbit: 4, period: 130, earths: 11.2, facts: [
    { en: 'Jupiter is the biggest planet.', es: 'Júpiter es el planeta más grande.' },
    { en: 'It is made of gas, so you cannot stand on it.', es: 'Está hecho de gas; no te puedes parar en él.' },
    { en: 'Its big red spot is a giant storm.', es: 'Su gran mancha roja es una tormenta gigante.' }] },
  saturn: { size: 150, orbit: 5, period: 170, earths: 9.4, ringed: true, facts: [
    { en: 'Saturn has beautiful rings.', es: 'Saturno tiene anillos hermosos.' },
    { en: 'The rings are made of ice and rock.', es: 'Los anillos son de hielo y roca.' },
    { en: 'Saturn is the second biggest planet.', es: 'Saturno es el segundo planeta más grande.' }] },
  uranus: { size: 78, orbit: 6, period: 210, earths: 4, facts: [
    { en: 'Uranus spins on its side.', es: 'Urano gira de lado.' },
    { en: 'It is very, very cold.', es: 'Es muy, muy frío.' },
    { en: 'It looks blue-green.', es: 'Se ve de color azul verdoso.' }] },
  neptune: { size: 76, orbit: 7, period: 250, earths: 3.9, facts: [
    { en: 'Neptune is the farthest planet from the Sun.', es: 'Neptuno es el planeta más lejano del Sol.' },
    { en: 'It is blue, cold and very windy.', es: 'Es azul, frío y con mucho viento.' },
    { en: 'It takes a very long time to go around the Sun.', es: 'Tarda muchísimo en darle la vuelta al Sol.' }] },
  moon: { size: 30, earths: 0.27, facts: [
    { en: 'The Moon goes around the Earth.', es: 'La Luna gira alrededor de la Tierra.' },
    { en: 'It shines at night.', es: 'Brilla de noche.' },
    { en: 'Astronauts have walked on the Moon.', es: 'Los astronautas han caminado en la Luna.' }] },
};
const IDS = Object.keys(BODIES);
const FIRST = ['sun', 'earth', 'saturn', 'jupiter'];
const img = (id) => `<img src="img/space/${id}.jpg" alt="" draggable="false">`;
const INTRO = { en: 'Tap the Sun or a planet!', es: '¡Toca el Sol o un planeta!' };

export default {
  id: 'space', name: { en: 'Space', es: 'El espacio' }, tint: '#c9d4ff', scene: 'space',
  icon: () => art('saturn'),
  start(stage, api) {
    let dead = false, raf = 0, paused = false, mode = 'explore', target = null, misses = 0, round = 0, last = null, busy = 0;
    const visited = new Set();
    const t0 = performance.now(), phase = {};
    IDS.forEach((id, i) => { phase[id] = (i * 2.4) % (Math.PI * 2); });

    const el = h(`<div class="solar">
      <svg class="orbits" aria-hidden="true"></svg>
      ${IDS.map((id) => `<button class="body ${BODIES[id].ringed ? 'ringed' : ''}" data-id="${id}" style="--s:${BODIES[id].size}px" aria-label="${L(ART[id].name)}"><span class="globe">${img(id)}</span></button>`).join('')}
    </div>`);
    stage.appendChild(el);
    const node = Object.fromEntries($$('.body', el).map((b) => [b.dataset.id, b]));
    const orbits = $('.orbits', el);

    // ----- motion -----
    let W = 0, H = 0, clock = 0, lastT = t0;
    function layout() {
      W = el.clientWidth; H = el.clientHeight;
      const k = Math.min(W / 980, H / 580);
      el.style.setProperty('--k', k.toFixed(3));
      const rx0 = W * 0.14, rx1 = W * 0.47, ry1 = Math.min(H * 0.46, rx1 * 0.62);
      orbits.setAttribute('viewBox', `0 0 ${W} ${H}`);
      orbits.innerHTML = [...Array(8).keys()].map((o) => {
        const rx = rx0 + ((rx1 - rx0) * o) / 7;
        return `<ellipse cx="${W / 2}" cy="${H / 2}" rx="${rx}" ry="${(rx / rx1) * ry1}"/>`;
      }).join('');
      layout.rx = (o) => rx0 + ((rx1 - rx0) * o) / 7;
      layout.ry = (o) => (layout.rx(o) / rx1) * ry1;
      layout.k = k;
    }
    function place(id, x, y) {
      const b = node[id];
      b.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
      b.style.zIndex = 10 + Math.round(y);
      b._x = x; b._y = y;
    }
    function frame(now) {
      if (dead) return;
      if (!paused) clock += (now - lastT) / 1000;
      lastT = now;
      place('sun', W / 2, H / 2);
      for (const id of IDS) {
        const b = BODIES[id];
        if (b.orbit === undefined) continue;
        const a = phase[id] + (clock / b.period) * Math.PI * 2;
        place(id, W / 2 + layout.rx(b.orbit) * Math.cos(a), H / 2 + layout.ry(b.orbit) * Math.sin(a));
      }
      const m = clock / 9 * Math.PI * 2, r = 58 * layout.k;
      place('moon', node.earth._x + r * Math.cos(m), node.earth._y + r * 0.7 * Math.sin(m));
      node.moon.style.zIndex = +node.earth.style.zIndex + (Math.sin(m) > 0 ? 1 : -1);
      raf = requestAnimationFrame(frame);
    }
    layout();
    const onResize = () => layout();
    addEventListener('resize', onResize);
    raf = requestAnimationFrame(frame);

    // ----- close-up -----
    async function visit(id) {
      const mine = ++busy;
      mode = 'closeup'; paused = true;
      visited.add(id);
      api.unpoint();
      const b = BODIES[id], big = Math.max(1, b.earths), unit = 120 / big;
      const cu = h(`<div class="closeup">
        <div class="cu-photo ${b.ringed ? 'ringed' : ''}"><span class="globe">${img(id)}</span></div>
        <div class="cu-side">
          <h2>${L(ART[id].name)}</h2>
          <p class="cu-fact"></p>
          <div class="cu-compare" aria-hidden="true">
            <span class="cmp"><span class="globe" style="--d:${Math.max(3, unit * 1)}px">${img('earth')}</span><em>${L(ART.earth.name)}</em></span>
            <span class="cmp"><span class="globe ${b.ringed ? 'ringed' : ''}" style="--d:${Math.max(3, unit * b.earths)}px">${img(id)}</span><em>${L(ART[id].name)}</em></span>
          </div>
          <button class="round back pulse" aria-label="${L({ en: 'Back to space', es: 'Volver al espacio' })}"><span>🚀</span></button>
        </div></div>`);
      if (id === 'earth') $('.cu-compare', cu).remove();
      el.appendChild(cu);
      sfx.whoosh();
      const close = () => {
        if (!cu.isConnected) return;
        busy++;
        cu.remove(); sfx.whoosh();
        paused = false; mode = 'explore';
        if (visited.size >= 4) game(); else api.prompt(INTRO, { speak: false });
      };
      $('.back', cu).addEventListener('click', close);
      $('.cu-photo', cu).addEventListener('pointerdown', (e) => { e.preventDefault(); sfx.sparkle(); burstAt(e.currentTarget, 10); });
      api.prompt(ART[id].name, { speak: false });
      await say(ART[id].name);
      for (const f of b.facts) {
        if (mine !== busy || dead) return;
        $('.cu-fact', cu).textContent = L(f);
        await say(f);
        await wait(250);
      }
    }

    // ----- find it -----
    function ask() {
      const pool = api.level < 1 ? FIRST : api.level < 2 ? [...FIRST, 'mars', 'moon', 'neptune'] : IDS;
      do { target = pick(pool); } while (target === last);
      last = target; misses = 0;
      stage.dataset.answer = target; // read by the automated play test
      api.prompt(where(target));
    }
    async function game() {
      mode = 'wait';
      await say({ en: "Now let's play a game!", es: '¡Ahora vamos a jugar!' });
      if (dead || !api.alive()) return;
      paused = true; round = 0; mode = 'quiz';
      el.classList.add('quiz');
      ask();
    }

    $$('.body', el).forEach((b) => b.addEventListener('pointerdown', async (e) => {
      e.preventDefault();
      const id = b.dataset.id;
      if (mode === 'explore') { sfx.pop(); burstAt(b, 10); visit(id); return; }
      if (mode !== 'quiz') return;
      if (id === target) {
        mode = 'wait';
        sfx.good(); burstAt(b, 16); b.classList.add('found');
        await say({ en: `Yes! ${L(the(id))}!`, es: `¡Sí! ¡${L(the(id))}!` });
        await say(BODIES[id].facts[0]);
        b.classList.remove('found');
        if (dead || !api.alive()) return;
        if (++round >= 4) {
          api.level = Math.min(3, api.level + 1);
          visited.clear(); paused = false; mode = 'explore'; el.classList.remove('quiz');
          api.reward(() => api.prompt(INTRO));
        } else { mode = 'quiz'; ask(); }
      } else {
        const mine = ++busy;
        const g = b.firstElementChild;
        sfx.oops(); g.classList.remove('wobble'); void g.offsetWidth; g.classList.add('wobble');
        misses++;
        await say({ en: `That is ${L(the(id))}.`, es: `Es ${L(the(id))}.` });
        if (mine !== busy || dead || mode !== 'quiz') return;
        if (misses >= 2) api.point(node[target]);
        say(where(target));
      }
    }));

    const stopIdle = idleHint(stage, () => {
      if (mode === 'quiz') { api.point(node[target]); say(where(target)); }
      else if (mode === 'explore') { paused = true; setTimeout(() => { paused = false; }, 4000); api.point(node[IDS.find((id) => !visited.has(id)) || 'sun']); say(INTRO); }
    }, 7000);
    api.prompt(INTRO);
    return () => { dead = true; cancelAnimationFrame(raf); removeEventListener('resize', onResize); stopIdle(); };
  },
};
