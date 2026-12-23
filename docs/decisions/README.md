# Decisions

One file per decision: `NNNN-short-title.md` (four digits, no gaps, never renumbered). This index lists every file with its status; `tests/meta.test.mjs` checks both.

## Format
```markdown
# NNNN – <title>

- **Status:** accepted | assumption | superseded by NNNN
- **Date:** YYYY-MM-DD

## Context
## Decision
## Rationale
## Alternatives
```

- `accepted` = decided by the owner, binding.
- `assumption` = made by Claude while implementing; the owner may overturn it (then a new file replaces it).
- A changed decision gets a new file; the old one is kept with `Status: superseded by NNNN`. Never rewrite an accepted decision; add a `Note:` line pointing to the newer one.

## Index
| No. | Title | Status |
|---|---|---|
| [0001](0001-development-model-opus.md) | Development model is Claude Opus | accepted |
| [0002](0002-instruction-size-limits.md) | Size limits for instructions, enforced by test | accepted |
| [0003](0003-start-project-dialogue.md) | New projects start with `/start-project` in dialogue | accepted |
| [0004](0004-one-file-per-decision.md) | One file per decision with context and alternatives | accepted |
| [0005](0005-static-pwa-github-pages.md) | Static PWA on GitHub Pages, no server | accepted |
| [0006](0006-plain-js-no-build.md) | Plain JavaScript ES modules, no framework, no build step | accepted |
| [0007](0007-local-storage-export-import.md) | Progress stored locally, moved by JSON export/import | accepted |
| [0008](0008-qwertz-hardware-keyboard.md) | German QWERTZ only, hardware keyboard only | accepted |
| [0009](0009-lesson-course-generated-texts.md) | Fixed lesson course, generated texts, unlock at 90 % | accepted |
| [0010](0010-motivation.md) | Child-friendly motivation: stars, badges, optional sounds | accepted |
| [0011](0011-visual-style.md) | Futuristic dark blue visual style | superseded by 0013 |
| [0012](0012-wrong-key-blocks.md) | Wrong key blocks the cursor | accepted |
| [0013](0013-light-and-dark-theme.md) | Calm light and dark theme, switchable | accepted |
| [0014](0014-work-on-main.md) | Work and push directly on main | accepted |
| [0015](0015-tooling-versions.md) | Playwright pinned to the container's browser, @types/node for the type check | assumption |
| [0016](0016-keyboard-focus-and-posture.md) | Colour only exercise keys, mark f/j bumps, posture hint at start | accepted |
| [0017](0017-lesson-order-and-exercise.md) | Lesson order, capital letters and exercise shape | accepted |
| [0018](0018-scoring-and-progress.md) | Scoring, unlock rule and progress format | accepted |
| [0019](0019-fair-gamification.md) | Fair gamification: reward skill, never compulsion | accepted |
| [0020](0020-reward-perseverance.md) | Reward perseverance by result, not by attempts | accepted |
| [0021](0021-m2-implementation-details.md) | M2 implementation details | assumption |
| [0022](0022-save-state-sounds-keyboard-hint.md) | Save state file, sounds and no-keyboard hint | accepted |
| [0023](0023-m3-implementation-details.md) | M3 implementation details | assumption |
| [0024](0024-reward-rules.md) | Reward rules: stars, records, break hint, one milestone | accepted |
| [0025](0025-m4-implementation-details.md) | M4 implementation details | assumption |
| [0026](0026-adaptive-practice.md) | Adaptive practice of weak keys | accepted |
| [0027](0027-settings-dialog-and-reset.md) | Settings dialog and reset | accepted |
| [0028](0028-course-in-worlds-with-stages.md) | Course in worlds with stages and ghost fingers | accepted |
| [0029](0029-roadmap-after-m4.md) | Milestone order after M4; accessibility is not a goal | accepted |
| [0030](0030-token-efficiency.md) | Token efficiency: quiet checks, one session per milestone, targeted subagents | accepted |
| [0031](0031-course-table.md) | Course table: worlds, lessons, stages | accepted |
| [0032](0032-m6a-implementation-details.md) | M6a implementation details | assumption |
| [0033](0033-speed-badges-from-words.md) | Speed badges count only Wörter exercises | accepted |
| [0034](0034-perfect-and-star-badge-steps.md) | More steps for „Fehlerfrei“ and „Dreifach-Stern“ | accepted |
| [0035](0035-m6b-implementation-details.md) | M6b implementation details | assumption |
| [0036](0036-m7-implementation-details.md) | M7 implementation details | assumption |
| [0037](0037-milestones-as-only-work-list.md) | Milestone table is the only work list; every idea is a row | accepted |
| [0038](0038-star-map.md) | Star map: worlds as star systems, lessons as planets, stages as paths | accepted |
| [0039](0039-m8-implementation-details.md) | M8 implementation details | assumption |
| [0040](0040-small-games.md) | Small games: Meteoritenschauer first, one game per milestone | accepted |
| [0041](0041-m9-implementation-details.md) | M9 implementation details | assumption |
| [0042](0042-changing-keys-in-drills.md) | Changing keys in drills: no triple runs, third drill line | accepted |
| [0043](0043-badge-keystroke-total.md) | Keystroke total on the badge showcase | assumption |
| [0044](0044-world-star-badges.md) | Badge for all stars of a world | assumption |
| [0045](0045-badge-progress.md) | Progress on unearned badges | assumption |
| [0046](0046-progress-storage-key-per-version.md) | Progress storage key per format version | assumption |
| [0047](0047-mastery.md) | Mastery: „Gemeistert“ after 5 fast error-free runs | accepted |
| [0048](0048-hidden-badges.md) | Badges stay hidden („?“) until first progress | accepted |
| [0049](0049-knowledge-texts.md) | Wissenstexte: own texts, built in, collection „Das weiß ich jetzt“ | accepted |
| [0050](0050-posture-hint-first-start-only.md) | Posture hint opens automatically only at the first start | accepted |
| [0051](0051-knowledge-details.md) | Wissenstexte: implementation details | assumption |
| [0052](0052-rocket-race.md) | Rocket race against one's own record | accepted |
| [0053](0053-race-details.md) | Raketenrennen: implementation details | assumption |
| [0054](0054-mockups-for-ui-milestones.md) | UI milestones are planned with mockups stored in the repository | accepted |
| [0055](0055-lessons-learned-milestone.md) | Lessons learned is always the last milestone | accepted |
| [0056](0056-claude-projects.md) | Claude project: the repository is the source | accepted |
| [0057](0057-key-diagnosis.md) | Key diagnosis: page „Statistik“ and practice of key sequences | accepted |
| [0058](0058-key-diagnosis-details.md) | Statistik: implementation details | assumption |
| [0059](0059-practice-targets.md) | Practice targets: keys, key sequences and movements; page „Statistik“ | accepted |
| [0060](0060-practice-target-details.md) | Practice targets: implementation details | assumption |
| [0061](0061-welcome-page.md) | Welcome page before the posture hint at the first start | accepted |
| [0062](0062-combo-points.md) | Combo points reward finishing a run | accepted |
| [0063](0063-combo-points-details.md) | Combo points: implementation details | assumption |
| [0064](0064-single-lesson-world.md) | A world with one lesson opens its planet directly | accepted |
| [0065](0065-spec-without-milestones.md) | Spec describes the product, status.md the work | superseded by 0066 |
| [0066](0066-ideas-only-as-milestones.md) | Ideas live only as milestone rows | accepted |
