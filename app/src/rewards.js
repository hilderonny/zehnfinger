// Stars, badges and praise (decisions 0019, 0020, 0024). Pure; everything is derived from progress.
import { LESSONS } from './lessons.js';
import { UNLOCK_ACCURACY } from './progress.js';

/** @typedef {import('./progress.js').Progress} Progress */
/** @typedef {import('./progress.js').LessonProgress} LessonProgress */

export const STAR_SPEED = 20;

/**
 * Stars of one attempt: 1 from 90 %; 2 from 95 % and 3 from 98 %, each with at least STAR_SPEED.
 * @param {{accuracy: number, speed: number}} result
 * @returns {0|1|2|3}
 */
export function starsFor({ accuracy, speed }) {
  if (accuracy < UNLOCK_ACCURACY) return 0;
  if (speed < STAR_SPEED) return 1;
  if (accuracy >= 0.98) return 3;
  if (accuracy >= 0.95) return 2;
  return 1;
}

/** @param {Progress} progress @returns {LessonProgress[]} */
const lessonsOf = (progress) => Object.values(progress.lessons);

/** @param {Progress} progress @param {number} index */
const passed = (progress, index) => (progress.lessons[LESSONS[index].id]?.bestAccuracy ?? 0) >= UNLOCK_ACCURACY;

/** Best speed of lessons passed with at least UNLOCK_ACCURACY. @param {Progress} progress */
export function bestPassedSpeed(progress) {
  return Math.max(0, ...lessonsOf(progress).filter((l) => l.bestAccuracy >= UNLOCK_ACCURACY).map((l) => l.bestSpeed));
}

/** @param {Progress} progress */
const persevered = (progress) => lessonsOf(progress).filter((l) => (l.perfectAtAttempt ?? 0) > 1).length;

/** @typedef {{id: string, icon: string, name: string, howTo: string, earned: (progress: Progress) => boolean}} Badge */

/** @type {Badge[]} */
export const BADGES = [
  { id: 'home-row', icon: '🏠', name: 'Grundreihe gemeistert', howTo: 'Schaffe Lektion 4 mit mindestens 90 %.', earned: (p) => passed(p, 3) },
  { id: 'course', icon: '🎓', name: 'Kurs abgeschlossen', howTo: 'Schaffe alle 17 Lektionen mit mindestens 90 %.', earned: (p) => LESSONS.every((_, i) => passed(p, i)) },
  { id: 'perfect', icon: '✨', name: 'Fehlerfrei', howTo: 'Tippe eine Übung ohne Fehler.', earned: (p) => lessonsOf(p).some((l) => l.perfectAtAttempt !== null) },
  { id: 'three-stars', icon: '⭐', name: 'Dreifach-Stern', howTo: 'Hol dir 3 Sterne in einer Lektion.', earned: (p) => lessonsOf(p).some((l) => l.stars === 3) },
  { id: 'speed-60', icon: '🐇', name: 'Flinke Finger', howTo: 'Tippe 60 Anschläge pro Minute.', earned: (p) => bestPassedSpeed(p) >= 60 },
  { id: 'speed-100', icon: '🐆', name: 'Schnelle Finger', howTo: 'Tippe 100 Anschläge pro Minute.', earned: (p) => bestPassedSpeed(p) >= 100 },
  { id: 'speed-150', icon: '⚡', name: 'Blitzfinger', howTo: 'Tippe 150 Anschläge pro Minute.', earned: (p) => bestPassedSpeed(p) >= 150 },
  { id: 'keys-1000', icon: '🥉', name: '1.000 Anschläge', howTo: 'Tippe insgesamt 1.000 Anschläge.', earned: (p) => p.totalKeystrokes >= 1000 },
  { id: 'keys-10000', icon: '🥈', name: '10.000 Anschläge', howTo: 'Tippe insgesamt 10.000 Anschläge.', earned: (p) => p.totalKeystrokes >= 10000 },
  { id: 'keys-50000', icon: '🥇', name: '50.000 Anschläge', howTo: 'Tippe insgesamt 50.000 Anschläge.', earned: (p) => p.totalKeystrokes >= 50000 },
  { id: 'persevere-1', icon: '💪', name: 'Drangeblieben', howTo: 'Mach eine Lektion fehlerfrei, nachdem du dort Fehler hattest.', earned: (p) => persevered(p) >= 1 },
  { id: 'persevere-5', icon: '🧗', name: 'Nicht aufgegeben', howTo: 'Schaffe das in 5 Lektionen.', earned: (p) => persevered(p) >= 5 },
  { id: 'persevere-10', icon: '🛡️', name: 'Eiserner Wille', howTo: 'Schaffe das in 10 Lektionen.', earned: (p) => persevered(p) >= 10 },
];

/** @param {Progress} progress @returns {string[]} */
export function earnedBadgeIds(progress) {
  return BADGES.filter((badge) => badge.earned(progress)).map((badge) => badge.id);
}

/** @param {LessonProgress|undefined} lesson @returns {string|null} */
export function masteryText(lesson) {
  if (!lesson || lesson.perfectAtAttempt === null) return null;
  if (lesson.perfectAtAttempt === 1) return 'Gemeistert';
  return `Gemeistert · im ${lesson.perfectAtAttempt}. Versuch fehlerfrei`;
}

/**
 * Praise for one attempt compared with the lesson's state before it (decision 0020: outcome, never attempt counts).
 * @param {LessonProgress|undefined} before
 * @param {{accuracy: number, speed: number, errorCount: number}} result
 * @returns {{stars: 0|1|2|3, record: boolean, fewerErrors: number, comeback: boolean}}
 */
export function resultPraise(before, { accuracy, speed, errorCount }) {
  return {
    stars: starsFor({ accuracy, speed }),
    record: before !== undefined && (speed > before.bestSpeed || accuracy > before.bestAccuracy),
    fewerErrors: before === undefined ? 0 : Math.max(0, before.lastErrorCount - errorCount),
    comeback: before !== undefined && before.everFailed && before.bestAccuracy < UNLOCK_ACCURACY && accuracy >= UNLOCK_ACCURACY,
  };
}

/** @param {number} stars @returns {string} */
export const starText = (stars) => '★'.repeat(stars) + '☆'.repeat(3 - stars);
