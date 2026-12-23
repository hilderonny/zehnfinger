// Result page after an exercise (DOM).
import { EXERCISES } from './lessons.js';
import { targetName } from './key-diagnosis.js';
import { MASTER_RUNS, MASTER_SPEED, UNLOCK_ACCURACY, isUnlocked } from './progress.js';
import { BADGES, formatCount, starText } from './rewards.js';
import { percent } from './lesson-overview-view.js';
import { KNOWLEDGE_BY_ID } from './knowledge-texts.js';
import { collectedText } from './knowledge-view.js';

/** @param {string} id */
const byId = (id) => /** @type {HTMLElement} */ (document.getElementById(id));

/** @typedef {{kind: 'course', index: number} | {kind: 'adaptive', targets: import('./key-diagnosis.js').Target[]} | {kind: 'knowledge', id: string}} Run */

/** Points of a run (decision 0062): bestRun is set when the run had errors and a long run of correct characters. */
/** @typedef {{points: number, record: boolean, bestRun: number|null}} RunPoints */

/**
 * @param {{accuracy: number, speed: number}} score
 * @param {Run} run
 * @param {import('./progress.js').Progress} progress progress after recording this result
 * @param {ReturnType<typeof import('./rewards.js').resultPraise>|null} praise null for an adaptive or knowledge run
 * @param {string[]} newBadgeIds badges earned by this attempt
 * @param {boolean} showBreak
 * @param {boolean} newlyCollected a knowledge run put its text into the collection (decision 0049)
 * @param {RunPoints} runPoints
 */
export function renderResult(score, run, progress, praise, newBadgeIds, showBreak, newlyCollected, runPoints) {
  const stars = byId('result-stars');
  stars.textContent = praise ? starText(praise.stars) : '';
  stars.hidden = !praise;
  if (praise) stars.setAttribute('aria-label', `${praise.stars} von 3 Sternen`);
  byId('result-accuracy').textContent = `Genauigkeit: ${percent(score.accuracy)}`;
  byId('result-speed').textContent = `Tempo: ${score.speed} Anschläge/Min.`;
  byId('result-points').textContent = `+${formatCount(runPoints.points)} Punkte`;
  const last = run.kind === 'course' && run.index === EXERCISES.length - 1;
  byId('result-title').textContent = praise?.mastered ? 'Gemeistert!' : 'Geschafft!';
  byId('result-message').textContent = run.kind === 'knowledge' ? knowledgeMessage(score.accuracy, run.id, newlyCollected)
    : run.kind === 'adaptive' ? `Geübt: ${run.targets.map(targetName).join(' · ')}`
    : score.accuracy < UNLOCK_ACCURACY ? 'Noch einmal üben?'
    : praise?.mastered ? `Diese Übung sitzt. Du hast sie ${MASTER_RUNS}-mal fehlerfrei und flink getippt.`
    : praise?.comeback ? 'Geschafft – du bist drangeblieben!'
    : last ? 'Du hast alle Übungen geschafft!' : 'Nächste Übung freigeschaltet!';

  /** @type {{text: string, master?: boolean}[]} */ const lines = [];
  if (praise?.mastered) lines.push({ text: '🏆 Übung gemeistert', master: true });
  else if (praise?.masterRun) lines.push({ text: `🏆 Meister-Lauf ${praise.masterRun} von ${MASTER_RUNS}`, master: true });
  if (newlyCollected) lines.push({ text: collectedText(progress) });
  if (praise?.record) lines.push({ text: 'Neuer Rekord!' });
  if (runPoints.record) lines.push({ text: 'Neuer Punkterekord!' });
  if (runPoints.bestRun !== null) lines.push({ text: `Längste Serie: ${runPoints.bestRun} Zeichen am Stück richtig` });
  if (praise && praise.fewerErrors > 0) lines.push({ text: `${praise.fewerErrors} Fehler weniger als beim letzten Mal!` });
  for (const badge of BADGES.filter((b) => newBadgeIds.includes(b.id))) lines.push({ text: `${badge.icon} Neues Abzeichen: ${badge.name}` });
  if (praise && praise.masterHint !== null) {
    const sofar = praise.masterHint > 0 ? ` (bisher ${praise.masterHint} von ${MASTER_RUNS})` : '';
    lines.push({ text: `Meister-Lauf: fehlerfrei und ab ${MASTER_SPEED} Anschlägen/Min.${sofar}` });
  }
  byId('result-praise').replaceChildren(...lines.map(({ text, master }) => {
    const item = document.createElement('li');
    item.textContent = text;
    if (master) item.className = 'master-line';
    return item;
  }));

  byId('result-break').hidden = !showBreak;
  const next = byId('result-next');
  next.textContent = run.kind === 'knowledge' ? 'Nächster Text' : 'Nächste Übung';
  next.hidden = run.kind === 'adaptive' || (run.kind === 'course' && (last || !isUnlocked(progress, run.index + 1)));
}

/** Message after a Wissenstext (decision 0049). @param {number} accuracy @param {string} id @param {boolean} newlyCollected */
function knowledgeMessage(accuracy, id, newlyCollected) {
  if (accuracy < UNLOCK_ACCURACY) return 'Mit 90 % Genauigkeit kommt der Text in deine Sammlung.';
  return newlyCollected ? `🧠 „${KNOWLEDGE_BY_ID[id].title}“ ist jetzt in deiner Sammlung.` : 'Schon in deiner Sammlung.';
}
