// On-screen keyboard (DOM). Keys are coloured by finger; the next key is highlighted.
import { KEY_ROWS, FINGER_OF_KEY } from './layout.js';

/** @param {HTMLElement} container */
export function renderKeyboard(container) {
  container.replaceChildren(
    ...KEY_ROWS.map((row, index) => {
      const rowElement = document.createElement('div');
      rowElement.className = `row row-${index}`;
      for (const key of row) {
        const keyElement = document.createElement('span');
        keyElement.className = `key finger-${FINGER_OF_KEY[key]}`;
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
