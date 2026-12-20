// Printable certificate after the course (DOM, decision 0019). The name is never stored.
import { bestPassedSpeed } from './rewards.js';

/** @param {string} id */
const byId = (id) => /** @type {HTMLElement} */ (document.getElementById(id));

/** @param {import('./progress.js').Progress} progress */
export function renderCertificate(progress) {
  const input = /** @type {HTMLInputElement} */ (byId('certificate-name'));
  const name = input.value.trim() || 'Dein Name';
  byId('certificate-line').textContent = `${name} hat den Zehnfinger-Kurs geschafft.`;
  byId('certificate-date').textContent = new Date().toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
  byId('certificate-speed').textContent = `Bestes Tempo: ${bestPassedSpeed(progress)} Anschläge/Min.`;
}
