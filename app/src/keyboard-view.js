// On-screen keyboard (DOM). Keys used by the exercise are coloured by finger; the next keys are highlighted.
import { KEY_ROWS, FINGER_OF_KEY, BUMP_KEYS } from './layout.js';

/** @type {Record<string, string>} */
const LABEL = { ' ': 'Leertaste', ShiftLeft: '⇧', ShiftRight: '⇧ Umschalt' };

/** @param {HTMLElement} container @param {Set<string>} usedKeys keys to colour; keeps a ghost finger layer */
export function renderKeyboard(container, usedKeys) {
  const ghosts = container.querySelector('.ghost-layer');
  container.replaceChildren(
    ...KEY_ROWS.map((row, index) => {
      const rowElement = document.createElement('div');
      rowElement.className = `row row-${index}`;
      for (const key of row) {
        const keyElement = document.createElement('span');
        keyElement.className = usedKeys.has(key) ? `key finger-${FINGER_OF_KEY[key]}` : 'key unused';
        if (BUMP_KEYS.includes(key)) keyElement.classList.add('bump');
        keyElement.dataset.key = key;
        keyElement.textContent = LABEL[key] ?? key;
        rowElement.append(keyElement);
      }
      return rowElement;
    }),
    ...(ghosts ? [ghosts] : []),
  );
}

/** @param {HTMLElement} container @param {string[]} keys keys to press next (a letter, maybe with Shift) */
export function highlightKey(container, keys) {
  for (const element of container.querySelectorAll('.key')) {
    element.classList.toggle('next', keys.includes(/** @type {HTMLElement} */ (element).dataset.key ?? ''));
  }
}
