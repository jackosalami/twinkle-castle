// Art registry. Every picture is the inner content of an <svg viewBox="0 0 400 400">.
// Shapes a child can color carry class="f" and a fill attribute. See tools/ART_STYLE.md.
import { L } from '../core.js';
import princess from './princess.js';
import animals from './animals.js';
import animals2 from './animals2.js';
import space from './space.js';
import things from './things.js';
import things2 from './things2.js';

/** id -> { name: {en, es}, cat, svg, say?: {en, es} } */
export const ART = { ...princess, ...animals, ...animals2, ...space, ...things, ...things2 };

export function art(id, cls = '') {
  const a = ART[id];
  if (!a) { console.error('Unknown art: ' + id); return `<svg class="art ${cls}" viewBox="0 0 400 400"><circle cx="200" cy="200" r="150" fill="#eee"/></svg>`; }
  return `<svg class="art ${cls}" viewBox="0 0 400 400" data-art="${id}" role="img" aria-label="${L(a.name)}">${a.svg}</svg>`;
}
export const byCat = (cat) => Object.keys(ART).filter((id) => ART[id].cat === cat);
export const artName = (id) => ART[id].name;
export const has = (id) => id in ART;
