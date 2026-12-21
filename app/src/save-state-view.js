// Save state in the settings dialog: export to and import from a JSON file (DOM, decisions 0022, 0027).
import { readProgress } from './progress.js';
import { exportFileName, serializeProgress, summarizeProgress, summaryText } from './save-state.js';

/** @param {string} id */
const byId = (id) => /** @type {HTMLElement} */ (document.getElementById(id));

/**
 * @param {() => import('./progress.js').Progress} getProgress
 * @param {(progress: import('./progress.js').Progress) => void} onImport replaces the current progress
 */
export function initSaveState(getProgress, onImport) {
  const message = byId('save-message');
  const fileInput = /** @type {HTMLInputElement} */ (byId('import-file'));
  const dialog = /** @type {HTMLDialogElement} */ (byId('import-confirm'));
  /** @type {import('./progress.js').Progress|null} */
  let pending = null;

  byId('export-button').addEventListener('click', () => {
    exportProgress(getProgress());
    message.textContent = '';
  });

  byId('import-button').addEventListener('click', () => fileInput.click());

  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    fileInput.value = '';
    if (!file) return;
    pending = readProgress(await file.text());
    if (pending === null) {
      message.textContent = 'Diese Datei ist kein Zehnfinger-Speicherstand.';
      return;
    }
    message.textContent = '';
    byId('import-summary').textContent = `${summaryText(summarizeProgress(pending))} – deinen aktuellen Stand ersetzen?`;
    dialog.showModal();
  });

  byId('import-replace').addEventListener('click', () => {
    dialog.close();
    if (pending) onImport(pending);
    pending = null;
    message.textContent = 'Speicherstand geladen.';
  });

  byId('import-cancel').addEventListener('click', () => {
    dialog.close();
    pending = null;
  });
}

/** Downloads the progress as a save state file. @param {import('./progress.js').Progress} progress */
export function exportProgress(progress) {
  const url = URL.createObjectURL(new Blob([serializeProgress(progress)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = exportFileName(new Date());
  link.click();
  URL.revokeObjectURL(url);
}

/** Resets the message when the settings dialog opens. */
export function resetSaveMessage() {
  byId('save-message').textContent = '';
}
