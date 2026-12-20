// Wires the typing screen to the DOM.
import { HOME_ROW_TEXT } from './exercise-text.js';
import { FINGER_LABEL, FINGER_OF_KEY, keysOfText } from './layout.js';
import { createSession, pressKey } from './typing-session.js';
import { THEME_STORAGE_KEY, resolveTheme, toggleTheme } from './theme.js';
import { highlightKey, renderKeyboard } from './keyboard-view.js';

/** @param {string} id */
const byId = (id) => /** @type {HTMLElement} */ (document.getElementById(id));

const textElement = byId('text');
const errorsElement = byId('errors');
const doneElement = byId('done');
const keyboardElement = byId('keyboard');
const hintElement = byId('hint');
const themeButton = byId('theme-toggle');
const postureElement = byId('posture');

let session = createSession(HOME_ROW_TEXT);

function renderText() {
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
}

function render() {
  renderText();
  errorsElement.textContent = String(session.errorCount);
  doneElement.hidden = !session.done;
  const next = session.done ? undefined : session.text[session.position];
  highlightKey(keyboardElement, next);
  hintElement.textContent = next === undefined
    ? ''
    : `Nächste Taste: ${next === ' ' ? 'Leertaste' : next} – ${FINGER_LABEL[FINGER_OF_KEY[next]]}`;
}

document.addEventListener('keydown', (event) => {
  if (!postureElement.hidden) {
    if (event.key === 'Enter') closePosture();
    return;
  }
  if (event.ctrlKey || event.metaKey || event.altKey || event.key.length !== 1) return;
  if (event.key === ' ' && document.activeElement instanceof HTMLButtonElement) return;
  event.preventDefault();
  session = pressKey(session, event.key).session;
  render();
});

byId('restart').addEventListener('click', (event) => {
  session = createSession(HOME_ROW_TEXT);
  /** @type {HTMLElement} */ (event.currentTarget).blur();
  render();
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
  // Blur first: a focused hidden button would still swallow the space key.
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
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
renderKeyboard(keyboardElement, keysOfText(HOME_ROW_TEXT));
render();

if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js');
