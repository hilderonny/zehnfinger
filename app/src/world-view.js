// One world: a row per lesson with its stage buttons (DOM, decision 0031).
import { EXERCISES, WORLDS } from './lessons.js';
import { isUnlocked } from './progress.js';
import { masteryText, starText } from './rewards.js';
import { span } from './lesson-overview-view.js';

/**
 * @param {HTMLElement} container
 * @param {number} worldIndex
 * @param {import('./progress.js').Progress} progress
 * @param {(exerciseIndex: number) => void} onStart
 * @param {(lessonId: string) => void} onIntro
 */
export function renderWorld(container, worldIndex, progress, onStart, onIntro) {
  const world = WORLDS[worldIndex];
  /** @type {HTMLElement} */ (document.getElementById('world-title')).textContent = world.name;
  container.replaceChildren(...world.lessons.map((lesson) => {
    const row = document.createElement('div');
    row.className = 'lesson-row';
    row.dataset.lesson = lesson.id;
    const stages = document.createElement('div');
    stages.className = 'stages';
    if (lesson.intro) {
      const firstMove = EXERCISES.findIndex((exercise) => exercise.lessonId === lesson.id && exercise.kind === 'move');
      const open = isUnlocked(progress, firstMove);
      const button = stageButton('Zeigen', open, open ? '👀' : '🔒');
      button.dataset.intro = lesson.id;
      button.addEventListener('click', () => onIntro(lesson.id));
      stages.append(button);
    }
    for (const exercise of lesson.exercises) {
      const index = EXERCISES.indexOf(exercise);
      const open = isUnlocked(progress, index);
      const entry = progress.exercises[exercise.id];
      const button = stageButton(exercise.label, open, !open ? '🔒' : entry ? starText(entry.stars) : 'Neu');
      button.dataset.exercise = exercise.id;
      const mastery = masteryText(entry);
      if (open && mastery) button.append(span('stage-mastery', mastery));
      button.addEventListener('click', () => onStart(index));
      stages.append(button);
    }
    row.append(span('lesson-title', lesson.title), stages);
    return row;
  }));
}

/** @param {string} label @param {boolean} open @param {string} status */
function stageButton(label, open, status) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = open ? 'stage' : 'stage locked';
  button.disabled = !open;
  button.append(span('stage-label', label), span(status.startsWith('★') || status.startsWith('☆') ? 'stage-status tile-stars' : 'stage-status', status));
  return button;
}
