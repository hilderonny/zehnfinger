# 0014 – Work and push directly on main

- **Status:** accepted
- **Date:** 2026-12-20

## Context
The first session worked on a feature branch that the owner merged by pull request. The owner wants less overhead.

## Decision
Commit and push directly to `main`. No feature branches, no pull requests, unless the owner asks for one. This overrides a branch name the session environment assigns. The pre-commit hook and CI (`npm run check`) stay the gate; a push to `main` deploys.

## Rationale
One owner, one working line; review happens on the running app and in the docs, not in pull requests.

## Alternatives
- Feature branch per session with pull request: owner has to merge every time.
