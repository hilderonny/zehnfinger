// Overview of the worlds as tiles (DOM, decision 0031).
import { WORLDS } from './lessons.js';
import { worldSummary, worldUnlocked } from './progress.js';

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
 * @param {HTMLElement} container
 * @param {import('./progress.js').Progress} progress
 * @param {(worldIndex: number) => void} onOpen
 */
export function renderLessonOverview(container, progress, onOpen) {
  container.replaceChildren(
    ...WORLDS.map((world, index) => {
      const unlocked = worldUnlocked(progress, index);
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = unlocked ? 'tile' : 'tile locked';
      tile.disabled = !unlocked;
      tile.dataset.world = world.id;
      tile.append(span('tile-title', `Welt ${index + 1}`), span('tile-keys', world.name));
      if (unlocked) {
        const { done, total, stars } = worldSummary(progress, index);
        const starElement = span('tile-stars', `★ ${stars}`);
        starElement.setAttribute('aria-label', `${stars} Sterne`);
        tile.append(span('tile-status', `${done}/${total} geschafft`), starElement);
      } else {
        tile.append(span('tile-status', '🔒 Gesperrt'));
      }
      tile.addEventListener('click', () => onOpen(index));
      return tile;
    }),
  );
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
