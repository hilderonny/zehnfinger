// Wissenstexte screens (DOM, decision 0049): choice grid, collection „Das weiß ich jetzt“ and reading view, all in #knowledge.
import { KNOWLEDGE_BY_ID, KNOWLEDGE_TEXTS, KNOWLEDGE_TOPICS, topicOf } from './knowledge-texts.js';
import { collectedCount } from './progress.js';

/** @typedef {import('./progress.js').Progress} Progress */

const TOTAL = KNOWLEDGE_TEXTS.length;

/** @param {string} id */
const byId = (id) => /** @type {HTMLElement} */ (document.getElementById(id));

/**
 * @param {string} tag
 * @param {string} className
 * @param {string} [text]
 */
function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/** @param {string} label @param {string} className @param {() => void} onClick */
function button(label, className, onClick) {
  const node = /** @type {HTMLButtonElement} */ (element('button', className, label));
  node.type = 'button';
  node.addEventListener('click', onClick);
  return node;
}

/** Title row and back button. @param {string} title @param {string} back @param {() => void} onBack */
function head(title, back, onBack) {
  const row = element('div', 'exercise-head');
  const heading = element('h2', '', title);
  heading.id = 'knowledge-title';
  const backButton = button(back, 'ghost', onBack);
  backButton.id = 'knowledge-back';
  row.append(heading, backButton);
  return row;
}

/** Per topic a heading and a grid of cards. @param {(text: import('./knowledge-texts.js').KnowledgeText) => HTMLElement} card */
const topicGrids = (card) => KNOWLEDGE_TOPICS.flatMap((topic) => {
  const grid = element('div', 'k-grid');
  grid.append(...topic.texts.map(card));
  return [element('h3', 'k-topic', `${topic.icon} ${topic.name}`), grid];
});

/** Line on the star map tile. @param {Progress} progress */
export const tileCountText = (progress) => `${collectedCount(progress)} von ${TOTAL} gesammelt`;

/** Praise line after a text entered the collection. @param {Progress} progress */
export const collectedText = (progress) => `${collectedCount(progress)} von ${TOTAL} Texten gesammelt`;

/**
 * Choice screen: every text, collected ones with a green ✓ (mockup 2).
 * @param {Progress} progress
 * @param {{onBack: () => void, onCollection: () => void, onText: (id: string) => void}} actions
 */
export function renderChoice(progress, { onBack, onCollection, onText }) {
  const collection = button(`🧠 Das weiß ich jetzt · ${collectedCount(progress)} von ${TOTAL}`, '', onCollection);
  collection.id = 'knowledge-collection';
  const collectionRow = element('p', 'k-collect');
  collectionRow.append(collection);
  byId('knowledge').replaceChildren(
    head('📚 Wissenstexte', '← Sternenkarte', onBack),
    element('p', 'k-intro', 'Tippe einen Text ab und lerne nebenbei etwas. Mit mindestens 90 % Genauigkeit kommt er in deine Sammlung.'),
    collectionRow,
    ...topicGrids((text) => {
      const card = button('', 'k-card', () => onText(text.id));
      card.dataset.text = text.id;
      card.append(element('span', '', text.title));
      if (progress.knowledge.includes(text.id)) {
        const check = element('span', 'k-check', '✓');
        check.setAttribute('aria-label', 'gesammelt');
        card.append(check);
      }
      return card;
    }),
  );
}

/**
 * Collection: collected texts open the reading view, others show only „?“ (mockup 5).
 * @param {Progress} progress
 * @param {{onBack: () => void, onRead: (id: string) => void}} actions
 */
export function renderCollection(progress, { onBack, onRead }) {
  byId('knowledge').replaceChildren(
    head('🧠 Das weiß ich jetzt', '← Wissenstexte', onBack),
    element('p', 'k-intro', `${collectedText(progress)}. Tippe einen Text mit mindestens 90 % Genauigkeit, dann kommt er in deine Sammlung.`),
    ...topicGrids((text) => {
      if (!progress.knowledge.includes(text.id)) {
        const mystery = element('div', 'k-card k-mystery', '?');
        mystery.setAttribute('aria-label', 'Noch nicht gesammelt');
        return mystery;
      }
      const card = button('', 'k-card', () => onRead(text.id));
      card.dataset.text = text.id;
      const book = element('span', '', '📖');
      book.setAttribute('aria-hidden', 'true');
      card.append(element('span', '', text.title), book);
      return card;
    }),
  );
}

/**
 * Reading view of a collected text (mockup 6).
 * @param {string} id
 * @param {{onBack: () => void, onType: () => void}} actions
 */
export function renderReading(id, { onBack, onType }) {
  const text = KNOWLEDGE_BY_ID[id];
  const topic = topicOf(id);
  const article = element('article', 'k-read');
  const actions = element('div', 'actions');
  const again = button('Nochmal tippen', '', onType);
  again.id = 'knowledge-type';
  actions.append(again);
  article.append(
    element('p', 'k-meta', topic ? `${topic.icon} ${topic.name}` : ''),
    element('h3', '', text.title),
    element('p', '', text.text),
    actions,
  );
  byId('knowledge').replaceChildren(head('🧠 Das weiß ich jetzt', '← Sammlung', onBack), article);
}
