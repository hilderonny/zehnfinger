// Progress and sound setting in localStorage (decisions 0018, 0022, 0046). DOM.
import { parseProgress } from './progress.js';
import { SOUND_STORAGE_KEY, resolveSound } from './sound.js';

export const PROGRESS_STORAGE_KEY = 'zehnfinger.progress.v2';
/** Key of app versions before decision 0046; still written by an old app tab, read only for migration. */
export const LEGACY_PROGRESS_STORAGE_KEY = 'zehnfinger.progress';

/** @returns {import('./progress.js').Progress} */
export function loadProgress() {
  return parseProgress(localStorage.getItem(PROGRESS_STORAGE_KEY), localStorage.getItem(LEGACY_PROGRESS_STORAGE_KEY));
}

/** @param {import('./progress.js').Progress} progress */
export function saveProgress(progress) {
  localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
}

/** @returns {boolean} */
export function loadSound() {
  return resolveSound(localStorage.getItem(SOUND_STORAGE_KEY));
}

/** @param {boolean} on */
export function saveSound(on) {
  localStorage.setItem(SOUND_STORAGE_KEY, on ? 'on' : 'off');
}

/** Set once the posture hint was closed; the hint then no longer opens at start (decision 0050). */
export const POSTURE_SEEN_STORAGE_KEY = 'zehnfinger.posture-seen';

/** @returns {boolean} */
export function loadPostureSeen() {
  return localStorage.getItem(POSTURE_SEEN_STORAGE_KEY) === 'yes';
}

export function savePostureSeen() {
  localStorage.setItem(POSTURE_SEEN_STORAGE_KEY, 'yes');
}
