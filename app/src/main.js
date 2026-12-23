// Wires screens (star map, star system, planet, exercise, result, games, badges, Statistik, certificate, Wissenstexte), intro card, settings dialog, keyboard input, welcome page and posture hint to the DOM.
import { EXERCISES, LESSON_BY_ID, WORLDS, exerciseTitle } from './lessons.js';
import { homeKeyOf, keyHint, keysForChar, keysOfText, moveHint } from './layout.js';
import { createSession, pressKey } from './typing-session.js';
import { generateExercise, generateTargetExercise } from './text-generator.js';
import { scoreSession } from './scoring.js';
import { PRAISED_RUN, comboOf } from './combo.js';
import { UNLOCK_ACCURACY, doneIndex, emptyProgress, recordGameRecord, recordKeyStats, recordKnowledge, recordPoints, recordPractice, recordRaceTime, recordResult, worldUnlocked } from './progress.js';
import { practiceChars } from './key-stats.js';
import { practiceTargets, targetChip } from './key-diagnosis.js';
import { loadPostureSeen, loadProgress, loadSound, savePostureSeen, saveProgress, saveSound } from './storage.js';
import { playTone, setSoundEnabled } from './audio.js';
import { exportProgress, initSaveState, resetSaveMessage } from './save-state-view.js';
import { resetWarningText } from './save-state.js';
import { THEME_STORAGE_KEY, resolveTheme, toggleTheme } from './theme.js';
import { highlightKey, renderKeyboard } from './keyboard-view.js';
import { renderAdaptiveTile } from './lesson-overview-view.js';
import { renderResult } from './result-view.js';
import { planetName, renderCrumbs, renderPlanet, renderPlanetHead, renderStarMap, renderSystem, renderSystemHead } from './star-map-view.js';
import { isSinglePlanetWorld, newlyOpened, planetOf, worldPlanet } from './star-map.js';
import { earnedBadgeIds, formatCount, reachableStars, resultPraise } from './rewards.js';
import { breakDue, createBreakTimer, noteActivity } from './break-timer.js';
import { renderBadges } from './badges-view.js';
import { closeKeyPopup, renderDiagnosis } from './diagnosis-view.js';
import { demoLength, demoSteps } from './ghost-fingers.js';
import { mountGhostFingers } from './ghost-view.js';
import { renderCertificate } from './certificate-view.js';
import { destroyedText, gameWords } from './meteor-game.js';
import { mountMeteorGame } from './meteor-view.js';
import { formatRaceTime, raceText } from './race-game.js';
import { mountRaceGame } from './race-view.js';
import { KNOWLEDGE_BY_ID, nextKnowledgeText } from './knowledge-texts.js';
import { renderChoice, renderCollection, renderReading, tileCountText } from './knowledge-view.js';

/** @typedef {'lessons'|'world'|'planet'|'exercise'|'result'|'game'|'race'|'badges'|'keys'|'certificate'|'knowledge'|'collection'|'reading'} Screen */

/** @param {string} id */
const byId = (id) => /** @type {HTMLElement} */ (document.getElementById(id));

const textElement = byId('text');
const errorsElement = byId('errors');
const keyboardElement = byId('keyboard');
const hintElement = byId('hint');
const themeButton = byId('theme-toggle');
const postureElement = byId('posture');
const welcomeElement = byId('welcome');

let progress = loadProgress();
/** @type {import('./result-view.js').Run} */ let current = { kind: 'course', index: 0 };
let worldIndex = 0;
let planetId = 'w1';
/** What the last result opened; the rocket flies there once on the next view of the map or system (0038). Never stored. */
/** @type {{worldIndex?: number, lessonId?: string}} */ let flight = {};
let session = createSession('');
let combo = comboOf('', []);
let breakTimer = createBreakTimer(performance.now());
const ghosts = mountGhostFingers(keyboardElement);
/** @type {AbortController|null} */ let demo = null;

/** Saves progress and shows its points total in the header (decision 0062). */
function storeProgress() {
  saveProgress(progress);
  renderPointsTotal();
}

function renderPointsTotal() {
  const total = byId('points-total');
  const points = progress.points ?? 0;
  total.textContent = `✦ ${formatCount(points)}`;
  total.hidden = points === 0;
}

/** @returns {Screen} */
const screen = () => /** @type {Screen} */ (document.body.dataset.screen);

/** Blurs the focused element: a focused hidden button would still swallow the space key. */
function blurActive() {
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
}

/** @param {Screen} name */
function showScreen(name) {
  blurActive();
  if (name !== 'exercise') stopDemo();
  if (name !== 'game') game.stop();
  if (name !== 'race') race.stop();
  document.body.dataset.screen = name;
}

/** Practice targets among the characters learned up to the highest done exercise (decisions 0026, 0059). */
const weakTargets = () => practiceTargets(progress.keys, progress.diagnosis, practiceChars(progress));

function showOverview() {
  renderStarMap(byId('lesson-tiles'), progress, showWorld, flight.worldIndex);
  delete flight.worldIndex;
  renderAdaptiveTile(/** @type {HTMLButtonElement} */ (byId('adaptive-tile')), weakTargets());
  renderGameTile();
  renderRaceTile();
  renderKnowledgeTile();
  byId('certificate-open').hidden = !earnedBadgeIds(progress).includes('course');
  showScreen('lessons');
}

/** A world: its star system, or directly its single planet (0064). @param {number} index */
function showWorld(index) {
  worldIndex = index;
  if (isSinglePlanetWorld(index)) {
    showPlanet(worldPlanet(index));
    return;
  }
  renderSystemHead(byId('world-title'), byId('world-summary'), index, progress);
  renderCrumbs(byId('world-crumbs'), [{ label: 'Sternenkarte', onClick: showOverview }, { label: WORLDS[index].name }]);
  renderSystem(byId('world-scene'), index, progress, showPlanet, flight.lessonId);
  delete flight.lessonId;
  showScreen('world');
}

/** @param {string} id lesson id, or world id of a merged world */
function showPlanet(id) {
  planetId = id;
  const exercise = EXERCISES.find((e) => planetOf(e) === id) ?? EXERCISES[0];
  worldIndex = exercise.worldIndex;
  const world = WORLDS[worldIndex];
  const single = isSinglePlanetWorld(worldIndex);
  byId('planet-back').textContent = single ? '← Sternenkarte' : `← ${world.name}`;
  renderCrumbs(byId('planet-crumbs'), [
    { label: 'Sternenkarte', onClick: showOverview },
    ...(single ? [] : [{ label: world.name, onClick: () => showWorld(worldIndex) }]),
    { label: planetName(id) },
  ]);
  renderPlanetHead(byId('planet-title'), byId('planet-summary'), id, progress);
  renderPlanet(byId('planet-scene'), id, progress, startExercise, openIntro);
  showScreen('planet');
}

/** Back from a planet: to its system, for a single-planet world to the map. */
function leavePlanet() {
  if (isSinglePlanetWorld(worldIndex)) showOverview();
  else showWorld(worldIndex);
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
  loopIntro(lesson.exercises.filter((e) => e.kind === 'move').map((e) => e.keys[0]));
}

const introKeyboard = byId('intro-keyboard');
const introGhosts = mountGhostFingers(introKeyboard);
/** @type {AbortController|null} */ let introLoop = null;

/** The card's keyboard: ghost fingers loop each move key's movement until the dialog closes. @param {string[]} keys */
async function loopIntro(keys) {
  introLoop?.abort();
  const controller = new AbortController();
  introLoop = controller;
  renderKeyboard(introKeyboard, new Set(keys.flatMap((key) => [...keysForChar(key), ...keysForChar(homeKeyOf(key) ?? '')])));
  while (!controller.signal.aborted) {
    for (const key of keys) {
      await introGhosts.play(demoSteps(key, 0, 1), controller.signal);
      await new Promise((resolve) => setTimeout(resolve, 1000));
      if (controller.signal.aborted) return;
    }
  }
}
introDialog.addEventListener('close', () => introLoop?.abort());

/**
 * Starts an exercise; the first Bewegung exercise of a lesson without an entry shows the card first.
 * @param {number} index
 * @param {boolean} [skipIntro]
 */
function startExercise(index, skipIntro = false) {
  const exercise = EXERCISES[index];
  if (!skipIntro && LESSON_BY_ID[exercise.lessonId].intro && index === firstMoveIndex(exercise.lessonId)
    && !(exercise.id in progress.exercises)) {
    showPlanet(planetOf(exercise));
    openIntro(exercise.lessonId);
    return;
  }
  current = { kind: 'course', index };
  worldIndex = exercise.worldIndex;
  planetId = planetOf(exercise);
  const move = exercise.kind === 'move';
  openExercise(generateExercise(index, Math.random), exerciseTitle(exercise), move ? moveHint(exercise.keys[0]) : '');
  if (move) startDemo();
}

/** Exercise of the current practice targets; none left → overview (decisions 0026, 0059). */
function startAdaptive() {
  const targets = weakTargets();
  if (targets.length === 0) {
    showOverview();
    return;
  }
  current = { kind: 'adaptive', targets };
  openExercise(generateTargetExercise(targets, doneIndex(progress), Math.random), `Schwachstellen · ${targets.map(targetChip).join(' ')}`, '');
}

/**
 * Shows the exercise screen for a text; a stage hint also shows „Zeig's mir“.
 * @param {string} text
 * @param {string} title
 * @param {string} stageHintText
 */
function openExercise(text, title, stageHintText) {
  session = createSession(text);
  combo = comboOf('', []);
  byId('nudge').hidden = true;
  byId('exercise-title').textContent = title;
  const stageHint = byId('stage-hint');
  stageHint.textContent = stageHintText;
  stageHint.hidden = !stageHintText;
  byId('show-me').hidden = !stageHintText;
  textElement.classList.toggle('knowledge', current.kind === 'knowledge');
  renderKeyboard(keyboardElement, keysOfText(session.text));
  const back = current.kind === 'course' ? `← ${planetName(planetId)}` : current.kind === 'knowledge' ? 'Wissenstexte' : '← Sternenkarte';
  byId('exercise-back').textContent = back;
  byId('result-back').textContent = back;
  stopDemo();
  renderExercise();
  showScreen('exercise');
}

/** Back from an exercise or its result: course runs to their planet, Wissenstexte to their choice, adaptive runs to the star map. */
function leaveRun() {
  if (current.kind === 'course') showPlanet(planetId);
  else if (current.kind === 'knowledge') showKnowledge();
  else showOverview();
}

/** Vormachen: the ghost fingers type the next 4–6 characters; the cursor stays (decision 0028). */
function startDemo() {
  stopDemo();
  const controller = new AbortController();
  demo = controller;
  document.body.dataset.demo = 'running';
  const from = session.position;
  const steps = demoSteps(session.text, from, demoLength(session.text.slice(from)));
  ghosts.play(steps, controller.signal, (index) => {
    for (const element of textElement.querySelectorAll('.char')) element.classList.remove('demo');
    textElement.children[from + index]?.classList.add('demo');
    highlightKey(keyboardElement, steps[index].presses.map((press) => press.key));
  }).then(() => { if (demo === controller) stopDemo(); });
}

function stopDemo() {
  if (!demo) return;
  demo.abort();
  demo = null;
  ghosts.stop();
  delete document.body.dataset.demo;
  renderExercise();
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
  renderCombo();
  const next = session.done ? undefined : session.text[session.position];
  highlightKey(keyboardElement, next === undefined ? [] : keysForChar(next));
  hintElement.textContent = next === undefined ? '' : keyHint(next);
}

/** Multiplier ring, run points and the stars still reachable (decision 0062). */
function renderCombo() {
  combo = comboOf(session.text, session.strokes);
  byId('combo-ring').setAttribute('stroke-dashoffset', String(Math.round(100 * (1 - combo.fill))));
  byId('combo-text').textContent = `×${combo.multiplier}`;
  byId('combo').setAttribute('aria-label', `Multiplikator ×${combo.multiplier}`);
  byId('run-points').textContent = `${formatCount(combo.points)} Punkte`;
  const starsLeft = byId('stars-left');
  const stars = current.kind === 'course' && session.errorCount > 0 ? reachableStars(session.text.length, session.errorCount) : 0;
  starsLeft.hidden = stars === 0;
  const mark = document.createElement('b');
  mark.textContent = '★'.repeat(stars);
  starsLeft.replaceChildren('Noch ', mark, ' möglich');
}

function finishExercise() {
  const score = scoreSession(session);
  const badgesBefore = earnedBadgeIds(progress);
  const bestPointsBefore = current.kind === 'course' ? progress.exercises[EXERCISES[current.index].id]?.bestPoints ?? 0 : 0;
  /** @type {import('./result-view.js').RunPoints} */
  const runPoints = {
    points: combo.points,
    record: bestPointsBefore > 0 && combo.points > bestPointsBefore,
    bestRun: session.errorCount > 0 && combo.bestRun >= PRAISED_RUN ? combo.bestRun : null,
  };
  /** @type {ReturnType<typeof resultPraise>|null} */ let praise = null;
  let newlyCollected = false;
  if (current.kind === 'course') {
    const exerciseId = EXERCISES[current.index].id;
    praise = resultPraise(progress.exercises[exerciseId], { ...score, errorCount: session.errorCount });
    const before = progress;
    progress = recordResult(progress, exerciseId, { ...score, textLength: session.text.length, errorCount: session.errorCount, points: combo.points });
    flight = { ...flight, ...newlyOpened(before, progress) };
  } else {
    // Adaptive runs and Wissenstexte add only keystrokes and key statistics (decisions 0026, 0049).
    progress = recordPractice(progress, session.text.length);
    if (current.kind === 'knowledge' && score.accuracy >= UNLOCK_ACCURACY) {
      const recorded = recordKnowledge(progress, current.id);
      progress = recorded.progress;
      newlyCollected = recorded.isNew;
    }
  }
  progress = recordKeyStats(progress, session.text, session.errorPositions, session.strokes);
  progress = recordPoints(progress, combo.points, session.errorCount > 0);
  storeProgress();
  byId('nudge').hidden = true;
  const newBadges = earnedBadgeIds(progress).filter((id) => !badgesBefore.includes(id));
  const now = performance.now();
  const showBreak = breakDue(breakTimer, now);
  if (showBreak) breakTimer = createBreakTimer(now);
  renderResult(score, current, progress, praise, newBadges, showBreak, newlyCollected, runPoints);
  playTone(score.accuracy >= UNLOCK_ACCURACY ? 'pass' : 'fail');
  showScreen('result');
}

/** Tile „Meteoritenschauer“: shown once world 1 is done and keys are learned, with the record if there is one (decision 0040). */
function renderGameTile() {
  const tile = byId('game-tile');
  tile.hidden = !worldUnlocked(progress, 1) || practiceChars(progress).size === 0;
  const record = progress.games.meteor?.record;
  const title = document.createElement('span');
  title.className = 'tile-title';
  title.textContent = '☄️ Meteoritenschauer';
  const line = document.createElement('span');
  line.className = 'game-record';
  line.textContent = record === undefined ? '' : `Rekord ${record}`;
  tile.replaceChildren(title, ...(record === undefined ? [] : [line]));
}

/** Tile „Raketenrennen“: shown once world 4 is done, with the record time if there is one (decision 0052). */
function renderRaceTile() {
  const tile = byId('race-tile');
  tile.hidden = !worldUnlocked(progress, 4);
  const record = progress.games.race?.record;
  const title = document.createElement('span');
  title.className = 'tile-title';
  title.textContent = '🚀 Raketenrennen';
  const line = document.createElement('span');
  line.className = 'game-record';
  line.textContent = record === undefined ? '' : `Rekord ${formatRaceTime(record)}`;
  tile.replaceChildren(title, ...(record === undefined ? [] : [line]));
}

/** Tile „Wissenstexte“: shown once the course is complete (decision 0049). */
function renderKnowledgeTile() {
  const tile = byId('knowledge-tile');
  tile.hidden = !earnedBadgeIds(progress).includes('course');
  const title = document.createElement('span');
  title.className = 'tile-title';
  title.textContent = '📚 Wissenstexte';
  const line = document.createElement('span');
  line.className = 'knowledge-count';
  line.textContent = tileCountText(progress);
  tile.replaceChildren(title, line);
}

/** Choice screen of the Wissenstexte. */
function showKnowledge() {
  renderChoice(progress, { onBack: showOverview, onCollection: showCollection, onText: startKnowledge });
  showScreen('knowledge');
}

/** Collection „Das weiß ich jetzt“. */
function showCollection() {
  renderCollection(progress, { onBack: showKnowledge, onRead: showReading });
  showScreen('collection');
}

/** Reading view of a collected text. @param {string} id */
function showReading(id) {
  renderReading(id, { onBack: showCollection, onType: () => startKnowledge(id) });
  showScreen('reading');
}

/** Types a Wissenstext: no stage hint, no „Zeig's mir“ (decision 0049). @param {string} id */
function startKnowledge(id) {
  current = { kind: 'knowledge', id };
  const text = KNOWLEDGE_BY_ID[id];
  openExercise(text.text, `📚 ${text.title}`, '');
}

const game = mountMeteorGame({
  scene: byId('game-scene'),
  keyboard: byId('game-keyboard'),
  hint: byId('game-hint'),
  again: byId('game-again'),
  resume: byId('game-resume'),
  leave: byId('game-leave'),
  onEnd: finishGame,
});

function startGame() {
  const chars = practiceChars(progress);
  showScreen('game');
  game.start(gameWords(progress), new Set([...chars].flatMap((char) => keysForChar(char))));
}

/** Round end: keystrokes, key statistics and record are saved now, never during play (plan M9). @param {import('./meteor-game.js').GameState} state */
function finishGame(state) {
  const { text, errors } = destroyedText(state);
  progress = recordPractice(progress, state.correct);
  if (text) progress = recordKeyStats(progress, text, errors);
  const recorded = recordGameRecord(progress, 'meteor', state.points);
  progress = recorded.progress;
  storeProgress();
  const now = performance.now();
  const showBreak = breakDue(breakTimer, now);
  if (showBreak) breakTimer = createBreakTimer(now);
  game.showEnd({ points: state.points, previous: recorded.previous, record: progress.games.meteor?.record ?? 0, showBreak });
  playTone('pass');
}

/** Keys on the game screen: play, pause (Escape) and round end (decision 0040). @param {KeyboardEvent} event */
function gameKey(event) {
  const phase = game.phase();
  if (event.key === 'Escape') {
    if (phase === 'playing') game.pause();
    else showOverview();
    return;
  }
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if (phase === 'over') {
    if (event.key === 'Enter') startGame();
    return;
  }
  if (phase === 'paused') {
    if (event.key === 'Enter' || /^\p{L}$/u.test(event.key)) {
      event.preventDefault();
      game.resume();
    }
    return;
  }
  if (event.key !== 'Shift' && event.key.length !== 1) return;
  if (event.key === ' ' && document.activeElement instanceof HTMLButtonElement) return;
  event.preventDefault();
  game.key(event.key);
}

const race = mountRaceGame({
  scene: byId('race-scene'),
  keyboard: byId('race-keyboard'),
  hint: byId('race-hint'),
  again: byId('race-again'),
  resume: byId('race-resume'),
  leave: byId('race-leave'),
  onEnd: finishRace,
});

function startRace() {
  const chars = practiceChars(progress);
  showScreen('race');
  race.start(raceText(gameWords(progress), Math.random), progress.games.race?.ghost ?? [],
    new Set([...chars].flatMap((char) => keysForChar(char))));
}

/** Finish: keystrokes, key statistics, record and ghost are saved now, never during the race (plan M13). @param {import('./race-game.js').RaceState} state */
function finishRace(state) {
  const ms = /** @type {number} */ (state.times.at(-1));
  progress = recordPractice(progress, state.text.length);
  progress = recordKeyStats(progress, state.text, state.errors);
  const recorded = recordRaceTime(progress, ms, state.times);
  progress = recorded.progress;
  storeProgress();
  const now = performance.now();
  const showBreak = breakDue(breakTimer, now);
  if (showBreak) breakTimer = createBreakTimer(now);
  race.showEnd({ ms, previous: recorded.previous, record: progress.games.race?.record ?? ms, showBreak });
  playTone('pass');
}

/** Keys on the race screen: race, pause (Escape) and finish (decision 0052). @param {KeyboardEvent} event */
function raceKey(event) {
  const phase = race.phase();
  if (event.key === 'Escape') {
    if (phase === 'countdown' || phase === 'racing') race.pause();
    else showOverview();
    return;
  }
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if (phase === 'finished') {
    if (event.key === 'Enter') startRace();
    return;
  }
  if (phase === 'paused') {
    if (event.key === 'Enter' || /^\p{L}$/u.test(event.key)) {
      event.preventDefault();
      race.resume();
    }
    return;
  }
  if (event.key.length !== 1) return;
  if (event.key === ' ' && document.activeElement instanceof HTMLButtonElement) return;
  event.preventDefault();
  race.key(event.key);
}

/** Leaving the tab or the window pauses a running game. */
function pauseGame() {
  if (screen() === 'game') game.pause();
  if (screen() === 'race') race.pause();
}
document.addEventListener('visibilitychange', () => { if (document.hidden) pauseGame(); });
window.addEventListener('blur', pauseGame);

const keyboardHint = byId('keyboard-hint');
keyboardHint.hidden = matchMedia('(any-pointer: fine)').matches;

document.addEventListener('keydown', (event) => {
  keyboardHint.hidden = true;
  breakTimer = noteActivity(breakTimer, performance.now());
  if (document.querySelector('dialog[open]')) return;
  if (!welcomeElement.hidden) {
    if (event.key === 'Enter') {
      event.preventDefault();
      openPosture(true);
    }
    return;
  }
  if (!postureElement.hidden) {
    if (event.key === 'Enter') closePosture();
    return;
  }
  if (screen() === 'game') {
    gameKey(event);
    return;
  }
  if (screen() === 'race') {
    raceKey(event);
    return;
  }
  if (event.key === 'Escape' && screen() === 'keys' && closeKeyPopup()) return;
  if (event.key === 'Escape' && screen() !== 'lessons') {
    if (screen() === 'exercise' || screen() === 'result') leaveRun();
    else if (screen() === 'planet') leavePlanet();
    else if (screen() === 'collection') showKnowledge();
    else if (screen() === 'reading') showCollection();
    else showOverview();
    return;
  }
  if (screen() !== 'exercise') return;
  if (event.ctrlKey || event.metaKey || event.altKey || event.key.length !== 1) return;
  if (event.key === ' ' && document.activeElement instanceof HTMLButtonElement) return;
  event.preventDefault();
  stopDemo();
  const step = pressKey(session, event.key, event.timeStamp);
  session = step.session;
  const raisesBefore = combo.raises;
  if (!step.correct) playTone('error');
  renderExercise();
  if (!step.correct && session.errorCount === 1) byId('nudge').hidden = false;
  if (combo.raises > raisesBefore) {
    playTone('combo');
    byId('nudge').hidden = true;
  }
  if (session.done) finishExercise();
});

byId('exercise-back').addEventListener('click', leaveRun);
byId('show-me').addEventListener('click', () => {
  blurActive();
  startDemo();
});
byId('result-back').addEventListener('click', leaveRun);
byId('result-again').addEventListener('click', () => {
  if (current.kind === 'course') startExercise(current.index);
  else if (current.kind === 'knowledge') startKnowledge(current.id);
  else startAdaptive();
});
byId('result-next').addEventListener('click', () => {
  if (current.kind === 'course') startExercise(current.index + 1);
  else if (current.kind === 'knowledge') startKnowledge(nextKnowledgeText(current.id, progress.knowledge).id);
});
byId('knowledge-tile').addEventListener('click', showKnowledge);
byId('adaptive-tile').addEventListener('click', startAdaptive);
byId('game-tile').addEventListener('click', startGame);
byId('game-again').addEventListener('click', startGame);
byId('game-resume').addEventListener('click', () => {
  blurActive();
  game.resume();
});
byId('game-back').addEventListener('click', showOverview);
byId('race-tile').addEventListener('click', startRace);
byId('race-again').addEventListener('click', startRace);
byId('race-resume').addEventListener('click', () => {
  blurActive();
  race.resume();
});
byId('race-back').addEventListener('click', showOverview);
byId('race-leave').addEventListener('click', showOverview);
byId('game-leave').addEventListener('click', showOverview);
byId('world-back').addEventListener('click', showOverview);
byId('planet-back').addEventListener('click', leavePlanet);
byId('intro-start').addEventListener('click', () => {
  introDialog.close();
  startExercise(firstMoveIndex(introLessonId), true);
});
byId('intro-close').addEventListener('click', () => introDialog.close());
byId('badges-back').addEventListener('click', showOverview);
byId('keys-back').addEventListener('click', showOverview);
byId('keys-open').addEventListener('click', () => {
  renderDiagnosis(byId('keys-content'), progress, weakTargets(), startAdaptive);
  showScreen('keys');
});
byId('badges-open').addEventListener('click', () => {
  renderBadges(byId('badge-grid'), byId('badges-total'), progress);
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
  pauseGame();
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
  storeProgress();
  resetDialog.close();
  settingsDialog.close();
  showOverview();
});
initSaveState(() => progress, (imported) => {
  progress = imported;
  storeProgress();
  if (screen() === 'lessons') showOverview();
  if (screen() === 'world') showWorld(worldIndex);
  if (screen() === 'planet') showPlanet(planetId);
  if (screen() === 'knowledge') showKnowledge();
  if (screen() === 'collection') showCollection();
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
  savePostureSeen();
}

/** Shows the posture hint; as step 2 after the welcome page it gets „Zurück“ and step dots (0061). */
function openPosture(fromWelcome = false) {
  pauseGame();
  welcomeElement.hidden = true;
  postureElement.hidden = false;
  byId('posture-back').hidden = !fromWelcome;
  byId('posture-dots').hidden = !fromWelcome;
  document.body.classList.add('show-posture');
  byId('posture-start').focus();
}

/** Welcome page: step 1 at the first start, before the posture hint (0061). */
function openWelcome() {
  postureElement.hidden = true;
  welcomeElement.hidden = false;
  document.body.classList.add('show-posture');
  byId('welcome-next').focus();
}

byId('welcome-next').addEventListener('click', () => openPosture(true));
byId('posture-back').addEventListener('click', openWelcome);
byId('posture-start').addEventListener('click', closePosture);
byId('posture-open').addEventListener('click', (event) => {
  openPosture();
  /** @type {HTMLElement} */ (event.currentTarget).blur();
});

renderPointsTotal();
if (!loadPostureSeen()) openWelcome();
showOverview();

if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js');
