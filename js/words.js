// Language helpers for the picture library: articles for spoken sentences, and the alphabet.
import { ART } from './art/index.js';

const FEM = new Set(['queen', 'crown', 'wand', 'giraffe', 'turtle', 'whale', 'zebra', 'cow', 'frog', 'iguana', 'jellyfish',
  'moon', 'star', 'apple', 'ball', 'house', 'kite', 'flower', 'cloud']);
const PLURAL_FEM = new Set(['grapes']);
const PROPER = new Set(['princessLuna', 'princessSol', 'princessMar', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune']);

/** "the cat" / "el gato", ready to drop into a sentence. */
export function the(id) {
  const n = ART[id].name;
  if (id.startsWith('princess')) return { en: n.en, es: 'la ' + n.es.replace('Princesa', 'princesa') };
  if (PROPER.has(id)) return n;
  if (id === 'earth') return { en: 'Earth', es: 'la Tierra' };
  const keep = ART[id].cat === 'space';
  const en = keep ? n.en : n.en.toLowerCase(), es = keep ? n.es : n.es.toLowerCase();
  const art = PLURAL_FEM.has(id) ? 'las' : FEM.has(id) ? 'la' : 'el';
  return { en: 'the ' + en, es: art + ' ' + es };
}
const plural = (id) => PLURAL_FEM.has(id);
/** "It is the cat" / "Son las uvas". */
export const itIs = (id) => { const t = the(id); return { en: `${plural(id) ? 'They are' : 'It is'} ${t.en}`, es: `${plural(id) ? 'Son' : 'Es'} ${t.es}` }; };
export const hereIs = (id) => { const t = the(id); return { en: `Here ${plural(id) ? 'are' : 'is'} ${t.en}`, es: `Aquí ${plural(id) ? 'están' : 'está'} ${t.es}` }; };
export const where = (id) => { const t = the(id); return { en: `Where is ${t.en}?`, es: `¿Dónde ${PLURAL_FEM.has(id) ? 'están' : 'está'} ${t.es}?` }; };

/** Letter -> picture whose name starts with that letter, per language. */
export const ABC = {
  en: { A: 'apple', B: 'ball', C: 'cat', D: 'dog', E: 'elephant', F: 'fish', G: 'grapes', H: 'house', I: 'iguana', J: 'jellyfish',
    K: 'kite', L: 'lion', M: 'moon', N: 'nest', O: 'octopus', P: 'pig', Q: 'queen', R: 'rocket', S: 'sun', T: 'turtle', U: 'umbrella',
    V: 'violin', W: 'whale', X: 'xylophone', Y: 'yoyo', Z: 'zebra' },
  es: { A: 'tree', B: 'whale', C: 'castle', D: 'dragon', E: 'elephant', F: 'flower', G: 'cat', H: 'iceCream', I: 'iguana', J: 'giraffe',
    K: 'koala', L: 'lion', M: 'apple', N: 'cloud', Ñ: 'rhea', O: 'bear', P: 'dog', Q: 'cheese', R: 'frog', S: 'sun', T: 'turtle', U: 'unicorn',
    V: 'cow', W: 'waffle', X: 'xylophone', Y: 'yoyo', Z: 'fox' },
};
