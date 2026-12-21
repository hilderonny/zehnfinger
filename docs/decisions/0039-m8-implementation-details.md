# 0039 – M8 implementation details

- **Status:** assumption
- **Date:** 2026-12-21

## Context
The M8 plan left small details of the star map open.

## Decision
- A planet has an id: its lesson id, or the world id for a single-planet world (`w1`); `planetOf(exercise)` maps an exercise to it.
- The rocket is a positioned HTML element over the SVG (not part of the SVG), so the flight animates `left`/`top` with Web Animations; it flies from the previous node (first item: from the left edge or the sun). With `prefers-reduced-motion` it does not fly.
- World-1 stations show their keys inside the circle for ≤ 2 keys, else ⌨️; the pill shows the keys.
- Map labels: „Welt n · Name“; below a scene width of 35 rem only „Welt n“ and no stage pills. „geschafft“ / „Gesperrt“ is visually hidden text in the buttons (readable aloud, kept for tests).
- Planet look adds a size (`radius` 40–52); the planet scene's sky decor follows the feature (moon/craters: moon, rings: ringed planet, stripes: two small moons; stripes also as light bands on the ground).
- System layout: orbit step `min(150, 730 / (n − 1))`; planets alternately 110 below and 110–180 above the sun's centre line (matches mockup 2 for 5 lessons).
- SVG ids carry a per-level prefix (`map-`, `sys-`, `pl-`) because all three scenes stay in the document.

## Rationale
Smallest choices that match the approved mockups and plan M8.

## Alternatives
- Rocket inside the SVG: transform animations on SVG groups are less reliable across browsers.
