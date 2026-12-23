// Learning progress: best results per exercise and open rule (decisions 0018, 0019, 0020, 0031). Pure and immutable.
// This shape is also the export format of the save state file; version 1 (17 lessons) is migrated on reading.
import { EXERCISES, learnedChars } from './lessons.js';
import { starsFor } from './rewards.js';
import { updateKeyStats } from './key-stats.js';
import { CONFUSION_KEYS, emptyDiagnosis, updateDiagnosis } from './key-diagnosis.js';
import { KNOWLEDGE_BY_ID } from './knowledge-texts.js';
import { RACE_LENGTH } from './race-game.js';

export const UNLOCK_ACCURACY = 0.9;
/** Meister-Läufe that make an exercise gemeistert (decision 0047). */
export const MASTER_RUNS = 5;
/** Least speed of a Meister-Lauf, Anschläge/Min. (decision 0047). */
export const MASTER_SPEED = 60;

/**
 * @typedef {object} LessonProgress
 * @property {number} bestAccuracy
 * @property {number} bestSpeed
 * @property {number} attempts
 * @property {number|null} perfectAtAttempt Attempt number of the first error-free run.
 * @property {number} lastErrorCount
 * @property {boolean} everFailed An attempt had accuracy below UNLOCK_ACCURACY.
 * @property {number} stars Best star count of one attempt, 0..3 (decision 0024).
 * @property {number} masterRuns Meister-Läufe so far, 0..MASTER_RUNS (decision 0047).
 * @property {number} [bestPoints] Points record of one run (decision 0062); missing before M17.
 */

/**
 * @typedef {{version: 2, totalKeystrokes: number, exercises: Record<string, LessonProgress>,
 *   keys: import('./key-stats.js').KeyStats, games: Games, knowledge: string[],
 *   diagnosis: import('./key-diagnosis.js').Diagnosis, points?: number, finishedWithErrors?: number}} Progress
 * knowledge: ids of collected Wissenstexte in collection order (decision 0049).
 * diagnosis: timing, confusions and key pairs for „Statistik“ (decision 0057); missing in a file reads as empty.
 * points: points total; finishedWithErrors: finished typing runs with at least one error (decision 0062); missing = 0.
 */

/** Personal records of the small games (decision 0040); a game appears after its first round. */
/** race: record in ms and its ghost, the ms of each of the RACE_LENGTH characters (decision 0052). */
/** @typedef {{meteor?: {record: number}, race?: RaceRecord}} Games */
/** @typedef {{record: number, ghost: number[]}} RaceRecord */
/** @typedef {keyof Games} GameId */

/** Ids of the small games. @type {GameId[]} */
export const GAME_IDS = ['meteor', 'race'];

/** Exercise that takes over the progress of each lesson of version 1 (decision 0031). */
export const V1_MIGRATION = /** @type {Record<string, string>} */ ({
  l01: 'fj', l02: 'dk', l03: 'sl', l04: 'ao', l05: 'gh-words', l06: 'ei-words', l07: 'ru-words', l08: 'tz-words',
  l09: 'wo-words', l10: 'qp-words', l11: 'cx-words', l12: 'vm-words', l13: 'cx-words', l14: 'y-words',
  l15: 'bn-words', l16: 'umlaut-words', l17: 'caps-words',
});

const EXERCISE_IDS = new Set(EXERCISES.map((exercise) => exercise.id));
/** Characters that may have key statistics: lowercase, no space. */
const STAT_KEYS = new Set([...learnedChars(EXERCISES.length - 1)].filter((char) => char !== ' ' && char === char.toLowerCase()));

/** A course run with 0 errors and at least MASTER_SPEED (decision 0047). @param {{speed: number, errorCount: number}} result */
export const isMasterRun = ({ speed, errorCount }) => errorCount === 0 && speed >= MASTER_SPEED;

/** @param {LessonProgress|undefined} lesson */
export const isMastered = (lesson) => (lesson?.masterRuns ?? 0) >= MASTER_RUNS;

/** @returns {Progress} */
export function emptyProgress() {
  return { version: 2, totalKeystrokes: 0, exercises: {}, keys: {}, games: {}, knowledge: [], diagnosis: emptyDiagnosis() };
}

/**
 * @param {Progress} progress
 * @param {string} exerciseId
 * @param {{accuracy: number, speed: number, textLength: number, errorCount: number, points?: number}} result
 * @returns {Progress}
 */
export function recordResult(progress, exerciseId, { accuracy, speed, textLength, errorCount, points }) {
  const previous = progress.exercises[exerciseId];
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
    masterRuns: Math.min(MASTER_RUNS, (previous?.masterRuns ?? 0) + (isMasterRun({ speed, errorCount }) ? 1 : 0)),
  };
  if (points !== undefined || previous?.bestPoints !== undefined) lesson.bestPoints = Math.max(previous?.bestPoints ?? 0, points ?? 0);
  return {
    ...progress,
    totalKeystrokes: progress.totalKeystrokes + textLength,
    exercises: { ...progress.exercises, [exerciseId]: lesson },
  };
}

/**
 * Key statistics of a finished run (decision 0026); with strokes (typing screen only) also the diagnosis (0057).
 * @param {Progress} progress
 * @param {string} text
 * @param {number[]} errorPositions
 * @param {import('./typing-session.js').Stroke[]} [strokes]
 * @returns {Progress}
 */
export function recordKeyStats(progress, text, errorPositions, strokes) {
  const keys = updateKeyStats(progress.keys, text, errorPositions);
  return strokes ? { ...progress, keys, diagnosis: updateDiagnosis(progress.diagnosis, text, strokes) } : { ...progress, keys };
}

/**
 * An adaptive run only adds its keystrokes (decision 0026).
 * @param {Progress} progress
 * @param {number} textLength
 * @returns {Progress}
 */
export function recordPractice(progress, textLength) {
  return { ...progress, totalKeystrokes: progress.totalKeystrokes + textLength };
}

/**
 * Points of a finished typing run of any kind go to the total; a run with errors counts for „Durchgezogen“ (decision 0062).
 * @param {Progress} progress
 * @param {number} points
 * @param {boolean} hadErrors
 * @returns {Progress}
 */
export function recordPoints(progress, points, hadErrors) {
  return {
    ...progress,
    points: (progress.points ?? 0) + points,
    finishedWithErrors: (progress.finishedWithErrors ?? 0) + (hadErrors ? 1 : 0),
  };
}

/**
 * Keeps the best points of a game round as its record (decision 0040).
 * @param {Progress} progress
 * @param {GameId} game
 * @param {number} points
 * @returns {{progress: Progress, previous: number|null}} previous: the record before this round, null if none
 */
export function recordGameRecord(progress, game, points) {
  const previous = progress.games[game]?.record ?? null;
  const record = Math.max(previous ?? 0, points);
  return { progress: { ...progress, games: { ...progress.games, [game]: { record } } }, previous };
}

/**
 * Keeps the lower race time and its ghost; an equal time keeps the old ghost (decision 0052).
 * @param {Progress} progress
 * @param {number} ms
 * @param {number[]} ghost
 * @returns {{progress: Progress, previous: number|null}} previous: the record before this race, null if none
 */
export function recordRaceTime(progress, ms, ghost) {
  const previous = progress.games.race?.record ?? null;
  if (previous !== null && previous <= ms) return { progress, previous };
  return { progress: { ...progress, games: { ...progress.games, race: { record: ms, ghost: [...ghost] } } }, previous };
}

/**
 * Adds a Wissenstext to the collection unless it is in it (decision 0049).
 * @param {Progress} progress
 * @param {string} id
 * @returns {{progress: Progress, isNew: boolean}}
 */
export function recordKnowledge(progress, id) {
  if (progress.knowledge.includes(id)) return { progress, isNew: false };
  return { progress: { ...progress, knowledge: [...progress.knowledge, id] }, isNew: true };
}

/** Collected Wissenstexte that the app knows; unknown stored ids are kept but not counted (decision 0049). @param {Progress} progress */
export function collectedCount(progress) {
  return progress.knowledge.filter((id) => Object.hasOwn(KNOWLEDGE_BY_ID, id)).length;
}

/** @param {Progress} progress @param {number} index */
const passed = (progress, index) => (progress.exercises[EXERCISES[index]?.id]?.bestAccuracy ?? 0) >= UNLOCK_ACCURACY;

/**
 * An exercise is open if it is the first, the previous one is passed, or it or any later exercise has an entry.
 * @param {Progress} progress
 * @param {number} index
 */
export function isUnlocked(progress, index) {
  return index === 0 || passed(progress, index - 1) || EXERCISES.slice(index).some((e) => e.id in progress.exercises);
}

/**
 * An exercise is done if it or any later exercise is passed.
 * @param {Progress} progress
 * @param {number} index
 */
export function isDone(progress, index) {
  return EXERCISES.some((_, later) => later >= index && passed(progress, later));
}

/** Highest index of a done exercise, -1 if none. @param {Progress} progress */
export function doneIndex(progress) {
  let index = EXERCISES.length - 1;
  while (index >= 0 && !passed(progress, index)) index -= 1;
  return index;
}

/** Index range of a world's exercises in EXERCISES. @param {number} worldIndex */
export function worldRange(worldIndex) {
  const start = EXERCISES.findIndex((exercise) => exercise.worldIndex === worldIndex);
  const total = EXERCISES.filter((exercise) => exercise.worldIndex === worldIndex).length;
  return { start, total };
}

/** A world opens with its first exercise. @param {Progress} progress @param {number} worldIndex */
export function worldUnlocked(progress, worldIndex) {
  return isUnlocked(progress, worldRange(worldIndex).start);
}

/**
 * @param {Progress} progress
 * @param {number} worldIndex
 * @returns {{done: number, total: number, stars: number, mastered: number}}
 */
export function worldSummary(progress, worldIndex) {
  const { start, total } = worldRange(worldIndex);
  return summary(progress, Array.from({ length: total }, (_, i) => start + i));
}

/**
 * @param {Progress} progress
 * @param {string} lessonId
 * @returns {{done: number, total: number, stars: number, mastered: number}}
 */
export function lessonSummary(progress, lessonId) {
  return summary(progress, EXERCISES.flatMap((exercise, index) => (exercise.lessonId === lessonId ? [index] : [])));
}

/** @param {Progress} progress @param {number[]} indices */
function summary(progress, indices) {
  let done = 0;
  let stars = 0;
  let mastered = 0;
  for (const index of indices) {
    const entry = progress.exercises[EXERCISES[index].id];
    if (isDone(progress, index)) done += 1;
    stars += entry?.stars ?? 0;
    if (isMastered(entry)) mastered += 1;
  }
  return { done, total: indices.length, stars, mastered };
}

/** @param {unknown} value */
const isCount = (value) => Number.isInteger(value) && /** @type {number} */ (value) >= 0;

/**
 * Checks a stored lesson entry; entries from before M4 lack `stars`, which is then derived from the best values;
 * entries from before M10 lack `masterRuns`, which then is 0 (decision 0047).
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
    && (lesson.stars === undefined || (isCount(lesson.stars) && /** @type {number} */ (lesson.stars) <= 3))
    && (lesson.masterRuns === undefined || (isCount(lesson.masterRuns) && /** @type {number} */ (lesson.masterRuns) <= MASTER_RUNS))
    && (lesson.bestPoints === undefined || isCount(lesson.bestPoints));
  if (!valid) return null;
  const entry = /** @type {LessonProgress} */ (lesson);
  return {
    ...entry,
    stars: entry.stars ?? starsFor({ accuracy: entry.bestAccuracy, speed: entry.bestSpeed }),
    masterRuns: entry.masterRuns ?? 0,
  };
}

/**
 * Two old lessons on one exercise (l11 and l13 → cx-words): best values, attempts summed (decision 0031).
 * @param {LessonProgress} first the earlier old lesson
 * @param {LessonProgress} second
 * @returns {LessonProgress}
 */
function mergeEntries(first, second) {
  return {
    bestAccuracy: Math.max(first.bestAccuracy, second.bestAccuracy),
    bestSpeed: Math.max(first.bestSpeed, second.bestSpeed),
    attempts: first.attempts + second.attempts,
    perfectAtAttempt: first.perfectAtAttempt ?? second.perfectAtAttempt,
    lastErrorCount: second.lastErrorCount,
    everFailed: first.everFailed || second.everFailed,
    stars: Math.max(first.stars, second.stars),
    masterRuns: Math.min(MASTER_RUNS, first.masterRuns + second.masterRuns),
  };
}

/**
 * Checks the entries of a stored object; null if any id is unknown or any entry is invalid.
 * @param {unknown} entries
 * @param {(id: string) => boolean} knownId
 * @returns {[string, LessonProgress][]|null}
 */
function readEntries(entries, knownId) {
  if (typeof entries !== 'object' || entries === null || Array.isArray(entries)) return null;
  /** @type {[string, LessonProgress][]} */ const result = [];
  for (const [id, value] of Object.entries(entries)) {
    const entry = readLesson(value);
    if (!knownId(id) || entry === null) return null;
    result.push([id, entry]);
  }
  return result;
}

/** @param {unknown} value */
const isAmount = (value) => typeof value === 'number' && Number.isFinite(value) && value >= 0;

/**
 * Checks stored key statistics; missing statistics read as empty, invalid ones as null.
 * @param {unknown} value
 * @returns {import('./key-stats.js').KeyStats|null}
 */
function readKeys(value) {
  if (value === undefined) return {};
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
  /** @type {import('./key-stats.js').KeyStats} */ const keys = {};
  for (const [key, entry] of Object.entries(value)) {
    if (!STAT_KEYS.has(key) || typeof entry !== 'object' || entry === null) return null;
    const { hits, errors } = /** @type {Record<string, unknown>} */ (entry);
    if (!isAmount(hits) || !isAmount(errors) || /** @type {number} */ (errors) > /** @type {number} */ (hits)) return null;
    keys[key] = { hits: /** @type {number} */ (hits), errors: /** @type {number} */ (errors) };
  }
  return keys;
}

/** @param {unknown} value @returns {Record<string, unknown>|null} */
const asRecord = (value) => (typeof value === 'object' && value !== null && !Array.isArray(value) ? /** @type {Record<string, unknown>} */ (value) : null);

/**
 * Checks hits/errors/timed/ms counts of the diagnosis; null if invalid.
 * @param {unknown} value
 * @returns {import('./key-diagnosis.js').Counts|null}
 */
function readCounts(value) {
  const entry = asRecord(value);
  if (!entry) return null;
  const { hits, errors, timed, ms } = entry;
  if (![hits, errors, timed, ms].every(isAmount)) return null;
  const c = /** @type {import('./key-diagnosis.js').Counts} */ ({ hits, errors, timed, ms });
  return c.errors <= c.hits && c.timed <= c.hits ? c : null;
}

/**
 * Checks the stored diagnosis (decision 0057); missing reads as empty, invalid as null.
 * @param {unknown} value
 * @returns {import('./key-diagnosis.js').Diagnosis|null}
 */
function readDiagnosis(value) {
  if (value === undefined) return emptyDiagnosis();
  const data = asRecord(value);
  const keysIn = asRecord(data?.keys);
  const pairsIn = asRecord(data?.pairs);
  const capitals = readCounts(data?.capitals);
  if (!keysIn || !pairsIn || !capitals) return null;
  /** @type {import('./key-diagnosis.js').Diagnosis} */ const diagnosis = { keys: {}, pairs: {}, capitals };
  for (const [key, raw] of Object.entries(keysIn)) {
    const entry = asRecord(raw);
    const wrong = asRecord(entry?.wrong);
    if (!STAT_KEYS.has(key) || !entry || !wrong || !isAmount(entry.timed) || !isAmount(entry.ms)) return null;
    if (!Object.entries(wrong).every(([pressed, n]) => CONFUSION_KEYS.has(pressed) && isAmount(n))) return null;
    diagnosis.keys[key] = { timed: /** @type {number} */ (entry.timed), ms: /** @type {number} */ (entry.ms), wrong: /** @type {Record<string, number>} */ ({ ...wrong }) };
  }
  for (const [pair, raw] of Object.entries(pairsIn)) {
    const chars = [...pair];
    const counts = readCounts(raw);
    if (chars.length !== 2 || !chars.every((char) => STAT_KEYS.has(char)) || !counts) return null;
    diagnosis.pairs[pair] = counts;
  }
  return diagnosis;
}

/**
 * A race ghost: RACE_LENGTH non-decreasing counts, the last equal to the record.
 * @param {unknown} ghost @param {number} record
 */
function isGhost(ghost, record) {
  return Array.isArray(ghost) && ghost.length === RACE_LENGTH && ghost.every(isCount)
    && ghost.every((time, index) => index === 0 || ghost[index - 1] <= time) && ghost.at(-1) === record;
}

/**
 * Checks stored game records; missing reads as empty, invalid as null.
 * @param {unknown} value
 * @returns {Games|null}
 */
function readGames(value) {
  if (value === undefined) return {};
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
  /** @type {Games} */ const games = {};
  for (const [id, entry] of Object.entries(value)) {
    if (!GAME_IDS.includes(/** @type {GameId} */ (id)) || typeof entry !== 'object' || entry === null) return null;
    const { record, ghost } = /** @type {Record<string, unknown>} */ (entry);
    if (!isCount(record)) return null;
    if (id === 'race') {
      if (!isGhost(ghost, /** @type {number} */ (record))) return null;
      games.race = { record: /** @type {number} */ (record), ghost: [.../** @type {number[]} */ (ghost)] };
    } else games.meteor = { record: /** @type {number} */ (record) };
  }
  return games;
}

/**
 * Checks stored collected Wissenstexte; missing reads as empty, anything but an array of strings as null.
 * Duplicates are dropped (decision 0049).
 * @param {unknown} value
 * @returns {string[]|null}
 */
function readKnowledge(value) {
  if (value === undefined) return [];
  if (!Array.isArray(value) || !value.every((id) => typeof id === 'string')) return null;
  return [...new Set(/** @type {string[]} */ (value))];
}

/**
 * Optional counters of a stored object (decision 0062): kept when present, null if any is not a count.
 * @param {Record<string, unknown>} data
 * @param {string[]} names
 * @returns {Record<string, number>|null}
 */
function optionalCounts(data, names) {
  /** @type {Record<string, number>} */ const result = {};
  for (const name of names) {
    if (data[name] === undefined) continue;
    if (!isCount(data[name])) return null;
    result[name] = /** @type {number} */ (data[name]);
  }
  return result;
}

/**
 * Reads stored or imported progress; version 1 is migrated. Null if it is invalid or of another version.
 * @param {string|null} json
 * @returns {Progress|null}
 */
export function readProgress(json) {
  try {
    const data = JSON.parse(json ?? '');
    if (typeof data !== 'object' || data === null || !isCount(data.totalKeystrokes)) return null;
    if (data.version === 2) {
      const entries = readEntries(data.exercises, (id) => EXERCISE_IDS.has(id));
      const keys = readKeys(data.keys);
      const games = readGames(data.games);
      const knowledge = readKnowledge(data.knowledge);
      const diagnosis = readDiagnosis(data.diagnosis);
      const counters = optionalCounts(data, ['points', 'finishedWithErrors']);
      return entries && keys && games && knowledge && diagnosis && counters
        && { version: 2, totalKeystrokes: data.totalKeystrokes, exercises: Object.fromEntries(entries), keys, games, knowledge, diagnosis, ...counters };
    }
    if (data.version !== 1) return null;
    const entries = readEntries(data.lessons, (id) => Object.hasOwn(V1_MIGRATION, id));
    if (entries === null) return null;
    entries.sort(([a], [b]) => a.localeCompare(b));
    /** @type {Record<string, LessonProgress>} */ const exercises = {};
    for (const [id, entry] of entries) {
      const target = V1_MIGRATION[id];
      exercises[target] = exercises[target] ? mergeEntries(exercises[target], entry) : entry;
    }
    return { version: 2, totalKeystrokes: data.totalKeystrokes, exercises, keys: {}, games: {}, knowledge: [], diagnosis: emptyDiagnosis() };
  } catch {
    return null;
  }
}

/**
 * Reads stored progress; anything invalid or of another version gives empty progress.
 * The legacy value (older storage key) counts only while the current one is missing or invalid, so an old
 * app tab that still writes the legacy key cannot overwrite newer progress (decision 0046).
 * @param {string|null} json
 * @param {string|null} [legacyJson]
 * @returns {Progress}
 */
export function parseProgress(json, legacyJson = null) {
  return readProgress(json) ?? readProgress(legacyJson) ?? emptyProgress();
}
