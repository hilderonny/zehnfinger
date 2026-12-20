// Browser smoke test: the app served under /zehnfinger/ like GitHub Pages.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from '../../scripts/serve.mjs';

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

/** Opens the app in a fresh context and collects console errors. */
async function open() {
  const context = await browser.newContext();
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
