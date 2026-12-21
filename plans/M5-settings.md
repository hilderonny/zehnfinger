# M5: Settings dialog – theme, sound, save state, reset

## 0. Read first
1. `docs/status.md`, `docs/decisions/README.md`; decisions 0013, 0022, 0023, 0027, 0029. `docs/architecture/overview.md`, `docs/architecture/testing.md`.
2. Affected files: `app/index.html`, `app/styles.css`, `app/src/main.js`, `app/src/save-state-view.js`, `app/src/save-state.js`, `app/sw.js`, `tests/unit/save-state.test.mjs`, `tests/e2e/typing.test.mjs`, `docs/architecture/overview.md`, `docs/glossary.md`.
3. Baseline: working tree clean, `npm run check` green.

## 1. Decisions (binding)
| Topic | Decision |
|---|---|
| Header | Only „Abzeichen“, „Haltung“, „⚙ Einstellungen“ (0027). |
| Dialog content | Theme, sound, save state (save to file / load from file) and „Von vorn beginnen“ in one dialog (0027). |
| Reset scope | Only progress is reset; theme and sound stay (0027). |
| Reset safety | Confirmation names what is lost (lesson reached, keystrokes, badges), recommends saving first and offers a save button (0027). |
| Accessibility | No extra work beyond what the platform does (0029). |

## 2. Target state
- The screen `save` and the header buttons `#save-open`, `#sound-toggle`, `#theme-toggle` disappear. Header: `#badges-open`, `#posture-open`, `#settings-open` („⚙ Einstellungen“).
- `<dialog id="settings" class="dialog settings">` (opened with `showModal()`, closed with „Schließen“ or Escape), sections in this order:
  1. „Farbschema“: button `#theme-toggle` („☾ Dunkel“ / „☀ Hell“, as today).
  2. „Ton“: button `#sound-toggle` („🔊 Ton an“ / „🔇 Ton aus“, as today).
  3. „Speicherstand“: one sentence as today, `#export-button`, `#import-button`, hidden `#import-file`, `#save-message`.
  4. „Von vorn beginnen“: button `#reset-button` in `--error` colour.
  5. `#settings-close` „Schließen“.
- Import keeps its confirmation `#import-confirm` (opens on top of the settings dialog). After „Ersetzen“ the overview behind the dialog is re-rendered.
- `<dialog id="reset-confirm">`: title „Von vorn beginnen?“, text from `resetWarningText`, then „Speichere vorher deinen Stand als Datei, wenn du ihn behalten willst.“; buttons `#reset-save` „Als Datei speichern“ (exports, dialog stays open), `#reset-confirm-button` „Alles löschen“ (`--error` colour), `#reset-cancel` „Abbrechen“. „Alles löschen“ sets `emptyProgress()`, saves, closes both dialogs, shows the overview; theme and sound unchanged.
- Pure in `save-state.js`: `resetWarningText(progress) → string`, e.g. „Gelöscht werden: Lektion 5 erreicht · 3.200 Anschläge · 6 Abzeichen.“ (uses `summarizeProgress`, `summaryText` pieces and `earnedBadgeIds`; „1 Abzeichen“ is the same word).
- Keydown stays ignored while any dialog is open; Escape inside a dialog only closes that dialog (native), it does not switch screens.

## 3. Steps
1. `resetWarningText` in `save-state.js`.
2. `index.html`: header, settings dialog, reset dialog; remove the save screen. `styles.css`: dialog sections, danger button.
3. `save-state-view.js`: works inside the dialog; export function reusable for `#reset-save`; `onImport` re-renders the overview. `main.js`: settings open/close, reset flow, theme/sound buttons in the dialog, screen type without `save`.
4. `app/sw.js`: bump `CACHE`.
5. Tests (section 4), docs (section 5).

## 4. Tests
- `save-state.test.mjs`: `resetWarningText` for empty progress („Lektion 1 erreicht · 0 Anschläge · 0 Abzeichen“) and for a crafted progress with badges.
- `tests/e2e/typing.test.mjs`: adapt export, import, invalid file, theme and sound tests to open the settings dialog first; header has exactly the three buttons; Escape closes the settings dialog and keeps the current screen; reset: „Abbrechen“ keeps lesson 2 unlocked, „Als Datei speichern“ downloads a file and keeps the dialog open, „Alles löschen“ locks lesson 2 again, keeps theme and sound, and survives reload; no console errors.

## 5. Docs
- `docs/architecture/overview.md`: screens without `save`, settings and reset dialogs.
- `docs/glossary.md`: Einstellungen (`#settings`, „⚙ Einstellungen“), Von vorn beginnen (`resetWarningText`, „Von vorn beginnen“).
- `docs/status.md`: M5 done.

## 6. Acceptance
- [ ] `npm run check` green
- [ ] Checked in the running app: settings dialog in both themes, import over the dialog, reset with backup button
- [ ] Docs and `docs/status.md` updated in the same commit
