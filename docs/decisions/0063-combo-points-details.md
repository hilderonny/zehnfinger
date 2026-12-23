# 0063 – Combo points: implementation details

- **Status:** assumption
- **Date:** 2026-12-23

## Context
Plan M17 left a few details open.

## Decision
- `points`, `finishedWithErrors` (progress) and `bestPoints` (lesson) are optional in the stored format; missing means 0, so older saves and export files stay valid and `version` stays 2. `bestPoints` is written from the first run after M17.
- „Noch ★★ möglich“ ignores speed and uses `--accent` for the stars, like the other stars, instead of the mockup's yellow.
- Badge tiers 50 and 100 are „Durchhalter“ 🔥 and „Unaufhaltsam“ 🦾; 🏁 replaces the mockup's 🧗, which „Nicht aufgegeben“ already uses.
- The points record line needs an earlier record above 0, so the first run after M17 on an old exercise does not claim a record.

## Rationale
Smallest change to the save format; one star colour across the app.

## Alternatives
- Version 3 of the progress format: migration work without benefit.
