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
- World tiles show „Welt n“, the name, „x/y geschafft“ and „★ n“. The world screen is a learning path (owner: the table layout looked like a spreadsheet): a card per lesson with its keys, stages as round stations on a dotted line with a symbol (👀 Zeigen, the key for Bewegung, ✨ Neue Tasten, 🔀 Kombination, 📖 Wörter), done stations filled, the next one pulsing, locked ones grey; stars below. World 1 is one path of its seven exercises. „Gemeistert …“ (0020) is a 🏅 on the station with the text as tooltip.
- The card opens on top of the world screen; „Übersicht“ on exercise and result returns to the world.
- Migration: „Grundreihe gemeistert“ needs the new `home` exercise; a v1 save with only l01–l04 loses the badge until `home` (or later) is passed.
- Known edge: an old app version open in another tab during the update still writes version 1 progress, which overwrites the migrated entries. Fixed by 0046 (storage key per format version).

## Rationale
Smallest choices that satisfy the plan and the course table of 0031.

## Alternatives
- One Bewegung exercise per capital: 28 extra exercises.
- Keep the home-row badge for migrated l04: a special case in the badge rule.
