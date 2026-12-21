// Wissenstexte (decision 0049): amount, length, only learned characters, next text.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KNOWLEDGE_BY_ID, KNOWLEDGE_TEXTS, KNOWLEDGE_TOPICS, nextKnowledgeText } from '../../app/src/knowledge-texts.js';
import { EXERCISES, learnedChars } from '../../app/src/lessons.js';

test('6 topics with 5 texts each, unique ids', () => {
  assert.equal(KNOWLEDGE_TOPICS.length, 6);
  for (const topic of KNOWLEDGE_TOPICS) assert.equal(topic.texts.length, 5, topic.id);
  assert.equal(new Set(KNOWLEDGE_TEXTS.map((t) => t.id)).size, 30);
  assert.equal(Object.keys(KNOWLEDGE_BY_ID).length, 30);
});

test('every text has 300–500 characters of the course, no double spaces, ends with a full stop', () => {
  const allowed = learnedChars(EXERCISES.length - 1);
  for (const { id, title, text } of KNOWLEDGE_TEXTS) {
    assert.ok(text.length >= 300 && text.length <= 500, `${id}: ${text.length}`);
    assert.deepEqual([...text].filter((c) => !allowed.has(c)), [], id);
    assert.ok(!text.includes('  '), id);
    assert.ok(text.endsWith('.'), id);
    assert.ok(title, id);
  }
});

test('nextKnowledgeText skips collected texts and wraps', () => {
  const ids = KNOWLEDGE_TEXTS.map((t) => t.id);
  assert.equal(nextKnowledgeText(ids[0], []).id, ids[1]);
  assert.equal(nextKnowledgeText(ids[0], [ids[1], ids[2]]).id, ids[3]);
  assert.equal(nextKnowledgeText(ids[29], []).id, ids[0]);
  assert.equal(nextKnowledgeText(ids[28], [ids[29], ids[0]]).id, ids[1]);
  assert.equal(nextKnowledgeText(ids[5], ids).id, ids[6]);
});
