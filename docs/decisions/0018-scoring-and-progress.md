# 0018 – Scoring, unlock rule and progress format

- **Status:** accepted
- **Date:** 2026-12-20
- **Note:** progress format extended by `totalKeystrokes` in 0019 and by perseverance fields in 0020.

## Context
M2 needs measurable results and stored progress; M3 exports the same data.

## Decision
- Time runs from the first keystroke to completion. Speed = text length / minutes (each character one keystroke). Accuracy = text length / (text length + wrong keystrokes).
- A lesson unlocks when the previous lesson's best accuracy is at least 0.9; speed does not matter.
- Progress `{version: 1, lessons: {[lessonId]: {bestAccuracy, bestSpeed, attempts}}}` in `localStorage` key `zehnfinger.progress`; invalid data or another version reads as empty progress. This is also the export format of M3.

## Rationale
Children should learn accuracy before speed; a versioned format allows later migrations.

## Alternatives
- Speed requirement for unlocking: pressures beginners.
- Timer from showing the text: penalises reading the hint first.
