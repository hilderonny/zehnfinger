# M8: Star map

> Look and navigation only (0038); course, stages, unlock, rewards and progress format are unchanged. Approved mockups: `plans/M8-mockups/` (screenshots 1–3 and the generator `mockup.mjs` with its SVG drawing code); match them, reuse their drawing code where it fits.

## 0. Read first
1. `docs/status.md`, `docs/decisions/README.md`; decisions 0013, 0028, 0031, 0035, 0038. `docs/architecture/overview.md`, `docs/architecture/testing.md`.
2. Affected files: `app/index.html`, `app/styles.css`, `app/src/main.js`, `app/src/lesson-overview-view.js`, `app/src/world-view.js` (replaced), new `app/src/star-map.js` (pure), new `app/src/star-map-view.js` (DOM), `app/sw.js`, `tests/e2e/typing.test.mjs`, new `tests/unit/star-map.test.mjs`, `docs/glossary.md`, `docs/architecture/overview.md`, `docs/spec.md`, `README.md` (if it describes the overview).
3. Baseline: working tree clean, `npm run check` green.

## 1. Decisions (binding)
| Topic | Decision |
|---|---|
| Levels | Sternenkarte (worlds as star systems) → Sternensystem (lessons as planets) → Planet (stages as stations on a path) (0038). |
| World 1 | One planet „Grundreihe“ with its 7 exercises as stations; clicking world 1 on the map opens this planet directly, its back button goes to the map (0038). |
| Sky | Dark space scene in both themes; colours as `--space-*` custom properties outside the theme blocks (the contrast test reads only those); the page around it keeps the theme (0038). |
| Planet looks | Deterministic per lesson: colour pair from a fixed list, feature cycling rings · craters · moon · stripes; neighbours on one system differ (0038). |
| Suns | One fixed colour per world (6); system sun = same colour, large, at the left edge. |
| Locked | Grey, fog, 🔒, disabled button, `title` „… – gesperrt“; locked system/planet shows no progress text. |
| Current | Next open, not done item (as `next` in today's world view) per level: dashed ring + rocket beside it. All done → no rocket, no ring. |
| Done | Map/system: green ✓ badge when all exercises of the world/lesson are done. Planet: flag on done stations, stars below (`.tile-stars`), 🏅 medal as today (`.stage-medal`). |
| Motion | About a third of the stars twinkle (CSS opacity animation, 3–6 s, random delay from a seeded list). Rocket flight once (≈ 1.2 s, Web Animations) when a result opened the first exercise of a new world (map) or lesson (system); in-memory flag in `main.js`, cleared after playing, never stored. |
| Interaction | Systems, planets and stations are HTML `<button>`s positioned in % over one SVG backdrop (focusable, disabled when locked); SVG only draws sky, routes, bodies and decor. |
| Labels | Map: „Welt n · Name“ and „done/total · ★ n“. System: keys as `<kbd>` (lesson title if > 4 keys or Shift lesson, as today) and „done/total · ★ n“. Planet: short stage label in a pill (Zeigen, Bewegung, Neue Tasten, Kombination, Wörter; world 1: the drill keys). |
| Headings | Map keeps „Welten“. System: „Welt n · Name“, summary „done/total geschafft · ★ n“. Planet: „Planet“ + keys as `<kbd>` (world 1: „Planet Grundreihe“), summary „World · done/total geschafft · ★ n“. |
| Back with the mouse | Owner choice: on system and planet, a row above the heading with a back button „← <parent>“ (system: „← Sternenkarte“; planet: „← <world name>“, world 1: „← Sternenkarte“) and a breadcrumb trail „Sternenkarte › Obere Reihe › Planet w o“ (all but the last part clickable, last part plain text, `<nav aria-label="Pfad">`). Replaces `#world-back` at the top right. Exercise and result: the „Übersicht“ buttons become „← Planet w o“ (world 1: „← Planet Grundreihe“; adaptive runs: „← Sternenkarte“). Approved mockup `plans/M8-mockups/3-planet-light.jpg`. |
| Navigation | Escape and the back buttons: exercise and result → planet; planet → system (world 1: map); system → map. „Nächste Übung“ unchanged. Zeigen station opens the intro dialog as today. |
| Size | Scene `viewBox` 1000 × 560 (planet 1000 × 620), scales to the width of `main`; label sizes in `cqi` with `clamp` so they stay readable from 360 px to 64 rem. |
| Unchanged | Adaptive tile, certificate button, exercise and result screens, ghost fingers, progress v2, save state. |

## 2. Target state
**Pure `star-map.js`** (no DOM, no randomness; tested):
- `SUN_COLORS` (6 colour pairs), `PLANET_COLORS` (≥ 6 pairs), `FEATURES = ['rings','craters','moon','stripes']`.
- `mapNodes(worldCount) → {x, y}[]`: zigzag left→right in 1000 × 560 (as mockup 1: e.g. x from 120 to 880, y alternating ≈ 390/170 with slight variation).
- `systemNodes(lessonCount) → {x, y, orbit}[]`: sun centre (−60, 300); planet k on orbit 210 + 150·k at alternating angles so planets zigzag up/down (mockup 2: angles ≈ −0.55, 0.30, −0.36, 0.17, −0.22; derive a rule for up to 7 lessons that keeps labels inside the scene).
- `planetNodes(stationCount) → {x, y}[]`: path stations from x ≈ 110 to 890, y alternating ≈ 450/340 (mockup 3); `pathD(nodes)` → smooth cubic SVG path string.
- `planetLook(worldIndex, lessonIndex) → {colors, feature}`.
- `scenes(progress)`: per level the data views need — `mapScene(progress)` → per world `{state: 'locked'|'open'|'done', current, done, total, stars}`; `systemScene(progress, worldIndex)` → per lesson the same; `planetScene(progress, lessonId)` → per station `{exerciseIndex|intro, state, current, stars}`. Built on `isUnlocked`, `isDone`, `worldSummary` from `progress.js` (extend with a `lessonSummary` there if needed).
- `newlyOpened(before, after) → {worldIndex?: number, lessonId?: string}`: what a result opened (for the rocket flight).

**DOM `star-map-view.js`**: `renderStarMap(container, progress, onOpenWorld, flight?)`, `renderSystem(container, worldIndex, progress, onOpenLesson, flight?)`, `renderPlanet(container, lessonId, progress, onStart, onIntro)`. Each builds `<div class="space-scene">` with one `<svg>` (seeded star field via a small LCG in the view, routes, bodies, fog, rocket) and positioned buttons:
- map: `button[data-world="w1"]` … (keep ids; text contains „n/m geschafft“ or „Gesperrt“ for the e2e tests);
- system: `button[data-lesson="ei"]` …;
- planet: `button.stage[data-exercise="…"]` and `button.stage.intro[data-intro="…"]`, keeping `.tile-stars` and `.stage-medal`.
`lesson-overview-view.js` keeps `span`, `percent`, `renderAdaptiveTile`; `renderLessonOverview` moves into `star-map-view.js`. `world-view.js` is deleted (helpers it had move to the new view).

**Screens:** `body[data-screen]` gets `planet`; `#world` section is reused for the system, a new `#planet` section (`#planet-title`, `#planet-summary`, `#planet-back`, `#planet-crumbs`, `#planet-scene`); `#world` gets `#world-crumbs` is added. `main.js` keeps `worldIndex` and adds `lessonId`; `leaveRun` goes to the planet.

## 3. Steps
1. `star-map.js` + unit tests (layout bounds, distinct looks, scene states, `newlyOpened`).
2. `star-map-view.js`: map, system, planet; CSS block „Space scene“ in `styles.css` (`--space-*`, `.space-scene`, twinkle keyframes, rocket).
3. `index.html` planet section; `main.js` navigation, Escape chain, rocket flight flag after `recordResult`.
4. Delete `world-view.js`; `sw.js` ASSETS + bump `CACHE`.
5. Update e2e tests; check light and dark in the running app against the mockups (screenshots at 1200 px and 400 px width).
6. Docs (section 5), `docs/status.md`.

## 4. Tests
- `tests/unit/star-map.test.mjs`: all node positions with labels inside the viewBox for 1–7 items; minimum distance between nodes; `planetLook` deterministic and different for neighbours; `mapScene`/`systemScene`/`planetScene` states for empty, partial and full progress (current = first open not done; none when all done); world 1 yields one planet with 7 stations; `newlyOpened` for no change, new lesson, new world.
- `tests/e2e/typing.test.mjs`: replace `#lesson-tiles .tile` counts by `[data-world]`; world 1 click opens the planet directly; world 2 → `[data-lesson="gh"]` → `[data-exercise="gh-move-1"]`; Escape from the exercise returns to the planet, then system, then map; back buttons „← …“ and breadcrumb links lead to the same places (planet trail „Sternenkarte“ jumps to the map); locked world/planet/station disabled; existing stars/medal/intro assertions keep working via the kept selectors.
- `sw-assets` test covers the new and removed files.

## 5. Docs
`docs/architecture/overview.md` (modules, screens, navigation), `docs/glossary.md` (Sternenkarte, Sternensystem, Planet, Station, Rakete), `docs/spec.md` (German: Sternenkarte from „Später“ into the description of the overview; milestone row), `README.md` if it describes the overview, decision 0039 (assumption) for implementation details.

## 6. Acceptance
- [x] `npm run check` green
- [x] Checked in the running app, light and dark, 1200 px and 400 px
- [x] Docs and `docs/status.md` updated in the same commit
