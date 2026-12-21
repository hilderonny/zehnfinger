// Ghost fingers on an on-screen keyboard (DOM, decision 0028): eight fingertips rest on the home row; play() animates a demo.
import { HOME_KEY } from './layout.js';
import { MOVE_MS, PAUSE_MS, PRESS_MS, RETURN_MS } from './ghost-fingers.js';

/** @typedef {import('./ghost-fingers.js').DemoStep} DemoStep */
/** @typedef {{play(steps: DemoStep[], signal: AbortSignal, onStep?: (index: number) => void): Promise<void>, stop(): void}} GhostFingers */

const STEP_MS = MOVE_MS + PRESS_MS + RETURN_MS;
const PRESS_FROM = MOVE_MS / STEP_MS;
const PRESS_TO = (MOVE_MS + PRESS_MS) / STEP_MS;

/** @param {number} ms @param {AbortSignal} signal */
const sleep = (ms, signal) => new Promise((resolve) => {
  const timer = setTimeout(resolve, ms);
  signal.addEventListener('abort', () => { clearTimeout(timer); resolve(undefined); }, { once: true });
});

/**
 * Adds the ghost fingers to a keyboard rendered by `renderKeyboard` (which keeps the layer when it re-renders).
 * @param {HTMLElement} keyboard
 * @returns {GhostFingers}
 */
export function mountGhostFingers(keyboard) {
  const layer = document.createElement('div');
  layer.className = 'ghost-layer';
  layer.setAttribute('aria-hidden', 'true');
  /** @type {Record<string, HTMLElement>} */
  const fingers = Object.fromEntries(Object.keys(HOME_KEY).map((finger) => {
    const element = document.createElement('div');
    element.className = 'ghost-finger';
    element.dataset.finger = finger;
    layer.append(element);
    return [finger, element];
  }));
  keyboard.append(layer);
  /** @type {Animation[]} */ let running = [];

  /** Centre of a key relative to the layer, as a transform. @param {string} key */
  const at = (key, scale = 1) => {
    const element = keyboard.querySelector(`[data-key="${CSS.escape(key)}"]`);
    if (!element) return 'none';
    const box = element.getBoundingClientRect();
    const origin = layer.getBoundingClientRect();
    return `translate(${box.left + box.width / 2 - origin.left}px, ${box.top + box.height / 2 - origin.top}px) translate(-50%, -40%) scale(${scale})`;
  };

  const place = () => {
    const size = keyboard.querySelector('[data-key="f"]')?.getBoundingClientRect().height ?? 0;
    layer.style.setProperty('--ghost-size', `${size * 0.7}px`);
    for (const [finger, element] of Object.entries(fingers)) {
      element.style.transform = at(HOME_KEY[/** @type {keyof typeof HOME_KEY} */ (finger)]);
    }
  };
  new ResizeObserver(place).observe(keyboard);

  const stop = () => {
    for (const animation of running) animation.cancel();
    running = [];
  };

  /** @param {DemoStep} step */
  const animateStep = (step) => {
    const timing = { duration: STEP_MS, easing: 'ease-in-out' };
    running = step.presses.flatMap(({ finger, key }) => {
      const keyElement = keyboard.querySelector(`[data-key="${CSS.escape(key)}"]`);
      const press = keyElement ? [keyElement.animate([
        { offset: PRESS_FROM, transform: 'none', filter: 'none' },
        { offset: (PRESS_FROM + PRESS_TO) / 2, transform: 'translateY(2px)', filter: 'brightness(0.8)' },
        { offset: PRESS_TO, transform: 'none', filter: 'none' },
      ], timing)] : [];
      const element = fingers[finger];
      if (!element) return press; // thumbs have no ghost finger
      const home = element.style.transform;
      return [...press, element.animate([
        { offset: 0, transform: home },
        { offset: PRESS_FROM, transform: at(key) },
        { offset: (PRESS_FROM + PRESS_TO) / 2, transform: at(key, 0.85) },
        { offset: PRESS_TO, transform: at(key) },
        { offset: 1, transform: home },
      ], timing)];
    });
    return Promise.all(running.map((animation) => animation.finished.catch(() => undefined)));
  };

  return {
    async play(steps, signal, onStep) {
      stop();
      place();
      const abort = () => stop();
      signal.addEventListener('abort', abort, { once: true });
      for (const [index, step] of steps.entries()) {
        if (signal.aborted) break;
        onStep?.(index);
        await animateStep(step);
        await sleep(PAUSE_MS, signal);
      }
      signal.removeEventListener('abort', abort);
      if (!signal.aborted) running = []; // an aborted play must not drop the animations of the play that replaced it
    },
    stop,
  };
}
