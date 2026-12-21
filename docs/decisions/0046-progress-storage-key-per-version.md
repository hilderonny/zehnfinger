# 0046 – Progress storage key per format version

- **Status:** assumption
- **Date:** 2026-12-21

## Context
Review of M6a (0032): an app tab of an older version that stays open during an update keeps writing its progress to `zehnfinger.progress`. A version 1 tab thus overwrote the migrated version 2 progress; any older tab overwrites newer progress the same way. An old tab's code cannot be changed.

## Decision
- Progress (format version 2) is stored under `zehnfinger.progress.v2`. The old key `zehnfinger.progress` is read (and migrated) only while the new key is missing or invalid; it is never written or deleted.
- An old tab's runs after the update are lost; newer progress is never overwritten. It ends when that tab reloads.
- A future format version gets its own key the same way (`….v3`), reading the previous key as legacy.

## Rationale
Smallest change that makes the overwrite impossible: the old code cannot reach the new key. The old key stays as a fallback copy.

## Alternatives
- Merge the old key into the new one on every load: an old tab writes cumulative state, so attempts and keystrokes would be counted again on each merge.
- Reload progress on the `storage` event: old tabs do not listen, so it does not help against them.
