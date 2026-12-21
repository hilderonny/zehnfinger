# 0040 – Small games: Meteoritenschauer first, one game per milestone

- **Status:** accepted
- **Date:** 2026-12-21

## Context
The spec lists small games (e.g. typing falling words) for later. Mockups of a falling-words game in the space style of 0038 were approved (`plans/M9-mockups/`).

## Decision
- First game „Meteoritenschauer“: words from learned keys fall as meteors; typing a word destroys it. Each further game is its own milestone (next: rocket race against one's own record, M13).
- Entry: a tile beside „Schwachstellen üben“, shown once world 1 is done.
- A round ends when the Schutzschild (3 points) is empty; waves get faster.
- A wrong key only flashes and plays the error tone; it does not block (unlike exercises, 0012).
- Rewards: points and a personal record only; no stars, badges or unlocks (0019). Correct keystrokes count toward total keystrokes and key statistics.
- The on-screen keyboard is shown and highlights the next key of the targeted word.

## Rationale
One game fits one session; the space theme ties the game to the star map. A shield gives a clear end without timers; records compare only with oneself.

## Alternatives
- Several games in M9: does not fit one session.
- Fixed round time without losing: less exciting; rejected in favour of the shield.
- Game on the star map as its own place: harder to find than a tile.
- Blocking wrong keys as in exercises: stops the flow of a game.
