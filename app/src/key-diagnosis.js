// Key diagnosis for „Meine Tasten“: timing, confusions, key pairs, fingers and movements (decision 0057). Pure and immutable.
import { FINGER_LABEL, FINGER_OF_KEY, KEY_ROWS } from './layout.js';
import { KEY_DECAY, MIN_ERRORS } from './key-stats.js';

/** Gaps longer than this are a pause, not a finger movement (0057). */
export const MAX_GAP_MS = 2000;
/** Entries whose weighted hits fall below this are dropped, which bounds the stored data. */
export const PRUNE_BELOW = 0.5;
/** Error rate shown fully red on the heat map. */
export const HEAT_ERROR_RATE = 0.15;
/** Error rates below this are always rated „super“ (assumption 0058). */
export const SMALL_ERROR_RATE = 0.03;
export const HARD_PAIR_COUNT = 5;
/**
 * Weighted hits before a key, finger or movement is shown, and before a pair is (assumption 0058).
 * With decay 0.9 the weight settles at 10× the count per run, so 10 means about once per run.
 */
export const MIN_DIAG_HITS = 10;
export const MIN_PAIR_HITS = 5;

/** @typedef {import('./layout.js').Finger} Finger */
/** @typedef {'errors'|'tempo'} Mode */
/** @typedef {{timed: number, ms: number, wrong: Record<string, number>}} KeyTiming */
/** @typedef {{hits: number, errors: number, timed: number, ms: number}} Counts */
/** @typedef {{keys: Record<string, KeyTiming>, pairs: Record<string, Counts>, capitals: Counts}} Diagnosis */
/** @typedef {'home'|'upper'|'lower'|'sameFinger'|'handChange'|'capitals'} Movement */
/** @typedef {'super'|'geht so'|'üben'} Rating */

export const MOVEMENTS = /** @type {Movement[]} */ (['home', 'upper', 'lower', 'sameFinger', 'handChange', 'capitals']);

/** @type {Record<Movement, string>} */
export const MOVEMENT_LABEL = {
  home: 'Grundreihe',
  upper: 'Obere Reihe',
  lower: 'Untere Reihe',
  sameFinger: 'Gleicher Finger 2×',
  handChange: 'Handwechsel',
  capitals: 'Großbuchstaben',
};

/** Movement in a sentence („Bei … zögerst du am längsten“). @type {Record<Movement, string>} */
const MOVEMENT_PHRASE = {
  home: 'Tasten der Grundreihe',
  upper: 'Sprüngen in die obere Reihe',
  lower: 'Sprüngen in die untere Reihe',
  sameFinger: 'zwei Tasten mit demselben Finger',
  handChange: 'Handwechseln',
  capitals: 'Großbuchstaben',
};

export const EMPTY_TEXT = 'Tippe noch ein paar Übungen, dann siehst du hier, was dir schwerfällt.';

/** Fingers in keyboard order, without the thumb (space is not diagnosed). */
export const FINGERS = /** @type {Finger[]} */ (['leftPinky', 'leftRing', 'leftMiddle', 'leftIndex', 'rightIndex', 'rightMiddle', 'rightRing', 'rightPinky']);

/** Keys a wrong keystroke may name: every layout character except space. */
export const CONFUSION_KEYS = new Set(Object.keys(FINGER_OF_KEY).filter((key) => key.length === 1 && key !== ' '));

/** @returns {Counts} */
const emptyCounts = () => ({ hits: 0, errors: 0, timed: 0, ms: 0 });

/** @returns {Diagnosis} */
export function emptyDiagnosis() {
  return { keys: {}, pairs: {}, capitals: emptyCounts() };
}

/** @param {Counts} c @returns {Counts} */
const decayCounts = (c) => ({ hits: c.hits * KEY_DECAY, errors: c.errors * KEY_DECAY, timed: c.timed * KEY_DECAY, ms: c.ms * KEY_DECAY });

/**
 * Decays every value by KEY_DECAY, drops small entries, then adds one run.
 * Time of position p: its correct keystroke minus the correct keystroke of p − 1; not for p = 0, a gap over
 * MAX_GAP_MS or a position with an error. Pairs never contain a space; only the first wrong key of a position counts.
 * @param {Diagnosis} diagnosis
 * @param {string} text
 * @param {import('./typing-session.js').Stroke[]} strokes
 * @returns {Diagnosis}
 */
export function updateDiagnosis(diagnosis, text, strokes) {
  /** @type {Record<string, KeyTiming>} */ const keys = {};
  for (const [key, { timed, ms, wrong }] of Object.entries(diagnosis.keys)) {
    const decayedWrong = Object.fromEntries(Object.entries(wrong).map(([w, n]) => [w, n * KEY_DECAY]).filter(([, n]) => /** @type {number} */ (n) >= PRUNE_BELOW / 10));
    if (timed * KEY_DECAY < PRUNE_BELOW && Object.keys(decayedWrong).length === 0) continue;
    keys[key] = { timed: timed * KEY_DECAY, ms: ms * KEY_DECAY, wrong: decayedWrong };
  }
  /** @type {Record<string, Counts>} */ const pairs = {};
  for (const [pair, counts] of Object.entries(diagnosis.pairs)) {
    if (counts.hits * KEY_DECAY >= PRUNE_BELOW) pairs[pair] = decayCounts(counts);
  }
  let capitals = decayCounts(diagnosis.capitals);

  /** @type {(number|undefined)[]} */ const correctTime = [];
  /** @type {(string|undefined)[]} */ const firstWrong = [];
  for (const { position, key, time } of strokes) {
    if (key === text[position]) correctTime[position] = time;
    else firstWrong[position] ??= key;
  }
  [...text].forEach((char, position) => {
    if (char === ' ') return;
    const key = char.toLowerCase();
    const error = firstWrong[position] !== undefined;
    const now = correctTime[position];
    const before = position > 0 ? correctTime[position - 1] : undefined;
    const gap = now !== undefined && before !== undefined && !error && now - before <= MAX_GAP_MS ? now - before : null;
    const timing = keys[key] ?? { timed: 0, ms: 0, wrong: {} };
    const pressed = firstWrong[position]?.toLowerCase();
    const wrong = pressed !== undefined && pressed !== key && CONFUSION_KEYS.has(pressed)
      ? { ...timing.wrong, [pressed]: (timing.wrong[pressed] ?? 0) + 1 }
      : timing.wrong;
    keys[key] = { timed: timing.timed + (gap === null ? 0 : 1), ms: timing.ms + (gap ?? 0), wrong };
    /** @param {Counts} c @returns {Counts} */
    const add = (c) => ({ hits: c.hits + 1, errors: c.errors + (error ? 1 : 0), timed: c.timed + (gap === null ? 0 : 1), ms: c.ms + (gap ?? 0) });
    const previous = position > 0 ? text[position - 1] : ' ';
    if (previous !== ' ') {
      const pair = previous.toLowerCase() + key;
      pairs[pair] = add(pairs[pair] ?? emptyCounts());
    }
    if (char !== key) capitals = add(capitals);
  });
  return { keys, pairs, capitals };
}

/** Row of a character: 1 upper, 2 home, 3 lower, else -1. @param {string} char */
export const rowOf = (char) => KEY_ROWS.findIndex((row) => row.includes(char));

/** @param {Finger} finger */
const handOf = (finger) => (finger.startsWith('left') ? 'left' : finger.startsWith('right') ? 'right' : 'thumb');

/**
 * Movements a pair of two lowercase characters belongs to (a pair can belong to several).
 * @param {string} pair
 * @returns {Movement[]}
 */
export function movementsOf(pair) {
  const [a, b] = [...pair];
  /** @type {Movement[]} */ const result = [];
  const row = rowOf(b);
  if (row === 1) result.push('upper');
  if (row === 2) result.push('home');
  if (row === 3) result.push('lower');
  const fa = FINGER_OF_KEY[a];
  const fb = FINGER_OF_KEY[b];
  if (fa && fb && fa === fb && a !== b) result.push('sameFinger');
  if (fa && fb && handOf(fa) !== handOf(fb)) result.push('handChange');
  return result;
}

/** @param {Counts} a @param {Counts} b @returns {Counts} */
const sum = (a, b) => ({ hits: a.hits + b.hits, errors: a.errors + b.errors, timed: a.timed + b.timed, ms: a.ms + b.ms });

/**
 * Counts per key: errors from the key statistics (0026), timing from the diagnosis.
 * @param {import('./key-stats.js').KeyStats} keyStats
 * @param {Diagnosis} diagnosis
 * @returns {Record<string, Counts>}
 */
export function keyCounts(keyStats, diagnosis) {
  /** @type {Record<string, Counts>} */ const result = {};
  for (const key of new Set([...Object.keys(keyStats), ...Object.keys(diagnosis.keys)])) {
    const { hits = 0, errors = 0 } = keyStats[key] ?? {};
    const { timed = 0, ms = 0 } = diagnosis.keys[key] ?? {};
    result[key] = { hits, errors, timed, ms };
  }
  return result;
}

/**
 * Summed counts per finger (thumb left out).
 * @param {Record<string, Counts>} keys from keyCounts
 * @returns {Record<string, Counts>}
 */
export function fingerCounts(keys) {
  /** @type {Record<string, Counts>} */ const result = Object.fromEntries(FINGERS.map((finger) => [finger, emptyCounts()]));
  for (const [key, counts] of Object.entries(keys)) {
    const finger = FINGER_OF_KEY[key];
    if (finger && finger !== 'thumb') result[finger] = sum(result[finger], counts);
  }
  return result;
}

/** @param {Diagnosis} diagnosis @returns {Record<Movement, Counts>} */
export function movementCounts(diagnosis) {
  const result = /** @type {Record<Movement, Counts>} */ (Object.fromEntries(MOVEMENTS.map((m) => [m, emptyCounts()])));
  for (const [pair, counts] of Object.entries(diagnosis.pairs)) {
    for (const movement of movementsOf(pair)) result[movement] = sum(result[movement], counts);
  }
  result.capitals = { ...diagnosis.capitals };
  return result;
}

/**
 * Error rate or mean time in ms, or null below `min` weighted hits (timed hits for tempo).
 * @param {Counts|undefined} counts @param {Mode} mode @param {number} [min]
 * @returns {number|null}
 */
export function measure(counts, mode, min = MIN_DIAG_HITS) {
  if (!counts) return null;
  if (mode === 'errors') return counts.hits >= min ? counts.errors / counts.hits : null;
  return counts.timed >= min ? counts.ms / counts.timed : null;
}

/** measure for a pair. @param {Counts|undefined} counts @param {Mode} mode */
export const measurePair = (counts, mode) => measure(counts, mode, MIN_PAIR_HITS);

/** Overall value of a set of counts. @param {Counts[]} list @param {Mode} mode */
export function average(list, mode) {
  const total = list.reduce(sum, emptyCounts());
  return (mode === 'errors' ? total.hits : total.timed) > 0 ? measure(total, mode, 0) : null;
}

/**
 * Rating relative to one's own average: ≤ 1.1× „super“, ≤ 1.5× „geht so“, else „üben“; tiny error rates are „super“.
 * @param {number} value @param {number|null} avg @param {Mode} mode
 * @returns {Rating}
 */
export function rating(value, avg, mode) {
  if (mode === 'errors' && value < SMALL_ERROR_RATE) return 'super';
  const ratio = avg ? value / avg : 1;
  return ratio <= 1.1 ? 'super' : ratio <= 1.5 ? 'geht so' : 'üben';
}

/**
 * Heat 0 (green) to 1 (red): errors absolute up to HEAT_ERROR_RATE, tempo relative to one's average (0.8× → 1.6×).
 * @param {Mode} mode @param {number} value @param {number|null} avg
 */
export function heat(mode, value, avg) {
  const raw = mode === 'errors' ? value / HEAT_ERROR_RATE : avg ? (value / avg - 0.8) / 0.8 : 0;
  return Math.max(0, Math.min(1, raw));
}

/**
 * Up to `count` known pairs, worst first; for errors only pairs with at least MIN_ERRORS errors.
 * @param {Diagnosis} diagnosis @param {Mode} mode @param {number} [count]
 * @returns {{pair: string, value: number}[]}
 */
export function hardestPairs(diagnosis, mode, count = HARD_PAIR_COUNT) {
  return Object.entries(diagnosis.pairs)
    .filter(([, c]) => measurePair(c, mode) !== null && (mode === 'tempo' || c.errors >= MIN_ERRORS))
    .map(([pair, c]) => ({ pair, value: /** @type {number} */ (measurePair(c, mode)) }))
    .sort((a, b) => b.value - a.value || a.pair.localeCompare(b.pair, 'de'))
    .slice(0, count);
}

/** „linker Mittelfinger“ → „linken Mittelfinger“ (after „zum“). @param {Finger} finger */
const dative = (finger) => FINGER_LABEL[finger].replace(/^linker /, 'linken ').replace(/^rechter /, 'rechten ').replace(/^kleiner /, 'kleinen ');
/** „linker kleiner Finger“ → „kleine Finger“ (after „derselbe“). @param {Finger} finger */
const plainFinger = (finger) => FINGER_LABEL[finger].replace(/^(linker|rechter) /, '').replace(/^kleiner /, 'kleine ');
/** „linker Ringfinger“ → „Ringfinger“. @param {Finger} finger */
const shortFinger = (finger) => FINGER_LABEL[finger].replace(/^(linker|rechter) /, '');

/** Direction from a to b: oben, unten or zur Seite. @param {string} a @param {string} b */
const direction = (a, b) => (rowOf(b) < rowOf(a) ? 'nach oben' : rowOf(b) > rowOf(a) ? 'nach unten' : 'zur Seite');

/**
 * How a wrong key relates to the right one, for the key popup.
 * @param {string} key @param {string} pressed
 */
export function confusionHint(key, pressed) {
  const a = FINGER_OF_KEY[key];
  const b = FINGER_OF_KEY[pressed];
  if (!a || !b) return 'anderer Finger';
  if (a === b) return 'gleicher Finger';
  if (handOf(a) !== handOf(b)) return 'andere Hand';
  const neighbour = Math.abs(FINGERS.indexOf(a) - FINGERS.indexOf(b)) === 1;
  return neighbour ? `${shortFinger(b)} daneben` : 'anderer Finger';
}

/**
 * Most frequent wrong keys of a key, at least MIN_ERRORS weighted.
 * @param {Diagnosis} diagnosis @param {string} key @param {number} [count]
 * @returns {string[]}
 */
export function topConfusions(diagnosis, key, count = 2) {
  return Object.entries(diagnosis.keys[key]?.wrong ?? {})
    .filter(([, n]) => n >= MIN_ERRORS)
    .sort(([a, x], [b, y]) => y - x || a.localeCompare(b, 'de'))
    .slice(0, count)
    .map(([pressed]) => pressed);
}

/**
 * One or two German sentences on the biggest weakness, or EMPTY_TEXT as the only entry.
 * @param {import('./key-stats.js').KeyStats} keyStats @param {Diagnosis} diagnosis @param {Mode} mode
 * @returns {string[]}
 */
export function weaknessSentences(keyStats, diagnosis, mode) {
  /** @type {string[]} */ const sentences = [];
  if (mode === 'errors') {
    let best = { key: '', pressed: '', count: 0 };
    for (const [key, { wrong }] of Object.entries(diagnosis.keys)) {
      for (const [pressed, count] of Object.entries(wrong)) {
        if (count >= 1 && count > best.count) best = { key, pressed, count };
      }
    }
    if (best.count > 0) {
      const a = FINGER_OF_KEY[best.key];
      const b = FINGER_OF_KEY[best.pressed];
      sentences.push(a === b
        ? `Statt ${best.key} drückst du oft ${best.pressed}. Beide gehören zum ${dative(a)}: achte auf die genaue Stelle.`
        : `Statt ${best.key} drückst du oft ${best.pressed}. Das ${best.key} gehört zum ${dative(a)}, das ${best.pressed} zum ${dative(b)}.`);
    }
  } else {
    const counts = movementCounts(diagnosis);
    const avg = average(Object.values(diagnosis.pairs), 'tempo');
    const slow = MOVEMENTS
      .map((m) => ({ m, value: measure(counts[m], 'tempo') }))
      .filter(({ value }) => value !== null && rating(/** @type {number} */ (value), avg, 'tempo') !== 'super')
      .sort((x, y) => /** @type {number} */ (y.value) - /** @type {number} */ (x.value))[0];
    if (slow) {
      const row = { home: 2, upper: 1, lower: 3 }[/** @type {string} */ (slow.m)];
      const slowKeys = row === undefined ? [] : Object.entries(diagnosis.keys)
        .filter(([key, c]) => rowOf(key) === row && c.timed >= MIN_DIAG_HITS)
        .sort(([, x], [, y]) => y.ms / y.timed - x.ms / x.timed)
        .slice(0, 2)
        .map(([key]) => key);
      const keysText = slowKeys.length === 2 ? `, vor allem bei ${slowKeys[0]} und ${slowKeys[1]}` : slowKeys.length === 1 ? `, vor allem bei ${slowKeys[0]}` : '';
      sentences.push(`Bei ${MOVEMENT_PHRASE[slow.m]} zögerst du am längsten${keysText}.`);
    }
  }
  const [worst] = hardestPairs(diagnosis, mode, 1);
  const notable = worst && (mode === 'errors'
    ? worst.value >= SMALL_ERROR_RATE
    : rating(worst.value, average(Object.values(diagnosis.pairs), 'tempo'), 'tempo') !== 'super');
  if (notable) {
    const [a, b] = [...worst.pair];
    const finger = FINGER_OF_KEY[a];
    const same = finger && finger === FINGER_OF_KEY[b] && a !== b;
    if (mode === 'errors') {
      sentences.push(same
        ? `Nach dem ${a} klappt das ${b} noch nicht gut: derselbe ${plainFinger(finger)} muss schnell ${direction(a, b)}.`
        : `Nach dem ${a} klappt das ${b} noch nicht gut.`);
    } else {
      sentences.push(same
        ? `Die Folge ${worst.pair} braucht bei dir am längsten: derselbe ${plainFinger(finger)} muss ${direction(a, b)}.`
        : `Die Folge ${worst.pair} braucht bei dir am längsten.`);
    }
  }
  return sentences.length ? sentences : [EMPTY_TEXT];
}

/**
 * Lines of the key popup (0057 mockup 3).
 * @param {string} key @param {import('./key-stats.js').KeyStats} keyStats @param {Diagnosis} diagnosis @param {Mode} mode
 * @returns {{title: string, finger: string, lines: string[]}}
 */
export function keyDetail(key, keyStats, diagnosis, mode) {
  const counts = keyCounts(keyStats, diagnosis)[key];
  const rate = measure(counts, 'errors');
  const ms = measure(counts, 'tempo');
  /** @type {string[]} */ const lines = [];
  const parts = [];
  if (rate !== null) parts.push(`${Math.round(rate * 100)} von 100 Anschlägen falsch`);
  if (ms !== null) parts.push(`im Schnitt ${Math.round(ms)} ms`);
  lines.push(parts.length ? parts.join(' · ') : 'Noch zu wenig getippt.');
  const confusions = topConfusions(diagnosis, key);
  if (confusions.length) lines.push(`Oft stattdessen gedrückt: ${confusions.map((p) => `${p} (${confusionHint(key, p)})`).join(', ')}`);
  const avg = average(Object.values(diagnosis.pairs), mode);
  /** @param {(pair: string) => boolean} pick */
  const hard = (pick) => Object.entries(diagnosis.pairs)
    .filter(([pair]) => pick(pair))
    .map(([pair, c]) => ({ pair, value: measurePair(c, mode) }))
    .filter(({ value }) => value !== null && rating(value, avg, mode) !== 'super')
    .sort((x, y) => /** @type {number} */ (y.value) - /** @type {number} */ (x.value))
    .slice(0, 2)
    .map(({ pair }) => pair);
  const before = hard((pair) => pair[1] === key);
  const after = hard((pair) => pair[0] === key);
  const pairParts = [];
  if (before.length) pairParts.push(`Schwer davor: ${before.join(', ')}`);
  if (after.length) pairParts.push(`schwer danach: ${after.join(', ')}`);
  if (pairParts.length) lines.push(pairParts.join(' · '));
  const finger = FINGER_OF_KEY[key];
  return { title: `Taste ${key}`, finger: finger ? FINGER_LABEL[finger] : '', lines };
}
