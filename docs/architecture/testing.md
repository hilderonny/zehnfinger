# Testing

`npm run check` runs, in order (tests with `--test-reporter=dot`: dots when green, details only for failures; decision 0030):

| Script | What |
|---|---|
| `test:meta` | Instruction rules (`tests/meta.test.mjs`). |
| `typecheck` | `tsc -p .`: JSDoc types in `app/src`, `scripts`, `tests` (`tsconfig.json`). |
| `test:unit` | `tests/unit/*.test.mjs`: pure modules, theme contrast ≥ 4.5:1 read from `app/styles.css`, service worker asset list. |
| `test:e2e` | `tests/e2e/*.test.mjs`: Playwright Chromium against `scripts/serve.mjs` on a random port under `/zehnfinger/`. |

## Rules
- Domain logic gets unit tests; the e2e test only covers that the page works end to end (typing, theme, offline).
- Fail an e2e test on any console error.
- Playwright cannot press `ö`, `ä`, `ü`, `ß` on its US layout; `typeChar` in the e2e test dispatches a `keydown` event for those.
- Playwright version: decision 0015. CI installs Chromium before `npm run check`.
