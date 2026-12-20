# 0008 – German QWERTZ only, hardware keyboard only

- **Status:** accepted
- **Date:** 2026-12-20

## Context
Target group is German-speaking children.

## Decision
Only the German QWERTZ layout. Typing requires a hardware keyboard; without one the app shows a hint. Supported: current desktop Chrome, Edge, Firefox, Safari; tablets with keyboard are not tested.

## Rationale
One layout keeps lessons and on-screen keyboard exact; touch typing on a screen does not teach ten-finger typing.

## Alternatives
- Further layouts: much more lesson work.
- Explicit iPad support: extra testing for Safari key-event quirks.
