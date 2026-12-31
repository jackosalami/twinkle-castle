// Jigsaw: 2, then 4, then 6 big pieces. Drag a piece near its place and it snaps; a tap sends it home.
import { h, $$, L, say, sfx, burstAt, draggable, idleHint, pick, shuffle, wait } from '../core.js';
import { ART, art } from '../art/index.js';
import { the, itIs } from '../words.js';

const grid = (level) => (level < 1 ? [2, 1] : level < 5 ? [2, 2] : [3, 2]);
let lastId = null;

export default {
  id: 'puzzle', name: { en: 'Puzzles', es: 'Rompecabezas' }, tint: '#cfe9ff',
  icon: () => `<svg class="art" viewBox="0 0 400 400"><g stroke="#4a3560" stroke-width="8" stroke-linejoin="round">
    <path fill="#ff8fc0" d="M60 60h120v40a26 26 0 1 1 0 52v48h-48a26 26 0 1 0-52 0H60z"/>
    <path fill="#6fd3ff" d="M200 60h140v140h-44a26 26 0 1 0-52 0h-44v-28a26 26 0 1 0 0-52z" transform="translate(6 0)"/>
    <path fill="#ffd23f" d="M60 220h40a26 26 0 1 1 52 0h28v44a26 26 0 1 1 0 52v24H60z" transform="translate(0 6)"/>
    <path fill="#8be28b" d="M200 220h28a26 26 0 1 1 52 0h60v120H200v-24a26 26 0 1 0 0-52z" transform="translate(6 6)"/></g></svg>`,
  start(stage, api) {
    let stopIdle = null, dead = false;
    function build() {
      if (dead) return;
      stopIdle && stopIdle();
      stage.innerHTML = '';
      const ids = Object.keys(ART);
      let id; do { id = pick(ids); } while (id === lastId && ids.length > 1);
      lastId = id;
      const W = stage.clientWidth, H = stage.clientHeight, wide = W >= H;
      const [gc, gr] = grid(api.level);
      const [cols, rows] = !wide && gr === 1 ? [gr, gc] : [gc, gr]; // two pieces: side by side, or stacked when upright
      const S = Math.floor(wide ? Math.min(H * 0.9, W * 0.46) : Math.min(W * 0.72, H * 0.5));
      const pw = S / cols, ph = S / rows;
      const bx = (W - S) / 2, by = wide ? (H - S) / 2 : 12;
      const board = h(`<div class="board" style="left:${bx}px;top:${by}px;width:${S}px;height:${S}px"><div class="ghost">${art(id)}</div></div>`);
      stage.appendChild(board);
      const n = cols * rows;
      // Resting places for loose pieces: beside the board (landscape) or below it (portrait).
      const spots = shuffle([...Array(n).keys()]).map((k, i) => {
        if (wide) {
          const side = i % 2, per = Math.ceil(n / 2), row = Math.floor(i / 2);
          const trayW = bx, x = side ? bx + S + (trayW - pw) / 2 : (trayW - pw) / 2;
          const y = (H / per) * row + (H / per - ph) / 2;
          return { k, x: x + (Math.random() - 0.5) * 16, y: Math.max(4, Math.min(H - ph - 4, y)) };
        }
        // Upright: one staggered row under the board, overlapping only as much as needed to stay on screen.
        const top = by + S + 18, room = H - top;
        const step = n > 1 ? Math.min(pw + 12, (W - 16 - pw) / (n - 1)) : 0;
        const x0 = (W - (pw + step * (n - 1))) / 2;
        return { k, x: x0 + i * step, y: top + (i % 2) * Math.max(0, Math.min(room - ph - 8, ph)) };
      });
      let placed = 0;
      for (const s of spots) {
        const c = s.k % cols, r = Math.floor(s.k / cols);
        const p = h(`<div class="piece" style="width:${pw}px;height:${ph}px;left:${s.x}px;top:${s.y}px">
          <div style="width:${S}px;height:${S}px;margin-left:${-c * pw}px;margin-top:${-r * ph}px">${art(id)}</div></div>`);
        const home = { x: bx + c * pw, y: by + r * ph };
        let down = null;
        const snap = () => {
          p.dataset.locked = '1';
          p.classList.add('placed');
          p.style.left = home.x + 'px'; p.style.top = home.y + 'px';
          sfx.drop(); setTimeout(() => burstAt(p, 10), 180);
          if (++placed === n) done(id, board);
        };
        draggable(p, {
          onStart(e) { down = { x: e.clientX, y: e.clientY, t: Date.now() }; p.style.zIndex = 20 + placed; sfx.tap(); },
          onMove(e, g) {
            const sr = stage.getBoundingClientRect();
            // Pieces stay inside the play area: never off screen, never over the Home button.
            p.style.left = Math.max(0, Math.min(W - pw, e.clientX - sr.left - g.dx)) + 'px';
            p.style.top = Math.max(0, Math.min(H - ph, e.clientY - sr.top - g.dy)) + 'px';
          },
          onDrop(e) {
            const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
            const x = parseFloat(p.style.left), y = parseFloat(p.style.top);
            const near = Math.hypot(x - home.x, y - home.y) < Math.max(pw, ph) * 0.42;
            if (near || (moved < 10 && Date.now() - down.t < 500)) snap();
          },
        });
        stage.appendChild(p);
      }
      stopIdle = idleHint(stage, () => { const loose = $$('.piece:not(.placed)', stage); if (loose[0]) { api.point(loose[0]); say(PROMPT); } }, 8000);
      api.prompt(PROMPT);
    }
    async function done(id, board) {
      stopIdle && stopIdle();
      await wait(450);
      board.classList.add('done'); $$('.piece', stage).forEach((p) => p.classList.add('merged'));
      sfx.good();
      await say({ en: `You made ${the(id).en}!`, es: `¡Lo armaste! ¡${itIs(id).es}!` });
      if (ART[id].say) await say(ART[id].say);
      if (dead || !api.alive()) return;
      api.level = api.level + 1;
      api.reward(build);
    }
    const PROMPT = { en: 'Put the pieces together!', es: '¡Junta las piezas!' };
    build();
    return () => { dead = true; stopIdle && stopIdle(); };
  },
};
