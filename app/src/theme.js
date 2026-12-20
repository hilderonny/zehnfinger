// Light/dark theme choice (decision 0013). Pure.

/** @typedef {'light'|'dark'} Theme */

export const THEME_STORAGE_KEY = 'zehnfinger.theme';

/**
 * A stored choice wins over the system setting.
 * @param {string|null} stored
 * @param {boolean} prefersDark
 * @returns {Theme}
 */
export function resolveTheme(stored, prefersDark) {
  if (stored === 'light' || stored === 'dark') return stored;
  return prefersDark ? 'dark' : 'light';
}

/** @param {Theme} theme @returns {Theme} */
export function toggleTheme(theme) {
  return theme === 'dark' ? 'light' : 'dark';
}
