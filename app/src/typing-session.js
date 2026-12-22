// State of one typing run over a fixed text. Pure and immutable.

/**
 * @typedef {object} Session
 * @property {string} text
 * @property {number} position Index of the next character to type.
 * @property {number} errorCount Wrong keystrokes in total.
 * @property {number[]} errorPositions Positions with at least one wrong keystroke, ascending.
 * @property {boolean} done
 * @property {number|null} startTime Time of the first keystroke (also a wrong one), in ms.
 * @property {number|null} endTime Time of completion, in ms.
 * @property {Stroke[]} strokes Every keystroke in order, wrong ones too (decision 0057).
 */

/** @typedef {{position: number, key: string, time: number}} Stroke */

/** @param {string} text @returns {Session} */
export function createSession(text) {
  return { text, position: 0, errorCount: 0, errorPositions: [], done: text.length === 0, startTime: null, endTime: null, strokes: [] };
}

/**
 * Applies one typed character. A wrong key keeps the cursor in place (decision 0012).
 * @param {Session} session
 * @param {string} key a single character
 * @param {number} time timestamp of the keystroke in ms (injected)
 * @returns {{session: Session, correct: boolean}}
 */
export function pressKey(session, key, time) {
  if (session.done) return { session, correct: false };
  const startTime = session.startTime ?? time;
  const strokes = [...session.strokes, { position: session.position, key, time }];
  if (key === session.text[session.position]) {
    const position = session.position + 1;
    const done = position === session.text.length;
    return { session: { ...session, position, done, startTime, endTime: done ? time : null, strokes }, correct: true };
  }
  const errorPositions = session.errorPositions.includes(session.position)
    ? session.errorPositions
    : [...session.errorPositions, session.position];
  return { session: { ...session, errorCount: session.errorCount + 1, errorPositions, startTime, strokes }, correct: false };
}
