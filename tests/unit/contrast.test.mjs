// Guards decision 0013: text colours reach 4.5:1 against both backgrounds in both themes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../../app/styles.css', import.meta.url), 'utf8');

/** @param {string} theme @returns {Record<string, string>} */
function tokens(theme) {
  const block = css.match(new RegExp(`:root\\[data-theme="${theme}"\\]\\s*\\{([^}]*)\\}`));
  assert.ok(block, `theme block ${theme}`);
  return Object.fromEntries([...block[1].matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})/g)].map((m) => [m[1], m[2]]));
}

/** @param {string} hex */
function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** @param {string} a @param {string} b */
function contrast(a, b) {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
}

for (const theme of ['light', 'dark']) {
  test(`${theme} theme: text colours have contrast ≥ 4.5:1`, () => {
    const t = tokens(theme);
    const fingers = Object.keys(t).filter((name) => name.startsWith('finger-'));
    const failures = [];
    for (const fg of ['text', 'muted', 'accent', 'error']) {
      for (const bg of ['bg', 'surface']) {
        const ratio = contrast(t[fg], t[bg]);
        if (ratio < 4.5) failures.push(`${fg} on ${bg}: ${ratio.toFixed(2)}`);
      }
    }
    for (const bg of fingers) {
      const ratio = contrast(t.text, t[bg]);
      if (ratio < 4.5) failures.push(`text on ${bg}: ${ratio.toFixed(2)}`);
    }
    assert.deepEqual(failures, []);
  });
}
