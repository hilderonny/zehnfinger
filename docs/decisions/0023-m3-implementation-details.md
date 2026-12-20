# 0023 – M3 implementation details

- **Status:** assumption
- **Date:** 2026-12-20

## Context
The M3 plan left small details open.

## Decision
- Tones (sine, gain 0.08): wrong key G3 for 0.12 s; pass C5–E5–G5 rising; fail A4–G4 falling.
- The save panel shows one intro sentence; Escape or „Übersicht“ returns to the overview; Escape in the confirmation dialog cancels the import.
- Typing is ignored while a dialog is open.
- Header button order: Speicherstand, Haltung, Ton, Farbschema.

## Rationale
Smallest choices that satisfy the plan; a rising and a falling tune are easy to tell apart without words.

## Alternatives
- Sound files: larger, must be cached and licensed.
