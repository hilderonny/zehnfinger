# 0032 – M6a implementation details

- **Status:** assumption
- **Date:** 2026-12-21

## Context
The M6a plan left small details open.

## Decision
- Shift lessons: the Bewegung exercise uses the home-row capitals of the typing hand (`ASDF` for Shift rechts, `JKLÖ` for Shift links); card and hint explain the first one. Lesson titles „Shift rechts“, „Shift links“, „Beide Shift-Tasten“, „Wörter mit Großbuchstaben“; other titles are the keys („e i“, „, . -“).
- `moveHint` takes finger names from `FINGER_LABEL`, capitalised: „Linker Mittelfinger von d nach e – …“, „Rechter kleiner Finger drückt ⇧, linker kleiner Finger tippt a – …“ (the plan's example „Ringfinger tippt a“ named the wrong finger).
- A lesson with a single exercise uses the lesson id as exercise id (`fj`, `caps-mix`, `caps-words`).
- Strict alternation = at least three characters of two alternating keys (`ghg`); a two-character group like `gh` is allowed.
- World tiles show „Welt n“, the name, „x/y geschafft“ and „★ n“. Stage buttons show „Neu“ before the first attempt, stars after, and „Gemeistert …“ (0020) below; Zeigen shows 👀.
- The card opens on top of the world screen; „Übersicht“ on exercise and result returns to the world.
- Migration: „Grundreihe gemeistert“ needs the new `home` exercise; a v1 save with only l01–l04 loses the badge until `home` (or later) is passed.
- Known edge: an old app version open in another tab during the update still writes version 1 progress, which overwrites the migrated entries. Not handled; it ends when that tab reloads.

## Rationale
Smallest choices that satisfy the plan and the course table of 0031.

## Alternatives
- One Bewegung exercise per capital: 28 extra exercises.
- Keep the home-row badge for migrated l04: a special case in the badge rule.
