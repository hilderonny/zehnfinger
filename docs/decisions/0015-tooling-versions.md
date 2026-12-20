# 0015 – Playwright pinned to the container's browser, @types/node for the type check

- **Status:** assumption
- **Date:** 2026-12-20

## Context
M1 allows only `typescript` and `playwright` as devDependencies. The cloud container ships Chromium for Playwright 1.63.0 only; other Playwright versions cannot find a browser there. `tsc --checkJs` on `scripts/` and `tests/` needs Node's types.

## Decision
- `playwright` is pinned exactly to `1.63.0`; CI installs its Chromium with `npx playwright install --with-deps chromium`. Upgrade only together with the container's browser.
- `@types/node` (major 22) is a third devDependency, used only by the type check.
- `tests/meta.test.mjs` (template file) is excluded from the type check.

## Rationale
Smallest set that lets `npm run check` run both locally in the container and in CI.

## Alternatives
- Latest Playwright plus `npx playwright install` in the container: downloads are not reliable there.
- No type check for scripts and tests: weaker check for little gain.
