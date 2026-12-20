// Result page after an exercise (DOM).
import { LESSONS } from './lessons.js';
import { UNLOCK_ACCURACY, isUnlocked } from './progress.js';
import { percent } from './lesson-overview-view.js';

/** @param {string} id */
const byId = (id) => /** @type {HTMLElement} */ (document.getElementById(id));

/**
 * @param {{accuracy: number, speed: number}} score
 * @param {number} index lesson index
 * @param {import('./progress.js').Progress} progress progress after recording this result
 */
export function renderResult(score, index, progress) {
  byId('result-accuracy').textContent = `Genauigkeit: ${percent(score.accuracy)}`;
  byId('result-speed').textContent = `Tempo: ${score.speed} Anschläge/Min.`;
  const last = index === LESSONS.length - 1;
  byId('result-message').textContent = score.accuracy < UNLOCK_ACCURACY
    ? 'Noch einmal üben?'
    : last ? 'Du hast alle Lektionen geschafft!' : 'Nächste Lektion freigeschaltet!';
  byId('result-next').hidden = last || !isUnlocked(progress, index + 1);
}
