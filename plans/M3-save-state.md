# M3: Save state and polish – export/import, sounds, no-keyboard hint

## 0. Read first
1. `docs/status.md`, `docs/decisions/README.md`; decisions 0007, 0008, 0010, 0018, 0021, 0022. `docs/architecture/overview.md`, `docs/architecture/testing.md`.
2. Affected files: `app/src/progress.js`, `app/src/main.js`, `app/index.html`, `app/styles.css`, `app/sw.js`, new modules below, `tests/unit/*`, `tests/e2e/typing.test.mjs`, `docs/glossary.md`, `docs/architecture/overview.md`.
3. Baseline: working tree clean, `npm run check` green.

## 1. Decisions (binding)
| Topic | Decision |
|---|---|
| Export/import place | Header button „Speicherstand“ opens a panel (screen `save`) with „Als Datei speichern“, „Aus Datei laden“ and „Übersicht“ (0022). |
| Import confirmation | After choosing a file: „Lektion 5 erreicht · 3.200 Anschläge – deinen aktuellen Stand ersetzen?“ with „Ersetzen“ / „Abbrechen“. Invalid file → „Diese Datei ist kein Zehnfinger-Speicherstand.“, nothing changes (0022). |
| File content | Only progress in the M2 format (`version: 1`); name `zehnfinger-speicherstand-YYYY-MM-DD.json` (local date) (0022). |
| Sounds | On by default, quiet. Wrong key: short low tone. Exercise end: short cheerful tune at accuracy ≥ 0.9, neutral tone below. Web Audio, no files. Header button „🔊 Ton an“ / „🔇 Ton aus“, stored in `zehnfinger.sound` (`'on'|'off'`) (0022). |
| No-keyboard hint | If `matchMedia('(any-pointer: fine)')` does not match, the overview shows „Zum Üben brauchst du eine echte Tastatur.“; it hides at the first keydown. Lessons stay usable (0022). |

## 2. Target state
Pure modules (no DOM):
- `progress.js`: `readProgress(json) → Progress|null` (null = invalid or other version); `parseProgress` becomes `readProgress(json) ?? emptyProgress()`.
- `save-state.js`: `exportFileName(date: Date) → string`; `serializeProgress(progress) → string` (JSON, 2-space indent); `summarizeProgress(progress) → {reachedLesson: number, totalKeystrokes: number}` (`reachedLesson` = 1-based number of the highest unlocked lesson, via `isUnlocked`); `summaryText(summary) → string` („Lektion 5 erreicht · 3.200 Anschläge“, thousands with a dot).
- `sound.js`: `SOUND_STORAGE_KEY = 'zehnfinger.sound'`; `resolveSound(stored: string|null) → boolean` (only `'off'` gives false); `TONES: Record<'error'|'pass'|'fail', {frequency: number, duration: number}[]>` (notes played one after another, durations in s, each ≤ 0.2 s, total ≤ 0.6 s).

DOM modules:
- `audio.js`: `playTone(name)` with one lazily created `AudioContext`, gain ≤ 0.1, short fade-out; does nothing while sound is off or when Web Audio is missing; never throws.
- `save-state-view.js`: export via `Blob` + temporary `<a download>`; import via hidden `<input type="file" accept=".json,application/json">`, `file.text()`, `readProgress`; confirmation in a `<dialog id="import-confirm">`; message element `#save-message` („Speicherstand geladen.“ / error text).
- `main.js`: screen `save` added to `lessons|exercise|result`; typing keydown ignored outside `exercise` and while a dialog is open; tones on wrong key (`pressKey` → `correct: false`) and on finish; sound button; keyboard hint `#keyboard-hint` on the overview.
- `storage.js`: `loadSound()`/`saveSound(on)` next to progress.

## 3. Steps
1. `readProgress` in `progress.js`; `save-state.js`; `sound.js`.
2. `audio.js`, `save-state-view.js`, `storage.js`.
3. `index.html` (header buttons, save screen, dialog, keyboard hint), `styles.css` (dialog in both themes, save panel), `main.js`.
4. `app/sw.js`: update `ASSETS`, bump `CACHE`.
5. Tests (section 4), docs (section 5).

## 4. Tests
- `progress.test.mjs`: `readProgress` returns null for garbage and other versions, the progress for valid input; `parseProgress` unchanged.
- `save-state.test.mjs`: `exportFileName(new Date(2026, 0, 5))` → `zehnfinger-speicherstand-2026-01-05.json`; `serializeProgress` → `readProgress` round trip; `summarizeProgress` for empty progress (lesson 1, 0) and after passing lessons 1–4 (lesson 5); `summaryText` formats 3200 as „3.200“.
- `sound.test.mjs`: `resolveSound` default true, `'off'` false; every tone list non-empty, each note ≤ 0.2 s, total ≤ 0.6 s.
- `tests/e2e/typing.test.mjs`: export downloads a file with the expected name whose content `readProgress` accepts; importing a file with lesson 1 passed asks for confirmation, „Abbrechen“ keeps lesson 2 locked, „Ersetzen“ unlocks it and survives reload; an invalid file shows the error message; sound button toggles its label and survives reload; with `hasTouch: true, isMobile: true` the keyboard hint is visible and hides after a key press (if Chromium still reports a fine pointer, stub `matchMedia` with `context.addInitScript`); no console errors in any test.

## 5. Docs
- `docs/architecture/overview.md`: new modules, screen `save`, storage key `zehnfinger.sound`.
- `docs/glossary.md`: Speicherstand (`exportFileName`, `readProgress`, „Speicherstand“), Ton (`playTone`, `zehnfinger.sound`), Tastatur-Hinweis (`#keyboard-hint`).
- `docs/status.md`: M3 done; core complete.
- `README.md`: no change expected (features already listed).

## 6. Acceptance
- [ ] `npm run check` green
- [ ] Checked in the running app: export → import into a fresh profile with confirmation; invalid file; sound toggle; keyboard hint with touch emulation; both themes (dialog readable)
- [ ] Docs and `docs/status.md` updated in the same commit
