# 0031 – Course table: worlds, lessons, stages

- **Status:** accepted
- **Date:** 2026-12-21

## Context
0028 decided worlds, stages and ghost fingers; planning M6 needed the concrete course.

## Decision
- Stages of a lesson with finger movement: Zeigen (card, not typed, never blocks) · Bewegung per new key (one exercise per key, e.g. `ded`, then `kik`) · Neue Tasten · Kombination · Wörter. A lesson with one key has no Neue Tasten stage.
- Worlds and lessons:
  1. Grundreihe: f j · d k · f j d k mixed · s l · f j d k s l mixed · a ö · whole home row mixed; one exercise each, no stages.
  2. Zeigefinger-Strecke: g h.
  3. Obere Reihe: e i · r u · t z · w o · q p.
  4. Untere Reihe: v m · b n · c x · y.
  5. Sonderzeichen: , . - · ä ü ß.
  6. Großbuchstaben: Shift rechts (capitals of left-hand letters) · Shift links (capitals of right-hand letters), each Zeigen, Bewegung (`aAa`), Neue Tasten, Kombination · both Shift keys mixed · words with nouns.
- Shift is pressed by the pinky of the other hand (0017), so a capital A needs the right Shift key.
- Old progress moves to the Wörter stage (or the single exercise) of the first new lesson containing a key of the old lesson; two old lessons on one target are merged. An exercise is open when the previous one is passed or any later exercise has an entry.
- A world opens with its first exercise. „Nächste Übung“ crosses world borders. Escape: exercise → world → overview.
- Badges count exercises instead of lessons; „Grundreihe gemeistert“ = world 1 done, „Kurs abgeschlossen“ = all exercises done.
- M6 is split: M6a course in worlds with text-only cards, M6b ghost fingers.

## Rationale
One new movement per exercise; each finger sees its first new position alone. Merging and the open rule keep migrated children where they were.

## Alternatives
- One movement exercise for both keys of a pair: two new movements at once.
- One Großbuchstaben lesson for both Shift keys: mixes the two hands' rules.
- Zeigen as a blocking stage: an extra click without learning value.
- One milestone: does not fit into one session.
