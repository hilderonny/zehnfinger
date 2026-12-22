# 0056 – Claude project: the repository is the source

- **Status:** accepted
- **Date:** 2026-12-22

## Context
Zehnfinger is developed in a Claude project (project chat, one thread per task, project memory, project files). Early agreements landed only in the project memory.

## Decision
Everything binding (decisions, plans, mockups, status) is written to the repository. The project memory holds at most pointers; project files are for exchange with the owner. Same rule as the template's decision 0011.

## Rationale
Only the repository reaches every session.

## Alternatives
- Agreements in project memory: invisible to repository sessions.
