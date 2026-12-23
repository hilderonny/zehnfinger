// Combo points of one typing run (decision 0062). Pure; derived from the run's keystrokes.

/** Multiplier levels, lowest first. */
export const MULTIPLIERS = [1, 2, 4, 8];
/** Correct characters in a row that raise the multiplier one level. */
export const STEP_CHARS = 10;
/** Points of one correct character at ×1. */
export const POINTS_PER_CHAR = 10;
/** Shortest run of correct characters the result page praises after an error. */
export const PRAISED_RUN = 20;

/**
 * @typedef {object} Combo
 * @property {number} level Index into MULTIPLIERS.
 * @property {number} multiplier
 * @property {number} streak Correct characters since the last level change or error.
 * @property {number} fill Progress towards the next level, 0..1; 1 at the top level.
 * @property {number} points
 * @property {number} run Correct characters since the last error.
 * @property {number} bestRun Longest run of correct characters.
 * @property {number} raises Level raises so far.
 */

/**
 * Folds the keystrokes of a run: a correct character earns POINTS_PER_CHAR × the current multiplier, then
 * STEP_CHARS in a row raise one level; every wrong keystroke lowers one level and resets the count.
 * @param {string} text
 * @param {import('./typing-session.js').Stroke[]} strokes
 * @returns {Combo}
 */
export function comboOf(text, strokes) {
  let level = 0;
  let streak = 0;
  let points = 0;
  let run = 0;
  let bestRun = 0;
  let raises = 0;
  const top = MULTIPLIERS.length - 1;
  for (const stroke of strokes) {
    if (stroke.key !== text[stroke.position]) {
      level = Math.max(0, level - 1);
      streak = 0;
      run = 0;
      continue;
    }
    points += POINTS_PER_CHAR * MULTIPLIERS[level];
    run += 1;
    bestRun = Math.max(bestRun, run);
    streak += 1;
    if (streak === STEP_CHARS && level < top) {
      level += 1;
      streak = 0;
      raises += 1;
    }
  }
  const fill = level === top ? 1 : streak / STEP_CHARS;
  return { level, multiplier: MULTIPLIERS[level], streak, fill, points, run, bestRun, raises };
}
