# 0038 – Star map: worlds as star systems, lessons as planets, stages as paths

- **Status:** accepted
- **Date:** 2026-12-21
- **Note:** changes only the look and navigation of 0028/0031; course, stages and unlock rules stay.

## Context
The owner found the world screen (a card per lesson, stages in a row) too much like a table. Mockups (overview as planets, world cards on a starry background) were rejected; a three-level space journey modelled on the path map of the owner's app lernwelten was approved.

## Decision
- Three levels, all on a dark space scene in both themes (the rest of the app keeps its theme):
  1. **Sternenkarte** (start screen): each world is a star system (sun, one small orbiting planet per lesson) on a dotted flight route.
  2. **Sternensystem** (a world): its lessons are planets on orbits around the sun, joined by a flight route; below each planet its keys as key caps and „done/total · ★ n“.
  3. **Planet** (a lesson): its stages (Zeigen first, if any) are stations on a winding path over the planet surface; done stations get a flag and their stars.
- World 1 (one exercise per lesson) is a single planet „Grundreihe“ with 7 stations; its star system is skipped.
- Every planet looks different (colour, rings, craters, moon, stripes), deterministic, drawn as inline SVG; no image files.
- Locked items: grey, in fog, with 🔒, not clickable. The next item to play has a dashed ring; a rocket stands beside it on every level.
- Stars twinkle gently. When a result opens a new world or planet, the rocket flies there once on the next view of the map or system (not stored).
- „Schwachstellen üben“ and the certificate button stay as buttons above and below the star map.

## Rationale
A journey with places to visit motivates more than a list and makes progress visible at a glance; three levels keep each picture small.

## Alternatives
- Overview as planets, world screen unchanged on a starry background: still looks like a table (rejected after mockups).
- Pixel art as in lernwelten: does not fit the calm style (0013).
- Light sky in the light theme: space reads as night; a pale sky looked washed out.
