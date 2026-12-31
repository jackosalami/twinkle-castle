// Animals: tap to hear each animal's name and sound, then find the one Twinkle asks for.
import { shuffle } from '../core.js';
import { ART, art, byCat } from '../art/index.js';
import { the, where } from '../words.js';
import { exploreThenQuiz } from '../quiz.js';
import { WHOLE } from '../art/alive.js';

// The animals move while they wait: breathing, blinking, tails and ears (see tools/alive.mjs).
const alive = (id) => art(id, 'alive' + (WHOLE[id] ? ' m-' + WHOLE[id] : ''));

export default {
  id: 'animals', name: { en: 'Animals', es: 'Animales' }, tint: '#ffe0bf',
  icon: () => art('lion'),
  start(stage, api) {
    const first = ['dog', 'cat', 'cow', 'duck'].filter((id) => ART[id]);
    const rest = shuffle(byCat('animal').filter((id) => !first.includes(id)));
    // Familiar animals first; more join as the child levels up.
    const ids = api.level < 1 ? shuffle([...first, ...rest.slice(0, 4)]) : shuffle(byCat('animal')).slice(0, 8);
    return exploreThenQuiz(stage, api, {
      ids, cardHtml: alive, nameOf: (id) => ART[id].name, theOf: the, factOf: (id) => ART[id].say, promptOf: where,
      intro: { en: 'Tap an animal!', es: '¡Toca un animal!' }, taps: 5, rounds: 4,
    });
  },
};
