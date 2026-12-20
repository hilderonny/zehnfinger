// The fixed lesson course (decisions 0009, 0017). Pure data.

/** @typedef {{id: string, newKeys: string[], shift: boolean}} Lesson */

const NEW_KEYS = ['fj', 'dk', 'sl', 'aö', 'gh', 'ei', 'ru', 'tz', 'wo', 'qp', 'c,', 'vm', 'x.', 'y-', 'bn', 'äüß', ''];

/** @type {Lesson[]} */
export const LESSONS = NEW_KEYS.map((keys, index) => ({
  id: `l${String(index + 1).padStart(2, '0')}`,
  newKeys: [...keys],
  shift: keys === '',
}));

/**
 * Characters usable in an exercise of the lesson at `index`: all new keys so far, space,
 * and from the Shift lesson on the capitals of learned letters.
 * @param {number} index
 * @returns {Set<string>}
 */
export function learnedChars(index) {
  const lessons = LESSONS.slice(0, index + 1);
  const chars = new Set([' ', ...lessons.flatMap((lesson) => lesson.newKeys)]);
  if (lessons.some((lesson) => lesson.shift)) {
    for (const char of [...chars]) {
      const upper = char.toUpperCase();
      if (upper.length === 1 && upper !== char) chars.add(upper);
    }
  }
  return chars;
}
