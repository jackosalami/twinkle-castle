// Core helpers: settings, bilingual text, speech, sound effects, effects, dragging.

const store = {
  get(k, d) { try { const v = localStorage.getItem('tc.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('tc.' + k, JSON.stringify(v)); } catch { /* private mode */ } },
};
export { store };

export const settings = {
  lang: store.get('lang', (navigator.language || 'en').startsWith('es') ? 'es' : 'en'),
  sound: store.get('sound', true),
  voice: store.get('voice', true),
  mute: store.get('mute', false), // quiet mode: no sounds and no voice, the words still show
  limitMin: store.get('limitMin', 0), // 0 = no limit
};
export function saveSettings() { for (const k in settings) store.set(k, settings[k]); }

/** Pick the current language from a {en, es} pair (or return a plain string). */
export function L(v) { return v == null ? '' : typeof v === 'string' ? v : (v[settings.lang] ?? v.en); }

// ---------- DOM ----------
export function h(html) {
  const tpl = document.createElement('template');
  tpl.innerHTML = html.trim();
  return tpl.content.firstElementChild;
}
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const rand = (a, b) => a + Math.random() * (b - a);
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
/** n random distinct items, always including `must` when given. */
export function sample(arr, n, must) {
  const rest = shuffle(arr.filter((x) => x !== must)).slice(0, must === undefined ? n : n - 1);
  return shuffle(must === undefined ? rest : [must, ...rest]);
}

// ---------- Audio (synthesised, no files) ----------
let ctx = null;
export function unlockAudio() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
  } catch { /* no audio */ }
}
function tone(freq, t0, dur, { type = 'sine', vol = 0.18, slide = 0 } = {}) {
  if (!ctx || !settings.sound || settings.mute) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  const t = ctx.currentTime + t0;
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t); o.stop(t + dur + 0.05);
}
const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760];
export const sfx = {
  pop() { tone(520, 0, 0.12, { type: 'triangle', slide: 500, vol: 0.2 }); },
  tap() { tone(700, 0, 0.07, { type: 'triangle', vol: 0.12 }); },
  note(i) { tone(SCALE[i % SCALE.length], 0, 0.45, { type: 'triangle', vol: 0.2 }); tone(SCALE[i % SCALE.length] * 2, 0, 0.3, { vol: 0.05 }); },
  good() { [0, 2, 4].forEach((n, i) => tone(SCALE[n], i * 0.09, 0.3, { type: 'triangle' })); },
  oops() { tone(300, 0, 0.18, { type: 'sine', slide: -60, vol: 0.1 }); },
  drop() { tone(260, 0, 0.1, { type: 'sine', slide: 200, vol: 0.18 }); },
  win() { [0, 2, 4, 5, 4, 5, 7].forEach((n, i) => tone(SCALE[n], i * 0.11, 0.4, { type: 'triangle', vol: 0.2 })); },
  sparkle() { [7, 9, 8, 9].forEach((n, i) => tone(SCALE[n], i * 0.06, 0.25, { vol: 0.08 })); },
  whoosh() { tone(200, 0, 0.25, { type: 'sine', slide: 600, vol: 0.08 }); },
};

// ---------- Speech ----------
let voices = [];
function loadVoices() { try { voices = speechSynthesis.getVoices(); } catch { voices = []; } }
if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
const PREFERRED = {
  en: ['Samantha', 'Ava', 'Allison', 'Karen', 'Google US English', 'Zoe'],
  es: ['Paulina', 'Mónica', 'Monica', 'Marisol', 'Google español de Estados Unidos', 'Google español'],
};
function voiceFor(lang) {
  const list = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith(lang));
  for (const name of PREFERRED[lang]) { const v = list.find((x) => x.name.includes(name)); if (v) return v; }
  return list.find((v) => v.localService) || list[0] || null;
}
let sayToken = 0;
/** Speak a phrase (string or {en, es}). Resolves when finished; a newer call interrupts an older one. */
export function say(text, { rate = 0.88, pitch = 1.15 } = {}) {
  const phrase = L(text);
  window.__lastSaid = phrase; // read by automated tests
  (window.__said ||= []).push(phrase);
  const token = ++sayToken;
  return new Promise((resolve) => {
    // Quiet mode: say nothing, but leave time to read the words on screen.
    if (settings.mute && phrase) return setTimeout(resolve, Math.min(2400, 600 + phrase.length * 45));
    if (!settings.voice || !('speechSynthesis' in window) || !phrase) return resolve();
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(phrase);
      const v = voiceFor(settings.lang);
      if (v) u.voice = v;
      u.lang = v ? v.lang : settings.lang === 'es' ? 'es-MX' : 'en-US';
      u.rate = rate; u.pitch = pitch;
      const done = () => resolve();
      u.onend = done; u.onerror = done;
      setTimeout(done, 1200 + phrase.length * 110); // safety: iOS sometimes drops onend
      if (token === sayToken) speechSynthesis.speak(u);
    } catch { resolve(); }
  });
}
export function hush() { sayToken++; try { speechSynthesis.cancel(); } catch { /* ignore */ } }

// ---------- Praise ----------
const PRAISE = [
  { en: 'You did it!', es: '¡Lo lograste!' },
  { en: 'Wonderful!', es: '¡Maravilloso!' },
  { en: 'Great job!', es: '¡Muy bien!' },
  { en: 'Hooray!', es: '¡Bravo!' },
  { en: 'You found it!', es: '¡Lo encontraste!' },
  { en: 'Beautiful!', es: '¡Qué bonito!' },
];
export const praise = () => pick(PRAISE);

// ---------- Effects ----------
const CONFETTI = ['#ff6fa5', '#ffd23f', '#6fd3ff', '#8be28b', '#c08bff', '#ff9f5a'];
/** Burst of stars and dots from a point (viewport coordinates). */
export function burst(x, y, n = 14) {
  const layer = $('#fx');
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i');
    p.className = i % 2 ? 'spark star' : 'spark';
    const ang = (Math.PI * 2 * i) / n + rand(-0.3, 0.3), dist = rand(50, 130);
    p.style.cssText = `left:${x}px;top:${y}px;--dx:${Math.cos(ang) * dist}px;--dy:${Math.sin(ang) * dist}px;--c:${pick(CONFETTI)};--s:${rand(10, 22)}px`;
    layer.appendChild(p);
    setTimeout(() => p.remove(), 900);
  }
}
export function burstAt(node, n) {
  const r = node.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, n);
}
/** Gentle full-screen celebration: confetti falls for about two seconds. */
export function celebrate() {
  const layer = $('#fx');
  sfx.win();
  for (let i = 0; i < 46; i++) {
    const p = document.createElement('i');
    p.className = 'confetti' + (i % 3 === 0 ? ' star' : '');
    p.style.cssText = `left:${rand(0, 100)}vw;--c:${pick(CONFETTI)};--s:${rand(12, 26)}px;--d:${rand(1.6, 2.6)}s;--r:${rand(-360, 360)}deg;animation-delay:${rand(0, 0.5)}s`;
    layer.appendChild(p);
    setTimeout(() => p.remove(), 3300);
  }
}

// ---------- Dragging ----------
/**
 * Make an element draggable with one finger. Handlers get viewport coordinates.
 * onDrop returns true if the piece was placed; otherwise the caller moves it back.
 */
export function draggable(node, { onStart, onMove, onDrop }) {
  let active = null;
  node.style.touchAction = 'none';
  node.addEventListener('pointerdown', (e) => {
    if (active !== null || node.dataset.locked) return;
    active = e.pointerId;
    try { node.setPointerCapture(active); } catch { /* synthetic events */ }
    const r = node.getBoundingClientRect();
    node._grab = { dx: e.clientX - r.left, dy: e.clientY - r.top };
    node.classList.add('dragging');
    onStart && onStart(e);
    e.preventDefault();
  });
  node.addEventListener('pointermove', (e) => {
    if (e.pointerId !== active) return;
    onMove && onMove(e, node._grab);
  });
  const end = (e) => {
    if (e.pointerId !== active) return;
    active = null;
    node.classList.remove('dragging');
    onDrop && onDrop(e, node._grab);
  };
  node.addEventListener('pointerup', end);
  node.addEventListener('pointercancel', end);
}

/** Run `fn` if the child does nothing for `ms`; any tap on `root` restarts the clock. Returns a stop function. */
export function idleHint(root, fn, ms = 7000) {
  let timer = setTimeout(tick, ms);
  function tick() { fn(); timer = setTimeout(tick, ms + 3000); }
  // Only a tap on something playable counts as activity; poking empty space should still bring help.
  const reset = (e) => {
    if (e && !e.target.closest('button, [data-part], .cstar, .piece, .f')) return;
    clearTimeout(timer); timer = setTimeout(tick, ms);
  };
  root.addEventListener('pointerdown', reset);
  return () => { clearTimeout(timer); root.removeEventListener('pointerdown', reset); };
}
