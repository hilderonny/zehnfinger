# 0030 – Token efficiency: quiet checks, one session per milestone, targeted subagents

- **Status:** accepted
- **Date:** 2026-12-21

## Context
The owner asked whether Claude should delegate searching, testing and reviewing to subagents by default to save tokens and context. In this project the largest waste was the full test output that `npm run check` printed on every commit.

## Decision
- Tests run with `--test-reporter=dot`: a green run prints a few lines, a red run only the failures with their cause.
- One session per milestone; `docs/status.md` carries the state between sessions.
- Subagents only for the review at the end of a milestone (`/code-review` in `/implement-plan`) and for research across many sources. Searching, reading known files, running tests and small changes are done directly.

## Rationale
Each subagent starts without context and re-reads files, so it saves context but usually costs more tokens in total; in a small codebase `grep` is cheaper. Quiet output and fresh sessions save context without extra cost.

## Alternatives
- Subagents by default for searching, tests, review and research (rule from another project): more tokens and time in a small codebase.
- No subagents at all: loses the fresh-eyes review at milestone end.
