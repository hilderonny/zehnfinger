# Glossary

German domain term ↔ identifier ↔ UI label. Add a row whenever a new domain term gets an identifier.

| German term | Identifier | UI label | Meaning |
|---|---|---|---|
| Lektion | `lesson` | Lektion | One step of the fixed course; introduces new keys. |
| Übung | `exercise` | Übung | One typing run on a text; its state is a `Session` (`typing-session.js`). |
| Grundreihe | `HOME_ROW_TEXT` | Grundreihe | Keys `asdf jklö`, starting position of the fingers. |
| Anschlag | `keystroke` | Anschlag | One typed character. |
| Tempo | `speed` | Anschläge/Min. | Correct keystrokes per minute. |
| Fehler | `errorCount` | Fehler | Wrong keystrokes in an exercise. |
| Fehlerquote | `errorRate` | Fehlerquote | Share of wrong keystrokes. |
| Genauigkeit | `accuracy` | Genauigkeit | 1 − error rate; unlock needs 90 %. |
| Finger | `finger` | Finger | Finger responsible for a key. |
| Bildschirmtastatur | `renderKeyboard` (`keyboard-view.js`) | – | Keyboard picture showing the next key and finger. |
| Farbschema | `theme` | Hell / Dunkel | Light or dark theme (0013). |
| Erhebung | `BUMP_KEYS` | – | Tactile bump on f and j for the home position. |
| Haltungshinweis | `posture` | So sitzt du richtig / Haltung | Posture guidance shown at start. |
| Wortliste | `wordList` | – | Built-in list of child-friendly German words. |
| Speicherstand | `saveState` | Speicherstand | All progress; exported/imported as JSON. |
| Stern | `star` | Sterne | 1–3 per lesson by accuracy and speed. |
| Abzeichen | `badge` | Abzeichen | Award for a milestone achievement. |
| Adaptive Übung | `adaptiveExercise` | Schwachstellen üben | Exercise built from error-prone keys. |
