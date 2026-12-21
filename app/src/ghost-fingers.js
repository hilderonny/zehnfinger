// Ghost fingers (decision 0028): which characters the demo types and which finger presses which key. Pure.
import { FINGER_OF_KEY, keysForChar } from './layout.js';

/** Timing of one demo character in ms: move to the key, press, return, pause (≈ 770 ms). */
export const MOVE_MS = 250;
export const PRESS_MS = 120;
export const RETURN_MS = 250;
export const PAUSE_MS = 150;

const MIN_DEMO = 4;
const MAX_DEMO = 6;

/**
 * Number of characters the demo types: whole tokens until at least 4, at most 6 (cut inside a token if needed).
 * @param {string} text
 * @returns {number}
 */
export function demoLength(text) {
  let end = 0;
  for (const match of text.matchAll(/\S+/g)) {
    end = /** @type {number} */ (match.index) + match[0].length;
    if (end >= MIN_DEMO) break;
  }
  return Math.min(Math.max(end, Math.min(MIN_DEMO, text.length)), MAX_DEMO, text.length);
}

/** @typedef {{finger: import('./layout.js').Finger, key: string}} Press */
/** @typedef {{char: string, presses: Press[]}} DemoStep */

/**
 * Steps of a demo: for each character the keys to press, a capital's Shift first.
 * @param {string} text
 * @param {number} from index of the first character
 * @param {number} count
 * @returns {DemoStep[]}
 */
export function demoSteps(text, from, count) {
  return [...text.slice(from, from + count)].map((char) => ({
    char,
    presses: keysForChar(char).reverse().map((key) => ({ finger: FINGER_OF_KEY[key], key })),
  }));
}
