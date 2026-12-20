// Plays the tones of sound.js with Web Audio (DOM). Quiet, never throws.
import { TONES } from './sound.js';

/** @type {AudioContext|null} */
let context = null;
let enabled = true;

/** @param {boolean} on */
export function setSoundEnabled(on) {
  enabled = on;
}

/** @param {import('./sound.js').ToneName} name */
export function playTone(name) {
  if (!enabled || typeof AudioContext === 'undefined') return;
  try {
    context ??= new AudioContext();
    let start = context.currentTime;
    for (const { frequency, duration } of TONES[name]) {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.08, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + duration);
      start += duration;
    }
  } catch {
    // Sound is optional feedback; ignore audio failures.
  }
}
