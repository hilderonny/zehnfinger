# M16: Welcome page at the first start

## 0. Read first
1. `docs/status.md`, `docs/decisions/README.md` (open 0050, 0061), `docs/architecture/overview.md` (DOM part), `docs/architecture/testing.md`.
2. Affected files: `app/index.html`, `app/styles.css`, `app/src/main.js`, `tests/e2e/typing.test.mjs`, `docs/spec.md`, `docs/glossary.md`, `docs/architecture/overview.md`.
3. Baseline: working tree clean, `npm run check` green.

## 1. Decisions (binding)
| Topic | Decision |
|---|---|
| Why | Visitors who arrive via the Pages link never see the README; at the first start they must learn what the app is for (0061). |
| Shape | Design B: two steps at the first start. Step 1 welcome page, step 2 the existing posture hint. |
| Look | Mockups `plans/M16-mockups/1-willkommen-*.jpg` and `2-haltung-*.jpg` are binding (variant v3: the four points have no frame or background, so they do not look clickable; emoji large above, everything centred). |
| Texts | Exactly as in the mockups (`plans/M16-mockups/mockup.mjs`, constant `V`): 🚀⌨️, „Tippen lernen mit zehn Fingern“, two lead sentences, four points (🪐 Kurze Lektionen, 🖐️ Richtiger Finger, ☄️ Spiele, 🏆 Belohnungen), note „Ohne Anmeldung und Werbung. Dein Fortschritt bleibt auf diesem Gerät.“, button „Weiter: So sitzt du richtig“. |
| When | Only while `zehnfinger.posture-seen` is missing (0050); no new storage key. Who already closed the posture hint never sees the welcome page. |
| Header „Haltung“ | Opens only the posture hint as today: no „Zurück“, no step dots. |

## 2. Target state
- First start: `#welcome` shows (screens hidden like with `#posture`), focus on `#welcome-next`. „Weiter“ or Enter → `#posture` with „Zurück“ (left, `ghost`), „Los geht's“ (right) and step dots 2/2. „Zurück“ → welcome again. „Los geht's“ or Enter → star map, flag saved as today.
- Typing stays blocked while either step is open; settings dialog and games pause as with the posture hint.
- Step dots and „Zurück“ are hidden when the posture hint is opened from the header.

## 3. Steps
1. `index.html`: new `<section id="welcome" class="posture welcome" aria-labelledby="welcome-title" hidden>` before `#posture` with the mockup content; give `#posture` a footer `.step-foot` with `#posture-back` (hidden by default) and `#posture-start`, plus `.step-dots`.
2. `styles.css`: port the mockup classes (`.hero`, `.feat2` → name it `.welcome-points`, `.foot`, `.note`, `.dots`) using the existing variables; `.show-posture` hides screens for both sections.
3. `main.js`: `openWelcome()`, `closeWelcome()`; `openPosture({ fromWelcome })` toggles back button and dots; keydown: Enter on welcome = Weiter, on posture = Los geht's; first start calls `openWelcome()` instead of `openPosture()`.

## 4. Tests
- e2e: first start shows „Tippen lernen mit zehn Fingern“ and blocks typing; Enter → posture with „Zurück“; „Zurück“ → welcome; „Weiter“, „Los geht's“ → map; reload → map; header „Haltung“ → posture without „Zurück“.
- Existing e2e tests that click `#posture-start` on a fresh page click `#welcome-next` first (one helper, e.g. `skipIntro(page)`).

## 5. Docs
`docs/spec.md` (Haltung line: Willkommensseite before it), `docs/glossary.md` (Willkommensseite ↔ `welcome`), `docs/architecture/overview.md` (`#welcome`), `docs/status.md`.

## 6. Acceptance
- [ ] `npm run check` green
- [ ] Checked in the running app, light and dark, against the mockups
- [ ] Docs and `docs/status.md` updated in the same commit
