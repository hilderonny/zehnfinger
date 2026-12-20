// German QWERTZ layout (lowercase) and the finger responsible for each key. Pure data.

/** @typedef {'leftPinky'|'leftRing'|'leftMiddle'|'leftIndex'|'thumb'|'rightIndex'|'rightMiddle'|'rightRing'|'rightPinky'} Finger */

/** Keyboard rows from top to bottom; the last row is the space bar. */
export const KEY_ROWS = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'ß'],
  ['q', 'w', 'e', 'r', 't', 'z', 'u', 'i', 'o', 'p', 'ü', '+'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'ö', 'ä', '#'],
  ['<', 'y', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '-'],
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

/** @type {Record<string, Finger>} */
export const FINGER_OF_KEY = /** @type {Record<string, Finger>} */ (Object.fromEntries(
  Object.entries(KEYS_OF_FINGER).flatMap(([finger, keys]) => [...keys].map((key) => [key, finger])),
));

/** Keys with a tactile bump for finding the home position. */
export const BUMP_KEYS = ['f', 'j'];

/**
 * Keys an exercise text needs; only these are coloured on the on-screen keyboard.
 * @param {string} text
 * @returns {Set<string>}
 */
export function keysOfText(text) {
  return new Set([...text].filter((char) => char in FINGER_OF_KEY));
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
