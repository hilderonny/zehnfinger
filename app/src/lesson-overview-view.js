// Shared DOM helpers and the tile „Schwachstellen üben“ (decision 0026).

/** @param {number} accuracy */
export const percent = (accuracy) => `${Math.floor(accuracy * 100)} %`;

/**
 * @param {string} className
 * @param {string} text
 */
export function span(className, text) {
  const element = document.createElement('span');
  element.className = className;
  element.textContent = text;
  return element;
}

/**
 * Tile „Schwachstellen üben“ with the weak keys; hidden without weak keys (decision 0026).
 * @param {HTMLButtonElement} tile
 * @param {string[]} weakKeys
 */
export function renderAdaptiveTile(tile, weakKeys) {
  tile.hidden = weakKeys.length === 0;
  tile.replaceChildren(span('tile-title', 'Schwachstellen üben'), ...weakKeys.map((key) => {
    const kbd = document.createElement('kbd');
    kbd.textContent = key;
    return kbd;
  }));
}
