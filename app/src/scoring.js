// Result of a finished exercise (decision 0018). Pure.

/**
 * Accuracy = text length / (text length + wrong keystrokes); speed = keystrokes per minute, rounded.
 * @param {import('./typing-session.js').Session} session
 * @returns {{accuracy: number, speed: number}}
 */
export function scoreSession(session) {
  const length = session.text.length;
  const accuracy = length === 0 ? 1 : length / (length + session.errorCount);
  const minutes = session.startTime === null || session.endTime === null ? 0 : (session.endTime - session.startTime) / 60000;
  const speed = minutes > 0 ? Math.round(length / minutes) : 0;
  return { accuracy, speed };
}
