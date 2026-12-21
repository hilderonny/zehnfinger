# 0035 – M6b implementation details

- **Status:** assumption
- **Date:** 2026-12-21

## Context
The M6b plan left small details open.

## Decision
- `play(steps, signal, onStep)` gets an optional third argument `onStep(index)`; `main.js` uses it to mark the demoed character (`.demo`) and highlight its keys. `#hint` keeps naming the real next key.
- `renderKeyboard` keeps an existing `.ghost-layer` when it re-renders, so fingers are mounted once per keyboard.
- Ghost finger: rounded fingertip of 70 % key height, finger colour token with a `--text` outline, `opacity: 0.45` (the light key colours alone would vanish on coloured keys). The pressed key sinks 2 px and darkens.
- The space bar has no ghost finger (thumbs excluded); in a demo it only shows the key press.
- „Zeig's mir“ sits left of „Übersicht“ in the exercise head.
- Card keyboard: a smaller copy (`.keyboard.mini`, no bumps) colouring the lesson's move keys and their home keys (for a capital also Shift); `#intro` is 34rem wide for it.
- The demo only stops on keys the exercise processes (characters, Escape via leaving the screen); a lone Shift or Ctrl does not stop it.

## Rationale
Smallest choices that satisfy plan M6b and decision 0028.

## Alternatives
- `play` without a callback, `main.js` timing the highlight itself: two clocks drifting apart.
- Remount the fingers after every `renderKeyboard`: more DOM churn, lost resize observers.
