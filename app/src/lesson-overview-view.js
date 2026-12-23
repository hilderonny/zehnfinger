// Shared DOM helpers and the tile „Schwachstellen üben“ (decisions 0026, 0059).
import { targetChip } from './key-diagnosis.js';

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
 * Tile „Schwachstellen üben“ with the practice targets; hidden without (decisions 0026, 0059).
 * Keys and pairs show as `kbd`, a movement as a text chip.
 * @param {HTMLButtonElement} tile
 * @param {import('./key-diagnosis.js').Target[]} targets
 */
export function renderAdaptiveTile(tile, targets) {
  tile.hidden = targets.length === 0;
  tile.replaceChildren(span('tile-title', 'Schwachstellen üben'), ...targets.map((target) => {
    if (target.kind === 'movement') return span('move-chip', targetChip(target));
    const kbd = document.createElement('kbd');
    kbd.textContent = target.id;
    return kbd;
  }));
}
