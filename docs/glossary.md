# Glossary

German domain term ↔ identifier ↔ UI label. Add a row whenever a new domain term gets an identifier.

| German term | Identifier | UI label | Meaning |
|---|---|---|---|
| Welt | `WORLDS`, `worldIndex`, `#world` | Welten / Welt n | Group of lessons (Grundreihe … Großbuchstaben, 0031). |
| Lektion | `Lesson`, `lessonId` (`gh`, `ei`, …) | – (row title, e.g. „e i“) | New keys of a world with their stages (`lessons.js`); v1 ids `l01`…`l17` only in migration. |
| Stufe | `ExerciseKind`, `EXERCISES` | Bewegung / Neue Tasten / Kombination / Wörter | One exercise of a lesson. |
| Bewegung | `kind: 'move'`, `moveHint`, `HOME_KEY` | Bewegung e | Finger from home key to the new key and back (`ded`). |
| Zeigen / Erklärkarte | `#intro`, `Lesson.intro` | Zeigen / Los geht's | Card explaining the movement; not typed, never blocks; ghost fingers loop the movements. |
| Geisterfinger | `ghost-view.js`, `.ghost-finger`, `ghost-fingers.js` | – | Eight semi-transparent fingertips on the home row; the active one moves, presses, returns (0028). |
| Vormachen | `startDemo`, `body[data-demo]`, `demoLength`, `demoSteps` | – | Ghost fingers type the first 4–6 characters of a Bewegung exercise; any key stops it. |
| Zeig's mir | `#show-me` | 👀 Zeig's mir | Replays Vormachen from the cursor (Bewegung exercises only). |
| Übung | `exercise` | Übung | One typing run on a text; its state is a `Session` (`typing-session.js`). |
| Grundreihe | – | Grundreihe | Keys `asdf jklö`, starting position of the fingers. |
| Großbuchstabe / Umschalttaste | `ShiftLeft`, `ShiftRight`, `keysForChar` | Großbuchstaben / Umschalt | Capital letter, typed with the Shift key of the opposite pinky (0017). |
| Sternenkarte | `renderStarMap`, `mapScene`, `#lesson-tiles` | Welten / Sternenkarte | Start screen: each world a star system on a flight route (0038). |
| Sternensystem | `renderSystem`, `systemScene`, `#world` | Welt n · Name | A world: its lessons as planets around its sun. |
| Planet | `renderPlanet`, `planetScene`, `planetId`, `#planet` | Planet e i / Planet Grundreihe | A lesson (world 1: the whole world) with its stations on a path. |
| Station | `.stage`, `ExerciseStation`, `IntroStation` | Zeigen / Bewegung / … | One exercise or Zeigen on a planet; done ones get a flag. |
| Rakete | `.rocket`, `flight`, `newlyOpened` | – | Stands beside the next item to play; flies there once when a result opened it. |
| Ergebnis | `scoreSession`, `renderResult` | Geschafft! | Accuracy and speed after an exercise. |
| Fortschritt | `Progress`, `zehnfinger.progress.v2` | – | Best results per exercise, total keystrokes (0018–0020, v2). |
| Freischalten | `isUnlocked`, `isDone`, `UNLOCK_ACCURACY` | Nächste Übung freigeschaltet! | Next exercise opens at 90 % accuracy or when a later one has an entry. |
| Anschlag | `keystroke` | Anschlag | One typed character. |
| Tempo | `speed` | Anschläge/Min. | Text length per minute from the first keystroke to completion. |
| Fehler | `errorCount` | Fehler | Wrong keystrokes in an exercise. |
| Fehlerquote | `errorRate` | Fehlerquote | Share of wrong keystrokes. |
| Genauigkeit | `accuracy` | Genauigkeit | 1 − error rate; unlock needs 90 %. |
| Finger | `finger` | Finger | Finger responsible for a key. |
| Bildschirmtastatur | `renderKeyboard` (`keyboard-view.js`) | – | Keyboard picture showing the next key and finger. |
| Farbschema | `theme` | Hell / Dunkel | Light or dark theme (0013). |
| Erhebung | `BUMP_KEYS` | – | Tactile bump on f and j for the home position. |
| Haltungshinweis | `posture` | So sitzt du richtig / Haltung | Posture guidance shown at the first start (0050). |
| Willkommensseite | `welcome` | Tippen lernen mit zehn Fingern | Step 1 at the first start, before the posture hint (0061). |
| Wortliste | `WORDS` (`word-list.js`) | – | Built-in list of child-friendly German words. |
| Speicherstand | `save-state.js`, `readProgress`, `exportFileName` | Speicherstand | Progress file for moving between devices (0022). |
| Einstellungen | `#settings` | ⚙ Einstellungen | Dialog with theme, sound, save state and reset (0027). |
| Von vorn beginnen | `resetWarningText`, `#reset-confirm` | Von vorn beginnen / Alles löschen | Resets progress only; warns and offers a backup first. |
| Ton | `playTone`, `TONES`, `zehnfinger.sound` | Ton an / Ton aus | Quiet tones on errors and at exercise end. |
| Tastatur-Hinweis | `#keyboard-hint` | Zum Üben brauchst du eine echte Tastatur. | Shown on devices without a fine pointer. |
| Stern | `starsFor`, `stars` | ★★☆ | 0–3 per attempt by accuracy and speed; a lesson keeps the best (0024). |
| Abzeichen | `BADGES`, `earnedBadgeIds` | Abzeichen | Award for a milestone achievement, derived from progress. |
| Vitrine | `renderBadges` (`badges-view.js`) | Abzeichen | Showcase of all badges with how-to texts. |
| Rekord | `resultPraise().record` | Neuer Rekord! | Beats the lesson's previous best speed or accuracy. |
| Gemeistert | `isMastered`, `masterRuns` | Gemeistert · 🏆 | Exercise with 5 Meister-Läufe (decision 0047). |
| Meister-Lauf | `isMasterRun`, `MASTER_SPEED` | 🏆 Meister-Lauf n von 5 | Course run with 0 errors and at least 60 Anschläge/Min. |
| Fehlerfrei | `perfectText` | Fehlerfrei · im 4. Versuch | Exercise typed without errors at least once (🏅, decision 0020). |
| Pausen-Hinweis | `breakDue` (`break-timer.js`) | Zeit für eine Pause! | Shown on the result page after 15 min of practice. |
| Urkunde | `renderCertificate` | Zehnfinger-Diplom / Urkunde | Printable certificate after the course; name not stored. |
| Adaptive Übung | `generateAdaptiveExercise`, `#adaptive-tile` | Schwachstellen üben | Exercise built from the weak keys (decision 0026). |
| Schwachstelle | `weakestKeys` | Schwachstellen · k ö g | Key with the highest error rate among the practised keys. |
| Tastenstatistik | `keys`, `updateKeyStats` | – | Weighted hits and errors per key in the progress. |
| Spiel | `games`, `GAME_IDS`, `#game-tile` | – | Small typing game beside the course; one per milestone (0040). |
| Meteoritenschauer | `meteor`, `meteor-game.js`, screen `game` | ☄️ Meteoritenschauer | Game: falling words are typed to destroy them. |
| Meteor | `Meteor`, `.meteor[data-word]` | – | Falling rock carrying one word. |
| Schutzschild | `shield`, `SHIELD` | Schutzschild ◆◆◆ | 3 points; a meteor on the ground costs one; empty ends the round. |
| Welle | `wave`, `waveParams` | Welle n | Group of meteors; each wave is faster and larger. |
| Raketenrennen | `race`, `race-game.js`, screen `race` | 🚀 Raketenrennen | Game: type 100 characters against the ghost of one's best run (0052). |
| Geisterrakete | `ghost`, `games.race.ghost`, `ghostIndex` | Rekord (lane) | Dashed rocket replaying the best run. |
| Rekordzeit | `games.race.record`, `recordRaceTime`, `formatRaceTime` | Rekord 0:42,6 | Fastest race time in ms; lower wins. |
| Spielrekord | `games.meteor.record`, `recordGameRecord` | Rekord n / Neuer Rekord! | Best points of a game; distinct from the lesson Rekord. |
| Wissenstext | `KNOWLEDGE_TEXTS`, `knowledge-texts.js`, screen `knowledge` | 📚 Wissenstexte | Short factual text to type after the course (decision 0049). |
| Wissenssammlung | `progress.knowledge`, `recordKnowledge`, screen `collection` | 🧠 Das weiß ich jetzt | Texts typed with at least 90 %; others show as „?“. |
| Lesen | `renderReading`, screen `reading` | Nochmal tippen | Reading view of a collected text. |
| Statistik | `diagnosis-view.js`, screen `keys`, `progress.diagnosis` | Statistik | Diagnosis page: heat map, fingers, key pairs, movements (0057). |
| Tastenfolge | `pairs`, `hardestPairs` | Schwierige Tastenfolgen | Two characters typed one after the other, without space. |
| Bewegung (Diagnose) | `Movement`, `MOVEMENTS`, `movementsOf` | Bewegungen | Kind of pair: target row, same finger twice, change of hand; plus Großbuchstaben. Distinct from the stage Bewegung. |
| Übungsziel | `Target`, `practiceTargets` | Schwachstellen üben: ft e ↓ untere Reihe | Key, key pair or movement practised by „Schwachstellen üben“ (0059). |
| Verwechslung | `KeyTiming.wrong`, `topConfusions` | Oft stattdessen gedrückt | Key pressed instead of the right one (first wrong key per position). |
| Punkte | `combo.points`, `progress.points`, `bestPoints` | ✦ 12.340 · +3.180 Punkte · Neuer Punkterekord! | Points of a typing run and their total (0062). |
| Multiplikator | `comboOf`, `MULTIPLIERS` | ×1 … ×8 | Factor on points; 10 correct in a row raise it, an error lowers it. |
| Serie | `combo.run`, `bestRun` | Längste Serie | Correct characters in a row inside one run (not a daily streak). |
| Durchgezogen | `through-10/50/100`, `finishedWithErrors` | Durchgezogen / Durchhalter / Unaufhaltsam | Finished typing runs with at least one error. |
