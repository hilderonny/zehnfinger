// Generates the text of an exercise by its kind (decisions 0017, 0028, 0031). Pure; randomness is injected.
import { EXERCISES, learnedChars } from './lessons.js';
import { homeKeyOf } from './layout.js';
import { WORDS } from './word-list.js';

export const MAX_LENGTH = 80;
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
 * Tokens joined by single spaces, at most MAX_LENGTH characters; stops after 20 tokens that did not fit.
 * @param {() => string} next
 * @param {string[]} [start]
 */
function fill(next, start = []) {
  const tokens = [...start];
  let length = tokens.join(' ').length;
  for (let misses = 0; misses < 20;) {
    const token = next();
    const added = tokens.length === 0 ? token.length : length + 1 + token.length;
    if (added > MAX_LENGTH || token === tokens.at(-1)) { misses += 1; continue; }
    tokens.push(token);
    length = added;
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
 * Drills of `keys` (each tripled first, then random groups, never a strict alternation) up to half the length,
 * then `words`; drills only with fewer than MIN_WORDS words (decisions 0026, 0028).
 * @param {string[]} keys
 * @param {string[]} words
 * @param {() => number} random
 */
function drillThenWords(keys, words, random) {
  const { pick, between } = helpers(random);
  const drill = () => {
    if (random() < 0.4) return pick(keys).repeat(3);
    let group = '';
    do group = Array.from({ length: between(2, 4) }, () => pick(keys)).join('');
    while (isAlternation(group));
    return group;
  };
  const start = fill(drill, keys.map((key) => key.repeat(3))).split(' ');
  while (start.join(' ').length > MAX_LENGTH / 2) start.pop();
  if (words.length < MIN_WORDS) return fill(drill, start);
  return fill(() => pick(words), start);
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
  return drillThenWords(weakKeys, words, random);
}

/**
 * About 80 characters for the exercise at `index`, shaped by its kind.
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

  /** @type {string|undefined} */ let lastGroup;
  /** Random group of new keys, never a strict alternation and never the previous group again. */
  const newGroup = () => {
    let group = '';
    do group = Array.from({ length: between(2, 5) }, () => pick(keys)).join('');
    while (isAlternation(group) || group === lastGroup);
    lastGroup = group;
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
  if (exercise.kind === 'drill') return drillThenWords(keys, words, random);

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
