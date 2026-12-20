// State of one typing run over a fixed text. Pure and immutable.

/**
 * @typedef {object} Session
 * @property {string} text
 * @property {number} position Index of the next character to type.
 * @property {number} errorCount Wrong keystrokes in total.
 * @property {number[]} errorPositions Positions with at least one wrong keystroke, ascending.
 * @property {boolean} done
 */

/** @param {string} text @returns {Session} */
export function createSession(text) {
  return { text, position: 0, errorCount: 0, errorPositions: [], done: text.length === 0 };
}

/**
 * Applies one typed character. A wrong key keeps the cursor in place (decision 0012).
 * @param {Session} session
 * @param {string} key a single character
 * @returns {{session: Session, correct: boolean}}
 */
export function pressKey(session, key) {
  if (session.done) return { session, correct: false };
  if (key === session.text[session.position]) {
    const position = session.position + 1;
    return { session: { ...session, position, done: position === session.text.length }, correct: true };
  }
  const errorPositions = session.errorPositions.includes(session.position)
    ? session.errorPositions
    : [...session.errorPositions, session.position];
  return { session: { ...session, errorCount: session.errorCount + 1, errorPositions }, correct: false };
}
