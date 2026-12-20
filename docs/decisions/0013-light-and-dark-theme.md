# 0013 – Calm light and dark theme, switchable

- **Status:** accepted
- **Date:** 2026-12-20

## Context
0011 chose a dark futuristic theme only. The owner found an always-dark style impractical and asked for an eye-friendly, non-distracting light and dark theme with a switch.

## Decision
Two themes with the same calm blue character, as CSS custom properties on `<html data-theme="light|dark">`:

| Token | Light | Dark |
|---|---|---|
| `--bg` | `#EEF3F8` (soft blue-grey, not pure white) | `#0F1A2A` (deep navy, not black) |
| `--surface` | `#F8FAFC` | `#172539` |
| `--text` | `#1B2A3A` | `#DCE6F2` |
| `--muted` | `#5A6B7D` | `#8FA3B8` |
| `--accent` | `#2F6FB0` | `#5CB8E0` |
| `--error` | `#B23A3A` | `#E07A7A` |

- Finger colours: same hues in both themes (pinky violet, ring blue, middle cyan, index teal, thumb grey), low saturation; light theme uses pale tints with dark labels, dark theme muted mid-tones with light labels.
- Text contrast at least 4.5:1 in both themes (tested).
- Non-distracting: no glow, no pulsing or looping animation, no background images; only a short transition (≤ 150 ms) when the highlighted key changes.
- Default follows `prefers-color-scheme`; a header button („Hell“/„Dunkel“) switches; the choice is stored in `localStorage` key `zehnfinger.theme` and overrides the system setting.

## Rationale
Soft, not extreme backgrounds reduce glare in both themes; one set of tokens keeps both themes consistent; following the system setting needs no action from the child.

## Alternatives
- Dark only (0011): impractical in bright rooms.
- Three-way switch with „System“: one more state for children to understand.
