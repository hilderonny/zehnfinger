// Progress in localStorage (decision 0018). DOM.
import { parseProgress } from './progress.js';

export const PROGRESS_STORAGE_KEY = 'zehnfinger.progress';

/** @returns {import('./progress.js').Progress} */
export function loadProgress() {
  return parseProgress(localStorage.getItem(PROGRESS_STORAGE_KEY));
}

/** @param {import('./progress.js').Progress} progress */
export function saveProgress(progress) {
  localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
}
