// Sound setting and tone definitions (decision 0022). Pure.

/** @typedef {'error'|'pass'|'fail'|'combo'} ToneName */
/** @typedef {{frequency: number, duration: number}} Note duration in seconds */

export const SOUND_STORAGE_KEY = 'zehnfinger.sound';

/** Sound is on unless switched off. @param {string|null} stored */
export function resolveSound(stored) {
  return stored !== 'off';
}

/** Notes played one after another. @type {Record<ToneName, Note[]>} */
export const TONES = {
  error: [{ frequency: 196, duration: 0.12 }],
  combo: [{ frequency: 880, duration: 0.08 }],
  pass: [
    { frequency: 523, duration: 0.12 },
    { frequency: 659, duration: 0.12 },
    { frequency: 784, duration: 0.2 },
  ],
  fail: [
    { frequency: 440, duration: 0.15 },
    { frequency: 392, duration: 0.2 },
  ],
};
