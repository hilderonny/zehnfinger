// Page „Statistik“ (DOM, decision 0057): weakness sentences, keyboard heat map, fingers, hard key pairs, movements, key popup.
import { renderKeyboard } from './keyboard-view.js';
import {
  FINGERS, MOVEMENTS, MOVEMENT_LABEL, average, fingerCounts, hardestPairs, heat, keyCounts, keyDetail, measure,
  movementCounts, rating, targetName, weaknessSentences,
} from './key-diagnosis.js';

/** @typedef {import('./key-diagnosis.js').Mode} Mode */

/** @type {Mode} */ let mode = 'errors';
/** @type {HTMLElement|null} */ let popup = null;

/** Heat 0..1 as a colour from green to red; lightness per theme (`--heat-l`). @param {number} t */
const heatColour = (t) => `hsl(${Math.round(130 - 125 * t)} 70% var(--heat-l))`;

/**
 * @template {keyof HTMLElementTagNameMap} K
 * @param {K} tag @param {string} [className] @param {string} [text]
 * @returns {HTMLElementTagNameMap[K]}
 */
function el(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

/** Puts `text` into `parent`, with single characters after „Statt“, „dem“, „das“ … in bold. @param {HTMLElement} parent @param {string} text */
function appendSentence(parent, text) {
  for (const part of text.split(/(\b(?:Statt|dem|das|Das|oft|bei|und|Folge) [^\s.,:]{1,2}(?=[\s.,:]|$))/u)) {
    const match = /^(\S+) ([^\s.,:]{1,2})$/u.exec(part);
    if (match) parent.append(`${match[1]} `, el('b', '', match[2]));
    else parent.append(part);
  }
}

/** Closes the key popup; true if one was open. */
export function closeKeyPopup() {
  if (!popup) return false;
  popup.remove();
  popup = null;
  document.querySelector('.keys-keyboard .key.selected')?.classList.remove('selected');
  return true;
}

/** @param {Record<string, number|null>} values finger → heat or null @returns {SVGSVGElement} */
function hands(values) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '-50 0 420 220');
  svg.setAttribute('class', 'keys-hands');
  svg.setAttribute('aria-hidden', 'true');
  /** @param {Element} parent @param {string} name @param {Record<string, string|number>} attrs */
  const add = (parent, name, attrs) => {
    const node = document.createElementNS(ns, name);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
    parent.append(node);
    return node;
  };
  const fill = (/** @type {number|null|undefined} */ t) => (t === null || t === undefined ? 'var(--surface)' : heatColour(t));
  const xs = [0, 32, 64, 96];
  const ys = [38, 14, 4, 16];
  const hs = [102, 126, 136, 124];
  for (const side of ['left', 'right']) {
    const right = side === 'right';
    const g = add(svg, 'g', { transform: `translate(${right ? 200 : 0} 0)` });
    const names = ['Pinky', 'Ring', 'Middle', 'Index'].map((n) => side + n);
    const order = right ? [3, 2, 1, 0] : [0, 1, 2, 3];
    order.forEach((o, i) => add(g, 'rect', { x: xs[i], y: ys[o], width: 26, height: hs[o], rx: 13, fill: fill(values[names[o]]), class: 'keys-finger' }));
    add(g, 'rect', { x: -4, y: 100, width: 128, height: 80, rx: 30, fill: 'var(--surface)', class: 'keys-finger' });
    add(g, 'rect', { x: right ? -26 : 104, y: 92, width: 26, height: 62, rx: 13, transform: `rotate(${right ? -40 : 40} ${right ? -13 : 117} 150)`, fill: fill(null), class: 'keys-finger' });
    add(g, 'text', { x: 60, y: 210, 'text-anchor': 'middle', class: 'keys-hand-label' }).textContent = right ? 'rechts' : 'links';
  }
  return svg;
}

/**
 * Renders „Statistik“ into `container`.
 * @param {HTMLElement} container
 * @param {import('./progress.js').Progress} progress
 * @param {import('./key-diagnosis.js').Target[]} targets practice targets for the button „Das üben“ (0059)
 * @param {() => void} onPractice starts the exercise of `targets`
 */
export function renderDiagnosis(container, progress, targets, onPractice) {
  closeKeyPopup();
  const { keys: keyStats, diagnosis } = progress;
  const keys = keyCounts(keyStats, diagnosis);
  const keyAvg = average(Object.values(keys), mode);

  const tip = el('div', 'keys-tip');
  tip.append(el('p', 'keys-tip-head', 'Das fällt dir gerade schwer:'));
  for (const sentence of weaknessSentences(keyStats, diagnosis, mode)) {
    const p = el('p');
    appendSentence(p, sentence);
    tip.append(p);
  }
  if (targets.length) {
    const practice = el('button', 'keys-practice', `Das üben: ${targets.map(targetName).join(' · ')}`);
    practice.type = 'button';
    practice.addEventListener('click', onPractice);
    tip.append(practice);
  }

  const toggle = el('div', 'keys-toggle');
  toggle.setAttribute('role', 'group');
  for (const [value, label] of /** @type {[Mode, string][]} */ ([['errors', 'Fehler'], ['tempo', 'Tempo']])) {
    const button = el('button', mode === value ? 'on' : '', label);
    button.type = 'button';
    button.dataset.mode = value;
    button.setAttribute('aria-pressed', String(mode === value));
    button.addEventListener('click', () => {
      mode = value;
      renderDiagnosis(container, progress, targets, onPractice);
    });
    toggle.append(button);
  }
  const legend = el('span', 'keys-legend');
  legend.append(mode === 'errors' ? 'wenig Fehler' : 'schnell', el('i'), mode === 'errors' ? 'viele Fehler' : 'langsam');
  const row = el('div', 'keys-row');
  row.append(toggle, legend);

  const keyboard = el('div', 'keyboard keys-keyboard');
  const known = Object.keys(keys).filter((key) => measure(keys[key], mode) !== null);
  renderKeyboard(keyboard, new Set(known));
  for (const element of keyboard.querySelectorAll('.key')) {
    const key = /** @type {HTMLElement} */ (element).dataset.key ?? '';
    const value = measure(keys[key], mode);
    if (value !== null) /** @type {HTMLElement} */ (element).style.background = heatColour(heat(mode, value, keyAvg));
    if (keys[key]) element.classList.add('clickable');
  }
  keyboard.addEventListener('click', (event) => {
    const target = /** @type {HTMLElement} */ (event.target).closest('.key.clickable');
    if (!(target instanceof HTMLElement)) return;
    event.stopPropagation();
    const wasThis = target.classList.contains('selected');
    closeKeyPopup();
    if (wasThis) return;
    target.classList.add('selected');
    const detail = keyDetail(target.dataset.key ?? '', keyStats, diagnosis, mode);
    popup = el('div', 'keys-popup');
    const title = el('h3', '', detail.title);
    title.append(' ', el('span', 'keys-muted', `· ${detail.finger}`));
    popup.append(title, ...detail.lines.map((line) => el('p', '', line)));
    container.append(popup);
    const box = container.getBoundingClientRect();
    const keyBox = target.getBoundingClientRect();
    const left = Math.min(keyBox.right - box.left + 8, box.width - popup.offsetWidth);
    popup.style.left = `${Math.max(0, left)}px`;
    popup.style.top = `${keyBox.top - box.top}px`;
  });

  const fingers = fingerCounts(keys);
  const fingerAvg = average(Object.values(fingers), mode);
  /** @type {Record<string, number|null>} */ const fingerHeat = {};
  for (const finger of FINGERS) {
    const value = measure(fingers[finger], mode);
    fingerHeat[finger] = value === null ? null : heat(mode, value, fingerAvg);
  }
  const fingerCard = el('div', 'keys-card');
  fingerCard.append(el('h3', '', 'Deine Finger'), hands(fingerHeat));

  const pairAvg = average(Object.values(diagnosis.pairs), mode);
  const pairCard = el('div', 'keys-card');
  pairCard.append(el('h3', '', 'Schwierige Tastenfolgen'));
  const pairs = hardestPairs(diagnosis, mode);
  if (pairs.length === 0) pairCard.append(el('p', 'keys-muted', 'Noch keine'));
  const pairList = el('ul', 'keys-list');
  for (const { pair, value } of pairs) {
    const t = heat(mode, value, pairAvg);
    const li = el('li');
    li.dataset.pair = pair;
    const chip = el('span', 'keys-chip', pair);
    chip.style.background = heatColour(t);
    const bar = el('span', 'keys-bar');
    const fill = el('b');
    fill.style.width = `${Math.round(Math.max(t, 0.05) * 100)}%`;
    fill.style.background = heatColour(t);
    bar.append(fill);
    li.append(chip, bar, el('span', 'keys-muted', mode === 'errors' ? `${Math.round(value * 100)} %` : `${Math.round(value)} ms`));
    pairList.append(li);
  }
  pairCard.append(pairList);

  const movements = movementCounts(diagnosis);
  const moveCard = el('div', 'keys-card');
  moveCard.append(el('h3', '', 'Bewegungen'));
  const moveList = el('ul', 'keys-list');
  for (const movement of MOVEMENTS) {
    const value = measure(movements[movement], mode);
    const li = el('li');
    const dot = el('span', 'keys-dot');
    const grade = value === null ? null : rating(value, pairAvg, mode);
    dot.style.background = grade === null ? 'var(--border)' : heatColour({ super: 0.05, 'geht so': 0.5, üben: 0.9 }[grade]);
    li.append(dot, el('span', 'keys-move', MOVEMENT_LABEL[movement]), el('span', 'keys-muted', grade ?? 'noch offen'));
    moveList.append(li);
  }
  moveCard.append(moveList);

  const grid = el('div', 'keys-grid');
  grid.append(fingerCard, pairCard, moveCard);
  container.replaceChildren(tip, row, keyboard, grid);
}

document.addEventListener('click', (event) => {
  if (popup && !popup.contains(/** @type {Node} */ (event.target))) closeKeyPopup();
});
