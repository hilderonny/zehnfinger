// Generates the text of an exercise by its kind (decisions 0017, 0028, 0031). Pure; randomness is injected.
import { EXERCISES, learnedChars } from './lessons.js';
import { homeKeyOf } from './layout.js';
import { movementsOf } from './key-diagnosis.js';
import { WORDS } from './word-list.js';

export const MAX_LENGTH = 80;
/** Grundreihe drills get a third line of changing keys after the tripled start (0042). */
export const DRILL_LENGTH = 120;
const MIN_WORDS = 10;
const MIN_NEW_KEY_WORDS = 5;
const NEW_KEY_SHARE = 0.7;
const MARKS = [',', '.', '-'];

/**
 * Deterministic random numbers in [0, 1) for tests (mulberry32).
 * @param {number} seed
 * @returns {() => number}
 */
export function createRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Words whose characters are all learned up to the exercise at `index`.
 * @param {number} index
 * @returns {string[]}
 */
export function wordsForExercise(index) {
  const chars = learnedChars(index);
  return WORDS.filter((word) => [...word].every((char) => chars.has(char)));
}

/**
 * True for a strict two-key alternation of at least three characters, e.g. `ghg`, `ghgh`.
 * @param {string} group
 */
export function isAlternation(group) {
  return group.length >= 3 && group[0] !== group[1] && [...group].every((char, i) => i < 2 || char === group[i - 2]);
}

/**
 * Strict alternations are allowed only with exactly two keys, since they leave few other groups,
 * and never twice in a row (0042).
 * @param {string} group
 * @param {string[]} keys
 * @param {string|undefined} previous
 */
const alternationForbidden = (group, keys, previous) =>
  isAlternation(group) && (keys.length !== 2 || previous === undefined || isAlternation(previous));

/**
 * True if a character follows itself three or more times, spaces ignored, e.g. `fff`, `ff f`, `f f f`.
 * Such runs turn into hammering one key; the learning effect comes from changing keys.
 * @param {string} text
 */
export function hasTripleRun(text) {
  return /(.)\1\1/u.test(text.replaceAll(' ', ''));
}

/**
 * Tokens joined by single spaces, at most `max` characters; added tokens never make a triple run (hasTripleRun),
 * so only `start` may hold one. Stops after 20 tokens in a row that did not fit.
 * @param {(previous: string|undefined) => string} next gets the last token so far
 * @param {string[]} [start]
 * @param {number} [max]
 */
function fill(next, start = [], max = MAX_LENGTH) {
  const tokens = [...start];
  let length = tokens.join(' ').length;
  for (let misses = 0; misses < 20;) {
    const token = next(tokens.at(-1));
    const added = tokens.length === 0 ? token.length : length + 1 + token.length;
    const tail = (tokens.at(-1) ?? '').slice(-2);
    if (added > max || token === tokens.at(-1) || hasTripleRun(tail + token)) { misses += 1; continue; }
    tokens.push(token);
    length = added;
    misses = 0;
  }
  return tokens.join(' ');
}

/** @param {() => number} random */
const helpers = (random) => ({
  /** @template T @param {T[]} list @returns {T} */
  pick: (list) => list[Math.floor(random() * list.length)],
  /** @param {number} min @param {number} max */
  between: (min, max) => min + Math.floor(random() * (max - min + 1)),
});

/**
 * Drills of `keys` (each tripled first, then random groups, strict alternation only per alternationForbidden, no triple run)
 * up to half of `max`, then `words`; drills only with fewer than MIN_WORDS words (decisions 0026, 0028, 0042).
 * A single key is drilled together with `partners`, since one key alone can only be hammered.
 * @param {string[]} keys
 * @param {string[]} words
 * @param {() => number} random
 * @param {{partners?: string[], max?: number}} [options]
 */
function drillThenWords(keys, words, random, { partners = [], max = MAX_LENGTH } = {}) {
  const { pick, between } = helpers(random);
  const pool = keys.length > 1 ? keys : [...keys, ...partners.filter((char) => !keys.includes(char))];
  /** @param {string|undefined} previous */
  const drill = (previous) => {
    let group = '';
    do group = Array.from({ length: between(2, 4) }, () => pick(pool)).join('');
    while (alternationForbidden(group, pool, previous) || hasTripleRun(group) || !keys.some((key) => group.includes(key)));
    return group;
  };
  const start = fill(drill, keys.map((key) => key.repeat(3)), max).split(' ');
  while (start.join(' ').length > max / 2) start.pop();
  if (words.length < MIN_WORDS) return fill(drill, start, max);
  return fill(() => pick(words), start, max);
}

/**
 * Adaptive exercise: drills of the weak keys, then learned words that contain one (decision 0026).
 * @param {string[]} weakKeys lowercase
 * @param {number} exerciseIndex highest done exercise; its learned characters are allowed
 * @param {() => number} random
 * @returns {string}
 */
export function generateAdaptiveExercise(weakKeys, exerciseIndex, random) {
  const words = wordsForExercise(exerciseIndex).filter((word) => weakKeys.some((key) => word.toLowerCase().includes(key)));
  const learned = learnedChars(exerciseIndex);
  const homeRow = [...'asdfjklö'].filter((char) => learned.has(char));
  return drillThenWords(weakKeys, words, random, { partners: homeRow });
}

const HOME_ROW = [...'asdfjklö'];

/**
 * Pairs `ab` of learned lowercase letters that belong to `movement` and start on the home row,
 * so the drill is „home → target → home“ (`fvf`, `fjf`).
 * @param {import('./key-diagnosis.js').Movement} movement
 * @param {Set<string>} learned
 * @returns {string[]}
 */
export function movementPairs(movement, learned) {
  const chars = [...learned].filter((char) => char !== ' ' && char === char.toLowerCase() && /\p{L}/u.test(char));
  return chars.flatMap((a) => chars.map((b) => a + b))
    .filter((pair) => HOME_ROW.includes(pair[0]) && movementsOf(pair).includes(movement));
}

/**
 * True if `word` practises a target: contains a key or pair, a pair of the movement, or (Großbuchstaben) a capital.
 * @param {string} word
 * @param {import('./key-diagnosis.js').Target[]} targets
 */
function practises(word, targets) {
  const lower = word.toLowerCase();
  return targets.some((target) => {
    if (target.kind !== 'movement') return lower.includes(target.id);
    if (target.id === 'capitals') return word !== lower;
    return [...lower].some((char, i) => i > 0 && movementsOf(lower[i - 1] + char).includes(target.id));
  });
}

/**
 * Exercise of mixed practice targets (decision 0059): drills up to half, then learned words that practise a target.
 * Only keys → the adaptive exercise of 0026. Pair `ab`: groups `ab` + a partner, a partner + `ab` or `aba`/`bab`.
 * Movement: `a b a` of its pairs; Großbuchstaben is practised by words only.
 * @param {import('./key-diagnosis.js').Target[]} targets
 * @param {number} exerciseIndex highest done exercise; its learned characters are allowed
 * @param {() => number} random
 * @returns {string}
 */
export function generateTargetExercise(targets, exerciseIndex, random) {
  const learned = learnedChars(exerciseIndex);
  const keys = targets.filter((t) => t.kind === 'key').map((t) => t.id);
  const words = wordsForExercise(exerciseIndex).filter((word) => practises(word, targets));
  if (keys.length === targets.length) return generateAdaptiveExercise(keys, exerciseIndex, random);
  const { pick, between } = helpers(random);
  const partners = HOME_ROW.filter((char) => learned.has(char));
  /** @type {(() => string)[]} */ const units = [];
  /** @type {string[]} */ const start = [];
  for (const target of targets) {
    if (target.kind === 'key') {
      const pool = [target.id, ...partners.filter((char) => char !== target.id)];
      start.push(target.id.repeat(3));
      units.push(() => Array.from({ length: between(2, 4) }, () => pick(pool)).join(''));
    } else if (target.kind === 'pair') {
      const [a, b] = [...target.id];
      const others = partners.filter((char) => char !== a && char !== b);
      start.push(target.id.repeat(2));
      units.push(() => pick([
        () => target.id + pick(others.length ? others : [a]),
        () => pick(others.length ? others : [b]) + target.id,
        () => (a === b ? target.id + pick(others.length ? others : [a]) : pick([a + b + a, b + a + b])),
      ])());
    } else if (target.kind === 'movement' && target.id !== 'capitals') {
      const movement = target.id;
      const pairs = movementPairs(movement, learned);
      if (pairs.length === 0) continue;
      const group = () => {
        const [a, b] = [...pick(pairs)];
        return a + b + a;
      };
      start.push(group());
      units.push(group);
    }
  }
  /** @param {string|undefined} previous */
  const drill = (previous) => {
    let group = '';
    let tries = 0;
    do group = pick(units)();
    while ((hasTripleRun(group) || group === previous) && ++tries < 20);
    return group;
  };
  if (units.length === 0) return fill(() => pick(words.length ? words : [...partners]), []);
  const head = fill(drill, start.filter((token) => !hasTripleRun(token) || token.length === 3), MAX_LENGTH).split(' ');
  while (head.join(' ').length > MAX_LENGTH / 2) head.pop();
  if (words.length < MIN_WORDS) return fill(drill, head);
  return fill(() => pick(words), head);
}

/**
 * About 80 characters (Grundreihe drills 120) for the exercise at `index`, shaped by its kind.
 * @param {number} index exercise index in EXERCISES
 * @param {() => number} random
 * @returns {string}
 */
export function generateExercise(index, random) {
  const exercise = EXERCISES[index];
  const keys = exercise.keys;
  const { pick, between } = helpers(random);
  const learned = [...learnedChars(index)].filter((char) => char !== ' ');

  /** Movement: home key, key, back to the home key, e.g. `fgf`, `fggf`, `fgfgf`. */
  const move = () => {
    const key = pick(keys);
    const home = /** @type {string} */ (homeKeyOf(key));
    return pick([home + key + home, home + key + key + home, home + key + home + key + home]);
  };

  /** Random group of new keys, a strict alternation only as alternationForbidden allows, never the previous group. */
  const newGroup = (/** @type {string|undefined} */ previous) => {
    let group = '';
    do group = Array.from({ length: between(2, 5) }, () => pick(keys)).join('');
    while (alternationForbidden(group, keys, previous) || hasTripleRun(group) || group === previous);
    return group;
  };

  /** Group of learned characters with at least one new key at a random position. */
  const combo = () => {
    const chars = Array.from({ length: between(3, 5) }, () => pick(learned));
    chars[Math.floor(random() * chars.length)] = pick(keys);
    return chars.join('');
  };

  if (exercise.kind === 'move') return fill(move);
  if (exercise.kind === 'new') return fill(newGroup);
  if (exercise.kind === 'combo') return fill(combo);

  const words = wordsForExercise(index);
  if (exercise.kind === 'drill') return drillThenWords(keys, words, random, { max: DRILL_LENGTH });

  if (words.length < MIN_WORDS) return fill(combo);
  const withNew = words.filter((word) => keys.some((key) => word.includes(key)));
  const word = () => (withNew.length >= MIN_NEW_KEY_WORDS && random() < NEW_KEY_SHARE ? pick(withNew) : pick(words));
  if (!keys.some((key) => MARKS.includes(key))) return fill(word);
  let count = 0;
  /** Punctuation lesson: after about every third word a comma or full stop, or a hyphen joining two words. */
  const punctuated = () => {
    count += 1;
    if (count % 3 !== 0) return word();
    const mark = pick(MARKS);
    return mark === '-' ? `${word()}-${word()}` : `${word()}${mark}`;
  };
  return fill(punctuated);
}
