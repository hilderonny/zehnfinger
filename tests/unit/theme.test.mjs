import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveTheme, toggleTheme } from '../../app/src/theme.js';

test('stored choice wins over the system setting', () => {
  assert.equal(resolveTheme('light', true), 'light');
  assert.equal(resolveTheme('dark', false), 'dark');
});

test('without a stored choice the system setting is used', () => {
  assert.equal(resolveTheme(null, true), 'dark');
  assert.equal(resolveTheme(null, false), 'light');
  assert.equal(resolveTheme('nonsense', true), 'dark');
});

test('toggle switches the theme', () => {
  assert.equal(toggleTheme('light'), 'dark');
  assert.equal(toggleTheme('dark'), 'light');
});
