// Wires screens (lesson overview, exercise, result), keyboard input, posture hint and theme to the DOM.
import { LESSONS } from './lessons.js';
import { keyHint, keysForChar, keysOfText } from './layout.js';
import { createSession, pressKey } from './typing-session.js';
import { generateExercise } from './text-generator.js';
import { scoreSession } from './scoring.js';
import { recordResult } from './progress.js';
import { loadProgress, saveProgress } from './storage.js';
import { THEME_STORAGE_KEY, resolveTheme, toggleTheme } from './theme.js';
import { highlightKey, renderKeyboard } from './keyboard-view.js';
import { renderLessonOverview } from './lesson-overview-view.js';
import { renderResult } from './result-view.js';

/** @typedef {'lessons'|'exercise'|'result'} Screen */

/** @param {string} id */
const byId = (id) => /** @type {HTMLElement} */ (document.getElementById(id));

const textElement = byId('text');
const errorsElement = byId('errors');
const keyboardElement = byId('keyboard');
const hintElement = byId('hint');
const themeButton = byId('theme-toggle');
const postureElement = byId('posture');

let progress = loadProgress();
let lessonIndex = 0;
let session = createSession('');

/** @returns {Screen} */
const screen = () => /** @type {Screen} */ (document.body.dataset.screen);

/** Blurs the focused element: a focused hidden button would still swallow the space key. */
function blurActive() {
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
}

/** @param {Screen} name */
function showScreen(name) {
  blurActive();
  document.body.dataset.screen = name;
}

function showOverview() {
  renderLessonOverview(byId('lesson-tiles'), progress, startLesson);
  showScreen('lessons');
}

/** @param {number} index */
function startLesson(index) {
  lessonIndex = index;
  session = createSession(generateExercise(index, Math.random));
  const lesson = LESSONS[index];
  byId('exercise-title').textContent = `Lektion ${index + 1} · ${lesson.shift ? 'Großbuchstaben' : lesson.newKeys.join(' ')}`;
  renderKeyboard(keyboardElement, keysOfText(session.text));
  renderExercise();
  showScreen('exercise');
}

function renderExercise() {
  textElement.replaceChildren(
    ...[...session.text].map((char, index) => {
      const span = document.createElement('span');
      span.textContent = char;
      span.className = 'char';
      if (char === ' ') span.classList.add('space');
      if (index < session.position) span.classList.add('typed');
      if (index === session.position) span.classList.add('current');
      if (session.errorPositions.includes(index)) span.classList.add('error');
      return span;
    }),
  );
  errorsElement.textContent = String(session.errorCount);
  const next = session.done ? undefined : session.text[session.position];
  highlightKey(keyboardElement, next === undefined ? [] : keysForChar(next));
  hintElement.textContent = next === undefined ? '' : keyHint(next);
}

function finishExercise() {
  const score = scoreSession(session);
  progress = recordResult(progress, LESSONS[lessonIndex].id, {
    ...score,
    textLength: session.text.length,
    errorCount: session.errorCount,
  });
  saveProgress(progress);
  renderResult(score, lessonIndex, progress);
  showScreen('result');
}

document.addEventListener('keydown', (event) => {
  if (!postureElement.hidden) {
    if (event.key === 'Enter') closePosture();
    return;
  }
  if (event.key === 'Escape' && screen() !== 'lessons') {
    showOverview();
    return;
  }
  if (screen() !== 'exercise') return;
  if (event.ctrlKey || event.metaKey || event.altKey || event.key.length !== 1) return;
  if (event.key === ' ' && document.activeElement instanceof HTMLButtonElement) return;
  event.preventDefault();
  session = pressKey(session, event.key, event.timeStamp).session;
  renderExercise();
  if (session.done) finishExercise();
});

byId('exercise-back').addEventListener('click', showOverview);
byId('result-back').addEventListener('click', showOverview);
byId('result-again').addEventListener('click', () => startLesson(lessonIndex));
byId('result-next').addEventListener('click', () => startLesson(lessonIndex + 1));

/** @param {import('./theme.js').Theme} theme */
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeButton.textContent = theme === 'dark' ? '☀ Hell' : '☾ Dunkel';
}

let theme = resolveTheme(localStorage.getItem(THEME_STORAGE_KEY), matchMedia('(prefers-color-scheme: dark)').matches);
applyTheme(theme);
themeButton.addEventListener('click', () => {
  theme = toggleTheme(theme);
  localStorage.setItem(THEME_STORAGE_KEY, theme);
  applyTheme(theme);
  themeButton.blur();
});

function closePosture() {
  blurActive();
  postureElement.hidden = true;
  document.body.classList.remove('show-posture');
}

function openPosture() {
  postureElement.hidden = false;
  document.body.classList.add('show-posture');
  byId('posture-start').focus();
}

byId('posture-start').addEventListener('click', closePosture);
byId('posture-open').addEventListener('click', (event) => {
  openPosture();
  /** @type {HTMLElement} */ (event.currentTarget).blur();
});

openPosture();
showOverview();

if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js');
