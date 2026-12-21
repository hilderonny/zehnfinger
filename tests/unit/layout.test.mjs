import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KEY_ROWS, FINGER_OF_KEY, FINGER_LABEL, BUMP_KEYS, keysOfText, keysForChar, keyHint } from '../../app/src/layout.js';

test('every key on the keyboard has a finger', () => {
  const missing = KEY_ROWS.flat().filter((key) => !(key in FINGER_OF_KEY));
  assert.deepEqual(missing, []);
});

test('every finger key is on the keyboard', () => {
  const keys = new Set(KEY_ROWS.flat());
  assert.deepEqual(Object.keys(FINGER_OF_KEY).filter((key) => !keys.has(key)), []);
});

test('home row maps to the expected fingers', () => {
  const expected = {
    a: 'leftPinky', s: 'leftRing', d: 'leftMiddle', f: 'leftIndex',
    j: 'rightIndex', k: 'rightMiddle', l: 'rightRing', 'ö': 'rightPinky', ' ': 'thumb',
  };
  for (const [key, finger] of Object.entries(expected)) assert.equal(FINGER_OF_KEY[key], finger, key);
});

test('every finger has a German label', () => {
  for (const finger of new Set(Object.values(FINGER_OF_KEY))) assert.ok(FINGER_LABEL[finger], finger);
});

test('keysOfText returns the keyboard keys a text needs', () => {
  assert.deepEqual([...keysOfText('fj fj?')].sort(), [' ', 'f', 'j']);
});

test('bump keys are f and j, the index finger home keys', () => {
  assert.deepEqual(BUMP_KEYS.map((key) => FINGER_OF_KEY[key]), ['leftIndex', 'rightIndex']);
});

test('Shift keys sit at both ends of the bottom letter row, pressed with the pinkies', () => {
  assert.equal(KEY_ROWS[3][0], 'ShiftLeft');
  assert.equal(KEY_ROWS[3].at(-1), 'ShiftRight');
  assert.equal(FINGER_OF_KEY.ShiftLeft, 'leftPinky');
  assert.equal(FINGER_OF_KEY.ShiftRight, 'rightPinky');
});

test('keysForChar uses the Shift key of the opposite hand for capitals', () => {
  assert.deepEqual(keysForChar('f'), ['f']);
  assert.deepEqual(keysForChar('F'), ['f', 'ShiftRight']);
  assert.deepEqual(keysForChar('J'), ['j', 'ShiftLeft']);
  assert.deepEqual(keysForChar('Ä'), ['ä', 'ShiftLeft']);
  assert.deepEqual(keysForChar('?'), []);
  assert.deepEqual(keysForChar('ShiftLeft'), []);
});

test('keysOfText includes Shift keys for capitals', () => {
  assert.ok(keysOfText('Fa').has('ShiftRight'));
  assert.ok(!keysOfText('Fa').has('ShiftLeft'));
});

test('keyHint names the finger, for capitals also the Shift pinky', () => {
  assert.equal(keyHint('f'), 'Nächste Taste: f – linker Zeigefinger');
  assert.equal(keyHint(' '), 'Nächste Taste: Leertaste – Daumen');
  assert.equal(keyHint('F'), 'Großes F: rechter kleiner Finger hält Umschalt, linker Zeigefinger tippt');
});

test('HOME_KEY names the home-row key of all eight fingers', async () => {
  const { HOME_KEY } = await import('../../app/src/layout.js');
  assert.deepEqual(HOME_KEY, {
    leftPinky: 'a', leftRing: 's', leftMiddle: 'd', leftIndex: 'f', rightIndex: 'j', rightMiddle: 'k', rightRing: 'l', rightPinky: 'ö',
  });
  for (const [finger, key] of Object.entries(HOME_KEY)) assert.equal(FINGER_OF_KEY[key], finger);
});

test('moveHint: finger goes to the key and back; capitals with the Shift pinky', async () => {
  const { moveHint } = await import('../../app/src/layout.js');
  assert.equal(moveHint('e'), 'Linker Mittelfinger von d nach e – und zurück auf d. Die anderen Finger bleiben liegen.');
  assert.equal(moveHint('A'), 'Rechter kleiner Finger drückt ⇧, linker kleiner Finger tippt a – dann beide zurück.');
});
