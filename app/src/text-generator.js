// Generates the text of an exercise (decision 0017). Pure; randomness is injected.
import { LESSONS, learnedChars } from './lessons.js';
import { WORDS } from './word-list.js';

export const MAX_LENGTH = 80;
const MIN_WORDS = 10;
const HOME_CAPITALS = [...'FJDKSLAÖ'];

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
 * Words whose characters are all learned up to the lesson at `index`.
 * @param {number} index
 * @returns {string[]}
 */
export function wordsForLesson(index) {
  const chars = learnedChars(index);
  return WORDS.filter((word) => [...word].every((char) => chars.has(char)));
}

/**
 * About 80 characters: first half drills of the new keys, second half words of all learned keys.
 * @param {number} index lesson index
 * @param {() => number} random
 * @returns {string}
 */
export function generateExercise(index, random) {
  const lesson = LESSONS[index];
  /** @template T @param {T[]} list @returns {T} */
  const pick = (list) => list[Math.floor(random() * list.length)];

  /** @returns {string} */
  const drill = () => {
    if (lesson.shift) {
      const capital = pick(HOME_CAPITALS);
      return capital + capital.toLowerCase().repeat(2);
    }
    const keys = lesson.newKeys;
    const style = random();
    if (style < 0.4) return pick(keys).repeat(3);
    const length = 2 + Math.floor(random() * 3);
    return Array.from({ length }, () => pick(keys)).join('');
  };

  /** @type {string[]} */ const tokens = [];
  let length = -1;
  /** @param {string} token */
  const add = (token) => {
    if (length + 1 + token.length > MAX_LENGTH) return false;
    tokens.push(token);
    length += 1 + token.length;
    return true;
  };

  if (!lesson.shift) for (const key of lesson.newKeys) add(key.repeat(3));
  while (length < MAX_LENGTH / 2) add(drill());

  const words = wordsForLesson(index);
  /** A word, not the same as the previous token. */
  const word = () => {
    let candidate = pick(words);
    while (candidate === tokens.at(-1)) candidate = pick(words);
    return candidate;
  };
  const next = words.length >= MIN_WORDS ? word : drill;
  for (let misses = 0; misses < 20;) if (!add(next())) misses += 1;
  return tokens.join(' ');
}
