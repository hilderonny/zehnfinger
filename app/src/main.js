// Wires screens (world overview, world, exercise, result, badges, certificate), intro card, settings dialog, keyboard input and posture hint to the DOM.
import { EXERCISES, LESSON_BY_ID, exerciseTitle } from './lessons.js';
import { keyHint, keysForChar, keysOfText, moveHint } from './layout.js';
import { createSession, pressKey } from './typing-session.js';
import { generateExercise } from './text-generator.js';
import { scoreSession } from './scoring.js';
import { UNLOCK_ACCURACY, emptyProgress, recordResult } from './progress.js';
import { loadProgress, loadSound, saveProgress, saveSound } from './storage.js';
import { playTone, setSoundEnabled } from './audio.js';
import { exportProgress, initSaveState, resetSaveMessage } from './save-state-view.js';
import { resetWarningText } from './save-state.js';
import { THEME_STORAGE_KEY, resolveTheme, toggleTheme } from './theme.js';
import { highlightKey, renderKeyboard } from './keyboard-view.js';
import { renderLessonOverview } from './lesson-overview-view.js';
import { renderResult } from './result-view.js';
import { renderWorld } from './world-view.js';
import { earnedBadgeIds, resultPraise } from './rewards.js';
import { breakDue, createBreakTimer, noteActivity } from './break-timer.js';
import { renderBadges } from './badges-view.js';
import { renderCertificate } from './certificate-view.js';

/** @typedef {'lessons'|'world'|'exercise'|'result'|'badges'|'certificate'} Screen */

/** @param {string} id */
const byId = (id) => /** @type {HTMLElement} */ (document.getElementById(id));

const textElement = byId('text');
const errorsElement = byId('errors');
const keyboardElement = byId('keyboard');
const hintElement = byId('hint');
const themeButton = byId('theme-toggle');
const postureElement = byId('posture');

let progress = loadProgress();
let exerciseIndex = 0;
let worldIndex = 0;
let session = createSession('');
let breakTimer = createBreakTimer(performance.now());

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
  renderLessonOverview(byId('lesson-tiles'), progress, showWorld);
  byId('certificate-open').hidden = !earnedBadgeIds(progress).includes('course');
  showScreen('lessons');
}

/** @param {number} index */
function showWorld(index) {
  worldIndex = index;
  renderWorld(byId('world-lessons'), index, progress, startExercise, openIntro);
  showScreen('world');
}

/** Index of the first Bewegung exercise of a lesson. @param {string} lessonId */
const firstMoveIndex = (lessonId) => EXERCISES.findIndex((e) => e.lessonId === lessonId && e.kind === 'move');

const introDialog = /** @type {HTMLDialogElement} */ (byId('intro'));
let introLessonId = '';

/** Zeigen: the card of a lesson, never typed (decision 0031). @param {string} lessonId */
function openIntro(lessonId) {
  introLessonId = lessonId;
  const lesson = LESSON_BY_ID[lessonId];
  byId('intro-title').textContent = lesson.title;
  byId('intro-hints').replaceChildren(...lesson.exercises.filter((e) => e.kind === 'move').map((e) => {
    const item = document.createElement('li');
    item.textContent = moveHint(e.keys[0]);
    return item;
  }));
  introDialog.showModal();
}

/**
 * Starts an exercise; the first Bewegung exercise of a lesson without an entry shows the card first.
 * @param {number} index
 * @param {boolean} [skipIntro]
 */
function startExercise(index, skipIntro = false) {
  const exercise = EXERCISES[index];
  if (!skipIntro && LESSON_BY_ID[exercise.lessonId].intro && index === firstMoveIndex(exercise.lessonId)
    && !(exercise.id in progress.exercises)) {
    showWorld(exercise.worldIndex);
    openIntro(exercise.lessonId);
    return;
  }
  exerciseIndex = index;
  worldIndex = exercise.worldIndex;
  session = createSession(generateExercise(index, Math.random));
  byId('exercise-title').textContent = exerciseTitle(exercise);
  const stageHint = byId('stage-hint');
  stageHint.textContent = exercise.kind === 'move' ? moveHint(exercise.keys[0]) : '';
  stageHint.hidden = exercise.kind !== 'move';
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
  const exerciseId = EXERCISES[exerciseIndex].id;
  const praise = resultPraise(progress.exercises[exerciseId], { ...score, errorCount: session.errorCount });
  const badgesBefore = earnedBadgeIds(progress);
  progress = recordResult(progress, exerciseId, {
    ...score,
    textLength: session.text.length,
    errorCount: session.errorCount,
  });
  saveProgress(progress);
  const newBadges = earnedBadgeIds(progress).filter((id) => !badgesBefore.includes(id));
  const now = performance.now();
  const showBreak = breakDue(breakTimer, now);
  if (showBreak) breakTimer = createBreakTimer(now);
  renderResult(score, exerciseIndex, progress, praise, newBadges, showBreak);
  playTone(score.accuracy >= UNLOCK_ACCURACY ? 'pass' : 'fail');
  showScreen('result');
}

const keyboardHint = byId('keyboard-hint');
keyboardHint.hidden = matchMedia('(any-pointer: fine)').matches;

document.addEventListener('keydown', (event) => {
  keyboardHint.hidden = true;
  breakTimer = noteActivity(breakTimer, performance.now());
  if (document.querySelector('dialog[open]')) return;
  if (!postureElement.hidden) {
    if (event.key === 'Enter') closePosture();
    return;
  }
  if (event.key === 'Escape' && screen() !== 'lessons') {
    if (screen() === 'exercise' || screen() === 'result') showWorld(worldIndex);
    else showOverview();
    return;
  }
  if (screen() !== 'exercise') return;
  if (event.ctrlKey || event.metaKey || event.altKey || event.key.length !== 1) return;
  if (event.key === ' ' && document.activeElement instanceof HTMLButtonElement) return;
  event.preventDefault();
  const step = pressKey(session, event.key, event.timeStamp);
  session = step.session;
  if (!step.correct) playTone('error');
  renderExercise();
  if (session.done) finishExercise();
});

byId('exercise-back').addEventListener('click', () => showWorld(worldIndex));
byId('result-back').addEventListener('click', () => showWorld(worldIndex));
byId('result-again').addEventListener('click', () => startExercise(exerciseIndex));
byId('result-next').addEventListener('click', () => startExercise(exerciseIndex + 1));
byId('world-back').addEventListener('click', showOverview);
byId('intro-start').addEventListener('click', () => {
  introDialog.close();
  startExercise(firstMoveIndex(introLessonId), true);
});
byId('intro-close').addEventListener('click', () => introDialog.close());
byId('badges-back').addEventListener('click', showOverview);
byId('badges-open').addEventListener('click', () => {
  renderBadges(byId('badge-grid'), progress);
  showScreen('badges');
});
byId('certificate-back').addEventListener('click', showOverview);
byId('certificate-open').addEventListener('click', () => {
  renderCertificate(progress);
  showScreen('certificate');
  byId('certificate-name').focus();
});
byId('certificate-name').addEventListener('input', () => renderCertificate(progress));
byId('certificate-print').addEventListener('click', () => window.print());
const settingsDialog = /** @type {HTMLDialogElement} */ (byId('settings'));
const resetDialog = /** @type {HTMLDialogElement} */ (byId('reset-confirm'));
byId('settings-open').addEventListener('click', () => {
  resetSaveMessage();
  settingsDialog.showModal();
});
byId('settings-close').addEventListener('click', () => settingsDialog.close());
byId('reset-button').addEventListener('click', () => {
  byId('reset-summary').textContent = resetWarningText(progress);
  resetDialog.showModal();
});
byId('reset-save').addEventListener('click', () => exportProgress(progress));
byId('reset-cancel').addEventListener('click', () => resetDialog.close());
byId('reset-confirm-button').addEventListener('click', () => {
  progress = emptyProgress();
  saveProgress(progress);
  resetDialog.close();
  settingsDialog.close();
  showOverview();
});
initSaveState(() => progress, (imported) => {
  progress = imported;
  saveProgress(progress);
  if (screen() === 'lessons') showOverview();
  if (screen() === 'world') showWorld(worldIndex);
});

const soundButton = byId('sound-toggle');
/** @param {boolean} on */
function applySound(on) {
  setSoundEnabled(on);
  soundButton.textContent = on ? '🔊 Ton an' : '🔇 Ton aus';
  soundButton.setAttribute('aria-pressed', String(on));
}
let soundOn = loadSound();
applySound(soundOn);
soundButton.addEventListener('click', () => {
  soundOn = !soundOn;
  saveSound(soundOn);
  applySound(soundOn);
  soundButton.blur();
});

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
