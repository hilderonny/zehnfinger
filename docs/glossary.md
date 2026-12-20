# Glossary

German domain term ↔ identifier ↔ UI label. Add a row whenever a new domain term gets an identifier.

| German term | Identifier | UI label | Meaning |
|---|---|---|---|
| Lektion | `LESSONS`, `lessonId` (`l01`…`l17`) | Lektion | One step of the fixed course; introduces new keys (`lessons.js`). |
| Übung | `exercise` | Übung | One typing run on a text; its state is a `Session` (`typing-session.js`). |
| Grundreihe | – | Grundreihe | Keys `asdf jklö`, starting position of the fingers. |
| Großbuchstabe / Umschalttaste | `ShiftLeft`, `ShiftRight`, `keysForChar` | Großbuchstaben / Umschalt | Capital letter, typed with the Shift key of the opposite pinky (0017). |
| Übersicht | `renderLessonOverview` | Übersicht | Lesson tiles; start screen after the posture hint. |
| Ergebnis | `scoreSession`, `renderResult` | Geschafft! | Accuracy and speed after an exercise. |
| Fortschritt | `Progress`, `zehnfinger.progress` | – | Best results per lesson, total keystrokes (0018–0020). |
| Freischalten | `isUnlocked`, `UNLOCK_ACCURACY` | Nächste Lektion freigeschaltet! | Next lesson opens at 90 % accuracy. |
| Anschlag | `keystroke` | Anschlag | One typed character. |
| Tempo | `speed` | Anschläge/Min. | Text length per minute from the first keystroke to completion. |
| Fehler | `errorCount` | Fehler | Wrong keystrokes in an exercise. |
| Fehlerquote | `errorRate` | Fehlerquote | Share of wrong keystrokes. |
| Genauigkeit | `accuracy` | Genauigkeit | 1 − error rate; unlock needs 90 %. |
| Finger | `finger` | Finger | Finger responsible for a key. |
| Bildschirmtastatur | `renderKeyboard` (`keyboard-view.js`) | – | Keyboard picture showing the next key and finger. |
| Farbschema | `theme` | Hell / Dunkel | Light or dark theme (0013). |
| Erhebung | `BUMP_KEYS` | – | Tactile bump on f and j for the home position. |
| Haltungshinweis | `posture` | So sitzt du richtig / Haltung | Posture guidance shown at start. |
| Wortliste | `WORDS` (`word-list.js`) | – | Built-in list of child-friendly German words. |
| Speicherstand | `save-state.js`, `readProgress`, `exportFileName` | Speicherstand | Progress file for moving between devices (0022). |
| Ton | `playTone`, `TONES`, `zehnfinger.sound` | Ton an / Ton aus | Quiet tones on errors and at exercise end. |
| Tastatur-Hinweis | `#keyboard-hint` | Zum Üben brauchst du eine echte Tastatur. | Shown on devices without a fine pointer. |
| Stern | `star` | Sterne | 1–3 per lesson by accuracy and speed. |
| Abzeichen | `badge` | Abzeichen | Award for a milestone achievement. |
| Adaptive Übung | `adaptiveExercise` | Schwachstellen üben | Exercise built from error-prone keys. |
