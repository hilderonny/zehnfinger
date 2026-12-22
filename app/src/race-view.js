// Scene, clock and input of the game „Raketenrennen“ (DOM; rules in race-game.js, look: plans/M13-mockups/).
import { RACE_LENGTH, formatRaceTime, ghostIndex, newRace, raceStats, typeKey } from './race-game.js';
import { createRandom } from './text-generator.js';
import { keysForChar } from './layout.js';
import { highlightKey, renderKeyboard } from './keyboard-view.js';
import { playTone } from './audio.js';

const SVG = 'http://www.w3.org/2000/svg';
const W = 1000;
const H = 440;
/** Start and finish line x, lane y of the ghost („Rekord“) and the own rocket („Du“). */
const X0 = 90;
const X1 = 900;
const GHOST_Y = 170;
const OWN_Y = 275;
const COUNT_MS = 1000;
const COUNTDOWN = ['3', '2', '1'];
const GO_MS = 500;
/** Characters of the text pill shown before and after the cursor. */
const BEFORE = 16;
const AFTER = 28;

/** @typedef {'idle'|'countdown'|'racing'|'paused'|'finished'} Phase */
/** @typedef {import('./race-game.js').RaceState} RaceState */
/** @typedef {{ms: number, previous: number|null, record: number, showBreak: boolean}} RaceEnd */

/** @param {string} name @param {Record<string, string|number>} [attributes] @param {string} [className] */
function svg(name, attributes = {}, className = '') {
  const element = document.createElementNS(SVG, name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value));
  if (className) element.setAttribute('class', className);
  return element;
}

/** @param {string} tag @param {string} className @param {string} text */
function html(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
}

/** Fixed parts: starfield, lanes, start, chequered finish, planet, lane labels. Built from constants only. */
function staticScene() {
  const random = createRandom(7);
  let parts = '';
  for (let i = 0; i < 110; i += 1) {
    parts += `<circle cx="${(random() * W).toFixed(1)}" cy="${(random() * H).toFixed(1)}" r="${(random() * 1.4 + 0.4).toFixed(2)}" `
      + `fill="currentColor" opacity="${(0.25 + random() * 0.55).toFixed(2)}"/>`;
  }
  for (const y of [GHOST_Y, OWN_Y]) parts += `<line class="race-lane" x1="${X0}" y1="${y}" x2="${X1}" y2="${y}"/>`;
  parts += `<line x1="${X0}" y1="120" x2="${X0}" y2="325" stroke="currentColor" stroke-opacity=".5" stroke-width="3"/>`
    + `<text x="${X0}" y="348" text-anchor="middle" class="race-label">Start</text>`;
  for (let k = 0; k < 13; k += 1) {
    for (const column of [0, 1]) {
      const white = (k + column) % 2 === 1;
      parts += `<rect x="${X1 - 8 + column * 8}" y="${120 + k * 16}" width="8" height="16" fill="${white ? '#fff' : '#1a1233'}" opacity=".85"/>`;
    }
  }
  parts += `<circle cx="${X1 + 70}" cy="222" r="58" fill="#7c5cc4"/>`
    + `<path d="M${X1 + 12} 236 Q${X1 + 70} 196 ${X1 + 128} 212" stroke="#c9b6f5" stroke-width="6" fill="none" opacity=".7"/>`
    + `<circle cx="${X1 + 52}" cy="198" r="9" fill="#5e44a0"/>`
    + `<text x="${X0 - 70}" y="${GHOST_Y + 7}" class="race-label" opacity=".6">Rekord</text>`
    + `<text x="${X0 - 70}" y="${OWN_Y + 7}" class="race-label" font-weight="700">Du</text>`;
  return parts;
}

/** A rocket pointing right around (0, 0); the ghost is a dashed outline. @param {boolean} ghost */
function rocketElement(ghost) {
  const group = svg('g', {}, ghost ? 'race-rocket ghost' : 'race-rocket');
  group.innerHTML = ghost
    ? '<path d="M-38 -14 H18 Q46 -14 56 0 Q46 14 18 14 H-38Z" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="6 5"/>'
      + '<circle cx="14" cy="0" r="7" fill="none" stroke="currentColor" stroke-width="2.5"/>'
      + '<path d="M-30 -14 L-44 -28 L-20 -14Z M-30 14 L-44 28 L-20 14Z" fill="none" stroke="currentColor" stroke-width="2"/>'
    : '<path d="M-38 0 L-80 -9 L-72 0 L-80 9Z" fill="#ffb347"/><path d="M-38 0 L-62 -5 L-58 0 L-62 5Z" fill="#fff2c4"/>'
      + '<path class="race-body" d="M-38 -14 H18 Q46 -14 56 0 Q46 14 18 14 H-38Z" fill="#e8eef6" stroke="#9fb3cc" stroke-width="3"/>'
      + '<circle cx="14" cy="0" r="7" fill="#5CB8E0" stroke="#2a6f90" stroke-width="2.5"/>'
      + '<path d="M-30 -14 L-44 -28 L-20 -14Z M-30 14 L-44 28 L-20 14Z" fill="#e0675a"/>';
  return group;
}

/** Track x of a rocket that has typed `count` characters. @param {number} count */
const trackX = (count) => X0 + ((X1 - X0) * count) / RACE_LENGTH;

/**
 * Mounts the race into its screen.
 * @param {{scene: HTMLElement, keyboard: HTMLElement, hint: HTMLElement, again: HTMLElement, resume: HTMLElement, leave: HTMLElement,
 *   onEnd: (state: RaceState) => void}} parts
 */
export function mountRaceGame({ scene, keyboard, hint, again, resume, leave, onEnd }) {
  const sky = svg('svg', { viewBox: `0 0 ${W} ${H}` }, 'game-sky race-sky');
  sky.innerHTML = staticScene();
  const trail = svg('line', { x1: X0, y1: OWN_Y, x2: X0, y2: OWN_Y }, 'race-trail');
  const ghost = rocketElement(true);
  const own = rocketElement(false);
  const ahead = svg('text', { x: 60, y: -28 }, 'race-ahead');
  ahead.textContent = 'vorn!';
  own.append(ahead);
  const time = svg('tspan', {}, 'game-points');
  const timeText = svg('text', { x: 24, y: 44 }, 'game-hud race-hud');
  timeText.append('Zeit ', time);
  const recordText = svg('text', { x: W - 24, y: 44, 'text-anchor': 'end' }, 'game-hud race-hud');
  const countdown = svg('text', { x: W / 2, y: 250, 'text-anchor': 'middle' }, 'race-countdown');
  sky.append(trail, ghost, own, timeText, recordText, countdown);
  const pill = html('div', 'race-pill', '');
  const [before, done, next, rest, after] = ['race-more', 'race-done', 'race-next', '', 'race-more'].map((name) => html('span', name, ''));
  pill.append(before, done, next, rest, after);
  const panel = html('div', 'game-panel', '');
  scene.replaceChildren(sky, pill, panel);

  /** @type {RaceState} */ let state = newRace('');
  /** @type {number[]} */ let record = [];
  /** @type {Phase} */ let phase = 'idle';
  /** @type {'countdown'|'racing'} */ let pausedFrom = 'countdown';
  let frame = 0;
  /** Countdown start; race clock: `base` ms before the last resume plus the time since `since`. */
  let countdownStart = 0;
  let base = 0;
  let since = 0;

  const raceMs = () => (phase === 'racing' ? base + performance.now() - since : base);

  /** Restarts a short CSS animation class. @param {Element} element @param {string} className */
  function flash(element, className) {
    element.classList.remove(className);
    element.getBoundingClientRect();
    element.classList.add(className);
  }

  /** @param {SVGElement} rocket @param {number} x @param {number} y */
  const place = (rocket, x, y) => { rocket.style.transform = `translate(${x}px, ${y}px)`; };

  function renderPill() {
    const { text, typed } = state;
    let start = Math.max(0, typed - BEFORE);
    if (start > 0) {
      const space = text.indexOf(' ', start);
      if (space >= 0 && space < typed) start = space + 1;
    }
    let end = Math.min(text.length, typed + AFTER);
    if (end < text.length) {
      const space = text.lastIndexOf(' ', end);
      if (space > typed) end = space;
    }
    before.textContent = start > 0 ? '… ' : '';
    done.textContent = text.slice(start, typed);
    next.textContent = text.slice(typed, typed + 1);
    rest.textContent = text.slice(typed + 1, end);
    after.textContent = end < text.length ? ' …' : '';
  }

  function render() {
    const ms = raceMs();
    const ghostAt = record.length > 0 ? ghostIndex(record, ms) : 0;
    place(own, trackX(state.typed), OWN_Y);
    place(ghost, trackX(ghostAt), GHOST_Y);
    ghost.style.display = record.length > 0 ? '' : 'none';
    trail.setAttribute('x2', String(trackX(state.typed)));
    ahead.style.display = record.length > 0 && phase === 'racing' && state.typed > ghostAt ? '' : 'none';
    time.textContent = formatRaceTime(ms);
    recordText.textContent = `Rekord ${record.length > 0 ? formatRaceTime(/** @type {number} */ (record.at(-1))) : '–'}`;
    if (phase === 'countdown') countdown.textContent = COUNTDOWN[Math.min(2, Math.floor((performance.now() - countdownStart) / COUNT_MS))];
    else countdown.textContent = phase === 'racing' && ms < GO_MS ? 'Los!' : '';
    renderPill();
    const nextChar = phase === 'racing' ? state.text[state.typed] : undefined;
    highlightKey(keyboard, nextChar === undefined ? [] : keysForChar(nextChar));
  }

  /** @param {Phase} value */
  function setPhase(value) {
    phase = value;
    scene.dataset.phase = value;
    hint.hidden = value !== 'countdown' && value !== 'racing';
    hint.textContent = value === 'countdown' ? 'Gleich geht es los …' : 'Tippe den Text. Jedes richtige Zeichen bringt deine Rakete weiter.';
    again.hidden = value !== 'finished';
    resume.hidden = value !== 'paused';
    leave.hidden = value !== 'paused' && value !== 'finished';
    panel.hidden = value !== 'paused' && value !== 'finished';
  }

  function tick() {
    if (phase === 'countdown' && performance.now() - countdownStart >= COUNTDOWN.length * COUNT_MS) {
      base = 0;
      since = countdownStart + COUNTDOWN.length * COUNT_MS;
      setPhase('racing');
    }
    if (phase !== 'countdown' && phase !== 'racing') return;
    render();
    frame = requestAnimationFrame(tick);
  }

  function startCountdown() {
    countdownStart = performance.now();
    base = 0;
    setPhase('countdown');
    render();
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(tick);
  }

  return {
    /** @returns {Phase} */
    phase: () => phase,

    /**
     * New race with its text, the best run's ghost (empty: none) and the keys to colour.
     * @param {string} text @param {number[]} ghostTimes @param {Set<string>} keys
     */
    start(text, ghostTimes, keys) {
      state = newRace(text);
      record = ghostTimes;
      pill.dataset.text = text;
      renderKeyboard(keyboard, keys);
      startCountdown();
    },

    /** One typed character while racing; keys during the countdown are ignored. @param {string} char */
    key(char) {
      if (phase !== 'racing') return;
      const result = typeKey(state, char, raceMs());
      state = result.state;
      if (result.event === 'wrong') {
        playTone('error');
        flash(own, 'flash');
      }
      if (result.event === 'finished') {
        cancelAnimationFrame(frame);
        base = /** @type {number} */ (state.times.at(-1));
        setPhase('finished');
        render();
        onEnd(state);
        return;
      }
      render();
    },

    pause() {
      if (phase !== 'countdown' && phase !== 'racing') return;
      cancelAnimationFrame(frame);
      if (phase === 'racing') base = raceMs();
      pausedFrom = phase;
      panel.replaceChildren(html('p', 'game-panel-big', 'Pause'),
        html('p', 'game-panel-small', 'Tippe einen Buchstaben oder Enter, um weiterzufahren · Esc: zurück zur Sternenkarte'));
      setPhase('paused');
      render();
    },

    /** Continues; a race paused during the countdown starts the countdown again. */
    resume() {
      if (phase !== 'paused') return;
      if (pausedFrom === 'countdown') {
        startCountdown();
        return;
      }
      since = performance.now();
      setPhase('racing');
      render();
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(tick);
    },

    /** Ends without a result (leaving the screen). */
    stop() {
      cancelAnimationFrame(frame);
      setPhase('idle');
    },

    /** Finish panel; the HUD then shows the current record. @param {RaceEnd} end */
    showEnd({ ms, previous, record: best, showBreak }) {
      const isNew = previous === null || ms < previous;
      recordText.textContent = `Rekord ${formatRaceTime(best)}`;
      const { speed, percent } = raceStats(state);
      const recordLine = html('p', `game-panel-record${isNew ? ' new' : ''}`,
        isNew ? (previous === null ? 'Neuer Rekord!' : `Neuer Rekord! (vorher ${formatRaceTime(previous)})`) : `Rekord ${formatRaceTime(best)}`);
      /** @type {HTMLElement[]} */ const lines = [
        html('p', 'game-panel-title', 'Im Ziel!'),
        html('p', 'game-panel-big', formatRaceTime(ms)),
        recordLine,
        html('p', 'game-panel-small', `${speed} Anschläge/Min. · ${percent} % richtig`),
      ];
      if (showBreak) {
        const box = /** @type {HTMLElement} */ (/** @type {HTMLElement} */ (document.getElementById('result-break')).cloneNode(true));
        box.removeAttribute('id');
        box.hidden = false;
        lines.push(box);
      }
      lines.push(html('p', 'game-panel-small', 'Enter: neues Rennen · Esc: zurück zur Sternenkarte'));
      panel.replaceChildren(...lines);
    },
  };
}
