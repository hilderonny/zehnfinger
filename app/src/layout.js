// German QWERTZ layout (lowercase) and the finger responsible for each key. Pure data.

/** @typedef {'leftPinky'|'leftRing'|'leftMiddle'|'leftIndex'|'thumb'|'rightIndex'|'rightMiddle'|'rightRing'|'rightPinky'} Finger */

/** Keyboard rows from top to bottom; the last row is the space bar. */
export const KEY_ROWS = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'ß'],
  ['q', 'w', 'e', 'r', 't', 'z', 'u', 'i', 'o', 'p', 'ü', '+'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'ö', 'ä', '#'],
  ['ShiftLeft', '<', 'y', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '-', 'ShiftRight'],
  [' '],
];

/** Keys of each finger, in layout order. */
const KEYS_OF_FINGER = /** @type {Record<Finger, string>} */ ({
  leftPinky: '1qa<y',
  leftRing: '2wsx',
  leftMiddle: '3edc',
  leftIndex: '45rtfgvb',
  thumb: ' ',
  rightIndex: '67zuhjnm',
  rightMiddle: '8ik,',
  rightRing: '9ol.',
  rightPinky: '0ßpü+öä#-',
});

/** Shift keys, pressed with the pinky of the hand that does not type the letter (decision 0017). */
export const SHIFT_KEYS = /** @type {const} */ (['ShiftLeft', 'ShiftRight']);

/** @type {Record<string, Finger>} */
export const FINGER_OF_KEY = /** @type {Record<string, Finger>} */ ({
  ...Object.fromEntries(
    Object.entries(KEYS_OF_FINGER).flatMap(([finger, keys]) => [...keys].map((key) => [key, finger])),
  ),
  ShiftLeft: 'leftPinky',
  ShiftRight: 'rightPinky',
});

/** Keys with a tactile bump for finding the home position. */
export const BUMP_KEYS = ['f', 'j'];

/**
 * Keys to press for one character: the key itself, for a capital letter also the opposite hand's Shift key.
 * Unknown characters give an empty list.
 * @param {string} char
 * @returns {string[]}
 */
export function keysForChar(char) {
  if (char.length === 1 && !SHIFT_KEYS.includes(/** @type {any} */ (char)) && char in FINGER_OF_KEY) return [char];
  const lower = char.toLowerCase();
  if (lower === char || lower.length !== 1 || !(lower in FINGER_OF_KEY)) return [];
  return [lower, FINGER_OF_KEY[lower].startsWith('left') ? 'ShiftRight' : 'ShiftLeft'];
}

/**
 * Keys an exercise text needs; only these are coloured on the on-screen keyboard.
 * @param {string} text
 * @returns {Set<string>}
 */
export function keysOfText(text) {
  return new Set([...text].flatMap(keysForChar));
}

/** @type {Record<Finger, string>} */
export const FINGER_LABEL = {
  leftPinky: 'linker kleiner Finger',
  leftRing: 'linker Ringfinger',
  leftMiddle: 'linker Mittelfinger',
  leftIndex: 'linker Zeigefinger',
  thumb: 'Daumen',
  rightIndex: 'rechter Zeigefinger',
  rightMiddle: 'rechter Mittelfinger',
  rightRing: 'rechter Ringfinger',
  rightPinky: 'rechter kleiner Finger',
};

/**
 * German hint telling which finger types the character.
 * @param {string} char
 * @returns {string}
 */
export function keyHint(char) {
  const [key, shift] = keysForChar(char);
  if (key === undefined) return '';
  if (shift === undefined) {
    return `Nächste Taste: ${key === ' ' ? 'Leertaste' : key} – ${FINGER_LABEL[FINGER_OF_KEY[key]]}`;
  }
  return `Großes ${char}: ${FINGER_LABEL[FINGER_OF_KEY[shift]]} hält Umschalt, ${FINGER_LABEL[FINGER_OF_KEY[key]]} tippt`;
}

/** Home key of each finger except the thumbs (decision 0028: every reach returns here). */
export const HOME_KEY = /** @type {Record<Exclude<Finger, 'thumb'>, string>} */ ({
  leftPinky: 'a', leftRing: 's', leftMiddle: 'd', leftIndex: 'f',
  rightIndex: 'j', rightMiddle: 'k', rightRing: 'l', rightPinky: 'ö',
});

/**
 * Home key the finger of a key returns to; for a capital its lowercase letter. Undefined for space and unknown keys.
 * @param {string} key
 * @returns {string|undefined}
 */
export function homeKeyOf(key) {
  const [letter, shift] = keysForChar(key);
  if (shift !== undefined) return letter;
  const finger = FINGER_OF_KEY[key];
  return finger === undefined || finger === 'thumb' ? undefined : HOME_KEY[finger];
}

/** @param {string} text */
const capitalize = (text) => text[0].toUpperCase() + text.slice(1);

/**
 * German hint for a movement exercise (decision 0028): the finger goes to the key and back; for a capital the Shift key.
 * @param {string} key
 * @returns {string}
 */
export function moveHint(key) {
  const [letter, shift] = keysForChar(key);
  if (letter === undefined) return '';
  const finger = FINGER_LABEL[FINGER_OF_KEY[letter]];
  if (shift !== undefined) {
    return `${capitalize(FINGER_LABEL[FINGER_OF_KEY[shift]])} drückt ⇧, ${finger} tippt ${letter} – dann beide zurück.`;
  }
  const home = homeKeyOf(letter);
  return `${capitalize(finger)} von ${home} nach ${letter} – und zurück auf ${home}. Die anderen Finger bleiben liegen.`;
}
