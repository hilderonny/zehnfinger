# 0061 – Welcome page before the posture hint at the first start

- **Status:** accepted
- **Date:** 2026-12-23

## Context
The owner shares the Pages link directly. Visitors land in the app, never see the README and only get the posture hint, so they do not learn what the app is for.

## Decision
- At the first start (0050 flag missing) a welcome page explains the app in one screen: title, two sentences, four points, a privacy note; „Weiter“ leads to the posture hint.
- The four points are plain text with an emoji, without frame or background, so they do not look like buttons.
- The header button „Haltung“ still opens only the posture hint.

## Rationale
People who follow a shared link decide within seconds whether the app is worth trying; the posture comes right after, when they want to start.

## Alternatives
- A: teaser and chips above the posture list on one screen: smaller change, weaker first impression.
- C: teaser and posture side by side: everything at once, but crowded.
- B with framed tiles: rejected by the owner because the tiles looked clickable.
