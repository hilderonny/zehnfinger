// Browser smoke test: the app served under /zehnfinger/ like GitHub Pages.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from '../../scripts/serve.mjs';
import { readProgress } from '../../app/src/progress.js';
import { WORLDS } from '../../app/src/lessons.js';
import { formatRaceTime } from '../../app/src/race-game.js';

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

/** Closes the first-start welcome page and posture hint (0061). @param {import('playwright').Page} page */
async function skipIntro(page) {
  await page.click('#welcome-next');
  await page.click('#posture-start');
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

/** Opens world 1 (its single planet) and starts the exercise `fj`. @param {import('playwright').Page} page */
async function startFj(page) {
  await page.click('[data-world="w1"]');
  await page.click('[data-exercise="fj"]');
}

/** Reads the exercise text from the page and types it. @param {import('playwright').Page} page */
async function typeExercise(page) {
  const text = (await page.textContent('#text')) ?? '';
  for (const char of text) await typeChar(page, char);
}

test('first start shows the welcome page, then the posture hint; both block typing (0050, 0061)', async () => {
  const { context, page, errors } = await open();
  assert.equal(await page.isVisible('text=Tippen lernen mit zehn Fingern'), true);
  assert.equal(await page.isVisible('#posture'), false);
  assert.equal(await page.isVisible('#lessons'), false);
  await page.keyboard.press('f');
  assert.equal(await page.isVisible('#welcome'), true);
  await page.keyboard.press('Enter');
  assert.equal(await page.isVisible('#welcome'), false);
  assert.equal(await page.isVisible('#posture-title'), true);
  assert.equal(await page.isVisible('#posture-back'), true);
  assert.equal(await page.isVisible('#posture-dots'), true);
  await page.click('#posture-back');
  assert.equal(await page.isVisible('#welcome'), true);
  assert.equal(await page.isVisible('#posture'), false);
  await page.click('#welcome-next');
  assert.equal(await page.isVisible('#posture'), true);
  assert.equal(await page.isVisible('#lessons'), false);
  await page.keyboard.press('Enter');
  assert.equal(await page.isVisible('#posture'), false);
  assert.equal(await page.isVisible('#lessons'), true);
  await page.click('#posture-open');
  assert.equal(await page.isVisible('#posture'), true);
  assert.equal(await page.isVisible('#posture-back'), false);
  assert.equal(await page.isVisible('#posture-dots'), false);
  await page.click('#posture-start');
  assert.equal(await page.isVisible('#lessons'), true);
  await page.reload();
  assert.equal(await page.isVisible('#welcome'), false);
  assert.equal(await page.isVisible('#posture'), false);
  assert.equal(await page.isVisible('#lessons'), true);
  assert.deepEqual(errors, []);
  await context.close();
});

test('star map shows six worlds, only Grundreihe open; its planet shows fj open and dk locked', async () => {
  const { context, page, errors } = await open();
  await skipIntro(page);
  assert.equal(await page.locator('[data-world]').count(), 6);
  assert.equal(await page.isEnabled('[data-world="w1"]'), true);
  assert.equal(await page.isDisabled('[data-world="w2"]'), true);
  assert.match(await page.textContent('[data-world="w2"]') ?? '', /Gesperrt/);
  assert.match(await page.textContent('[data-world="w1"]') ?? '', /0\/7 geschafft/);
  await page.click('[data-world="w1"]');
  assert.equal(await page.textContent('#planet-title'), 'Planet Grundreihe');
  assert.equal(await page.textContent('#planet-back'), '← Sternenkarte');
  assert.equal(await page.isEnabled('[data-exercise="fj"]'), true);
  assert.equal(await page.isDisabled('[data-exercise="dk"]'), true);
  await page.keyboard.press('Escape');
  assert.equal(await page.isVisible('#lessons'), true);
  assert.deepEqual(errors, []);
  await context.close();
});

test('keyboard colours only the keys of the exercise and marks the bumps on f and j', async () => {
  const { context, page } = await open();
  await skipIntro(page);
  await startFj(page);
  assert.equal(await page.getAttribute('[data-key="q"]', 'class'), 'key unused');
  assert.equal(await page.getAttribute('[data-key="a"]', 'class'), 'key unused');
  assert.match(await page.getAttribute('[data-key="f"]', 'class') ?? '', /finger-leftIndex/);
  assert.equal(await page.locator('.key.bump').count(), 2);
  await context.close();
});

test('playing fj shows the result, opens dk, and keeps it after reload', async () => {
  const { context, page, errors } = await open();
  await skipIntro(page);
  await startFj(page);
  assert.equal(await page.textContent('#exercise-title'), 'Grundreihe · f j');
  await page.keyboard.press('x');
  assert.equal(await page.textContent('#errors'), '1');
  assert.equal(await page.locator('.char.current.error').count(), 1);
  assert.match(await page.textContent('#hint') ?? '', /linker Zeigefinger/);
  await typeExercise(page);
  assert.equal(await page.isVisible('#result'), true);
  assert.match(await page.textContent('#result-accuracy') ?? '', /^Genauigkeit: 9\d %$/);
  assert.match(await page.textContent('#result-speed') ?? '', /^Tempo: \d+ Anschläge\/Min\.$/);
  assert.equal(await page.textContent('#result-message'), 'Nächste Übung freigeschaltet!');
  assert.equal(await page.isVisible('#result-next'), true);
  await page.keyboard.press('Escape');
  assert.equal(await page.isVisible('#planet'), true);
  assert.equal(await page.isEnabled('[data-exercise="dk"]'), true);
  await page.reload();
  assert.match(await page.textContent('[data-world="w1"]') ?? '', /1\/7 geschafft/);
  await page.click('[data-world="w1"]');
  assert.equal(await page.isEnabled('[data-exercise="dk"]'), true);
  assert.match(await page.textContent('[data-exercise="fj"]') ?? '', /[★☆]{3}/);
  assert.deepEqual(errors, []);
  await context.close();
});

test('progress from the legacy key is migrated; an old tab writing it cannot overwrite newer progress (0046)', async () => {
  const { context, page, errors } = await open();
  const entry = { bestAccuracy: 0.97, bestSpeed: 40, attempts: 1, perfectAtAttempt: null, lastErrorCount: 1, everFailed: false, stars: 2 };
  await page.evaluate((lessons) => localStorage.setItem('zehnfinger.progress',
    JSON.stringify({ version: 1, totalKeystrokes: 100, lessons })), { l01: entry });
  await page.reload();
  await skipIntro(page);
  assert.match(await page.textContent('[data-world="w1"]') ?? '', /1\/7 geschafft/);
  const exercises = { fj: entry, dk: entry };
  await page.evaluate((saved) => localStorage.setItem('zehnfinger.progress.v2', JSON.stringify(saved)),
    { version: 2, totalKeystrokes: 200, exercises, keys: {} });
  await page.reload();
  assert.match(await page.textContent('[data-world="w1"]') ?? '', /2\/7 geschafft/);
  assert.deepEqual(errors, []);
  await context.close();
});

test('world 1: Escape and „← …“ go from the exercise to the planet, then to the star map', async () => {
  const { context, page, errors } = await open();
  await skipIntro(page);
  await startFj(page);
  assert.equal(await page.isVisible('#text'), true);
  assert.equal(await page.textContent('#exercise-back'), '← Planet Grundreihe');
  await page.keyboard.press('Escape');
  assert.equal(await page.isVisible('#planet'), true);
  await page.keyboard.press('Escape');
  assert.equal(await page.isVisible('#lessons'), true);
  await startFj(page);
  await page.click('#exercise-back');
  assert.equal(await page.isVisible('#planet'), true);
  await page.click('#planet-back');
  assert.equal(await page.isVisible('#lessons'), true);
  assert.deepEqual(errors, []);
  await context.close();
});

test('theme button switches the theme and the choice survives a reload', async () => {
  const { context, page, errors } = await open();
  const before = await page.getAttribute('html', 'data-theme');
  await skipIntro(page);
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
  await skipIntro(page);
  assert.equal(await page.locator('[data-world]').count(), 6);
  await startFj(page);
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
  await skipIntro(page);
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
  await skipIntro(page);
  await page.click('#settings-open');
  await page.setInputFiles('#import-file', IMPORT_FILE);
  await page.waitForSelector('#import-confirm[open]');
  assert.equal(await page.textContent('#import-summary'), 'Grundreihe erreicht · 3.200 Anschläge – deinen aktuellen Stand ersetzen?');
  await page.click('#import-cancel');
  await page.click('#settings-close');
  await page.click('[data-world="w1"]');
  assert.equal(await page.isDisabled('[data-exercise="dk"]'), true);
  await page.click('#settings-open');
  await page.setInputFiles('#import-file', IMPORT_FILE);
  await page.click('#import-replace');
  assert.equal(await page.textContent('#save-message'), 'Speicherstand geladen.');
  await page.click('#settings-close');
  assert.equal(await page.isEnabled('[data-exercise="dk"]'), true);
  await page.reload();
  await page.click('[data-world="w1"]');
  assert.equal(await page.isEnabled('[data-exercise="dk"]'), true);
  assert.deepEqual(errors, []);
  await context.close();
});

test('an invalid file shows a message and changes nothing', async () => {
  const { context, page, errors } = await open();
  await skipIntro(page);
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
  await skipIntro(page);
  await startFj(page);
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
  await skipIntro(desktop.page);
  assert.equal(await desktop.page.isVisible('#keyboard-hint'), false);
  await desktop.context.close();

  const { context, page, errors } = await open({ hasTouch: true, isMobile: true });
  await skipIntro(page);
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

test('fj gives stars on the result page and the stage button', async () => {
  const { context, page, errors } = await open();
  await skipIntro(page);
  await startFj(page);
  await typeExercise(page);
  assert.match(await page.textContent('#result-stars') ?? '', /^[★☆]{3}$/);
  await page.click('#result-back');
  assert.match(await page.textContent('[data-exercise="fj"] .tile-stars') ?? '', /^[★☆]{3}$/);
  assert.deepEqual(errors, []);
  await context.close();
});

test('showcase lists 34 badges and marks the earned ones', async () => {
  const { context, page, errors } = await open();
  await skipIntro(page);
  await importProgress(page, progressFile({ perfectAtAttempt: 2 }, 5));
  await page.click('#badges-open');
  assert.equal(await page.locator('.badge').count(), 34);
  assert.equal(await page.textContent('#badges-total'), 'Bisher getippt: 1.500 Anschläge');
  const earned = await page.locator('.badge.earned').evaluateAll((els) => els.map((el) => /** @type {HTMLElement} */ (el).dataset.badge));
  assert.deepEqual(earned, ['home-row', 'perfect', 'three-stars', 'three-stars-5', 'speed-60', 'keys-1000', 'persevere-1', 'persevere-5']);
  assert.match(await page.textContent('[data-badge="speed-100"]') ?? '', /Tippe 100 Anschläge pro Minute in einer Wörter-Übung\./);
  assert.equal(await page.textContent('[data-badge="keys-10000"] .badge-progress'), '1.500 / 10.000');
  assert.equal(await page.locator('[data-badge="keys-1000"] .badge-progress').count(), 0);
  // Badges without any progress show only a question mark (0048).
  assert.equal(await page.textContent('[data-badge="keys-10000"] .badge-name'), '10.000 Anschläge');
  assert.equal(await page.textContent('[data-badge="mastered-10"]'), '?');
  await page.keyboard.press('Escape');
  assert.equal(await page.isVisible('#lessons'), true);
  await page.click('[data-world="w1"]');
  assert.equal(await page.getAttribute('[data-exercise="fj"] .stage-medal', 'title'), 'Fehlerfrei · im 2. Versuch');
  assert.deepEqual(errors, []);
  await context.close();
});

test('mastery: the fifth fast error-free run of fj shows „Gemeistert!“, the station and the head (0047)', async () => {
  const { context, page, errors } = await open();
  await skipIntro(page);
  const fj = { bestAccuracy: 1, bestSpeed: 70, attempts: 4, perfectAtAttempt: 1, lastErrorCount: 0, everFailed: false, stars: 3, masterRuns: 4 };
  const file = JSON.stringify({ version: 2, totalKeystrokes: 400, exercises: { fj } });
  await importProgress(page, { name: 'p.json', mimeType: 'application/json', buffer: Buffer.from(file) });
  await startFj(page);
  await typeExercise(page);
  assert.equal(await page.textContent('#result-title'), 'Gemeistert!');
  assert.equal(await page.textContent('#result-praise .master-line'), '🏆 Übung gemeistert');
  await page.click('#result-back');
  assert.equal(await page.textContent('[data-exercise="fj"] .stage-master'), 'Gemeistert');
  assert.equal(await page.locator('[data-exercise="fj"] .stage-trophy').count(), 1);
  assert.equal(await page.locator('[data-exercise="fj"] .stage-medal').count(), 0);
  assert.match(await page.textContent('#planet-summary') ?? '', / · 🏆 1 gemeistert$/);
  assert.deepEqual(errors, []);
  await context.close();
});

test('certificate appears after the course; the name is shown but never stored', async () => {
  const { context, page, errors } = await open();
  await skipIntro(page);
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
  await skipIntro(page);
  for (let minute = 0; minute < 16; minute += 4) {
    await page.clock.fastForward('04:00');
    await page.keyboard.press('Shift');
  }
  await startFj(page);
  await typeExercise(page);
  assert.equal(await page.isVisible('text=Zeit für eine Pause!'), true);
  await page.click('#result-again');
  await typeExercise(page);
  assert.equal(await page.isVisible('#result-break'), false);
  assert.deepEqual(errors, []);
  await context.close();
});

test('header has four buttons; Escape closes the settings dialog and keeps the screen', async () => {
  const { context, page, errors } = await open();
  await skipIntro(page);
  assert.deepEqual(await page.locator('header button').allTextContents(), ['Statistik', 'Abzeichen', 'Haltung', '⚙ Einstellungen']);
  await startFj(page);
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
  await skipIntro(page);
  await importProgress(page, progressFile({}, 1));
  await page.click('#settings-open');
  await page.click('#theme-toggle');
  await page.click('#sound-toggle');
  const theme = await page.getAttribute('html', 'data-theme');
  await page.click('#reset-button');
  assert.equal(await page.textContent('#reset-summary'), 'Gelöscht werden: Grundreihe erreicht · 1.500 Anschläge · 2 Abzeichen.');
  await page.click('#reset-cancel');
  await page.click('#settings-close');
  await page.click('[data-world="w1"]');
  assert.equal(await page.isEnabled('[data-exercise="dk"]'), true);

  await page.click('#settings-open');
  await page.click('#reset-button');
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#reset-save')]);
  assert.match(download.suggestedFilename(), /^zehnfinger-speicherstand-/);
  assert.equal(await page.isVisible('#reset-confirm'), true);
  await page.click('#reset-confirm-button');
  assert.equal(await page.isVisible('#settings'), false);
  await page.click('[data-world="w1"]');
  assert.equal(await page.isDisabled('[data-exercise="dk"]'), true);
  await page.reload();
  await page.click('[data-world="w1"]');
  assert.equal(await page.isDisabled('[data-exercise="dk"]'), true);
  assert.equal(await page.getAttribute('html', 'data-theme'), theme);
  assert.equal(await page.textContent('#sound-toggle'), '🔇 Ton aus');
  assert.deepEqual(errors, []);
  await context.close();
});

test('a version 1 file with l01–l05 opens gh-move-1 with the card; „Los geht’s“ starts it with the hint', async () => {
  const { context, page, errors } = await open();
  await skipIntro(page);
  await importProgress(page, progressFile({}, 5));
  assert.equal(await page.isEnabled('[data-world="w2"]'), true);
  await page.click('[data-world="w2"]');
  await page.click('[data-lesson="gh"]');
  assert.equal(await page.isEnabled('[data-exercise="gh-move-1"]'), true);
  await page.click('[data-exercise="gh-move-1"]');
  assert.equal(await page.isVisible('#intro'), true);
  assert.equal(await page.textContent('#intro-title'), 'g h');
  assert.match(await page.textContent('#intro-hints') ?? '', /Linker Zeigefinger von f nach g – und zurück auf f\./);
  await page.click('#intro-start');
  assert.equal(await page.isVisible('#intro'), false);
  assert.equal(await page.textContent('#exercise-title'), 'Zeigefinger-Strecke · g h · Bewegung g');
  assert.match(await page.textContent('#stage-hint') ?? '', /von f nach g/);
  assert.match(await page.textContent('#text') ?? '', /^fg/);
  await page.keyboard.press('Escape');
  await page.click('[data-intro="gh"]');
  assert.equal(await page.isVisible('#intro'), true);
  await page.click('#intro-close');
  assert.deepEqual(errors, []);
  await context.close();
});

test('„Nächste Übung“ from home goes to world 2', async () => {
  const { context, page, errors } = await open();
  await skipIntro(page);
  await importProgress(page, progressFile({}, 4));
  await page.click('[data-world="w1"]');
  await page.click('[data-exercise="home"]');
  await typeExercise(page);
  await page.click('#result-next');
  assert.equal(await page.isVisible('#intro'), true);
  assert.equal(await page.textContent('#planet-title'), 'Planet gh');
  assert.match(await page.textContent('#planet-summary') ?? '', /^Zeigefinger-Strecke · 0\/5 geschafft/);
  await page.click('#intro-start');
  assert.equal(await page.textContent('#exercise-title'), 'Zeigefinger-Strecke · g h · Bewegung g');
  assert.deepEqual(errors, []);
  await context.close();
});

test('ghost fingers: Vormachen on a move exercise, a key stops it, „Zeig’s mir“ replays; the card loops', async () => {
  const { context, page, errors } = await open();
  await skipIntro(page);
  await startFj(page);
  assert.equal(await page.locator('#keyboard .ghost-finger').count(), 8);
  assert.equal(await page.isVisible('#show-me'), false);
  assert.equal(await page.getAttribute('body', 'data-demo'), null);
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await importProgress(page, progressFile({}, 5));
  await page.click('[data-world="w2"]');
  await page.click('[data-lesson="gh"]');
  await page.click('[data-exercise="gh-move-1"]');
  assert.equal(await page.locator('#intro .ghost-finger').count(), 8);
  await page.waitForFunction(() => document.querySelector('#intro-keyboard')?.getAnimations({ subtree: true }).length);
  await page.click('#intro-start');
  assert.equal(await page.isVisible('#intro'), false);
  await page.waitForFunction(() => document.querySelector('#intro-keyboard')?.getAnimations({ subtree: true }).length === 0);
  assert.equal(await page.getAttribute('body', 'data-demo'), 'running');
  assert.equal(await page.isVisible('#show-me'), true);
  await page.waitForSelector('.char.demo');
  assert.equal(await page.locator('.char.typed').count(), 0);
  const text = (await page.textContent('#text')) ?? '';
  await typeChar(page, text[0]);
  assert.equal(await page.getAttribute('body', 'data-demo'), null);
  assert.equal(await page.locator('.char.typed').count(), 1);
  assert.equal(await page.locator('.char.demo').count(), 0);
  await page.click('#show-me');
  assert.equal(await page.getAttribute('body', 'data-demo'), 'running');
  await page.waitForSelector('body:not([data-demo])', { timeout: 8000 });
  assert.equal(await page.locator('.char.typed').count(), 1);
  assert.deepEqual(errors, []);
  await context.close();
});

test('adaptive practice: tile after mistakes, exercise of the weak key without stars, credit only keystrokes', async () => {
  const { context, page, errors } = await open();
  await skipIntro(page);
  assert.equal(await page.isVisible('#adaptive-tile'), false);
  const entry = { bestAccuracy: 0.95, bestSpeed: 40, attempts: 1, perfectAtAttempt: null, lastErrorCount: 4, everFailed: false, stars: 2, masterRuns: 0 };
  const saved = { version: 2, totalKeystrokes: 500, exercises: { fj: entry, dk: entry }, keys: { k: { hits: 30, errors: 6 }, f: { hits: 30, errors: 0 } } };
  await importProgress(page, { name: 'p.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(saved)) });
  assert.equal(await page.textContent('#adaptive-tile kbd'), 'k');
  await page.click('#adaptive-tile');
  assert.equal(await page.textContent('#exercise-title'), 'Schwachstellen · k');
  assert.equal(await page.isVisible('#show-me'), false);
  assert.match(await page.textContent('#text') ?? '', /k/);
  await typeExercise(page);
  assert.equal(await page.textContent('#result-message'), 'Geübt: k');
  assert.equal(await page.isVisible('#result-stars'), false);
  assert.equal(await page.isVisible('#result-next'), false);
  const stored = readProgress(await page.evaluate(() => localStorage.getItem('zehnfinger.progress.v2')));
  assert.ok((stored?.totalKeystrokes ?? 0) > 500);
  assert.deepEqual(stored?.exercises, saved.exercises);
  assert.ok((stored?.keys.k.hits ?? 0) > 27);
  await page.keyboard.press('Escape');
  assert.equal(await page.isVisible('#lessons'), true);
  assert.deepEqual(errors, []);
  await context.close();
});

test('star system and planet: Escape chain, back buttons and breadcrumbs; locked items are disabled', async () => {
  const { context, page, errors } = await open();
  await skipIntro(page);
  await importProgress(page, progressFile({}, 6)); // l01–l06: up to lesson ei
  await page.click('[data-world="w3"]');
  assert.equal(await page.textContent('#world-title'), 'Welt 3 · Obere Reihe');
  assert.equal(await page.textContent('#world-crumbs'), 'Sternenkarte›Obere Reihe');
  assert.equal(await page.isEnabled('[data-lesson="ru"]'), true);
  assert.equal(await page.isDisabled('[data-lesson="tz"]'), true);
  assert.equal(await page.getAttribute('[data-lesson="tz"]', 'title'), 'Planet t z – gesperrt');
  assert.equal(await page.isDisabled('[data-world="w4"]'), true);
  await page.click('[data-lesson="ru"]');
  assert.equal(await page.textContent('#planet-back'), '← Obere Reihe');
  assert.equal(await page.isDisabled('[data-exercise="ru-new"]'), true);
  await page.click('[data-intro="ru"]');
  await page.click('#intro-close');
  await page.click('[data-exercise="ru-move-1"]');
  await page.click('#intro-start');
  assert.equal(await page.textContent('#exercise-back'), '← Planet r u');
  await page.keyboard.press('Escape');
  assert.equal(await page.isVisible('#planet'), true);
  await page.keyboard.press('Escape');
  assert.equal(await page.isVisible('#world'), true);
  await page.keyboard.press('Escape');
  assert.equal(await page.isVisible('#lessons'), true);
  await page.click('[data-world="w3"]');
  await page.click('[data-lesson="ei"]');
  await page.click('#planet-crumbs >> text=Obere Reihe');
  assert.equal(await page.isVisible('#world'), true);
  await page.click('[data-lesson="ei"]');
  await page.click('#planet-crumbs >> text=Sternenkarte');
  assert.equal(await page.isVisible('#lessons'), true);
  await page.click('[data-world="w3"]');
  await page.click('#world-crumbs >> text=Sternenkarte');
  assert.equal(await page.isVisible('#lessons'), true);
  await page.click('[data-world="w3"]');
  await page.click('#world-back');
  assert.equal(await page.isVisible('#lessons'), true);
  assert.deepEqual(errors, []);
  await context.close();
});

test('Meteoritenschauer: tile after world 1, a typed word gives points, Escape pauses and leaves, round end saves the record', async () => {
  const context = await browser.newContext();
  const page = await context.newPage();
  /** @type {string[]} */ const errors = [];
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('pageerror', (error) => errors.push(error.message));
  await page.clock.install();
  await page.goto(url);
  await skipIntro(page);
  assert.equal(await page.isVisible('#game-tile'), false);
  const entry = { bestAccuracy: 0.97, bestSpeed: 40, attempts: 1, perfectAtAttempt: null, lastErrorCount: 1, everFailed: false, stars: 2 };
  const exercises = Object.fromEntries(['fj', 'dk', 'fjdk', 'sl', 'fjdksl', 'ao', 'home'].map((id) => [id, entry]));
  const saved = { version: 2, totalKeystrokes: 500, exercises, keys: {} };
  await importProgress(page, { name: 'p.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(saved)) });
  assert.equal(await page.textContent('#game-tile'), '☄️ Meteoritenschauer');

  await page.click('#game-tile');
  await page.clock.runFor(500);
  const word = (await page.getAttribute('#game-scene .meteor', 'data-word')) ?? '';
  assert.match(word, /^[a-zö]{2,8}$/);
  for (const char of word) await typeChar(page, char);
  await page.clock.runFor(100);
  assert.equal(await page.textContent('#game-scene .game-points'), String(10 * word.length));
  await page.keyboard.press('Escape');
  assert.equal(await page.isVisible('#game-resume'), true);
  await page.keyboard.press('Escape');
  assert.equal(await page.isVisible('#lessons'), true);
  assert.equal(readProgress(await page.evaluate(() => localStorage.getItem('zehnfinger.progress.v2')))?.totalKeystrokes, 500);

  await page.click('#game-tile');
  await page.clock.runFor(60000);
  assert.match(await page.textContent('#game-scene .game-panel') ?? '', /Der Schutzschild ist leer!0 PunkteRekord 0/);
  assert.equal(await page.isVisible('#game-again'), true);
  await page.keyboard.press('Escape');
  assert.equal(await page.textContent('#game-tile .game-record'), 'Rekord 0');
  assert.deepEqual(errors, []);
  await context.close();
});

test('Raketenrennen: tile after world 4, countdown, typing the text finishes with a new record shown on the tile (0052)', async () => {
  const context = await browser.newContext();
  const page = await context.newPage();
  /** @type {string[]} */ const errors = [];
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('pageerror', (error) => errors.push(error.message));
  await page.clock.install();
  await page.goto(url);
  await skipIntro(page);
  const entry = { bestAccuracy: 0.97, bestSpeed: 40, attempts: 1, perfectAtAttempt: null, lastErrorCount: 1, everFailed: false, stars: 2 };
  /** @param {number} worlds */
  const file = (worlds) => {
    const ids = WORLDS.slice(0, worlds).flatMap((world) => world.lessons.flatMap((lesson) => lesson.exercises.map((exercise) => exercise.id)));
    const saved = { version: 2, totalKeystrokes: 500, exercises: Object.fromEntries(ids.map((id) => [id, entry])), keys: {} };
    return { name: 'p.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(saved)) };
  };
  await importProgress(page, file(3));
  assert.equal(await page.isVisible('#race-tile'), false);
  await importProgress(page, file(4));
  assert.equal(await page.textContent('#race-tile'), '🚀 Raketenrennen');

  await page.click('#race-tile');
  assert.equal(await page.textContent('#race-scene .race-countdown'), '3');
  const text = (await page.getAttribute('#race-scene .race-pill', 'data-text')) ?? '';
  assert.equal(text.length, 100);
  await typeChar(page, text[0]);
  await page.clock.runFor(3100);
  assert.equal(await page.textContent('#race-scene .race-countdown'), 'Los!');
  await typeChar(page, text[0] === 'x' ? 'q' : 'x');
  for (const char of text) {
    await typeChar(page, char);
    await page.clock.runFor(100);
  }
  assert.match(await page.textContent('#race-scene .game-panel') ?? '', /^Im Ziel!0:\d\d,\dNeuer Rekord!\d+ Anschläge\/Min\. · 99 % richtig/);
  assert.equal(await page.isVisible('#race-again'), true);
  const stored = readProgress(await page.evaluate(() => localStorage.getItem('zehnfinger.progress.v2')));
  assert.equal(stored?.totalKeystrokes, 600);
  assert.equal(stored?.games.race?.ghost.length, 100);
  await page.keyboard.press('Escape');
  assert.equal(await page.textContent('#race-tile .game-record'), `Rekord ${formatRaceTime(stored?.games.race?.record ?? 0)}`);
  assert.deepEqual(errors, []);
  await context.close();
});

test('Wissenstexte: tile after the course, a typed text enters the collection, which shows it and 29 „?“ (0049)', async () => {
  const { context, page, errors } = await open();
  await skipIntro(page);
  assert.equal(await page.isVisible('#knowledge-tile'), false);
  await importProgress(page, progressFile({}, 17));
  assert.equal(await page.textContent('#knowledge-tile'), '📚 Wissenstexte0 von 30 gesammelt');
  await page.click('#knowledge-tile');
  assert.equal(await page.locator('.k-card').count(), 30);
  await page.click('[data-text="krake"]');
  assert.equal(await page.textContent('#exercise-title'), '📚 Der Krake');
  assert.equal(await page.isVisible('#show-me'), false);
  await typeExercise(page);
  assert.equal(await page.textContent('#result-message'), '🧠 „Der Krake“ ist jetzt in deiner Sammlung.');
  assert.equal(await page.textContent('#result-praise li'), '1 von 30 Texten gesammelt');
  assert.equal(await page.isVisible('#result-stars'), false);
  assert.equal(await page.textContent('#result-next'), 'Nächster Text');
  const stored = readProgress(await page.evaluate(() => localStorage.getItem('zehnfinger.progress.v2')));
  assert.deepEqual(stored?.knowledge, ['krake']);
  assert.equal(Object.keys(stored?.exercises ?? {}).some((id) => id === 'krake'), false);
  await page.click('#result-back');
  assert.equal(await page.locator('[data-text="krake"] .k-check').count(), 1);
  await page.click('#knowledge-collection');
  assert.equal(await page.locator('.k-mystery').count(), 29);
  await page.click('[data-text="krake"]');
  assert.equal(await page.textContent('.k-read h3'), 'Der Krake');
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  assert.equal(await page.textContent('#knowledge-title'), '📚 Wissenstexte');
  await page.keyboard.press('Escape');
  assert.equal(await page.textContent('#knowledge-tile'), '📚 Wissenstexte1 von 30 gesammelt');
  assert.deepEqual(errors, []);
  await context.close();
});

test('Statistik: a typed run colours its keys; toggle, key popup and Escape chain work (0057)', async () => {
  const { context, page, errors } = await open();
  await skipIntro(page);
  await startFj(page);
  const text = (await page.textContent('#text')) ?? '';
  await typeChar(page, text[0] === 'f' ? 'd' : 'k');
  await typeExercise(page);
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await page.click('#keys-open');
  assert.equal(await page.isVisible('#keys-content .keys-tip'), true);
  assert.match(await page.textContent('.keys-tip') ?? '', /Statt (f|j) drückst du oft (d|k)/);
  assert.notEqual(await page.getAttribute('.keys-keyboard [data-key="f"]', 'style'), null);
  assert.equal(await page.getAttribute('.keys-keyboard [data-key="q"]', 'style'), null);
  await page.click('[data-mode="tempo"]');
  assert.equal(await page.getAttribute('[data-mode="tempo"]', 'aria-pressed'), 'true');
  await page.click('.keys-keyboard [data-key="f"]');
  assert.match(await page.textContent('.keys-popup') ?? '', /Taste f/);
  await page.keyboard.press('Escape');
  assert.equal(await page.isVisible('.keys-popup'), false);
  assert.equal(await page.isVisible('#keys-content'), true);
  await page.keyboard.press('Escape');
  assert.equal(await page.isVisible('#lesson-tiles'), true);
  assert.deepEqual(errors, []);
  await context.close();
});

test('practice targets: a weak pair shows on the tile and the Statistik button starts its exercise (0059)', async () => {
  const { context, page, errors } = await open();
  await skipIntro(page);
  const entry = { bestAccuracy: 0.95, bestSpeed: 40, attempts: 1, perfectAtAttempt: null, lastErrorCount: 4, everFailed: false, stars: 2, masterRuns: 0 };
  const pair = (/** @type {number} */ n, errors = 0) => ({ hits: n, errors, timed: n, ms: n * 200 });
  const diagnosis = { keys: {}, pairs: { dk: pair(20, 6), fj: pair(40), jf: pair(40), kd: pair(40) }, capitals: pair(0) };
  const saved = { version: 2, totalKeystrokes: 500, exercises: { fj: entry, dk: entry }, keys: {}, diagnosis };
  await importProgress(page, { name: 'p.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(saved)) });
  assert.deepEqual(await page.locator('#adaptive-tile kbd').allTextContents(), ['dk']);
  await page.click('#keys-open');
  await page.click('.keys-practice');
  assert.equal(await page.textContent('#exercise-title'), 'Schwachstellen · dk');
  assert.match(await page.textContent('#text') ?? '', /dk/);
  await typeExercise(page);
  assert.equal(await page.textContent('#result-message'), 'Geübt: dk');
  assert.deepEqual(errors, []);
  await context.close();
});

test('combo points: ring, stars left and nudge after an error; points on the result and in the header after reload (0062)', async () => {
  const { context, page, errors } = await open();
  await skipIntro(page);
  assert.equal(await page.isVisible('#points-total'), false);
  await startFj(page);
  assert.equal(await page.textContent('#combo-text'), '×1');
  assert.equal(await page.isVisible('#nudge'), false);
  await page.keyboard.press('x');
  assert.equal(await page.isVisible('#nudge'), true);
  assert.match(await page.textContent('#stars-left') ?? '', /^Noch ★+ möglich$/);
  const text = (await page.textContent('#text')) ?? '';
  for (const char of text.slice(0, 10)) await typeChar(page, char);
  assert.equal(await page.textContent('#combo-text'), '×2');
  assert.equal(await page.isVisible('#nudge'), false);
  assert.equal(await page.textContent('#run-points'), '100 Punkte');
  for (const char of text.slice(10)) await typeChar(page, char);
  const points = (await page.textContent('#result-points')) ?? '';
  assert.match(points, /^\+[\d.]+ Punkte$/);
  await page.reload();
  assert.equal(await page.textContent('#points-total'), `✦ ${points.slice(1, -' Punkte'.length)}`);
  assert.deepEqual(errors, []);
  await context.close();
});
