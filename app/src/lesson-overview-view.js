// Lesson overview as tiles (DOM).
import { LESSONS } from './lessons.js';
import { isUnlocked } from './progress.js';

/** @param {number} accuracy */
export const percent = (accuracy) => `${Math.floor(accuracy * 100)} %`;

/**
 * @param {HTMLElement} container
 * @param {import('./progress.js').Progress} progress
 * @param {(index: number) => void} onStart
 */
export function renderLessonOverview(container, progress, onStart) {
  container.replaceChildren(
    ...LESSONS.map((lesson, index) => {
      const unlocked = isUnlocked(progress, index);
      const best = progress.lessons[lesson.id];
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = unlocked ? 'tile' : 'tile locked';
      tile.disabled = !unlocked;
      tile.dataset.lesson = lesson.id;
      const title = document.createElement('span');
      title.className = 'tile-title';
      title.textContent = `Lektion ${index + 1}`;
      const keys = document.createElement('span');
      keys.className = 'tile-keys';
      if (lesson.shift) keys.textContent = '⇧ Großbuchstaben';
      else {
        keys.append(...lesson.newKeys.map((key) => {
          const kbd = document.createElement('kbd');
          kbd.textContent = key;
          return kbd;
        }));
      }
      const status = document.createElement('span');
      status.className = 'tile-status';
      status.textContent = !unlocked ? '🔒 Gesperrt' : best ? `Beste: ${percent(best.bestAccuracy)} · ${best.bestSpeed} Anschl./Min.` : 'Neu';
      tile.append(title, keys, status);
      tile.addEventListener('click', () => onStart(index));
      return tile;
    }),
  );
}
