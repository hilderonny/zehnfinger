// One world as a learning path: a card per lesson with its stages as stations on a line (DOM, decision 0031).
import { EXERCISES, WORLDS } from './lessons.js';
import { isDone, isUnlocked, worldRange, worldSummary } from './progress.js';
import { masteryText, starText } from './rewards.js';
import { span } from './lesson-overview-view.js';

/** @typedef {import('./lessons.js').Exercise} Exercise */

/** Symbol inside a station. @type {Record<Exclude<import('./lessons.js').ExerciseKind, 'drill'|'move'>, string>} */
const ICON = { new: '✨', combo: '🔀', words: '📖' };

/** @param {Exercise} exercise */
function nodeContent(exercise) {
  if (exercise.kind === 'drill') return exercise.keys.join('');
  if (exercise.kind === 'move') return exercise.label === 'Bewegung ⇧' ? '⇧' : exercise.keys[0];
  return ICON[exercise.kind];
}

/** @param {Exercise} exercise */
const shortLabel = (exercise) => (exercise.kind === 'drill' ? '' : exercise.kind === 'move' ? 'Bewegung' : exercise.label);

/**
 * @param {HTMLElement} container
 * @param {number} worldIndex
 * @param {import('./progress.js').Progress} progress
 * @param {(exerciseIndex: number) => void} onStart
 * @param {(lessonId: string) => void} onIntro
 */
export function renderWorld(container, worldIndex, progress, onStart, onIntro) {
  const world = WORLDS[worldIndex];
  const { start, total } = worldRange(worldIndex);
  const summary = worldSummary(progress, worldIndex);
  /** @type {HTMLElement} */ (document.getElementById('world-title')).textContent = world.name;
  /** @type {HTMLElement} */ (document.getElementById('world-summary')).textContent = `${summary.done}/${summary.total} geschafft · ★ ${summary.stars}`;
  let next = -1;
  for (let i = start; i < start + total && next < 0; i += 1) if (isUnlocked(progress, i) && !isDone(progress, i)) next = i;

  /** @param {Exercise} exercise */
  const station = (exercise) => {
    const index = EXERCISES.indexOf(exercise);
    const open = isUnlocked(progress, index);
    const entry = progress.exercises[exercise.id];
    const button = stationButton(nodeContent(exercise), shortLabel(exercise), open, isDone(progress, index), index === next);
    button.dataset.exercise = exercise.id;
    button.title = exercise.label;
    button.append(open && entry ? span('stage-status tile-stars', starText(entry.stars)) : span('stage-status', ''));
    if (!open) button.title = `${exercise.label} – gesperrt`;
    const mastery = masteryText(entry);
    if (open && mastery) {
      const medal = span('stage-medal', '🏅');
      medal.title = mastery;
      medal.setAttribute('aria-label', mastery);
      button.append(medal);
    }
    button.addEventListener('click', () => onStart(index));
    return button;
  };

  /** @param {HTMLElement[]} stations */
  const path = (stations) => {
    const element = document.createElement('div');
    element.className = 'stages';
    element.append(...stations);
    return element;
  };

  // World 1 has one exercise per lesson: a single path through all of them.
  if (world.lessons.every((lesson) => lesson.exercises.length === 1)) {
    const card = document.createElement('div');
    card.className = 'lesson-card wide';
    card.append(path(world.lessons.map((lesson) => station(lesson.exercises[0]))));
    container.replaceChildren(card);
    return;
  }

  container.replaceChildren(...world.lessons.map((lesson) => {
    const card = document.createElement('div');
    card.className = 'lesson-card';
    card.dataset.lesson = lesson.id;
    const head = document.createElement('div');
    head.className = 'lesson-head';
    const keys = span('lesson-keys', '');
    if (lesson.exercises[0].keys.length <= 4 && !lesson.exercises.some((e) => e.label === 'Bewegung ⇧')) {
      keys.append(...lesson.title.split(' ').map((key) => {
        const kbd = document.createElement('kbd');
        kbd.textContent = key;
        return kbd;
      }));
    } else {
      keys.textContent = lesson.title;
    }
    const indices = lesson.exercises.map((e) => EXERCISES.indexOf(e));
    head.append(keys, span('lesson-count', `${indices.filter((i) => isDone(progress, i)).length}/${indices.length}`));
    /** @type {HTMLElement[]} */ const stations = [];
    if (lesson.intro) {
      const open = isUnlocked(progress, indices[lesson.exercises.findIndex((e) => e.kind === 'move')]);
      const button = stationButton('👀', 'Zeigen', open, false, false);
      button.dataset.intro = lesson.id;
      button.classList.add('intro');
      button.append(span('stage-status', ''));
      button.addEventListener('click', () => onIntro(lesson.id));
      stations.push(button);
    }
    stations.push(...lesson.exercises.map(station));
    card.append(head, path(stations));
    return card;
  }));
}

/**
 * @param {string} content symbol or key inside the circle
 * @param {string} label short text below
 * @param {boolean} open
 * @param {boolean} done
 * @param {boolean} current the next station to play
 */
function stationButton(content, label, open, done, current) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = ['stage', open ? '' : 'locked', done ? 'done' : '', current ? 'current' : ''].filter(Boolean).join(' ');
  button.disabled = !open;
  button.append(span('node', content), span('stage-label', label));
  return button;
}
