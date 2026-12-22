// Game „Raketenrennen“: type a fixed text of RACE_LENGTH characters against the ghost of one's best run (decision 0052, plan M13).
// Pure and immutable: time (ms since „Los!“) is passed in, randomness injected.

export const RACE_LENGTH = 100;
/** The last word is at least this long: words are added while this many characters remain (plan M13). */
const MIN_LAST = 3;

/**
 * @typedef {{text: string, typed: number, errors: number[], wrong: number, times: number[]}} RaceState
 * times: whole ms since „Los!“ at which character i+1 was typed; becomes the ghost.
 */
/** @typedef {'letter'|'wrong'|'finished'} RaceEvent */

/**
 * Text of exactly RACE_LENGTH characters: random pool words separated by single spaces, while at least MIN_LAST characters
 * would remain after the word and its space; the last word fills the rest exactly.
 * @param {string[]} words
 * @param {() => number} random
 * @returns {string}
 */
export function raceText(words, random) {
  /** @type {string[]} */ const parts = [];
  let used = 0;
  for (;;) {
    const fitting = words.filter((word) => RACE_LENGTH - used - word.length - 1 >= MIN_LAST);
    if (fitting.length === 0) break;
    const word = fitting[Math.floor(random() * fitting.length)];
    parts.push(word);
    used += word.length + 1;
  }
  parts.push(lastWord(words, RACE_LENGTH - used, random));
  return parts.join(' ');
}

/**
 * A random pool word of `length` letters; else a letter group of that length without a doubled neighbour, from the pool's letters.
 * @param {string[]} words
 * @param {number} length
 * @param {() => number} random
 */
function lastWord(words, length, random) {
  const exact = words.filter((word) => word.length === length);
  if (exact.length > 0) return exact[Math.floor(random() * exact.length)];
  const letters = [...new Set(words.join(''))];
  let group = '';
  while (group.length < length) {
    const free = letters.filter((char) => char !== group.at(-1));
    group += free[Math.floor(random() * free.length)];
  }
  return group;
}

/** @param {string} text @returns {RaceState} */
export function newRace(text) {
  return { text, typed: 0, errors: [], wrong: 0, times: [] };
}

/**
 * One typed character at `ms` since „Los!“. A wrong key blocks like in exercises (0012) and records its position once.
 * @param {RaceState} state
 * @param {string} char
 * @param {number} ms
 * @returns {{state: RaceState, event: RaceEvent}}
 */
export function typeKey(state, char, ms) {
  if (state.typed >= state.text.length) return { state, event: 'finished' };
  if (state.text[state.typed] !== char) {
    const errors = state.errors.includes(state.typed) ? state.errors : [...state.errors, state.typed];
    return { state: { ...state, errors, wrong: state.wrong + 1 }, event: 'wrong' };
  }
  const time = Math.max(Math.round(ms), state.times.at(-1) ?? 0);
  const next = { ...state, typed: state.typed + 1, times: [...state.times, time] };
  return { state: next, event: next.typed === next.text.length ? 'finished' : 'letter' };
}

/** Characters the ghost has typed at `ms`: entries ≤ ms. @param {number[]} ghost @param {number} ms */
export function ghostIndex(ghost, ms) {
  let count = 0;
  while (count < ghost.length && ghost[count] <= ms) count += 1;
  return count;
}

/**
 * Time, Anschläge/Min. and percent correct of a finished race.
 * @param {RaceState} state
 * @returns {{ms: number, speed: number, percent: number}}
 */
export function raceStats(state) {
  const ms = state.times.at(-1) ?? 0;
  const length = state.text.length;
  return {
    ms,
    speed: ms === 0 ? 0 : Math.round(length / (ms / 60000)),
    percent: Math.round((100 * length) / (length + state.wrong)),
  };
}

/** Race time as „m:ss,t“, tenths truncated. @param {number} ms */
export function formatRaceTime(ms) {
  const tenths = Math.floor(ms / 100);
  const minutes = Math.floor(tenths / 600);
  const seconds = Math.floor((tenths % 600) / 10);
  return `${minutes}:${String(seconds).padStart(2, '0')},${tenths % 10}`;
}
