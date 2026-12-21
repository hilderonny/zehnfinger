// Scene, animation loop and input of the game „Meteoritenschauer“ (DOM; rules in meteor-game.js, look: plans/M9-mockups/).
import { correctPercent, newGame, step, typeKey } from './meteor-game.js';
import { createRandom } from './text-generator.js';
import { keysForChar } from './layout.js';
import { highlightKey, renderKeyboard } from './keyboard-view.js';
import { playTone } from './audio.js';

const SVG = 'http://www.w3.org/2000/svg';
const W = 1000;
const H = 440;
/** Scene position of a meteor's word pill: y 0 → TOP, y 1 → TOP + FALL (the shield line); x drifts by DRIFT while falling. */
const TOP = 40;
const FALL = 262;
const DRIFT = 120;
const CANNON = { x: 500, y: H - 103 };
const MAX_FRAME = 0.1;
const EFFECT_MS = 600;

/** @typedef {'idle'|'playing'|'paused'|'over'} Phase */
/** @typedef {{points: number, previous: number|null, record: number, showBreak: boolean}} RoundEnd */
/** @typedef {import('./meteor-game.js').Meteor} Meteor */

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

/** Fixed parts: starfield, ground, shield line and cannon. Built from constants only. */
function staticScene() {
  const random = createRandom(11);
  let stars = '';
  for (let i = 0; i < 90; i += 1) {
    stars += `<circle cx="${(random() * W).toFixed(1)}" cy="${(random() * (H - 60)).toFixed(1)}" r="${(random() * 1.4 + 0.4).toFixed(2)}" `
      + `fill="#fff" opacity="${(0.35 + random() * 0.6).toFixed(2)}"/>`;
  }
  return `<defs><linearGradient id="meteor-tail" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#ffb347"/>`
    + `<stop offset="1" stop-color="#ffb347" stop-opacity="0"/></linearGradient>`
    + `<linearGradient id="meteor-ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b2a63"/>`
    + `<stop offset="1" stop-color="#1a1233"/></linearGradient></defs>${stars}`
    + `<path d="M0 ${H - 40} Q250 ${H - 70} 500 ${H - 50} T1000 ${H - 45} V${H} H0Z" fill="url(#meteor-ground)"/>`
    + `<path class="game-shield" d="M0 ${H - 95} Q500 ${H - 190} 1000 ${H - 95}"/>`
    + `<g class="game-cannon" transform="translate(500 ${H - 55})"><rect x="-34" y="-18" width="68" height="26" rx="8" fill="#e8eef6"/>`
    + `<rect x="-6" y="-48" width="12" height="34" rx="4" fill="#cfd9e6"/><circle cx="0" cy="-6" r="7" fill="#5CB8E0"/></g>`;
}

/** @param {Meteor} meteor */
const position = (meteor) => ({ x: meteor.x + DRIFT * (0.5 - meteor.y), y: TOP + meteor.y * FALL });

/** A meteor: tail, rock and word pill around (0, 0) = top centre of the pill. @param {Meteor} meteor */
function meteorElement(meteor) {
  const group = svg('g', {}, 'meteor');
  group.dataset.word = meteor.word;
  const width = meteor.word.length * 15 + 34;
  const text = svg('text', { x: 0, y: 26 }, 'meteor-word');
  text.append(svg('tspan', {}, 'typed'), svg('tspan'));
  group.append(
    svg('path', { d: 'M0 -22 L50 -132', stroke: 'url(#meteor-tail)', 'stroke-width': 16, 'stroke-linecap': 'round', opacity: 0.7 }),
    svg('circle', { cx: 0, cy: -22, r: 20, fill: '#7a5a48', stroke: '#a07c62', 'stroke-width': 3 }),
    svg('circle', { cx: -6, cy: -26, r: 5, fill: '#5f4535' }),
    svg('circle', { cx: 6, cy: -16, r: 3.5, fill: '#5f4535' }),
    svg('rect', { x: -width / 2, y: 0, width, height: 36, rx: 18 }, 'meteor-pill'),
    text,
  );
  return group;
}

/**
 * Mounts the game into its screen.
 * @param {{scene: HTMLElement, keyboard: HTMLElement, hint: HTMLElement, again: HTMLElement, resume: HTMLElement, leave: HTMLElement,
 *   onEnd: (state: import('./meteor-game.js').GameState) => void}} parts
 */
export function mountMeteorGame({ scene, keyboard, hint, again, resume, leave, onEnd }) {
  const sky = svg('svg', { viewBox: `0 0 ${W} ${H}` }, 'game-sky');
  sky.innerHTML = staticScene();
  const meteorLayer = svg('g');
  const effectLayer = svg('g');
  const points = svg('tspan', {}, 'game-points');
  const wave = svg('text', { x: W / 2, y: 40, 'text-anchor': 'middle' }, 'game-hud');
  const shield = svg('text', { x: W - 24, y: 40, 'text-anchor': 'end' }, 'game-hud');
  const diamonds = [0, 1, 2].map(() => svg('tspan', {}, 'game-diamond'));
  shield.append('Schutzschild ', ...diamonds);
  const pointsText = svg('text', { x: 24, y: 40 }, 'game-hud');
  pointsText.append('Punkte ', points);
  const banner = svg('text', { x: W / 2, y: 190, 'text-anchor': 'middle' }, 'game-banner');
  sky.append(meteorLayer, effectLayer, pointsText, wave, shield, banner);
  const panel = html('div', 'game-panel', '');
  scene.replaceChildren(sky, panel);
  const shieldLine = /** @type {SVGElement} */ (sky.querySelector('.game-shield'));
  const cannon = /** @type {SVGElement} */ (sky.querySelector('.game-cannon'));

  let state = newGame([]);
  /** @type {Phase} */ let phase = 'idle';
  /** @type {Map<number, SVGElement>} */ const elements = new Map();
  let frame = 0;
  /** @type {number|null} */ let last = null;

  /** Restarts a short CSS animation class. @param {Element} element @param {string} className */
  function flash(element, className) {
    element.classList.remove(className);
    element.getBoundingClientRect();
    element.classList.add(className);
  }

  /** A short-lived effect element. @param {SVGElement} element */
  function effect(element) {
    effectLayer.append(element);
    setTimeout(() => element.remove(), EFFECT_MS);
  }

  /** Laser from the cannon, burst and points at a destroyed meteor. @param {Meteor} meteor */
  function destroy(meteor) {
    const { x, y } = position(meteor);
    effect(svg('line', { x1: CANNON.x, y1: CANNON.y, x2: x, y2: y - 22 }, 'game-laser'));
    effect(svg('circle', { cx: x, cy: y - 22, r: 26 }, 'game-burst'));
    const gain = svg('text', { x, y: y - 50, 'text-anchor': 'middle' }, 'game-gain');
    gain.textContent = `+${meteor.word.length * 10}`;
    effect(gain);
  }

  /** @param {Meteor} meteor */
  function groundHit(meteor) {
    const { x } = position(meteor);
    effect(svg('circle', { cx: x, cy: TOP + FALL, r: 30 }, 'game-burst hit'));
    flash(shieldLine, 'hit');
  }

  function render() {
    for (const [id, element] of elements) {
      if (state.meteors.some((meteor) => meteor.id === id)) continue;
      element.remove();
      elements.delete(id);
    }
    for (const meteor of state.meteors) {
      const element = elements.get(meteor.id) ?? meteorElement(meteor);
      if (!element.isConnected) {
        elements.set(meteor.id, element);
        meteorLayer.append(element);
      }
      const { x, y } = position(meteor);
      element.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      element.classList.toggle('target', meteor.id === state.target);
      if (element.dataset.typed !== String(meteor.typed)) {
        element.dataset.typed = String(meteor.typed);
        const [typed, rest] = element.querySelectorAll('tspan');
        typed.textContent = meteor.word.slice(0, meteor.typed);
        rest.textContent = meteor.word.slice(meteor.typed);
      }
    }
    points.textContent = String(state.points);
    wave.textContent = `Welle ${state.wave}`;
    diamonds.forEach((diamond, index) => {
      diamond.textContent = '◆';
      diamond.classList.toggle('off', index >= state.shield);
    });
    banner.textContent = state.pauseIn > 0 && phase === 'playing' ? `Welle ${state.wave}` : '';
    const target = state.meteors.find((meteor) => meteor.id === state.target);
    const next = phase === 'playing' && target ? target.word[target.typed] : undefined;
    highlightKey(keyboard, next === undefined ? [] : keysForChar(next));
  }

  /** @param {Phase} next */
  function setPhase(next) {
    phase = next;
    scene.dataset.phase = next;
    hint.hidden = next !== 'playing';
    again.hidden = next !== 'over';
    resume.hidden = next !== 'paused';
    leave.hidden = next === 'playing';
    panel.hidden = next !== 'paused' && next !== 'over';
  }

  /** @param {number} time */
  function tick(time) {
    if (phase !== 'playing') return;
    const seconds = last === null ? 0 : Math.min(MAX_FRAME, (time - last) / 1000);
    last = time;
    const result = step(state, seconds, Math.random);
    state = result.state;
    for (const event of result.events) if (event.type === 'hit') groundHit(event.meteor);
    if (state.over) {
      setPhase('over');
      render();
      onEnd(state);
      return;
    }
    render();
    frame = requestAnimationFrame(tick);
  }

  function run() {
    last = null;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(tick);
  }

  return {
    /** @returns {Phase} */
    phase: () => phase,

    /** New round. @param {string[]} words @param {Set<string>} keys keys to colour on the keyboard */
    start(words, keys) {
      state = newGame(words);
      renderKeyboard(keyboard, keys);
      effectLayer.replaceChildren();
      setPhase('playing');
      render();
      run();
    },

    /** One typed character during play; Shift alone is passed as 'Shift' and counts as wrong. @param {string} char */
    key(char) {
      if (phase !== 'playing') return;
      const result = typeKey(state, char);
      state = result.state;
      if (result.event === 'wrong') {
        playTone('error');
        const element = result.meteor && elements.get(result.meteor.id);
        flash(element ?? cannon, 'flash');
      }
      if (result.event === 'destroyed' && result.meteor) destroy(result.meteor);
      render();
    },

    pause() {
      if (phase !== 'playing') return;
      cancelAnimationFrame(frame);
      panel.replaceChildren(html('p', 'game-panel-big', 'Pause'),
        html('p', 'game-panel-small', 'Tippe einen Buchstaben oder Enter, um weiterzuspielen · Esc: zurück zur Sternenkarte'));
      setPhase('paused');
      render();
    },

    resume() {
      if (phase !== 'paused') return;
      setPhase('playing');
      render();
      run();
    },

    /** Ends without a result (leaving the screen). */
    stop() {
      cancelAnimationFrame(frame);
      setPhase('idle');
    },

    /** Round-end panel. @param {RoundEnd} end */
    showEnd({ points: total, previous, record, showBreak }) {
      const isNew = total > (previous ?? 0);
      const recordLine = html('p', `game-panel-record${isNew ? ' new' : ''}`,
        isNew ? (previous === null ? 'Neuer Rekord!' : `Neuer Rekord! (vorher ${previous})`) : `Rekord ${record}`);
      const stats = `${state.destroyed.length} ${state.destroyed.length === 1 ? 'Wort' : 'Wörter'} · Welle ${state.wave} · ${correctPercent(state)} % richtig`;
      /** @type {HTMLElement[]} */ const lines = [
        html('p', 'game-panel-title', 'Der Schutzschild ist leer!'),
        html('p', 'game-panel-big', `${total} Punkte`),
        recordLine,
        html('p', 'game-panel-small', stats),
      ];
      if (showBreak) {
        const box = /** @type {HTMLElement} */ (/** @type {HTMLElement} */ (document.getElementById('result-break')).cloneNode(true));
        box.removeAttribute('id');
        box.hidden = false;
        lines.push(box);
      }
      lines.push(html('p', 'game-panel-small', 'Enter: neue Runde · Esc: zurück zur Sternenkarte'));
      panel.replaceChildren(...lines);
    },
  };
}
