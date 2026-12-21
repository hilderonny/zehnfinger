// Key statistics for adaptive practice: weighted hits and errors per key (decision 0026). Pure and immutable.
import { learnedChars } from './lessons.js';
import { doneIndex } from './progress.js';

export const KEY_DECAY = 0.9;
export const MIN_HITS = 20;
export const WEAK_KEY_COUNT = 3;
/** Weighted errors below this count as none, so a fixed weakness drops out (one error after 7 exercises). */
export const MIN_ERRORS = 0.5;

/** @typedef {Record<string, {hits: number, errors: number}>} KeyStats */

/**
 * Decays every entry by KEY_DECAY, then counts each non-space character of `text` (a capital for its letter).
 * @param {KeyStats} keys
 * @param {string} text
 * @param {number[]} errorPositions positions with at least one wrong keystroke
 * @returns {KeyStats}
 */
export function updateKeyStats(keys, text, errorPositions) {
  /** @type {KeyStats} */ const result = {};
  for (const [key, { hits, errors }] of Object.entries(keys)) result[key] = { hits: hits * KEY_DECAY, errors: errors * KEY_DECAY };
  const wrong = new Set(errorPositions);
  [...text].forEach((char, position) => {
    if (char === ' ') return;
    const key = char.toLowerCase();
    const entry = result[key] ?? { hits: 0, errors: 0 };
    result[key] = { hits: entry.hits + 1, errors: entry.errors + (wrong.has(position) ? 1 : 0) };
  });
  return result;
}

/**
 * Up to WEAK_KEY_COUNT keys of `allowed` with at least MIN_HITS hits and MIN_ERRORS errors, highest error rate first.
 * @param {KeyStats} keys
 * @param {Set<string>} allowed
 * @returns {string[]}
 */
export function weakestKeys(keys, allowed) {
  return Object.entries(keys)
    .filter(([key, { hits, errors }]) => allowed.has(key) && hits >= MIN_HITS && errors >= MIN_ERRORS)
    .sort(([a, x], [b, y]) => y.errors / y.hits - x.errors / x.hits || a.localeCompare(b, 'de'))
    .slice(0, WEAK_KEY_COUNT)
    .map(([key]) => key);
}

/**
 * Lowercase characters learned up to the highest done exercise; empty if none is done.
 * @param {import('./progress.js').Progress} progress
 * @returns {Set<string>}
 */
export function practiceChars(progress) {
  const index = doneIndex(progress);
  if (index < 0) return new Set();
  return new Set([...learnedChars(index)].filter((char) => char !== ' ').map((char) => char.toLowerCase()));
}
