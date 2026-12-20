// Learning progress: best results per lesson and unlock rule (decisions 0018, 0019, 0020). Pure and immutable.
// This shape is also the export format of M3.
import { LESSONS } from './lessons.js';
import { starsFor } from './rewards.js';

export const UNLOCK_ACCURACY = 0.9;

/**
 * @typedef {object} LessonProgress
 * @property {number} bestAccuracy
 * @property {number} bestSpeed
 * @property {number} attempts
 * @property {number|null} perfectAtAttempt Attempt number of the first error-free run.
 * @property {number} lastErrorCount
 * @property {boolean} everFailed An attempt had accuracy below UNLOCK_ACCURACY.
 * @property {number} stars Best star count of one attempt, 0..3 (decision 0024).
 */

/** @typedef {{version: 1, totalKeystrokes: number, lessons: Record<string, LessonProgress>}} Progress */

/** @returns {Progress} */
export function emptyProgress() {
  return { version: 1, totalKeystrokes: 0, lessons: {} };
}

/**
 * @param {Progress} progress
 * @param {string} lessonId
 * @param {{accuracy: number, speed: number, textLength: number, errorCount: number}} result
 * @returns {Progress}
 */
export function recordResult(progress, lessonId, { accuracy, speed, textLength, errorCount }) {
  const previous = progress.lessons[lessonId];
  const attempts = (previous?.attempts ?? 0) + 1;
  /** @type {LessonProgress} */
  const lesson = {
    bestAccuracy: Math.max(previous?.bestAccuracy ?? 0, accuracy),
    bestSpeed: Math.max(previous?.bestSpeed ?? 0, speed),
    attempts,
    perfectAtAttempt: previous?.perfectAtAttempt ?? (errorCount === 0 ? attempts : null),
    lastErrorCount: errorCount,
    everFailed: (previous?.everFailed ?? false) || accuracy < UNLOCK_ACCURACY,
    stars: Math.max(previous?.stars ?? 0, starsFor({ accuracy, speed })),
  };
  return {
    ...progress,
    totalKeystrokes: progress.totalKeystrokes + textLength,
    lessons: { ...progress.lessons, [lessonId]: lesson },
  };
}

/**
 * The first lesson is always open; every other one opens when the previous lesson reached UNLOCK_ACCURACY.
 * @param {Progress} progress
 * @param {number} index
 */
export function isUnlocked(progress, index) {
  if (index === 0) return true;
  return (progress.lessons[LESSONS[index - 1]?.id]?.bestAccuracy ?? 0) >= UNLOCK_ACCURACY;
}

/** @param {unknown} value */
const isCount = (value) => Number.isInteger(value) && /** @type {number} */ (value) >= 0;

/**
 * Checks a stored lesson entry; entries from before M4 lack `stars`, which is then derived from the best values.
 * @param {unknown} value
 * @returns {LessonProgress|null}
 */
function readLesson(value) {
  if (typeof value !== 'object' || value === null) return null;
  const lesson = /** @type {Record<string, unknown>} */ (value);
  const valid = typeof lesson.bestAccuracy === 'number' && lesson.bestAccuracy >= 0 && lesson.bestAccuracy <= 1
    && typeof lesson.bestSpeed === 'number' && lesson.bestSpeed >= 0
    && isCount(lesson.attempts)
    && (lesson.perfectAtAttempt === null || isCount(lesson.perfectAtAttempt))
    && isCount(lesson.lastErrorCount)
    && typeof lesson.everFailed === 'boolean'
    && (lesson.stars === undefined || (isCount(lesson.stars) && /** @type {number} */ (lesson.stars) <= 3));
  if (!valid) return null;
  const entry = /** @type {LessonProgress} */ (lesson);
  return { ...entry, stars: entry.stars ?? starsFor({ accuracy: entry.bestAccuracy, speed: entry.bestSpeed }) };
}

/**
 * Reads stored or imported progress; null if it is invalid or of another version.
 * @param {string|null} json
 * @returns {Progress|null}
 */
export function readProgress(json) {
  try {
    const data = JSON.parse(json ?? '');
    if (typeof data !== 'object' || data === null || data.version !== 1 || !isCount(data.totalKeystrokes)) return null;
    if (typeof data.lessons !== 'object' || data.lessons === null || Array.isArray(data.lessons)) return null;
    const ids = new Set(LESSONS.map((lesson) => lesson.id));
    /** @type {Record<string, LessonProgress>} */ const lessons = {};
    for (const [id, value] of Object.entries(data.lessons)) {
      const lesson = readLesson(value);
      if (!ids.has(id) || lesson === null) return null;
      lessons[id] = lesson;
    }
    return { version: 1, totalKeystrokes: data.totalKeystrokes, lessons };
  } catch {
    return null;
  }
}

/**
 * Reads stored progress; anything invalid or of another version gives empty progress.
 * @param {string|null} json
 * @returns {Progress}
 */
export function parseProgress(json) {
  return readProgress(json) ?? emptyProgress();
}
