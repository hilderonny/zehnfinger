import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyProgress, readProgress, recordResult } from '../../app/src/progress.js';
import { exportFileName, serializeProgress, summarizeProgress, summaryText } from '../../app/src/save-state.js';

const passed = (/** @type {number} */ count) => {
  let progress = emptyProgress();
  for (let i = 1; i <= count; i += 1) {
    progress = recordResult(progress, `l0${i}`, { accuracy: 0.95, speed: 50, textLength: 80, errorCount: 4 });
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

test('summary names the highest unlocked lesson and the keystrokes', () => {
  assert.deepEqual(summarizeProgress(emptyProgress()), { reachedLesson: 1, totalKeystrokes: 0 });
  assert.deepEqual(summarizeProgress(passed(4)), { reachedLesson: 5, totalKeystrokes: 320 });
});

test('summary text formats thousands with a dot', () => {
  assert.equal(summaryText({ reachedLesson: 5, totalKeystrokes: 3200 }), 'Lektion 5 erreicht · 3.200 Anschläge');
  assert.equal(summaryText({ reachedLesson: 1, totalKeystrokes: 0 }), 'Lektion 1 erreicht · 0 Anschläge');
  assert.equal(summaryText({ reachedLesson: 17, totalKeystrokes: 1234567 }), 'Lektion 17 erreicht · 1.234.567 Anschläge');
});
