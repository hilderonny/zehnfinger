# 0005 – Static PWA on GitHub Pages, no server

- **Status:** accepted
- **Date:** 2026-12-20

## Context
Touch-typing trainer for children; owner wants free hosting and no accounts.

## Decision
Static PWA deployed to GitHub Pages by a GitHub Action after `npm run check` on push to `main`. Works fully offline after first visit via a hand-written service worker. No server, accounts, sync, ads, tracking or analytics.

## Rationale
No running costs, no personal data of children leaves the device.

## Alternatives
- Backend with accounts and sync: costs, privacy duties for minors.
- Service worker library (Workbox): extra dependency for a small file list.
