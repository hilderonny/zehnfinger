# M1: Skeleton – PWA, typing screen, on-screen keyboard, deploy

## 0. Read first
1. `docs/status.md`, `docs/decisions/README.md`; decisions 0005, 0006, 0008, 0012, 0013.
2. Affected files: everything under `app/` (new), `scripts/`, `tests/`, `package.json`, `.github/workflows/check.yml`, `docs/architecture/`.
3. Baseline: working tree clean, `npm run check` green.

## 1. Decisions (binding)
| Topic | Decision |
|---|---|
| Exercise text | One fixed home-row text, constant `HOME_ROW_TEXT = "asdf jklö fjfj dkdk slsl aöaö fdsa ölkj asdf jklö"`. Lessons come in M2. |
| Wrong key | Cursor stays until the correct key is typed; the error is counted and the character marked red (0012). |
| Finger hint | On-screen keys coloured by finger; next key highlighted; below the keyboard the finger as German text, e.g. „linker Zeigefinger“. |
| Style | Calm light and dark theme with the tokens from 0013, large font; default follows the system, header button switches, choice stored in `localStorage` `zehnfinger.theme`. |
| Icon | Own simple SVG: a keycap with „10“; PNG 192/512 generated from it. |
| Folder | Deployed site is exactly `app/`; nothing else is published. |
| Deploy | Job `deploy` in `.github/workflows/check.yml`, `needs: check`, only on push to `main`, uses `actions/upload-pages-artifact` (path `app`) and `actions/deploy-pages`. |
| Dependencies | devDependencies only: `typescript` (type check), `playwright` (smoke test). Commit `package-lock.json`. |

## 2. Target state
Opening `https://hilderonny.github.io/zehnfinger/` shows title „Zehnfinger“, the exercise text, the on-screen QWERTZ keyboard and the finger hint. Typing moves the cursor; wrong keys turn the current character red and increment „Fehler: n“. At the end: „Geschafft!“ and a button „Nochmal“. The app is installable and works offline after the first visit.

Data shapes (pure modules, no DOM):
- `app/src/layout.js`: `KEY_ROWS` (QWERTZ rows incl. `ß ü ö ä` and space, lowercase only), `FINGER_OF_KEY: Record<string, Finger>`, `Finger = 'leftPinky'|'leftRing'|'leftMiddle'|'leftIndex'|'thumb'|'rightIndex'|'rightMiddle'|'rightRing'|'rightPinky'`, `FINGER_LABEL: Record<Finger,string>` (German).
- `app/src/typing-session.js`: `createSession(text) → {text, position, errorCount, errorPositions: number[], done}`; `pressKey(session, key) → {session, correct: boolean}`, immutable; keys other than single characters (Shift, Tab …) are ignored by the caller.
- `app/src/exercise-text.js`: `HOME_ROW_TEXT`.

UI (DOM only): `app/index.html`, `app/styles.css`, `app/src/main.js`, `app/src/keyboard-view.js`. Listen to `keydown` on `document`, use `event.key`, `preventDefault` for space. Theme tokens and finger colours as in 0013. Theme logic: pure `app/src/theme.js` with `resolveTheme(stored, prefersDark) → 'light'|'dark'` and `toggleTheme(theme)`; `main.js` applies `data-theme` before first paint (inline in `<head>` or first script) to avoid flashing.

PWA: `app/manifest.webmanifest` (`start_url: "./"`, `scope: "./"`, `display: standalone`, theme colours from the style), `app/sw.js` with `const CACHE = 'zehnfinger-v1'` and `const ASSETS = [...]` (every file in `app/`, relative paths), cache-first, old caches deleted on `activate`. `main.js` registers `./sw.js`. Only relative URLs everywhere.

## 3. Steps
1. `npm i -D typescript playwright`; `tsconfig.json` with `checkJs`, `noEmit`, `strict`, include `app/src`, `scripts`, `tests`.
2. Pure modules `layout.js`, `typing-session.js`, `exercise-text.js` with JSDoc types.
3. UI files, styles, manifest, icon `app/icons/icon.svg`; `scripts/make-icons.mjs` renders the SVG to `app/icons/icon-192.png` and `icon-512.png` with Playwright (run once, commit PNGs).
4. `app/sw.js` and registration.
5. `scripts/serve.mjs`: static server for `app/` under `/zehnfinger/` on port 8080 (mirrors the Pages subpath; catches absolute URLs). Script `npm run dev`.
6. Tests (section 4); `package.json` scripts `test:unit`, `typecheck` (`tsc -p .`), `test:e2e`; `check` runs `test:meta`, `typecheck`, `test:unit`, `test:e2e`.
7. Workflow: in `check`, run `npm ci` and `npx playwright install --with-deps chromium` before `npm run check`; add `deploy` job.

## 4. Tests
- `tests/unit/layout.test.mjs`: every key in `KEY_ROWS` has a finger; home row maps to the expected fingers; every finger has a label.
- `tests/unit/typing-session.test.mjs`: correct key advances; wrong key keeps position, counts error, records position once per character; `done` after last character; input is not mutated.
- `tests/unit/theme.test.mjs`: stored choice wins over system; no stored value follows `prefersDark`; toggle switches.
- `tests/unit/contrast.test.mjs`: parses the theme tokens from `app/styles.css`, checks `--text`, `--muted`, `--accent`, `--error` against `--bg` and `--surface` ≥ 4.5:1 for both themes (guards 0013).
- `tests/unit/sw-assets.test.mjs`: `ASSETS` in `app/sw.js` equals the set of files in `app/` (guards the offline rule in `CLAUDE.md`).
- `tests/e2e/typing.test.mjs` (node:test + Playwright, starts `scripts/serve.mjs`): page loads under `/zehnfinger/`, typing the whole text shows „Geschafft!“, a wrong key shows „Fehler: 1“, the theme button switches `data-theme` and survives a reload, no console errors, service worker registers.

## 5. Docs
- `docs/architecture/README.md`: replace placeholders with `overview.md` (folders, pure vs. DOM modules, service worker asset rule) and `testing.md` (test kinds, commands, Playwright in CI).
- `CLAUDE.md` Commands: `npm run dev`, `node scripts/make-icons.mjs`.
- `docs/status.md`: M1 done; note that the owner must set Settings → Pages → Source „GitHub Actions“ and merge to `main` for the first deploy.

## 6. Acceptance
- [x] `npm run check` green
- [x] Checked in the running app (`npm run dev`): typing, error marking, finger hint, „Geschafft!“, offline reload, both themes
- [x] Docs and `docs/status.md` updated in the same commit
