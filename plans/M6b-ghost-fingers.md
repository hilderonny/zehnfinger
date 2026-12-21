# M6b: Ghost fingers

> Needs M6a done.

## 0. Read first
1. `docs/status.md`, `docs/decisions/README.md`; decisions 0028, 0031. `docs/architecture/overview.md`, `docs/architecture/testing.md`.
2. Affected files: `app/src/layout.js`, `app/src/keyboard-view.js`, `app/src/main.js`, `app/src/world-view.js` (card), new `app/src/ghost-fingers.js` (pure), new `app/src/ghost-view.js` (DOM), `app/index.html`, `app/styles.css`, `app/sw.js`, `tests/unit/*`, `tests/e2e/typing.test.mjs`.
3. Baseline: working tree clean, `npm run check` green.

## 1. Decisions (binding)
| Topic | Decision |
|---|---|
| Resting | Eight fingertips lie semi-transparent on the home row in their finger colours, on every exercise screen (0028). |
| Demo | The active finger moves to the target key, presses, returns; for a capital the opposite pinky presses Shift at the same time (0028, 0031). |
| Vormachen | Move exercises start with the ghost fingers typing the first 4–6 characters slowly; any key stops it; timing starts with the first own keystroke (0028). |
| Zeig's mir | Button on move exercises; replays the demo (0028). |
| Card | The Zeigen card (`#intro`) shows a small keyboard where the ghost fingers loop the movement of each new key. |

## 2. Target state
**Pure `ghost-fingers.js`:**
- `demoLength(text)`: characters up to the end of the first token(s) so that the result is 4–6 (at least 4, at most 6; cut inside a token if needed).
- `demoSteps(text, from, count) → {char, presses: {finger, key}[]}[]` from `keysForChar` and `FINGER_OF_KEY`.
- Timing constants: `MOVE_MS = 250`, `PRESS_MS = 120`, `RETURN_MS = 250`, `PAUSE_MS = 150` (≈ 770 ms per character).

**DOM `ghost-view.js`:** `mountGhostFingers(keyboardElement) → {play(steps, signal): Promise<void>, stop()}`. Positions from `getBoundingClientRect` of the keyboard keys (`[data-key]`), recomputed on resize. Elements `.ghost-finger[data-finger]` (8, thumbs excluded), `opacity` about 0.45, colour token of the finger. Animation via Web Animations API; `stop()` cancels and puts all fingers home. During a demo, the demoed character is highlighted in the text (`.demo` class), the cursor does not move.

**Flow (`main.js`):** on a move exercise the demo starts after the text renders (`body[data-demo="running"]`). The first keydown during the demo stops it and is processed as the first own keystroke (so time starts there). „Zeig's mir“ (`#show-me`, visible only on move exercises) replays the demo from the current cursor position, `demoLength` characters; keystrokes stop it the same way; time already running keeps running. Leaving the screen stops the demo.

**Card:** `#intro` contains a small `renderKeyboard` with ghost fingers; it loops each move key's movement (home → key → home, 1 s pause) until the dialog closes.

`app/sw.js`: add both modules, bump `CACHE`.

## 3. Steps
1. `ghost-fingers.js` with tests.
2. `ghost-view.js`, styles (both themes).
3. Exercise flow, „Zeig's mir“, card loop.
4. `sw.js`, tests, docs.

## 4. Tests
- `ghost-fingers.test.mjs`: `demoLength` within 4–6 for all move exercises and several seeds; `demoSteps` gives finger and key for lowercase, and Shift of the opposite hand plus letter for capitals (`A` → rightPinky ShiftRight + leftPinky a).
- e2e: an exercise shows 8 `.ghost-finger`; a move exercise sets `data-demo="running"`, a correct key during it stops the demo and advances the cursor by one; „Zeig's mir“ restarts it and is hidden on non-move exercises; the card loops while open; no console errors.

## 5. Docs
`docs/architecture/overview.md` (modules, demo flow), `docs/glossary.md` (Geisterfinger `ghost-view.js`, Vormachen, „Zeig's mir“ `#show-me`), `docs/status.md` (M6 done, next: adapt and implement M7).

## 6. Acceptance
- [ ] `npm run check` green
- [ ] Checked in the running app: demo, stop by key, replay, card loop; both themes
- [ ] Docs and `docs/status.md` updated in the same commit
