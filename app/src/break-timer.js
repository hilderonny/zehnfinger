// Practice time for the break hint (decisions 0019, 0024). Pure; times in ms are injected.

export const BREAK_AFTER_MS = 15 * 60 * 1000;
export const IDLE_RESET_MS = 5 * 60 * 1000;

/** @typedef {{start: number, last: number}} BreakTimer */

/** @param {number} time @returns {BreakTimer} */
export function createBreakTimer(time) {
  return { start: time, last: time };
}

/** A key press; a gap of IDLE_RESET_MS or more counts as a break and restarts the time. @param {BreakTimer} timer @param {number} time */
export function noteActivity(timer, time) {
  return time - timer.last >= IDLE_RESET_MS ? createBreakTimer(time) : { start: timer.start, last: time };
}

/** @param {BreakTimer} timer @param {number} time */
export function breakDue(timer, time) {
  return time - timer.start >= BREAK_AFTER_MS;
}
