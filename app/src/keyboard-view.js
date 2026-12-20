// On-screen keyboard (DOM). Keys used by the exercise are coloured by finger; the next key is highlighted.
import { KEY_ROWS, FINGER_OF_KEY, BUMP_KEYS } from './layout.js';

/** @param {HTMLElement} container @param {Set<string>} usedKeys keys to colour */
export function renderKeyboard(container, usedKeys) {
  container.replaceChildren(
    ...KEY_ROWS.map((row, index) => {
      const rowElement = document.createElement('div');
      rowElement.className = `row row-${index}`;
      for (const key of row) {
        const keyElement = document.createElement('span');
        keyElement.className = usedKeys.has(key) ? `key finger-${FINGER_OF_KEY[key]}` : 'key unused';
        if (BUMP_KEYS.includes(key)) keyElement.classList.add('bump');
        keyElement.dataset.key = key;
        keyElement.textContent = key === ' ' ? 'Leertaste' : key;
        rowElement.append(keyElement);
      }
      return rowElement;
    }),
  );
}

/** @param {HTMLElement} container @param {string|undefined} key */
export function highlightKey(container, key) {
  for (const element of container.querySelectorAll('.key')) {
    element.classList.toggle('next', /** @type {HTMLElement} */ (element).dataset.key === key);
  }
}
