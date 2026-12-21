# 0016 – Colour only exercise keys, mark f/j bumps, posture hint at start

- **Status:** accepted
- **Date:** 2026-12-20

## Context
After M1 the owner found the fully coloured keyboard distracting, missed the tactile bumps on f and j, and wanted guidance on posture before typing.

## Decision
- Only keys the current exercise text needs (`keysOfText`) get their finger colour; all others are neutral (`--surface`, `--muted`).
- `f` and `j` (`BUMP_KEYS`) show a small bar like the real tactile bump.
- A posture hint („So sitzt du richtig“: sitting, arms, wrists, curved fingers on the home row, bumps, thumbs, eyes on the screen) shows at every app start and hides the exercise; typing is blocked until „Los geht's“ or Enter. The header button „Haltung“ reopens it. (Every start and the reopen button are Claude's assumptions.)

Note: since 0050 the hint opens automatically only at the first start.

## Rationale
Fewer colours focus on what is practised; correct posture from the first keystroke prevents bad habits.

## Alternatives
- Hint only on the very first visit: needs stored state, and children forget.
- Illustration of hands and arms: nicer, but needs artwork; text first.
