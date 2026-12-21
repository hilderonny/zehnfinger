// Result page after an exercise (DOM).
import { EXERCISES } from './lessons.js';
import { UNLOCK_ACCURACY, isUnlocked } from './progress.js';
import { BADGES, starText } from './rewards.js';
import { percent } from './lesson-overview-view.js';

/** @param {string} id */
const byId = (id) => /** @type {HTMLElement} */ (document.getElementById(id));

/**
 * @param {{accuracy: number, speed: number}} score
 * @param {number} index exercise index
 * @param {import('./progress.js').Progress} progress progress after recording this result
 * @param {ReturnType<typeof import('./rewards.js').resultPraise>} praise
 * @param {string[]} newBadgeIds badges earned by this attempt
 * @param {boolean} showBreak
 */
export function renderResult(score, index, progress, praise, newBadgeIds, showBreak) {
  const stars = byId('result-stars');
  stars.textContent = starText(praise.stars);
  stars.setAttribute('aria-label', `${praise.stars} von 3 Sternen`);
  byId('result-accuracy').textContent = `Genauigkeit: ${percent(score.accuracy)}`;
  byId('result-speed').textContent = `Tempo: ${score.speed} Anschläge/Min.`;
  const last = index === EXERCISES.length - 1;
  byId('result-message').textContent = score.accuracy < UNLOCK_ACCURACY
    ? 'Noch einmal üben?'
    : praise.comeback ? 'Geschafft – du bist drangeblieben!'
    : last ? 'Du hast alle Übungen geschafft!' : 'Nächste Übung freigeschaltet!';

  /** @type {string[]} */ const lines = [];
  if (praise.record) lines.push('Neuer Rekord!');
  if (praise.fewerErrors > 0) lines.push(`${praise.fewerErrors} Fehler weniger als beim letzten Mal!`);
  for (const badge of BADGES.filter((b) => newBadgeIds.includes(b.id))) lines.push(`${badge.icon} Neues Abzeichen: ${badge.name}`);
  byId('result-praise').replaceChildren(...lines.map((line) => {
    const item = document.createElement('li');
    item.textContent = line;
    return item;
  }));

  byId('result-break').hidden = !showBreak;
  byId('result-next').hidden = last || !isUnlocked(progress, index + 1);
}
