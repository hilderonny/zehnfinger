// Stars, badges and praise (decisions 0019, 0020, 0024). Pure; everything is derived from progress.
import { EXERCISES, WORLDS } from './lessons.js';
import { UNLOCK_ACCURACY, isDone, worldRange, worldSummary } from './progress.js';

/** @typedef {import('./progress.js').Progress} Progress */
/** @typedef {import('./progress.js').LessonProgress} LessonProgress */

export const STAR_SPEED = 20;

/** German thousands separator: 12345 → „12.345“. @param {number} count @returns {string} */
export function formatCount(count) {
  return String(count).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/** Line above the badge showcase (assumption 0043). @param {number} totalKeystrokes @returns {string} */
export function keystrokeTotalText(totalKeystrokes) {
  return `Bisher getippt: ${formatCount(totalKeystrokes)} Anschläge`;
}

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
const lessonsOf = (progress) => Object.values(progress.exercises);

const WORDS_EXERCISE_IDS = new Set(EXERCISES.filter((e) => e.kind === 'words').map((e) => e.id));

/** Best speed of Wörter exercises passed with at least UNLOCK_ACCURACY (decision 0033). @param {Progress} progress */
export function bestPassedSpeed(progress) {
  return Math.max(0, ...Object.entries(progress.exercises)
    .filter(([id, l]) => WORDS_EXERCISE_IDS.has(id) && l.bestAccuracy >= UNLOCK_ACCURACY).map(([, l]) => l.bestSpeed));
}

/** Exercises typed without errors at least once (decision 0034). @param {Progress} progress */
const perfect = (progress) => lessonsOf(progress).filter((l) => l.perfectAtAttempt !== null).length;

/** @param {Progress} progress */
const threeStars = (progress) => lessonsOf(progress).filter((l) => l.stars === 3).length;

/** @param {Progress} progress */
const persevered = (progress) => lessonsOf(progress).filter((l) => (l.perfectAtAttempt ?? 0) > 1).length;

/**
 * A badge is earned when its count reaches its target; the showcase shows that progress (assumption 0045).
 * @typedef {{id: string, icon: string, name: string, howTo: string, target: number, count: (progress: Progress) => number}} Badge
 */

/** Exercises done in a world. @param {Progress} progress @param {number} worldIndex */
const worldDone = (progress, worldIndex) => worldSummary(progress, worldIndex).done;

/** Stars of a world; all 3 in every exercise earns its badge (assumption 0044). @param {number} worldIndex */
const worldMaxStars = (worldIndex) => worldRange(worldIndex).total * 3;

/** The course counts as finished with its last exercise (unlocking needs all before it). @param {Progress} progress */
const courseCount = (progress) => (isDone(progress, EXERCISES.length - 1)
  ? EXERCISES.length : EXERCISES.filter((_, index) => isDone(progress, index)).length);

/** One badge per world for all its stars (assumption 0044). @type {Badge[]} */
const WORLD_STAR_BADGES = WORLDS.map((world, worldIndex) => ({
  id: `stars-${world.id}`, icon: '👑', name: `Alle Sterne: ${world.name}`,
  howTo: `Hol dir 3 Sterne in jeder Übung der Welt ${world.name}.`,
  target: worldMaxStars(worldIndex), count: (p) => worldSummary(p, worldIndex).stars,
}));

/** @type {Badge[]} */
export const BADGES = [
  { id: 'home-row', icon: '🏠', name: 'Grundreihe gemeistert', howTo: 'Schaffe die Welt Grundreihe mit mindestens 90 %.', target: worldRange(0).total, count: (p) => worldDone(p, 0) },
  { id: 'course', icon: '🎓', name: 'Kurs abgeschlossen', howTo: 'Schaffe alle Übungen mit mindestens 90 %.', target: EXERCISES.length, count: courseCount },
  { id: 'perfect', icon: '✨', name: 'Fehlerfrei', howTo: 'Tippe eine Übung ohne Fehler.', target: 1, count: perfect },
  { id: 'perfect-10', icon: '🎯', name: 'Treffsicher', howTo: 'Tippe 10 verschiedene Übungen ohne Fehler.', target: 10, count: perfect },
  { id: 'perfect-25', icon: '🏹', name: 'Meisterschütze', howTo: 'Tippe 25 verschiedene Übungen ohne Fehler.', target: 25, count: perfect },
  { id: 'perfect-50', icon: '💎', name: 'Makellos', howTo: 'Tippe 50 verschiedene Übungen ohne Fehler.', target: 50, count: perfect },
  { id: 'three-stars', icon: '⭐', name: 'Dreifach-Stern', howTo: 'Hol dir 3 Sterne in einer Übung.', target: 1, count: threeStars },
  { id: 'three-stars-5', icon: '🌟', name: 'Sternensammler', howTo: 'Hol dir 3 Sterne in 5 verschiedenen Übungen.', target: 5, count: threeStars },
  { id: 'three-stars-10', icon: '🌠', name: 'Sternschnuppe', howTo: 'Hol dir 3 Sterne in 10 verschiedenen Übungen.', target: 10, count: threeStars },
  { id: 'three-stars-20', icon: '🌌', name: 'Sternenhimmel', howTo: 'Hol dir 3 Sterne in 20 verschiedenen Übungen.', target: 20, count: threeStars },
  ...WORLD_STAR_BADGES,
  { id: 'speed-60', icon: '🐇', name: 'Flinke Finger', howTo: 'Tippe 60 Anschläge pro Minute in einer Wörter-Übung.', target: 60, count: bestPassedSpeed },
  { id: 'speed-100', icon: '🐆', name: 'Schnelle Finger', howTo: 'Tippe 100 Anschläge pro Minute in einer Wörter-Übung.', target: 100, count: bestPassedSpeed },
  { id: 'speed-150', icon: '⚡', name: 'Blitzfinger', howTo: 'Tippe 150 Anschläge pro Minute in einer Wörter-Übung.', target: 150, count: bestPassedSpeed },
  { id: 'keys-1000', icon: '🥉', name: '1.000 Anschläge', howTo: 'Tippe insgesamt 1.000 Anschläge.', target: 1000, count: (p) => p.totalKeystrokes },
  { id: 'keys-10000', icon: '🥈', name: '10.000 Anschläge', howTo: 'Tippe insgesamt 10.000 Anschläge.', target: 10000, count: (p) => p.totalKeystrokes },
  { id: 'keys-50000', icon: '🥇', name: '50.000 Anschläge', howTo: 'Tippe insgesamt 50.000 Anschläge.', target: 50000, count: (p) => p.totalKeystrokes },
  { id: 'persevere-1', icon: '💪', name: 'Drangeblieben', howTo: 'Mach eine Übung fehlerfrei, nachdem du dort Fehler hattest.', target: 1, count: persevered },
  { id: 'persevere-5', icon: '🧗', name: 'Nicht aufgegeben', howTo: 'Schaffe das in 5 Übungen.', target: 5, count: persevered },
  { id: 'persevere-10', icon: '🛡️', name: 'Eiserner Wille', howTo: 'Schaffe das in 10 Übungen.', target: 10, count: persevered },
];

/** Progress towards a badge, capped at its target (assumption 0045). @param {Badge} badge @param {Progress} progress */
export function badgeProgress(badge, progress) {
  const current = Math.min(Math.floor(badge.count(progress)), badge.target);
  return { current, target: badge.target, earned: current >= badge.target, text: `${formatCount(current)} / ${formatCount(badge.target)}` };
}

/** @param {Progress} progress @returns {string[]} */
export function earnedBadgeIds(progress) {
  return BADGES.filter((badge) => badgeProgress(badge, progress).earned).map((badge) => badge.id);
}

/** @param {LessonProgress|undefined} lesson @returns {string|null} */
export function masteryText(lesson) {
  if (!lesson || lesson.perfectAtAttempt === null) return null;
  if (lesson.perfectAtAttempt === 1) return 'Gemeistert';
  return `Gemeistert · im ${lesson.perfectAtAttempt}. Versuch fehlerfrei`;
}

/**
 * Praise for one attempt compared with the exercise's state before it (decision 0020: outcome, never attempt counts).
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
