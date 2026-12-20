# 0007 – Progress stored locally, moved by JSON export/import

- **Status:** accepted
- **Date:** 2026-12-20

## Context
One learner per device; no server (0005); learner wants to continue on another device.

## Decision
Progress is stored only in the browser. Export writes a JSON file, import replaces the local state. One profile per device. No reminder to export.

## Rationale
Simplest way to change devices without a server.

## Alternatives
- Cloud sync: needs a server.
- Several profiles per device: not needed (owner).
