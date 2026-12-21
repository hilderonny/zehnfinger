# 0027 – Settings dialog and reset

- **Status:** accepted
- **Date:** 2026-12-21

## Context
After M4 the header held many buttons; the owner wants the settings in one place and a way to start over.

## Decision
- A header button „⚙ Einstellungen“ opens a dialog with theme, sound, save state (save to file / load from file) and „Von vorn beginnen“. The header keeps „Abzeichen“, „Haltung“ and „Einstellungen“.
- „Von vorn beginnen“ resets only the progress; theme and sound stay (device settings, 0022). Before resetting, a confirmation shows what is lost (lesson reached, keystrokes, badges), recommends saving to a file first and offers a button for it.

## Rationale
Fewer header buttons; resetting cannot be undone, so it needs a clear warning and an easy backup.

## Alternatives
- Reset everything including theme and sound: those belong to the device, not to the learner.
- Reset without confirmation: too easy to lose progress by accident.
