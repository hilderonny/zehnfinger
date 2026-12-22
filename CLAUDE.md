# CLAUDE.md – Zehnfinger

## Goal
Touch-typing trainer for children, German QWERTZ only: offline PWA on GitHub Pages, plain JavaScript, no build step. Progress stays in the browser; JSON export/import moves it between devices.
Authoritative product spec (German): `docs/spec.md`.

**Start every session by reading `docs/status.md`.** Read other docs only when needed (doc map).

## Commands
```
npm run check    # must be green before a commit (pre-commit hook, CI); prints only failures
npm run dev      # serve app/ at http://localhost:8080/zehnfinger/
```

## Roles
- The owner decides goals, scope and everything users see; Claude proposes and implements.
- Accepted decisions in `docs/decisions/` are binding while implementing.
- Missing detail: make the smallest sensible assumption, record it as `assumption` (`docs/decisions/README.md`), continue. Ask only if a wrong guess is costly to undo.

## Workflow
0. **Start** (done): `/start-project`, only to rework goal or scope.
1. **Plan** with the owner: `/plan-milestone` writes `plans/Mx-<name>.md`.
2. **Implement**: `/implement-plan` (owner: "Setze `plans/Mx-….md` um"), no follow-up questions.
3. **Close**: `/close-session` updates status and docs in the code's commit.
4. **Lessons learned** (`LL`, always last): process insights go to `docs/lessons-learned.md` as they come up (0055).

One session per milestone; subagents only for the milestone-end review and broad research (0030).

Push directly to `main`, even if a branch is assigned; no pull requests unless asked (0014).

## Rules
- Every fact lives in one place; others reference it.
- Domain logic is pure (no DOM, clock or randomness unless injected), tested with `node --test`.
- A rule a test or hook can check is enforced there.
- Language: English for everything Claude reads (code, docs, plans, skills, commits); German for UI, `README.md`, `docs/spec.md`. Terms: `docs/glossary.md`.
- Relative URLs only (site under /zehnfinger/).
- Do not build: server, accounts, sync, teacher/class management, ads, tracking, touch typing on screen, other layouts, framework, build step.

## Changing instructions or the process
Before editing this file, `docs/meta/`, `plans/README.md` or `.claude/`: use `/change-process`.

## Doc map
| Question | File |
|---|---|
| What is done, what is next | `docs/status.md` |
| What was decided and assumed | `docs/decisions/README.md` (index, then one file) |
| How the code is organised | `docs/architecture/README.md` (index, then one topic file) |
| German term ↔ identifier | `docs/glossary.md` |
| How a plan must look | `plans/README.md` |
| How instructions are written, size limits | `docs/meta/authoring.md`, `docs/meta/limits.json` |
| Finished detail (optional) | `docs/archive.md` |
