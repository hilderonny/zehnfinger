# 0006 – Plain JavaScript ES modules, no framework, no build step

- **Status:** accepted
- **Date:** 2026-12-20

## Context
Small app with few screens; tooling should stay minimal.

## Decision
Plain JavaScript ES modules served as-is. Types via JSDoc comments, checked by `tsc --checkJs` without emitting code. Domain logic in DOM-free modules tested with `node --test`; one Playwright smoke test plays a lesson in the browser.

## Rationale
No toolchain to maintain; repository files are exactly what is deployed.

## Alternatives
- Vite + TypeScript: stricter types, but build step and more dependencies.
- UI framework: unnecessary for a few screens.
