import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  EMPTY_TEXT, MAX_GAP_MS, confusionHint, emptyDiagnosis, fingerCounts, hardestPairs, heat, keyCounts, keyDetail,
  measure, measurePair, movementCounts, movementsOf, rating, topConfusions, updateDiagnosis, weaknessSentences,
} from '../../app/src/key-diagnosis.js';
import { createSession, pressKey } from '../../app/src/typing-session.js';
import { emptyProgress, readProgress, recordKeyStats } from '../../app/src/progress.js';

/** Types `keys` (one string per keystroke) at the given times. @param {string} text @param {[string, number][]} keys */
function strokesOf(text, keys) {
  let session = createSession(text);
  for (const [key, time] of keys) session = pressKey(session, key, time).session;
  return session.strokes;
}

/** @param {number} hits @param {number} errors @param {number} [timed] @param {number} [ms] */
const counts = (hits, errors, timed = 0, ms = 0) => ({ hits, errors, timed, ms });

test('pressKey logs every keystroke with position, key and time', () => {
  assert.deepEqual(strokesOf('ab', [['a', 0], ['x', 5], ['b', 9]]), [
    { position: 0, key: 'a', time: 0 }, { position: 1, key: 'x', time: 5 }, { position: 1, key: 'b', time: 9 },
  ]);
});

test('updateDiagnosis times from the previous correct key, not the first character, a gap or an error', () => {
  const text = 'fjdk';
  const strokes = strokesOf(text, [['f', 0], ['j', 200], ['s', 300], ['d', 500], ['k', 500 + MAX_GAP_MS + 1]]);
  const d = updateDiagnosis(emptyDiagnosis(), text, strokes);
  assert.deepEqual(d.keys.f, { timed: 0, ms: 0, wrong: {} });
  assert.deepEqual(d.keys.j, { timed: 1, ms: 200, wrong: {} });
  assert.deepEqual(d.keys.d, { timed: 0, ms: 0, wrong: { s: 1 } });
  assert.deepEqual(d.keys.k, { timed: 0, ms: 0, wrong: {} });
  assert.deepEqual(d.pairs.fj, counts(1, 0, 1, 200));
  assert.deepEqual(d.pairs.jd, counts(1, 1, 0, 0));
});

test('updateDiagnosis: pairs skip spaces, capitals count as group and pair in lowercase, only the first wrong key counts', () => {
  const text = 'a Fa';
  const strokes = strokesOf(text, [['a', 0], [' ', 100], ['f', 150], ['g', 160], ['F', 200], ['a', 300]]);
  const d = updateDiagnosis(emptyDiagnosis(), text, strokes);
  assert.deepEqual(Object.keys(d.pairs), ['fa']);
  assert.deepEqual(d.capitals, counts(1, 1, 0, 0));
  assert.deepEqual(d.keys.f.wrong, {}, 'a missing Shift is no confusion');
});

test('updateDiagnosis decays by 0.9, prunes small entries and does not mutate its input', () => {
  const before = { keys: { f: { timed: 10, ms: 2000, wrong: { g: 1, h: 0.04 } }, j: { timed: 0.5, ms: 100, wrong: {} } }, pairs: { fj: counts(10, 1, 10, 2000), jf: counts(0.5, 0, 0, 0) }, capitals: counts(1, 0, 1, 100) };
  const copy = structuredClone(before);
  const d = updateDiagnosis(before, '', []);
  assert.deepEqual(before, copy);
  assert.ok(Math.abs(d.keys.f.timed - 9) < 1e-9 && Math.abs(d.keys.f.wrong.g - 0.9) < 1e-9);
  assert.equal(d.keys.f.wrong.h, undefined);
  assert.equal(d.keys.j, undefined);
  assert.equal(d.pairs.jf, undefined);
  assert.ok(Math.abs(d.capitals.ms - 90) < 1e-9);
});

test('movementsOf classifies target row, same finger and change of hand', () => {
  assert.deepEqual(movementsOf('ft'), ['upper', 'sameFinger']);
  assert.deepEqual(movementsOf('fj'), ['home', 'handChange']);
  assert.deepEqual(movementsOf('xy'), ['lower']);
  assert.deepEqual(movementsOf('ff'), ['home']);
});

test('measure needs 10 weighted hits (pairs 5); rating and heat are relative to the own average', () => {
  assert.equal(measure(counts(9.9, 1), 'errors'), null);
  assert.equal(measure(counts(10, 1), 'errors'), 0.1);
  assert.equal(measurePair(counts(4.9, 1), 'errors'), null);
  assert.equal(measurePair(counts(5, 1), 'errors'), 0.2);
  assert.equal(measure(counts(30, 0, 20, 4000), 'tempo'), 200);
  assert.equal(rating(0.02, 0.01, 'errors'), 'super');
  assert.equal(rating(0.11, 0.1, 'errors'), 'super');
  assert.equal(rating(0.15, 0.1, 'errors'), 'geht so');
  assert.equal(rating(0.16, 0.1, 'errors'), 'üben');
  assert.equal(heat('errors', 0.3, null), 1);
  assert.equal(heat('tempo', 160, 200), 0);
  assert.equal(heat('tempo', 320, 200), 1);
});

test('fingerCounts and movementCounts sum their keys and pairs', () => {
  const keys = keyCounts({ f: { hits: 10, errors: 1 }, g: { hits: 10, errors: 3 } }, { keys: { f: { timed: 5, ms: 1000, wrong: {} } }, pairs: {}, capitals: counts(0, 0) });
  assert.deepEqual(fingerCounts(keys).leftIndex, counts(20, 4, 5, 1000));
  const m = movementCounts({ keys: {}, pairs: { ft: counts(10, 2), fr: counts(10, 1) }, capitals: counts(3, 1) });
  assert.deepEqual(m.upper, counts(20, 3));
  assert.deepEqual(m.sameFinger, counts(20, 3));
  assert.deepEqual(m.capitals, counts(3, 1));
});

test('hardestPairs: known pairs, errors need 0.5 weighted errors, worst first', () => {
  const d = { keys: {}, pairs: { ft: counts(20, 4), we: counts(20, 2), ki: counts(20, 0.4), ju: counts(4.9, 4) }, capitals: counts(0, 0) };
  assert.deepEqual(hardestPairs(d, 'errors').map((p) => p.pair), ['ft', 'we']);
});

test('weaknessSentences names the top confusion and the worst pair, or the empty text', () => {
  assert.deepEqual(weaknessSentences({}, emptyDiagnosis(), 'errors'), [EMPTY_TEXT]);
  const d = { keys: { e: { timed: 0, ms: 0, wrong: { w: 3 } } }, pairs: { ft: counts(20, 4) }, capitals: counts(0, 0) };
  assert.deepEqual(weaknessSentences({}, d, 'errors'), [
    'Statt e drückst du oft w. Das e gehört zum linken Mittelfinger, das w zum linken Ringfinger.',
    'Nach dem f klappt das t noch nicht gut: derselbe Zeigefinger muss schnell nach oben.',
  ]);
  const slow = { keys: { y: { timed: 20, ms: 9000, wrong: {} }, x: { timed: 20, ms: 8000, wrong: {} } }, pairs: { xy: counts(20, 0, 20, 10000), fj: counts(20, 0, 20, 3000), jf: counts(20, 0, 20, 3000) }, capitals: counts(0, 0) };
  assert.deepEqual(weaknessSentences({}, slow, 'tempo'), [
    'Bei Sprüngen in die untere Reihe zögerst du am längsten, vor allem bei y und x.',
    'Die Folge xy braucht bei dir am längsten.',
  ]);
});

test('keyDetail and confusions describe a key for the popup', () => {
  assert.equal(confusionHint('e', 'w'), 'Ringfinger daneben');
  assert.equal(confusionHint('e', 'i'), 'andere Hand');
  assert.equal(confusionHint('f', 'g'), 'gleicher Finger');
  const d = { keys: { e: { timed: 20, ms: 4600, wrong: { w: 2, r: 1, q: 0.2 } } }, pairs: { we: counts(20, 4), de: counts(20, 3), ei: counts(20, 5), ie: counts(40, 0) }, capitals: counts(0, 0) };
  assert.deepEqual(topConfusions(d, 'e'), ['w', 'r']);
  const detail = keyDetail('e', { e: { hits: 100, errors: 11 } }, d, 'errors');
  assert.equal(detail.title, 'Taste e');
  assert.equal(detail.finger, 'linker Mittelfinger');
  assert.deepEqual(detail.lines, [
    '11 von 100 Anschlägen falsch · im Schnitt 230 ms',
    'Oft stattdessen gedrückt: w (Ringfinger daneben), r (Zeigefinger daneben)',
    'Schwer davor: we, de · schwer danach: ei',
  ]);
});

test('progress: typing runs update the diagnosis, games do not; files without it read as empty, invalid ones are rejected', () => {
  const strokes = strokesOf('fj', [['f', 0], ['j', 100]]);
  assert.deepEqual(recordKeyStats(emptyProgress(), 'fj', [], strokes).diagnosis.pairs.fj, counts(1, 0, 1, 100));
  assert.deepEqual(recordKeyStats(emptyProgress(), 'fj', []).diagnosis, emptyDiagnosis());
  const { diagnosis, ...old } = recordKeyStats(emptyProgress(), 'fj', [], strokes);
  assert.deepEqual(readProgress(JSON.stringify(old))?.diagnosis, emptyDiagnosis());
  assert.deepEqual(readProgress(JSON.stringify({ ...old, diagnosis }))?.diagnosis, diagnosis);
  const bad = (/** @type {unknown} */ d) => readProgress(JSON.stringify({ ...old, diagnosis: d }));
  assert.equal(bad({ keys: {}, pairs: { fj: counts(1, 2) }, capitals: counts(0, 0) }), null);
  assert.equal(bad({ keys: {}, pairs: { fjk: counts(1, 0) }, capitals: counts(0, 0) }), null);
  assert.equal(bad({ keys: { f: { timed: 1, ms: 1, wrong: { '€': 1 } } }, pairs: {}, capitals: counts(0, 0) }), null);
  assert.equal(bad({ keys: {}, pairs: {} }), null);
});

test('practiceTargets mixes keys, pairs and one movement by badness; overlaps with better targets are left out (0059)', async () => {
  const { practiceTargets, targetChip, targetName } = await import('../../app/src/key-diagnosis.js');
  const allowed = new Set('asdfjklöeirutzghwovmbncxy');
  const keyStats = { e: { hits: 40, errors: 6 }, a: { hits: 100, errors: 1 }, q: { hits: 40, errors: 20 }, f: { hits: 40, errors: 1 } };
  /** @param {number} n @param {number} [errors] @param {number} [msPerHit] */
  const timed = (n, errors = 0, msPerHit = 200) => counts(n, errors, n, n * msPerHit);
  const pairs = { ft: timed(20, 6), fj: timed(40), jf: timed(40), fv: timed(20), jm: timed(20), dk: timed(40), kd: timed(40), fa: timed(40) };
  const targets = practiceTargets(keyStats, { keys: {}, pairs, capitals: counts(0, 0) }, allowed);
  assert.deepEqual(targets, [{ kind: 'pair', id: 'ft' }, { kind: 'movement', id: 'upper' }, { kind: 'key', id: 'e' }]);
  const slowLower = { ...pairs, ft: timed(20), fv: timed(20, 0, 600), jm: timed(20, 0, 600) };
  assert.deepEqual(practiceTargets({}, { keys: {}, pairs: slowLower, capitals: counts(0, 0) }, allowed), [
    { kind: 'pair', id: 'fv' }, { kind: 'pair', id: 'jm' }, { kind: 'movement', id: 'lower' },
  ]);
  const weakT = practiceTargets({ ...keyStats, t: { hits: 40, errors: 12 } }, { keys: {}, pairs, capitals: counts(0, 0) }, allowed);
  assert.ok(weakT.some((t) => t.id === 't') && !weakT.some((t) => t.id === 'ft'), 'a weak second key makes its pair no target');
  assert.deepEqual(practiceTargets({}, emptyDiagnosis(), allowed), []);
  assert.equal(targetChip({ kind: 'movement', id: 'lower' }), '↓ untere Reihe');
  assert.equal(targetName({ kind: 'movement', id: 'lower' }), 'untere Reihe');
});
