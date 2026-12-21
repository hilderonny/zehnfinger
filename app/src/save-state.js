// Save state file for moving progress between devices (decisions 0007, 0022). Pure.
import { LESSONS } from './lessons.js';
import { isUnlocked } from './progress.js';
import { earnedBadgeIds } from './rewards.js';

/** @param {Date} date local date @returns {string} */
export function exportFileName(date) {
  const pad = (/** @type {number} */ n) => String(n).padStart(2, '0');
  return `zehnfinger-speicherstand-${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}.json`;
}

/** @param {import('./progress.js').Progress} progress @returns {string} */
export function serializeProgress(progress) {
  return `${JSON.stringify(progress, null, 2)}\n`;
}

/**
 * @param {import('./progress.js').Progress} progress
 * @returns {{reachedLesson: number, totalKeystrokes: number}} reachedLesson: 1-based number of the highest unlocked lesson
 */
export function summarizeProgress(progress) {
  let reached = 0;
  LESSONS.forEach((_, index) => { if (isUnlocked(progress, index)) reached = index; });
  return { reachedLesson: reached + 1, totalKeystrokes: progress.totalKeystrokes };
}

/** @param {{reachedLesson: number, totalKeystrokes: number}} summary @returns {string} */
export function summaryText({ reachedLesson, totalKeystrokes }) {
  const count = String(totalKeystrokes).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `Lektion ${reachedLesson} erreicht · ${count} Anschläge`;
}

/**
 * Warning before „Von vorn beginnen“: what the reset deletes (decision 0027).
 * @param {import('./progress.js').Progress} progress
 * @returns {string}
 */
export function resetWarningText(progress) {
  return `Gelöscht werden: ${summaryText(summarizeProgress(progress))} · ${earnedBadgeIds(progress).length} Abzeichen.`;
}
