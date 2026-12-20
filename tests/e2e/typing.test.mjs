// Browser smoke test: the app served under /zehnfinger/ like GitHub Pages.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from '../../scripts/serve.mjs';
import { HOME_ROW_TEXT } from '../../app/src/exercise-text.js';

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

test('posture hint shows first and blocks typing until closed', async () => {
  const { context, page, errors } = await open();
  assert.equal(await page.isVisible('text=So sitzt du richtig'), true);
  assert.equal(await page.isVisible('#text'), false);
  await page.keyboard.press('a');
  await page.keyboard.press('Enter');
  assert.equal(await page.isVisible('#posture'), false);
  assert.equal(await page.locator('.char.typed').count(), 0);
  await page.click('#posture-open');
  assert.equal(await page.isVisible('#posture'), true);
  await page.click('#posture-start');
  assert.equal(await page.isVisible('#text'), true);
  assert.deepEqual(errors, []);
  await context.close();
});

test('keyboard colours only the keys of the exercise and marks the bumps on f and j', async () => {
  const { context, page } = await open();
  assert.equal(await page.getAttribute('[data-key="q"]', 'class'), 'key unused');
  assert.match(await page.getAttribute('[data-key="a"]', 'class') ?? '', /finger-leftPinky/);
  assert.equal(await page.locator('.key.bump').count(), 2);
  await context.close();
});

test('typing the whole text shows „Geschafft!“; a wrong key counts as error', async () => {
  const { context, page, errors } = await open();
  await page.click('#posture-start');
  await page.keyboard.press('x');
  assert.equal(await page.textContent('#errors'), '1');
  assert.equal(await page.locator('.char.current.error').count(), 1);
  assert.match(await page.textContent('#hint') ?? '', /linker kleiner Finger/);
  assert.equal(await page.isVisible('#done'), false);
  for (const char of HOME_ROW_TEXT) await typeChar(page, char);
  assert.equal(await page.isVisible('text=Geschafft!'), true);
  await page.click('#restart');
  assert.equal(await page.textContent('#errors'), '0');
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
  assert.equal(await page.locator('.key').count() > 40, true);
  assert.equal(await page.locator('.char').count(), HOME_ROW_TEXT.length);
  assert.deepEqual(errors, []);
  await context.close();
});
