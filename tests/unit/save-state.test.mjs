import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyProgress, readProgress, recordResult } from '../../app/src/progress.js';
import { exportFileName, resetWarningText, serializeProgress, summarizeProgress, summaryText } from '../../app/src/save-state.js';

import { EXERCISES } from '../../app/src/lessons.js';

const passed = (/** @type {number} */ count) => {
  let progress = emptyProgress();
  for (let i = 0; i < count; i += 1) {
    progress = recordResult(progress, EXERCISES[i].id, { accuracy: 0.95, speed: 50, textLength: 80, errorCount: 4 });
  }
  return progress;
};

test('export file name uses the local date', () => {
  assert.equal(exportFileName(new Date(2026, 0, 5)), 'zehnfinger-speicherstand-2026-01-05.json');
});

test('serialized progress reads back unchanged', () => {
  const progress = passed(3);
  assert.deepEqual(readProgress(serializeProgress(progress)), progress);
});

test('summary names the world of the highest open exercise and the keystrokes', () => {
  assert.deepEqual(summarizeProgress(emptyProgress()), { reachedWorld: 'Grundreihe', totalKeystrokes: 0 });
  assert.deepEqual(summarizeProgress(passed(4)), { reachedWorld: 'Grundreihe', totalKeystrokes: 320 });
  assert.deepEqual(summarizeProgress(passed(7)), { reachedWorld: 'Zeigefinger-Strecke', totalKeystrokes: 560 });
});

test('summary text formats thousands with a dot', () => {
  assert.equal(summaryText({ reachedWorld: 'Obere Reihe', totalKeystrokes: 1234 }), 'Obere Reihe erreicht · 1.234 Anschläge');
  assert.equal(summaryText({ reachedWorld: 'Grundreihe', totalKeystrokes: 0 }), 'Grundreihe erreicht · 0 Anschläge');
  assert.equal(summaryText({ reachedWorld: 'Großbuchstaben', totalKeystrokes: 1234567 }), 'Großbuchstaben erreicht · 1.234.567 Anschläge');
});

test('reset warning names world, keystrokes and badges', () => {
  assert.equal(resetWarningText(emptyProgress()), 'Gelöscht werden: Grundreihe erreicht · 0 Anschläge · 0 Abzeichen.');
  // passed(7): world 1 at 95 % → „Grundreihe gemeistert“; 2 stars, no perfect run, 560 keystrokes → 1 badge
  assert.equal(resetWarningText(passed(7)), 'Gelöscht werden: Zeigefinger-Strecke erreicht · 560 Anschläge · 1 Abzeichen.');
});
