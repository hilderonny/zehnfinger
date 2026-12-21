// Browser smoke test: the app served under /zehnfinger/ like GitHub Pages.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from '../../scripts/serve.mjs';
import { readProgress } from '../../app/src/progress.js';

/** @type {import('node:http').Server} */ let server;
/** @type {import('playwright').Browser} */ let browser;
let url = '';

before(async () => {
  server = await serve(0);
  const address = /** @type {import('node:net').AddressInfo} */ (server.address());
  url = `http://localhost:${address.port}/zehnfinger/`;
  browser = await chromium.launch();
});

after(async () => {
  await browser.close();
  server.close();
});

/**
 * Opens the app in a fresh context and collects console errors.
 * @param {import('playwright').BrowserContextOptions} [options]
 */
async function open(options) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  /** @type {string[]} */ const errors = [];
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(url);
  return { context, page, errors };
}

/**
 * Presses one character. Playwright knows no key „ö“ etc. on its US layout, so those are dispatched as keydown events.
 * @param {import('playwright').Page} page @param {string} char
 */
async function typeChar(page, char) {
  if (/^[a-z]$/.test(char)) return page.keyboard.press(char);
  if (char === ' ') return page.keyboard.press('Space');
  await page.evaluate((key) => document.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })), char);
}

/** Reads the exercise text from the page and types it. @param {import('playwright').Page} page */
async function typeExercise(page) {
  const text = (await page.textContent('#text')) ?? '';
  for (const char of text) await typeChar(page, char);
}

test('posture hint shows first and blocks typing until closed', async () => {
  const { context, page, errors } = await open();
  assert.equal(await page.isVisible('text=So sitzt du richtig'), true);
  assert.equal(await page.isVisible('#lessons'), false);
  await page.keyboard.press('Enter');
  assert.equal(await page.isVisible('#posture'), false);
  assert.equal(await page.isVisible('#lessons'), true);
  await page.click('#posture-open');
  assert.equal(await page.isVisible('#posture'), true);
  await page.click('#posture-start');
  assert.equal(await page.isVisible('#lessons'), true);
  assert.deepEqual(errors, []);
  await context.close();
});

test('overview shows lesson 1 open and lesson 2 locked', async () => {
  const { context, page, errors } = await open();
  await page.click('#posture-start');
  assert.equal(await page.locator('.tile').count(), 17);
  assert.equal(await page.isEnabled('[data-lesson="l01"]'), true);
  assert.equal(await page.isDisabled('[data-lesson="l02"]'), true);
  assert.match(await page.textContent('[data-lesson="l02"]') ?? '', /Gesperrt/);
  assert.deepEqual(errors, []);
  await context.close();
});

test('keyboard colours only the keys of the exercise and marks the bumps on f and j', async () => {
  const { context, page } = await open();
  await page.click('#posture-start');
  await page.click('[data-lesson="l01"]');
  assert.equal(await page.getAttribute('[data-key="q"]', 'class'), 'key unused');
  assert.equal(await page.getAttribute('[data-key="a"]', 'class'), 'key unused');
  assert.match(await page.getAttribute('[data-key="f"]', 'class') ?? '', /finger-leftIndex/);
  assert.equal(await page.locator('.key.bump').count(), 2);
  await context.close();
});

test('playing lesson 1 shows the result, unlocks lesson 2, and keeps it after reload', async () => {
  const { context, page, errors } = await open();
  await page.click('#posture-start');
  await page.click('[data-lesson="l01"]');
  await page.keyboard.press('x');
  assert.equal(await page.textContent('#errors'), '1');
  assert.equal(await page.locator('.char.current.error').count(), 1);
  assert.match(await page.textContent('#hint') ?? '', /linker Zeigefinger/);
  await typeExercise(page);
  assert.equal(await page.isVisible('#result'), true);
  assert.match(await page.textContent('#result-accuracy') ?? '', /^Genauigkeit: 9\d %$/);
  assert.match(await page.textContent('#result-speed') ?? '', /^Tempo: \d+ Anschläge\/Min\.$/);
  assert.equal(await page.textContent('#result-message'), 'Nächste Lektion freigeschaltet!');
  assert.equal(await page.isVisible('#result-next'), true);
  await page.keyboard.press('Escape');
  assert.equal(await page.isVisible('#lessons'), true);
  assert.equal(await page.isEnabled('[data-lesson="l02"]'), true);
  await page.reload();
  await page.click('#posture-start');
  assert.equal(await page.isEnabled('[data-lesson="l02"]'), true);
  assert.match(await page.textContent('[data-lesson="l01"]') ?? '', /Beste: 9\d %/);
  assert.deepEqual(errors, []);
  await context.close();
});

test('Escape and „Übersicht“ return from the exercise to the overview', async () => {
  const { context, page, errors } = await open();
  await page.click('#posture-start');
  await page.click('[data-lesson="l01"]');
  assert.equal(await page.isVisible('#text'), true);
  await page.keyboard.press('Escape');
  assert.equal(await page.isVisible('#lessons'), true);
  await page.click('[data-lesson="l01"]');
  await page.click('#exercise-back');
  assert.equal(await page.isVisible('#lessons'), true);
  assert.deepEqual(errors, []);
  await context.close();
});

test('theme button switches the theme and the choice survives a reload', async () => {
  const { context, page, errors } = await open();
  const before = await page.getAttribute('html', 'data-theme');
  await page.click('#posture-start');
  await page.click('#settings-open');
  await page.click('#theme-toggle');
  const after = await page.getAttribute('html', 'data-theme');
  assert.notEqual(after, before);
  await page.reload();
  assert.equal(await page.getAttribute('html', 'data-theme'), after);
  assert.deepEqual(errors, []);
  await context.close();
});

test('service worker registers and the app reloads offline', async () => {
  const { context, page, errors } = await open();
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload(); // now controlled by the service worker
  await context.setOffline(true);
  await page.reload();
  await page.click('#posture-start');
  assert.equal(await page.locator('.tile').count(), 17);
  await page.click('[data-lesson="l01"]');
  assert.equal(await page.locator('.key').count() > 40, true);
  assert.equal(await page.locator('.char').count() >= 40, true);
  assert.deepEqual(errors, []);
  await context.close();
});

/** Progress with lesson 1 passed, as an import file. */
const IMPORT_FILE = {
  name: 'stand.json',
  mimeType: 'application/json',
  buffer: Buffer.from(JSON.stringify({
    version: 1,
    totalKeystrokes: 3200,
    lessons: { l01: { bestAccuracy: 0.95, bestSpeed: 80, attempts: 2, perfectAtAttempt: null, lastErrorCount: 4, everFailed: true } },
  })),
};

test('export downloads the progress as a file named by date', async () => {
  const { context, page, errors } = await open();
  await page.click('#posture-start');
  await page.click('#settings-open');
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#export-button')]);
  assert.match(download.suggestedFilename(), /^zehnfinger-speicherstand-\d{4}-\d{2}-\d{2}\.json$/);
  const { readFile } = await import('node:fs/promises');
  assert.notEqual(readProgress(await readFile(await download.path(), 'utf8')), null);
  assert.deepEqual(errors, []);
  await context.close();
});

test('import asks first; cancel keeps the state, replace unlocks and survives reload', async () => {
  const { context, page, errors } = await open();
  await page.click('#posture-start');
  await page.click('#settings-open');
  await page.setInputFiles('#import-file', IMPORT_FILE);
  await page.waitForSelector('#import-confirm[open]');
  assert.equal(await page.textContent('#import-summary'), 'Lektion 2 erreicht · 3.200 Anschläge – deinen aktuellen Stand ersetzen?');
  await page.click('#import-cancel');
  await page.click('#settings-close');
  assert.equal(await page.isDisabled('[data-lesson="l02"]'), true);
  await page.click('#settings-open');
  await page.setInputFiles('#import-file', IMPORT_FILE);
  await page.click('#import-replace');
  assert.equal(await page.textContent('#save-message'), 'Speicherstand geladen.');
  await page.click('#settings-close');
  assert.equal(await page.isEnabled('[data-lesson="l02"]'), true);
  await page.reload();
  await page.click('#posture-start');
  assert.equal(await page.isEnabled('[data-lesson="l02"]'), true);
  assert.deepEqual(errors, []);
  await context.close();
});

test('an invalid file shows a message and changes nothing', async () => {
  const { context, page, errors } = await open();
  await page.click('#posture-start');
  await page.click('#settings-open');
  await page.setInputFiles('#import-file', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"version":9}') });
  await page.waitForFunction(() => document.getElementById('save-message')?.textContent !== '');
  assert.equal(await page.textContent('#save-message'), 'Diese Datei ist kein Zehnfinger-Speicherstand.');
  assert.equal(await page.isVisible('#import-confirm'), false);
  assert.deepEqual(errors, []);
  await context.close();
});

test('sound button toggles and the choice survives a reload; tones cause no errors', async () => {
  const { context, page, errors } = await open();
  assert.equal(await page.textContent('#sound-toggle'), '🔊 Ton an');
  await page.click('#posture-start');
  await page.click('[data-lesson="l01"]');
  await page.keyboard.press('x');
  await page.keyboard.press('Escape');
  await page.click('#settings-open');
  await page.click('#sound-toggle');
  assert.equal(await page.textContent('#sound-toggle'), '🔇 Ton aus');
  await page.reload();
  assert.equal(await page.textContent('#sound-toggle'), '🔇 Ton aus');
  assert.deepEqual(errors, []);
  await context.close();
});

test('keyboard hint shows only without a fine pointer and hides at the first key press', async () => {
  const desktop = await open();
  await desktop.page.click('#posture-start');
  assert.equal(await desktop.page.isVisible('#keyboard-hint'), false);
  await desktop.context.close();

  const { context, page, errors } = await open({ hasTouch: true, isMobile: true });
  await page.click('#posture-start');
  assert.equal(await page.isVisible('#keyboard-hint'), true);
  await page.keyboard.press('a');
  assert.equal(await page.isVisible('#keyboard-hint'), false);
  assert.deepEqual(errors, []);
  await context.close();
});

/** @param {object} lessonFields @param {number} count lessons 1..count @param {number} [totalKeystrokes] */
function progressFile(lessonFields, count, totalKeystrokes = 1500) {
  const lessons = Object.fromEntries(Array.from({ length: count }, (_, i) => [`l${String(i + 1).padStart(2, '0')}`, {
    bestAccuracy: 0.99, bestSpeed: 70, attempts: 2, perfectAtAttempt: null, lastErrorCount: 1, everFailed: false, stars: 3, ...lessonFields,
  }]));
  return { name: 'p.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ version: 1, totalKeystrokes, lessons })) };
}

/** @param {import('playwright').Page} page @param {ReturnType<typeof progressFile>} file */
async function importProgress(page, file) {
  await page.click('#settings-open');
  await page.setInputFiles('#import-file', file);
  await page.click('#import-replace');
  await page.click('#settings-close');
}

test('lesson 1 gives stars on the result page and the tile', async () => {
  const { context, page, errors } = await open();
  await page.click('#posture-start');
  await page.click('[data-lesson="l01"]');
  await typeExercise(page);
  assert.match(await page.textContent('#result-stars') ?? '', /^[★☆]{3}$/);
  await page.click('#result-back');
  assert.match(await page.textContent('[data-lesson="l01"] .tile-stars') ?? '', /^[★☆]{3}$/);
  assert.deepEqual(errors, []);
  await context.close();
});

test('showcase lists 13 badges and marks the earned ones', async () => {
  const { context, page, errors } = await open();
  await page.click('#posture-start');
  await importProgress(page, progressFile({ perfectAtAttempt: 2 }, 4));
  await page.click('#badges-open');
  assert.equal(await page.locator('.badge').count(), 13);
  const earned = await page.locator('.badge.earned').evaluateAll((els) => els.map((el) => /** @type {HTMLElement} */ (el).dataset.badge));
  assert.deepEqual(earned, ['home-row', 'perfect', 'three-stars', 'speed-60', 'keys-1000', 'persevere-1']);
  assert.match(await page.textContent('[data-badge="speed-100"]') ?? '', /Tippe 100 Anschläge pro Minute\./);
  assert.match(await page.textContent('[data-lesson="l01"]') ?? '', /Gemeistert · im 2\. Versuch fehlerfrei/);
  await page.keyboard.press('Escape');
  assert.equal(await page.isVisible('#lessons'), true);
  assert.deepEqual(errors, []);
  await context.close();
});

test('certificate appears after the course; the name is shown but never stored', async () => {
  const { context, page, errors } = await open();
  await page.click('#posture-start');
  assert.equal(await page.isVisible('#certificate-open'), false);
  await importProgress(page, progressFile({}, 17));
  assert.equal(await page.isVisible('#certificate-open'), true);
  await page.click('#certificate-open');
  await page.keyboard.type('Mia Sophie');
  assert.equal(await page.textContent('#certificate-line'), 'Mia Sophie hat den Zehnfinger-Kurs geschafft.');
  assert.equal(await page.textContent('#certificate-speed'), 'Bestes Tempo: 70 Anschläge/Min.');
  const stored = await page.evaluate(() => Object.values(localStorage).join(' '));
  assert.ok(!stored.includes('Mia'));
  assert.deepEqual(errors, []);
  await context.close();
});

test('break hint shows on the result page after 15 minutes of practice', async () => {
  const { context, page, errors } = await open();
  await page.clock.install();
  await page.reload();
  await page.click('#posture-start');
  for (let minute = 0; minute < 16; minute += 4) {
    await page.clock.fastForward('04:00');
    await page.keyboard.press('Shift');
  }
  await page.click('[data-lesson="l01"]');
  await typeExercise(page);
  assert.equal(await page.isVisible('text=Zeit für eine Pause!'), true);
  await page.click('#result-again');
  await typeExercise(page);
  assert.equal(await page.isVisible('#result-break'), false);
  assert.deepEqual(errors, []);
  await context.close();
});

test('header has three buttons; Escape closes the settings dialog and keeps the screen', async () => {
  const { context, page, errors } = await open();
  await page.click('#posture-start');
  assert.deepEqual(await page.locator('header button').allTextContents(), ['Abzeichen', 'Haltung', '⚙ Einstellungen']);
  await page.click('[data-lesson="l01"]');
  await page.click('#settings-open');
  assert.equal(await page.isVisible('#settings'), true);
  await page.keyboard.press('Escape');
  assert.equal(await page.isVisible('#settings'), false);
  assert.equal(await page.isVisible('#text'), true);
  assert.deepEqual(errors, []);
  await context.close();
});

test('reset: cancel keeps progress, backup downloads, „Alles löschen“ resets only progress', async () => {
  const { context, page, errors } = await open();
  await page.click('#posture-start');
  await importProgress(page, progressFile({}, 1));
  await page.click('#settings-open');
  await page.click('#theme-toggle');
  await page.click('#sound-toggle');
  const theme = await page.getAttribute('html', 'data-theme');
  await page.click('#reset-button');
  assert.equal(await page.textContent('#reset-summary'), 'Gelöscht werden: Lektion 2 erreicht · 1.500 Anschläge · 3 Abzeichen.');
  await page.click('#reset-cancel');
  await page.click('#settings-close');
  assert.equal(await page.isEnabled('[data-lesson="l02"]'), true);

  await page.click('#settings-open');
  await page.click('#reset-button');
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#reset-save')]);
  assert.match(download.suggestedFilename(), /^zehnfinger-speicherstand-/);
  assert.equal(await page.isVisible('#reset-confirm'), true);
  await page.click('#reset-confirm-button');
  assert.equal(await page.isVisible('#settings'), false);
  assert.equal(await page.isDisabled('[data-lesson="l02"]'), true);
  await page.reload();
  await page.click('#posture-start');
  assert.equal(await page.isDisabled('[data-lesson="l02"]'), true);
  assert.equal(await page.getAttribute('html', 'data-theme'), theme);
  assert.equal(await page.textContent('#sound-toggle'), '🔇 Ton aus');
  assert.deepEqual(errors, []);
  await context.close();
});
