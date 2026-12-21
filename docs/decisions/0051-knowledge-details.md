# 0051 – Wissenstexte: implementation details

- **Status:** assumption
- **Date:** 2026-12-21

## Context
Plan M11 left a few details open.

## Decision
- Reading progress drops duplicate ids in `knowledge` instead of rejecting the file.
- The badges „Wissensdurst“, „Bücherwurm“, „Weise Eule“ stand after the keystroke badges, before „Drangeblieben“.
- The tile „📚 Wissenstexte“ is dark teal in both themes like the game tile (mockup 1); the ✓ uses a new theme colour `--done`.
- The result's praise line „n von 30 Texten gesammelt“ shows only when a text is new.

## Rationale
Smallest choices that match the mockups and keep imports forgiving.

## Alternatives
- Reject files with duplicates: a hand-edited file would fail for no real harm.
- A light tile in the light theme: the mockup shows the dark one beside the game tile.
