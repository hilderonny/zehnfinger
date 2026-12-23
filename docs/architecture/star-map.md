# Star map

Decisions 0038 (look, levels) and 0039 (details). Plan and approved mockups: `plans/M8-star-map.md`, `plans/M8-mockups/`.

## Levels and ids
| Level | Screen | Unit | Button |
|---|---|---|---|
| Sternenkarte | `lessons`, `#lesson-tiles` | world = star system | `[data-world="w3"]` |
| Sternensystem | `world`, `#world-scene` | lesson = planet | `[data-lesson="ei"]` |
| Planet | `planet`, `#planet-scene` | exercise = station (Zeigen first) | `.stage[data-exercise]`, `.stage.intro[data-intro]` |

A planet id is a lesson id, or `w1` for world 1, whose exercises form one planet (`planetOf`). A world with one planet (world 1, or one lesson like world 2, 0064) skips its system: the map opens `worldPlanet` directly; its back button goes to the map (`isSinglePlanetWorld`).

## Modules
- `star-map.js` (pure): scene sizes (`MAP_SIZE` 1000 × 560, `SYSTEM_SIZE`, `PLANET_SIZE` 1000 × 620), `LABEL` room for labels, node layouts, `pathD`, palettes, `planetLook` (colours, feature, radius), states per level (`locked`/`open`/`done`, `current` = first open, not done), `newlyOpened(before, after)`.
- `star-map-view.js` (DOM): `.space-scene` = one `<svg>` (stars, routes, bodies, fog, locks, ✓) plus `.space-node` buttons positioned in % with a hit area `--hit-w`/`--hit-h` in viewBox units / 10 (= `cqi`), labels below, and the `.rocket` element. SVG ids are prefixed per level. Headings (`renderSystemHead`, `renderPlanetHead`) and the breadcrumb trail (`renderCrumbs`) also live here.

## Motion
- Every third star has `.twinkle` with a seeded duration and delay; off under `prefers-reduced-motion`.
- Rocket flight: `main.js` keeps `flight = newlyOpened(...)` after `recordResult`; `renderStarMap`/`renderSystem` animate the rocket once to the current node when it is the opened one, then `main.js` clears the field. Never stored.

## Styling
`--space-*` tokens in a plain `:root` block (dark in both themes, not part of the contrast test). Label size `clamp(0.7rem, 1.9cqi, 1.2rem)`; under a container width of 35 rem world names and stage pills hide.
