// My body: 23 parts on the outside and 5 on the inside (bones, brain, lungs, heart, stomach).
// Tap a part to hear its name and what it does; then find the part Twinkle asks for and point to your own.
import { h, $, L, say, sfx, burst, idleHint, pick, wait } from '../core.js';
import { BODY_SVG, BODY_VIEWBOX } from '../art/bodyfig.js';

// key: [english noun, spanish noun with article, plural?, fact]
const OUT = {
  hair: ['hair', 'el pelo', false, { en: 'Hair grows on your head.', es: 'El pelo crece en tu cabeza.' }],
  head: ['head', 'la cabeza', false, { en: 'You nod with your head.', es: 'Con la cabeza dices que sí.' }],
  forehead: ['forehead', 'la frente', false, { en: 'Your forehead is above your eyes.', es: 'La frente está arriba de tus ojos.' }],
  eyebrows: ['eyebrows', 'las cejas', true, { en: 'Your eyebrows go up when you are surprised.', es: 'Las cejas suben cuando te sorprendes.' }],
  eyes: ['eyes', 'los ojos', true, { en: 'You see with your eyes.', es: 'Con los ojos ves.' }],
  ears: ['ears', 'las orejas', true, { en: 'You hear with your ears.', es: 'Con las orejas escuchas.' }],
  nose: ['nose', 'la nariz', false, { en: 'You smell with your nose.', es: 'Con la nariz hueles.' }],
  cheeks: ['cheeks', 'las mejillas', true, { en: 'Your cheeks puff up when you blow.', es: 'Tus mejillas se inflan cuando soplas.' }],
  mouth: ['mouth', 'la boca', false, { en: 'You eat and talk with your mouth.', es: 'Con la boca comes y hablas.' }],
  teeth: ['teeth', 'los dientes', true, { en: 'You chew with your teeth. Brush them every day!', es: 'Con los dientes masticas. ¡Cepíllalos todos los días!' }],
  chin: ['chin', 'la barbilla', false, { en: 'Your chin is under your mouth.', es: 'La barbilla está debajo de tu boca.' }],
  neck: ['neck', 'el cuello', false, { en: 'Your neck holds up your head.', es: 'El cuello sostiene tu cabeza.' }],
  shoulders: ['shoulders', 'los hombros', true, { en: 'Your arms hang from your shoulders.', es: 'Tus brazos cuelgan de tus hombros.' }],
  chest: ['chest', 'el pecho', false, { en: 'Your heart beats inside your chest.', es: 'Tu corazón late dentro de tu pecho.' }],
  tummy: ['tummy', 'la pancita', false, { en: 'Your food goes to your tummy.', es: 'La comida va a tu pancita.' }],
  arms: ['arms', 'los brazos', true, { en: 'You hug with your arms.', es: 'Con los brazos abrazas.' }],
  elbows: ['elbows', 'los codos', true, { en: 'Your elbows bend your arms.', es: 'Los codos doblan tus brazos.' }],
  hands: ['hands', 'las manos', true, { en: 'You clap with your hands.', es: 'Con las manos aplaudes.' }],
  fingers: ['fingers', 'los dedos', true, { en: 'You have ten fingers.', es: 'Tienes diez dedos en las manos.' }],
  legs: ['legs', 'las piernas', true, { en: 'You run with your legs.', es: 'Con las piernas corres.' }],
  knees: ['knees', 'las rodillas', true, { en: 'Your knees bend your legs.', es: 'Las rodillas doblan tus piernas.' }],
  feet: ['feet', 'los pies', true, { en: 'You walk on your feet.', es: 'Caminas con los pies.' }],
  toes: ['toes', 'los dedos de los pies', true, { en: 'You have ten toes.', es: 'Tienes diez dedos en los pies.' }],
};
const IN = {
  bones: ['bones', 'los huesos', true, { en: 'Bones are hard. They hold you up.', es: 'Los huesos son duros. Te sostienen.' }],
  brain: ['brain', 'el cerebro', false, { en: 'You think with your brain.', es: 'Con el cerebro piensas.' }],
  lungs: ['lungs', 'los pulmones', true, { en: 'You breathe with your lungs.', es: 'Con los pulmones respiras.' }],
  heart: ['heart', 'el corazón', false, { en: 'Your heart goes boom, boom. It pumps your blood.', es: 'Tu corazón hace pum, pum. Bombea tu sangre.' }],
  stomach: ['stomach', 'el estómago', false, { en: 'Your stomach mashes up your food.', es: 'El estómago muele tu comida.' }],
};
const ALL = { ...OUT, ...IN };
const FACE = ['hair', 'head', 'forehead', 'eyebrows', 'eyes', 'ears', 'nose', 'cheeks', 'mouth', 'teeth', 'chin', 'neck'];
const EASY = ['eyes', 'nose', 'mouth', 'ears', 'hair', 'hands', 'feet', 'tummy'];
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const bare = (es) => es.replace(/^(el|la|los|las) /, '');
const nameOf = (p) => ({ en: cap(ALL[p][0]), es: cap(bare(ALL[p][1])) });
const theOf = (p) => ({ en: 'the ' + ALL[p][0], es: ALL[p][1] });
const yourOf = (p) => ({ en: 'your ' + ALL[p][0], es: (ALL[p][2] ? 'tus ' : 'tu ') + bare(ALL[p][1]) });
const ask = (p) => ({ en: `Where ${ALL[p][2] ? 'are' : 'is'} ${theOf(p).en}?`, es: `¿Dónde ${ALL[p][2] ? 'están' : 'está'} ${theOf(p).es}?` });

export const figure = (cls = '') => `<svg class="art body-fig ${cls}" viewBox="${BODY_VIEWBOX}">${BODY_SVG}</svg>`;

export default {
  id: 'body', name: { en: 'My body', es: 'Mi cuerpo' }, tint: '#d4f3ef',
  icon: () => figure(),
  start(stage, api) {
    let dead = false, mode = 'explore', target = null, misses = 0, round = 0, busy = 0, last = null, inside = false;
    const seen = new Set();
    const el = h(`<div class="body-wrap">
      <div class="views">
        <button class="round view-btn" data-v="whole" aria-label="${L({ en: 'Whole body', es: 'Todo el cuerpo' })}"><span>🧍</span></button>
        <button class="round view-btn" data-v="face" aria-label="${L({ en: 'Face, close up', es: 'La cara de cerca' })}"><span>🔍</span></button>
        <button class="round view-btn xray-btn" data-v="inside" aria-label="${L({ en: 'Inside the body', es: 'Dentro del cuerpo' })}"><span>🦴</span></button>
      </div>
      ${figure('tall')}
      <div class="part-label" hidden></div></div>`);
    stage.appendChild(el);
    const fig = $('svg.body-fig', el), label = $('.part-label', el), xbtn = $('.xray-btn', el);
    const partNode = (p) => $(`[data-part="${p}"]`, fig);
    const flash = (p) => { const g = partNode(p); if (!g) return; g.classList.remove('flash'); void g.getBoundingClientRect(); g.classList.add('flash'); };

    // ----- little signs of life -----
    const blink = () => { fig.classList.add('blink'); setTimeout(() => fig.classList.remove('blink'), 170); };
    const blinker = setInterval(() => { if (!inside) blink(); }, 3600);
    function act(p) {
      if (p === 'eyes' || p === 'eyebrows') { blink(); setTimeout(blink, 380); }
      if (p === 'mouth' || p === 'teeth') { fig.classList.add('talk'); setTimeout(() => fig.classList.remove('talk'), 1100); }
      if (p === 'heart') { sfx.drop(); setTimeout(() => sfx.drop(), 330); }
    }
    // Three views: the whole body, the face close up (small parts become big), and the inside.
    const SAY = {
      whole: { en: 'Here is the whole body!', es: '¡Aquí está todo el cuerpo!' },
      face: { en: "Let's look at the face!", es: '¡Vamos a ver la cara!' },
      inside: { en: "Let's look inside the body!", es: '¡Vamos a ver dentro del cuerpo!' },
    };
    let view = 'whole';
    function setView(v, speak = true) {
      view = v; inside = v === 'inside';
      fig.classList.toggle('xray', inside);
      fig.classList.toggle('zoom-face', v === 'face');
      el.querySelectorAll('.view-btn').forEach((b) => b.classList.toggle('on', b.dataset.v === v));
      label.hidden = true;
      api.unpoint();
      if (speak) { sfx.whoosh(); say(SAY[v]); }
    }
    el.querySelectorAll('.view-btn').forEach((b) => b.addEventListener('click', () => { if (mode === 'explore') setView(b.dataset.v); else sfx.tap(); }));
    const viewFor = (p) => (p in IN ? 'inside' : FACE.includes(p) ? 'face' : 'whole');

    function nextQuestion() {
      const pool = api.level < 1 ? EASY : api.level < 2 ? Object.keys(OUT) : Object.keys(ALL);
      do { target = pick(pool); } while (target === last);
      last = target; misses = 0;
      stage.dataset.answer = target; // read by the automated play test
      if (viewFor(target) !== view) setView(viewFor(target), false);
      label.hidden = true;
      api.prompt(ask(target));
    }
    function show(p) { label.textContent = L(nameOf(p)); label.hidden = false; }

    fig.addEventListener('pointerdown', async (e) => {
      const g = e.target.closest('[data-part]');
      if (!g) return;
      e.preventDefault();
      const p = g.dataset.part, mine = ++busy;
      if (!ALL[p]) return;
      if (mode === 'explore') {
        sfx.pop(); burst(e.clientX, e.clientY, 8); flash(p); act(p); show(p);
        seen.add(p);
        api.prompt(nameOf(p), { speak: false });
        await say(nameOf(p));
        if (mine !== busy || dead) return;
        await say(ALL[p][3]);
        if (mine !== busy || dead || !api.alive()) return;
        if (seen.size >= 6) {
          mode = 'wait';
          await say({ en: "Now let's play a game!", es: '¡Ahora vamos a jugar!' });
          if (dead || !api.alive()) return;
          mode = 'quiz'; round = 0; nextQuestion();
        }
      } else if (mode === 'quiz') {
        if (p === target) {
          mode = 'wait';
          sfx.good(); burst(e.clientX, e.clientY, 16); flash(p); act(p); show(p);
          await say({ en: `Yes! ${nameOf(p).en}!`, es: `¡Sí! ¡${nameOf(p).es}!` });
          await say(p in IN ? { en: 'It is inside you!', es: '¡Está dentro de ti!' } : { en: `Now point to ${yourOf(p).en}!`, es: `¡Ahora señala ${yourOf(p).es}!` });
          await wait(1200);
          if (dead || !api.alive()) return;
          if (++round >= 4) {
            api.level = Math.min(3, api.level + 1);
            seen.clear(); mode = 'explore'; label.hidden = true; setView('whole', false);
            api.reward(() => api.prompt(INTRO));
          } else { mode = 'quiz'; nextQuestion(); }
        } else {
          sfx.oops(); flash(p); misses++;
          await say({ en: `${ALL[p][2] ? 'Those are' : 'That is'} ${theOf(p).en}.`, es: `${ALL[p][2] ? 'Son' : 'Es'} ${theOf(p).es}.` });
          if (mine !== busy || dead || mode !== 'quiz') return;
          if (misses >= 2) api.point(partNode(target));
          say(ask(target));
        }
      }
    });
    const INTRO = { en: 'Tap the body! What is it called?', es: '¡Toca el cuerpo! ¿Cómo se llama?' };
    const stopIdle = idleHint(stage, () => {
      if (mode === 'quiz') { api.point(partNode(target)); say(ask(target)); }
      else if (mode === 'explore') {
        const here = Object.keys(ALL).filter((p) => viewFor(p) === view || (view === 'whole' && !(p in IN)));
        const left = here.filter((p) => !seen.has(p));
        // After a little exploring, invite a look at another view.
        if (seen.size >= 3 && hintTurn++ % 2) {
          const other = view === 'whole' ? 'face' : view === 'face' ? 'inside' : 'whole';
          api.point($(`.view-btn[data-v="${other}"]`, el)); say(SAY[other]); return;
        }
        api.point(partNode(left[0] || 'nose')); say(INTRO);
      }
    }, 7000);
    let hintTurn = 0;
    setView('whole', false);
    api.prompt(INTRO);
    return () => { dead = true; clearInterval(blinker); stopIdle(); };
  },
};
