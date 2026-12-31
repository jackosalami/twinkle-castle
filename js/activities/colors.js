// Colors and shapes: "Find the red balloon", "Find the circle". One thing changes at a time.
import { sample, pick } from '../core.js';
import { quiz, choicesFor } from '../quiz.js';

const COLORS = [
  ['#ff4d4d', 'red', 'rojo'], ['#ffd93b', 'yellow', 'amarillo'], ['#3d7bff', 'blue', 'azul'], ['#5fd068', 'green', 'verde'],
  ['#ff9a3c', 'orange', 'naranja'], ['#a66bff', 'purple', 'morado'], ['#ff7fbf', 'pink', 'rosa'],
];
const S = 'stroke="#4a3560" stroke-width="8" stroke-linejoin="round"';
const SHAPES = [
  ['circle', { en: 'the circle', es: 'el círculo' }, (c) => `<circle cx="200" cy="200" r="150" fill="${c}" ${S}/>`],
  ['square', { en: 'the square', es: 'el cuadrado' }, (c) => `<rect x="60" y="60" width="280" height="280" rx="26" fill="${c}" ${S}/>`],
  ['triangle', { en: 'the triangle', es: 'el triángulo' }, (c) => `<path d="M200 50 360 340H40z" fill="${c}" ${S}/>`],
  ['star', { en: 'the star', es: 'la estrella' }, (c) => `<path d="M200 36l50 104 114 16-83 80 20 114-101-54-101 54 20-114-83-80 114-16z" fill="${c}" ${S}/>`],
  ['heart', { en: 'the heart', es: 'el corazón' }, (c) => `<path d="M200 350C80 260 40 190 60 125c22-66 105-72 140-10 35-62 118-56 140 10 20 65-20 135-140 225z" fill="${c}" ${S}/>`],
];
const balloon = (c) => `<svg class="art" viewBox="0 0 400 400"><path d="M200 300q-18 40 6 80" fill="none" stroke="#4a3560" stroke-width="6" stroke-linecap="round"/>
  <path d="M200 40c72 0 118 56 118 124 0 74-62 136-118 136S82 238 82 164C82 96 128 40 200 40z" fill="${c}" ${S}/><path d="M184 298h32l8 22h-48z" fill="${c}" ${S}/>
  <path d="M140 110q22-36 60-40" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".7"/></svg>`;
const shape = (i, c) => `<svg class="art" viewBox="0 0 400 400">${SHAPES[i][2](c)}</svg>`;

export default {
  id: 'colors', name: { en: 'Colors & shapes', es: 'Colores y formas' }, tint: '#fff0b8',
  icon: () => `<svg class="art" viewBox="0 0 400 400">${SHAPES[0][2]('#ff4d4d').replace('cx="200" cy="200" r="150"', 'cx="130" cy="135" r="95"')}
    <rect x="215" y="60" width="150" height="150" rx="20" fill="#3d7bff" ${S}/><path d="M200 215 330 365H70z" fill="#ffd93b" ${S}/></svg>`,
  start(stage, api) {
    let last = null;
    return quiz(stage, api, {
      rounds: 5,
      makeRound(level, i) {
        const n = choicesFor(level);
        if (i < 3) {
          const pool = COLORS.slice(0, level < 1 ? 4 : 7);
          let ans; do { ans = pick(pool); } while (ans === last); last = ans;
          return {
            prompt: { en: `Find the ${ans[1]} balloon!`, es: `¡Busca el globo ${ans[2]}!` }, answer: ans[1],
            found: { en: `Yes! ${ans[1]}!`, es: `¡Sí! ¡${ans[2]}!` },
            choices: sample(pool, n, ans).map((c) => ({ key: c[1], html: balloon(c[0]), name: { en: c[1], es: c[2] } })),
          };
        }
        const pool = SHAPES.slice(0, level < 1 ? 3 : 5).map((_, k) => k);
        let ans; do { ans = pick(pool); } while (ans === last); last = ans;
        const c = pick(COLORS)[0];
        return {
          prompt: { en: `Find ${SHAPES[ans][1].en}!`, es: `¡Busca ${SHAPES[ans][1].es}!` }, answer: SHAPES[ans][0],
          choices: sample(pool, n, ans).map((k) => ({ key: SHAPES[k][0], html: shape(k, c), name: SHAPES[k][1], the: SHAPES[k][1] })),
        };
      },
      onDone() { api.level = Math.min(3, api.level + 1); api.reward(); },
    });
  },
};
