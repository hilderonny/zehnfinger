# Lessons learned: agenda

Agenda for the milestone `LL` (decision 0055). Add a point as soon as a process insight comes up: something that slowed down, had to be repeated, was missing or worked well and may help the template `hilderonny/kiprojektvorlage`. One line each, with who raised it and when. The M14 round is in `docs/archive.md`.

## Agenda
- In a fresh Claude project container the pre-commit hook is not active (`core.hooksPath` unset), so a red `npm run check` was committed and pushed once; the thread setup or `/implement-plan` should enable the hook or check the exit code before committing. (Claude, 2026-12-23, M16)
- Same trap again in M17: `npm run check | grep …` hides the exit code, so a red check (word limit) was pushed; also `node_modules` was missing in the new container (first check failed on types). A setup step should run `npm install` and `git config core.hooksPath`. (Claude, 2026-12-23, M17)
- `/start-project` wrote the stages into `docs/spec.md` as well as into the status table; the spec copy went stale (M16–M18 missing) and contradicted 0037. Template: stages and ideas (with details) only in the status table, spec only what is decided (0065, 0066). (Claude, 2026-12-23)
