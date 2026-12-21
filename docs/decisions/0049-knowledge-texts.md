# 0049 – Wissenstexte: own texts, built in, collection „Das weiß ich jetzt“

- **Status:** accepted
- **Date:** 2026-12-21

## Context
The spec planned Wikipedia summaries with a knowledge collection (M11). Klexikon was considered as a child-friendly source.

## Decision
- Claude writes the texts in child-friendly German; the owner checks the facts before they ship. They are built into the app and work offline.
- Texts use only characters the course teaches (letters, ä ö ü ß, capitals incl. Ä Ö Ü, space, `, . -`); numbers are written as words. The course gains capital Ä, which was missing.
- The texts open when the course is complete, all at once, free choice.
- A text typed to the end with at least 90 % accuracy enters the collection „Das weiß ich jetzt“; collected texts can be read again there, others show as „?“.
- Text runs count for keystrokes and key statistics, not for stars, unlock, mastery or speed badges.
- Progress stores collected ids as `knowledge: string[]` (missing → `[]`); version stays 2.
- Badges for 5, 15 and 30 collected texts.

## Rationale
Own texts avoid licence and attribution questions and network access; facts stay checkable. Only learned keys keep the texts typeable without new rules.

## Alternatives
- Wikipedia or Klexikon texts (fetched or copied): licence and attribution (CC BY-SA), network or long copied texts, wording not always fit for children.
- Texts from world 2 on, filtered by learned keys: German nouns need capitals, so almost no text fits before world 6.
- Texts unlocked one after another: free choice fits learning „nebenbei“ better.
