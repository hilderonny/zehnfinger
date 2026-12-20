# 0022 – Save state file, sounds and no-keyboard hint

- **Status:** accepted
- **Date:** 2026-12-20

## Context
Details of export/import (0007), sounds (0010) and the no-keyboard hint (0008), decided while planning M3.

## Decision
- Header button „Speicherstand“ opens a panel with „Als Datei speichern“ and „Aus Datei laden“. Before loading, the app shows a summary of the file (lesson reached, keystrokes) and asks before replacing the current state. An invalid file shows a message and changes nothing.
- The file holds only progress, exactly the M2 format (`version: 1`); theme and sound stay device settings. File name `zehnfinger-speicherstand-YYYY-MM-DD.json`.
- Sounds are quiet and on by default: a short low tone on a wrong key, a short tune at the end of an exercise (cheerful from 90 %, neutral below). Generated with Web Audio, no sound files. Header button toggles them; the choice is stored.
- Devices without a fine pointer (tablet, phone) see a hint on the overview that a real keyboard is needed; it disappears at the first key press. Practising stays possible.

## Rationale
A confirmation protects progress from an accidental import; device settings belong to the device; generated tones keep the app small and offline.

## Alternatives
- Import without confirmation: one wrong file erases progress.
- Settings in the export file: format change for little benefit.
- Sounds off by default: children would miss the feedback.
- Blocking lessons without a keyboard: locks out tablets with a keyboard.
