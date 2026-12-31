// App shell: splash, home, activity frame, rewards, parents' corner, play-time limit.
import { $, $$, h, L, say, hush, sfx, settings, saveSettings, store, unlockAudio, celebrate, burstAt, praise, wait } from './core.js';
import { art } from './art/index.js';
import color from './activities/color.js';
import puzzle from './activities/puzzle.js';
import stars from './activities/stars.js';
import colors from './activities/colors.js';
import letters from './activities/letters.js';
import animals from './activities/animals.js';
import space from './activities/space.js';
import body from './activities/body.js';
import count from './activities/count.js';
import match from './activities/match.js';
import clean from './activities/clean.js';

const ACTS = [color, puzzle, stars, colors, letters, animals, space, body, clean, count, match];
const screen = $('#screen');
let cleanup = null;
let current = null; // { text } of the instruction on screen
// Play time survives a reload, so closing and reopening the app does not reset the limit.
const REST_MS = 60 * 60000; // a rest lasts an hour unless a grown-up ends it
let playStart = store.get('playStart', 0);
let restAt = store.get('restAt', 0);
if (playStart && Date.now() - playStart > 3 * 3600000) playStart = 0; // long gap: a fresh play session
const resting = () => restAt > 0 && Date.now() - restAt < REST_MS;
const startClock = () => { playStart = Date.now(); store.set('playStart', playStart); };
let currentId = null;

const ICON = {
  home: '<svg viewBox="0 0 48 48"><path d="M8 24 24 9l16 15v15a2 2 0 0 1-2 2h-9V30h-10v11h-9a2 2 0 0 1-2-2z" fill="#fff" stroke="#4a3560" stroke-width="3.500" stroke-linejoin="round"/></svg>',
  speak: '<svg viewBox="0 0 48 48"><path d="M8 19h8l11-9v28l-11-9H8z" fill="#fff" stroke="#4a3560" stroke-width="3.500" stroke-linejoin="round"/><path d="M33 17c3 4 3 10 0 14M38 12c6 7 6 17 0 24" fill="none" stroke="#4a3560" stroke-width="3.500" stroke-linecap="round"/></svg>',
  mute: '<svg viewBox="0 0 48 48"><path d="M8 19h8l11-9v28l-11-9H8z" fill="#fff" stroke="#4a3560" stroke-width="3.500" stroke-linejoin="round"/><path d="M32 18l10 12M42 18L32 30" fill="none" stroke="#e8436b" stroke-width="4" stroke-linecap="round"/></svg>',
  play: '<svg viewBox="0 0 48 48"><path d="M16 9l24 15-24 15z" fill="#fff" stroke="#4a3560" stroke-width="3.500" stroke-linejoin="round"/></svg>',
  gear: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="7" fill="none" stroke="#4a3560" stroke-width="3.500"/><path d="M24 6v6M24 36v6M6 24h6M36 24h6M11 11l4.500 4.500M32.500 32.500 37 37M37 11l-4.500 4.500M15.500 32.500 11 37" stroke="#4a3560" stroke-width="4" stroke-linecap="round"/></svg>',
};

/** Twinkle, the star guide. */
export const twinkle = (cls = '') => `<svg class="twinkle ${cls}" viewBox="0 0 200 200" aria-hidden="true">
<path d="M100 14c7 0 12 5 15 12l14 30 33 5c15 2 21 19 10 30l-24 23 6 33c3 15-12 26-25 19l-29-16-29 16c-13 7-28-4-25-19l6-33-24-23c-11-11-5-28 10-30l33-5 14-30c3-7 8-12 15-12z" fill="#ffd23f" stroke="#4a3560" stroke-width="6" stroke-linejoin="round"/>
<g fill="#4a3560"><ellipse cx="82" cy="98" rx="7" ry="9"/><ellipse cx="118" cy="98" rx="7" ry="9"/></g>
<g fill="#fff"><circle cx="84.500" cy="94.500" r="2.800"/><circle cx="120.500" cy="94.500" r="2.800"/></g>
<g fill="#ff8fab" opacity=".7"><circle cx="66" cy="114" r="9"/><circle cx="134" cy="114" r="9"/></g>
<path d="M88 114q12 13 24 0" fill="none" stroke="#4a3560" stroke-width="5" stroke-linecap="round"/></svg>`;

// ---------- Night-sky reward stars on the home screen ----------
function skyStars() {
  const n = Math.min(store.get('stars', 0), 36);
  let out = '';
  for (let i = 0; i < n; i++) {
    const x = (i * 61.8) % 96 + 2, y = ((i * 37.3) % 20) + 2, s = 14 + ((i * 7) % 12);
    out += `<i class="skystar" style="left:${x}%;top:${y}%;--s:${s}px;animation-delay:${(i % 7) * 0.4}s"></i>`;
  }
  return out;
}

// ---------- Screens ----------
function clear() {
  hush();
  if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; }
  $$('div.hand').forEach((n) => n.remove());
  $$('.overlay').forEach((n) => n.remove());
  current = null;
  screen.innerHTML = '';
}

function splash() {
  clear();
  const el = h(`<section class="splash">
    ${twinkle('big bob')}
    <h1>Twinkle Castle</h1>
    <button class="round go pulse" aria-label="${L({ en: 'Play', es: 'Jugar' })}">${ICON.play}</button>
  </section>`);
  $('.go', el).addEventListener('pointerdown', () => {
    unlockAudio(); sfx.sparkle();
    if (!playStart) startClock();
    home(true);
  });
  screen.appendChild(el);
}

function home(greet = false) {
  clear();
  currentId = null;
  if (restDue()) return rest();
  document.body.dataset.scene = 'home';
  const el = h(`<section class="home">
    <div class="stars-row">${skyStars()}</div>
    <header class="home-head">${twinkle('bob')}<h1>Twinkle Castle</h1>
      <button class="round small mute-btn"></button>
      <button class="round small parent-btn" aria-label="${L({ en: 'Parents: press and hold', es: 'Papás: mantén presionado' })}">${ICON.gear}<svg class="ring" viewBox="0 0 60 60"><circle cx="30" cy="30" r="27"/></svg></button>
    </header>
    <nav class="tiles">${ACTS.map((a, i) => `<button class="tile" data-act="${a.id}" style="--tint:${a.tint};--i:${i}" aria-label="${L(a.name)}">
      <span class="tile-art">${a.icon()}</span><span class="tile-name">${L(a.name)}</span></button>`).join('')}</nav>
  </section>`);
  $$('.tile', el).forEach((b) => b.addEventListener('click', () => { sfx.pop(); burstAt(b, 8); go(b.dataset.act); }));
  // Quiet mode: one tap turns every sound and the voice off (the words still show), one more turns them back on.
  const muteBtn = $('.mute-btn', el);
  const showMute = () => {
    document.body.classList.toggle('muted', settings.mute);
    muteBtn.innerHTML = settings.mute ? ICON.mute : ICON.speak;
    muteBtn.setAttribute('aria-pressed', settings.mute);
    muteBtn.setAttribute('aria-label', L(settings.mute ? { en: 'Quiet mode is on. Tap to turn the sound on', es: 'Modo silencio activado. Toca para activar el sonido' } : { en: 'Turn the sound off', es: 'Apagar el sonido' }));
  };
  showMute();
  muteBtn.addEventListener('click', () => {
    settings.mute = !settings.mute; saveSettings(); showMute();
    if (settings.mute) hush(); else { sfx.pop(); say({ en: 'Sound on!', es: '¡Con sonido!' }); }
  });
  holdButton($('.parent-btn', el), parents);
  screen.appendChild(el);
  const HELLO = { en: 'Hello! What do you want to play?', es: '¡Hola! ¿A qué quieres jugar?' };
  if (greet) say(HELLO);
  // If nothing happens, invite twice, then stay quiet (the iPad may just be lying on the sofa).
  let nudges = 0;
  const nudge = setInterval(() => {
    if (!el.isConnected || nudges >= 2 || document.querySelector('.overlay')) return clearInterval(nudge);
    nudges++; point($$('.tile', el)[Math.floor(Math.random() * ACTS.length)]); say(HELLO);
  }, 12000);
  el.addEventListener('pointerdown', () => clearInterval(nudge));
}

function go(id) {
  clear();
  currentId = id;
  if (restDue()) return rest();
  const act = ACTS.find((a) => a.id === id);
  document.body.dataset.scene = act.scene || 'play';
  document.body.classList.toggle('muted', settings.mute);
  const el = h(`<section class="act act-${act.id}" style="--tint:${act.tint}">
    <header class="act-head">
      <button class="round home-btn" aria-label="${L({ en: 'Home', es: 'Inicio' })}">${ICON.home}</button>
      <div class="bubble" hidden>${twinkle('mini')}<span class="bubble-text"></span></div>
      <button class="round say-btn" aria-label="${L({ en: 'Say it again', es: 'Repetir' })}">${ICON.speak}</button>
    </header>
    <div class="stage"></div>
  </section>`);
  screen.appendChild(el);
  $('.home-btn', el).addEventListener('click', () => { sfx.whoosh(); home(); });
  $('.say-btn', el).addEventListener('click', () => { if (current) say(current.text); $('.twinkle', el).classList.add('hop'); setTimeout(() => $('.twinkle', el)?.classList.remove('hop'), 600); });
  const stage = $('.stage', el);
  const api = {
    stage,
    /** Show and speak the current instruction. */
    prompt(text, { speak = true } = {}) {
      current = { text };
      $('.bubble', el).hidden = false;
      $('.bubble-text', el).textContent = L(text);
      return speak ? say(text) : Promise.resolve();
    },
    get level() { return store.get('lvl.' + id, 0); },
    set level(v) { store.set('lvl.' + id, Math.max(0, v)); },
    point, unpoint,
    reward(next) { reward(id, next); },
    alive: () => stage.isConnected,
  };
  cleanup = act.start(stage, api) || null;
}

// ---------- Hint hand ----------
function point(node) {
  unpoint();
  if (!node || !node.isConnected) return;
  const r = node.getBoundingClientRect();
  const hand = h('<div class="hand" aria-hidden="true">👆</div>');
  hand.style.left = r.left + r.width / 2 + 'px';
  hand.style.top = r.top + r.height * 0.62 + 'px';
  document.body.appendChild(hand);
  node.classList.add('glow');
  hand._node = node;
}
function unpoint() {
  $$('div.hand').forEach((n) => { n._node?.classList.remove('glow'); n.remove(); });
}
document.addEventListener('pointerdown', unpoint, true);

// ---------- Reward: a natural stopping point ----------
async function reward(id, next) {
  store.set('stars', store.get('stars', 0) + 1);
  celebrate();
  const p = praise();
  const el = h(`<div class="overlay reward">
    <div class="card">${twinkle('big spin-in')}
      <p class="big-text">${L(p)}</p>
      <div class="row">
        <button class="round home-btn" aria-label="${L({ en: 'Home', es: 'Inicio' })}">${ICON.home}</button>
        <button class="round go pulse" aria-label="${L({ en: 'Play again', es: 'Jugar otra vez' })}">${ICON.play}</button>
      </div>
    </div></div>`);
  await wait(500);
  if (!screen.querySelector('.act') || currentId !== id) return; // the child already left this activity
  document.body.appendChild(el);
  say({ en: `${p.en} You got a star!`, es: `${p.es} ¡Ganaste una estrella!` });
  $('.home-btn', el).addEventListener('click', () => { el.remove(); sfx.whoosh(); home(); });
  $('.go', el).addEventListener('click', () => {
    el.remove(); sfx.pop();
    if (restDue()) return rest();
    next ? next() : go(id);
  });
}

// ---------- Press-and-hold (parents) ----------
function holdButton(btn, fn, ms = 2500) {
  let timer = null;
  const stop = () => { clearTimeout(timer); timer = null; btn.classList.remove('holding'); };
  btn.style.setProperty('--hold', ms + 'ms');
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    btn.classList.add('holding');
    timer = setTimeout(() => { stop(); challenge(fn); }, ms);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((t) => btn.addEventListener(t, stop));
  btn.addEventListener('click', () => { if (!timer) say({ en: 'This button is for grown-ups.', es: 'Este botón es para los papás.' }); });
}

/** Second lock for grown-ups: read a number word and tap its digit. A wrong tap just closes it. */
function challenge(fn) {
  const WORDS = { en: ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'], es: ['uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'] };
  const n = 1 + Math.floor(Math.random() * 9);
  const el = h(`<div class="overlay gate" data-n="${n}"><div class="card sheet">
    <h2>${L({ en: 'Grown-ups only', es: 'Solo para adultos' })}</h2>
    <p>${L({ en: 'Tap the number', es: 'Toca el número' })} <b>${(WORDS[settings.lang] || WORDS.en)[n - 1]}</b></p>
    <div class="digits">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => `<button data-d="${d}">${d}</button>`).join('')}</div></div></div>`);
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-d]');
    if (!b && e.target !== el) return;
    el.remove();
    if (b && +b.dataset.d === n) fn();
  });
  document.body.appendChild(el);
}

// ---------- Play-time limit ----------
function restDue() {
  if (restAt && !resting()) { restAt = 0; store.set('restAt', 0); startClock(); } // the rest is over
  return resting() || (settings.limitMin > 0 && playStart && Date.now() - playStart >= settings.limitMin * 60000);
}
function rest() {
  clear();
  if (!resting()) { restAt = Date.now(); store.set('restAt', restAt); }
  document.body.dataset.scene = 'night';
  const el = h(`<section class="rest">
    <div class="sleepy">${art('moon')}</div>
    <p class="big-text">${L({ en: 'Time to rest. See you soon!', es: 'Hora de descansar. ¡Hasta pronto!' })}</p>
    <button class="round small parent-btn" aria-label="${L({ en: 'Parents: press and hold', es: 'Papás: mantén presionado' })}">${ICON.gear}<svg class="ring" viewBox="0 0 60 60"><circle cx="30" cy="30" r="27"/></svg></button>
    <p class="fine">${L({ en: 'Grown-ups: press and hold the button to keep playing.', es: 'Papás: mantengan presionado el botón para seguir jugando.' })}</p>
  </section>`);
  holdButton($('.parent-btn', el), () => { restAt = 0; store.set('restAt', 0); startClock(); home(); });
  screen.appendChild(el);
  say({ en: 'Twinkle is sleepy. Time to rest. Bye bye!', es: 'Twinkle tiene sueño. Hora de descansar. ¡Adiós!' });
}
setInterval(() => {
  // Wait for a natural break (the home or reward screen); cut in only if none comes for 3 minutes.
  if (resting() || !restDue()) return;
  const overtime = Date.now() - playStart - settings.limitMin * 60000;
  if (screen.querySelector('.home') || overtime > 180000) rest();
}, 5000);

// ---------- Parents' corner ----------
function parents() {
  hush();
  const T = (en, es) => L({ en, es });
  const seg = (key, opts) => `<div class="seg" data-key="${key}">${opts.map(([v, label]) =>
    `<button data-v='${JSON.stringify(v)}' class="${settings[key] === v ? 'on' : ''}">${label}</button>`).join('')}</div>`;
  const el = h(`<div class="overlay parents"><div class="card sheet">
    <h2>${T("Parents' corner", 'Rincón de papás')}</h2>
    <div class="grid2">
      <label>${T('Language', 'Idioma')}</label>${seg('lang', [['en', 'English'], ['es', 'Español']])}
      <label>${T('Sound effects', 'Efectos de sonido')}</label>${seg('sound', [[true, T('On', 'Sí')], [false, T('Off', 'No')]])}
      <label>${T('Voice', 'Voz')}</label>${seg('voice', [[true, T('On', 'Sí')], [false, T('Off', 'No')]])}
      <label>${T('Play-time limit', 'Límite de juego')}</label>${seg('limitMin', [[0, T('None', 'Sin límite')], [10, '10 min'], [20, '20 min'], [30, '30 min']])}
    </div>
    <details open><summary>${T('Put it on the iPad home screen', 'Ponerlo en la pantalla de inicio del iPad')}</summary>
      <p>${T('In Safari, tap Share, then “Add to Home Screen”. It then opens full screen and works without internet.',
        'En Safari, toca Compartir y luego «Agregar a inicio». Así se abre en pantalla completa y funciona sin internet.')}</p>
      <p>${T('To keep little fingers inside the app, turn on Guided Access: Settings → Accessibility → Guided Access, then triple-click the top button.',
        'Para que no se salga de la app, activa Acceso Guiado: Configuración → Accesibilidad → Acceso Guiado, y presiona tres veces el botón superior.')}</p></details>
    <details><summary>${T('Play together', 'Jueguen juntos')}</summary>
      <p>${T('Children learn most when a grown-up joins in. Ask “What color is that?”, find something red in the room, touch your own nose when the game names it, count the stairs on the way to bed.',
        'Los niños aprenden más cuando un adulto participa. Pregunta «¿De qué color es?», busquen algo rojo en el cuarto, toquen su nariz cuando el juego la nombre, cuenten los escalones al ir a dormir.')}</p></details>
    <p class="fine">${T('No ads, no purchases, no accounts, no data leaves this device. Everything is unlocked.', 'Sin anuncios, sin compras, sin cuentas; ningún dato sale de este dispositivo. Todo está desbloqueado.')}</p>
    <p class="fine">${T('Space photographs: NASA (public domain). Details in img/space/CREDITS.md.', 'Fotografías del espacio: NASA (dominio público). Detalles en img/space/CREDITS.md.')}</p>
    <div class="row"><button class="text-btn reset">${T('Reset stars and saved pictures', 'Borrar estrellas y dibujos')}</button><button class="text-btn primary close">${T('Done', 'Listo')}</button></div>
  </div></div>`);
  el.addEventListener('click', (e) => {
    const b = e.target.closest('.seg button');
    if (b) {
      const key = b.parentElement.dataset.key;
      settings[key] = JSON.parse(b.dataset.v);
      saveSettings();
      if (key === 'limitMin') startClock();
      el.remove();
      return parents(); // redraw in the chosen language
    }
    if (e.target.closest('.reset')) {
      Object.keys(localStorage).filter((k) => /^tc\.(stars|lvl\.|paint\.|abc\.)/.test(k)).forEach((k) => localStorage.removeItem(k));
      e.target.closest('.reset').textContent = T('Done ✓', 'Listo ✓');
    }
    if (e.target.closest('.close')) { el.remove(); document.documentElement.lang = settings.lang; home(); }
  });
  document.body.appendChild(el);
}

// ---------- Keep the page still: no zoom, no selection, no rubber-banding ----------
['gesturestart', 'gesturechange', 'dblclick', 'contextmenu'].forEach((t) => document.addEventListener(t, (e) => e.preventDefault(), { passive: false }));
document.addEventListener('touchmove', (e) => { if (!e.target.closest('.scroll, .sheet')) e.preventDefault(); }, { passive: false });
document.addEventListener('pointerdown', unlockAudio, true);
// Turning the iPad changes the layout: start the open activity's round again so nothing is left off screen.
let wideNow = innerWidth >= innerHeight;
addEventListener('resize', () => {
  const w = innerWidth >= innerHeight;
  if (w === wideNow) return;
  wideNow = w;
  if (currentId && !document.querySelector('.overlay') && screen.querySelector('.act')) go(currentId);
});
document.documentElement.lang = settings.lang;

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
else if ('serviceWorker' in navigator && location.hostname === 'localhost') navigator.serviceWorker.register('sw.js').catch(() => {});

window.__tc = { go, home, ACTS: ACTS.map((a) => a.id), settings }; // for automated tests
splash();
