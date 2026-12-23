# Spezifikation

_Entsteht im Dialog zwischen Auftraggeber und Claude (`/start-project`). Danach ändert Claude es nur auf ausdrücklichen Wunsch._

## Ziel und Nutzer
Ein Lernprogramm für das Zehnfinger-Tastschreiben, das im Browser läuft und als PWA installiert werden kann.

- **Zielgruppe:** Kinder und Schüler. Spielerischer Stil, einfache Sprache, kurze Lektionen, Motivation durch sichtbaren Fortschritt.
- **Tastaturlayout:** nur deutsches QWERTZ.
- **Lernweg:** feste Lektionsfolge als Rückgrat (Grundreihe, dann Schritt für Schritt neue Tasten), zusätzlich adaptive Übungen für Tasten mit vielen Fehlern.
- **Nutzer pro Gerät:** eine Person; kein Profilwechsel.

## Funktionen
Kleinste nützliche Version (Kern):
- Feste Lektionsfolge: Grundreihe, dann Schritt für Schritt neue Tasten. Text abtippen mit sofortiger Rückmeldung (richtig/falsch) pro Anschlag.
- Bildschirmtastatur zeigt die nächste Taste und den zuständigen Finger. Nur die Tasten der aktuellen Übung sind nach Finger gefärbt; die Erhebungen auf „f“ und „j“ sind markiert.
- Beim ersten Start eine kurze Willkommensseite, worum es in der App geht (für Besucher, die direkt über den Link kommen), danach ein Hinweis zur Haltung von Körper, Armen, Händen und Fingern; jederzeit wieder aufrufbar.
- Ergebnis pro Übung: Tempo (Anschläge/Minute) und Fehlerquote; Fortschritt lokal gespeichert.
- Export und Import des Speicherstands als Datei, um auf einem anderen Gerät weiterzumachen.
- Übungstexte werden erzeugt: zufällige Buchstabenfolgen und echte deutsche Wörter aus einer Wortliste, jeweils nur aus bereits gelernten Tasten.
- Nächste Lektion wird erst ab Mindestgenauigkeit (z. B. 90 %) freigeschaltet.
- Sternenkarte als Übersicht: Welten sind Sternensysteme, Lektionen Planeten, Übungen Stationen auf einem Weg über den Planeten; gesperrte Ziele liegen im Nebel, eine Rakete zeigt das nächste Ziel (nur Optik und Navigation).

Bald danach:
- Adaptive Übung aus den Tasten mit den meisten Fehlern.
- Seite „Statistik“ (Entscheidung 0057): Tastatur als Wärmekarte (Fehler oder Tempo), Finger, schwierige Tastenfolgen und Bewegungen, ein bis zwei Sätze zur größten Schwäche; später übt „Schwachstellen üben“ auch Tastenfolgen.
- Belohnungen (siehe „Belohnungen“).
- Kleine Spiele: „Meteoritenschauer“ (fallende Wörter abtippen, Schutzschild, Wellen, persönlicher Rekord), ab Welt 2; „Raketenrennen“ (100 Zeichen gegen die Geisterrakete des eigenen Rekords), nach Welt 4; je Spiel ein Meilenstein.

Später:
- Wissenstexte: 30 kurze, kindgerechte Sachtexte in 6 Themen zum Abtippen, damit man nebenbei etwas lernt; von Claude geschrieben, vom Auftraggeber geprüft, fest eingebaut; offen nach Kursende.
- Wissenssammlung „Das weiß ich jetzt“: abgetippte Texte (ab 90 %) zum Nachlesen.
## Belohnungen
Grundsätze (fair statt fesselnd):
- Belohnt wird Können, nicht Zeit oder tägliches Erscheinen.
- Keine Streaks, keine Tagesziele, keine Belohnungen mit Ablaufdatum, keine Push-Benachrichtigungen.
- Kein Zufall (keine Überraschungskisten), kein Vergleich mit anderen.
- Nichts geht durch Pausen verloren; die App lädt aktiv zu Pausen ein.

Inhalte:
- Sterne pro Lektion: 1 ab 90 %, 2 ab 95 %, 3 ab 98 % Genauigkeit plus kleines Mindesttempo.
- Abzeichen für Meilensteine: Lernfortschritt (z. B. „Grundreihe geschafft“, „Kurs abgeschlossen“), Genauigkeit („Fehlerfrei“, „Dreifach-Stern“, „Alle Sterne“ je Welt), Tempo („Flinke Finger“ 60/100/150 Anschläge/Min.), Meisterung („Meisterlich“ / „Großmeister“ / „Tastenzauberer“ für 10/25/50 gemeisterte Übungen), Gesamtmenge (1.000/10.000/50.000 Anschläge, nie pro Tag).
- Abzeichen-Vitrine: Abzeichen ohne jeden Fortschritt zeigen nur ein großes Fragezeichen; ab dem ersten Fortschritt Platzhalter, die verraten, wie man das Abzeichen bekommt, mit Fortschrittsbalken.
- Persönliche Rekorde („Neuer Rekord!“), keine Bestenliste.
- Dranbleiben wird belohnt, nicht die Zahl der Versuche: Abzeichen „Drangeblieben“ / „Nicht aufgegeben“ / „Eiserner Wille“ für 1 / 5 / 10 Lektionen, die nach fehlerhaften Versuchen fehlerfrei gemeistert wurden; „Fehlerfrei“-Markierung 🏅 auf fehlerfreien Lektionen (z. B. „Fehlerfrei · im 4. Versuch“); Lob für Verbesserung („3 Fehler weniger als beim letzten Mal!“); Comeback nach nicht bestandener Lektion wird auf der Ergebnisseite gefeiert, ohne eigenes Abzeichen. Keine Belohnung für Versuchszahlen.
- Meisterung (Entscheidung 0047): Eine Übung ist „gemeistert“ 🏆 nach 5 Meister-Läufen, also Kurs-Durchgängen ohne Fehler mit mindestens 60 Anschlägen/Min.; gezählt wird insgesamt, nichts verfällt, höchstens bis 5. Adaptive Übungen und Spiele zählen nicht; Freischalten bleibt bei 90 %. Planet und Ergebnisseite zeigen den Stand („🏆 3/5“, „Meister-Lauf 3 von 5“).
- Punkte (Entscheidung 0062): Jedes richtige Zeichen bringt 10 Punkte × Multiplikator (×1, ×2, ×4, ×8). 10 richtige Zeichen in Folge heben ihn eine Stufe, ein Fehler senkt ihn eine Stufe. Gilt für Kursübungen, „Schwachstellen üben“ und Wissenstexte, nicht für die Spiele. Punkte zählen erst, wenn der Durchgang beendet ist; die Summe steht in der Kopfzeile, jede Kursübung hat einen Punkterekord. Nach einem Fehler zeigt der Tippbildschirm „Noch ★★ möglich“ und einmal den Hinweis „Weiter! Durchziehen bringt Punkte“. Abzeichen „Durchgezogen“ / „Durchhalter“ / „Unaufhaltsam“ für 10 / 50 / 100 beendete Übungen mit Fehlern; die Ergebnisseite lobt die längste Serie ab 20 Zeichen. Wofür die Summe eingesetzt wird, folgt in M18.
- Pausen-Hinweis nach etwa 15 Minuten am Stück mit kleiner Lockerungsübung; bewusst ohne Abzeichen.
- Urkunde „Zehnfinger-Diplom“ zum Ausdrucken nach dem ganzen Kurs; der Name wird nur dafür eingegeben, nicht gespeichert.

## Abgrenzung (nicht bauen)
- Kein Server, keine Benutzerkonten; Gerätewechsel nur per Export/Import.
- Keine Lehrer- oder Klassenverwaltung.
- Keine Werbung, kein Tracking, keine Analysedienste.
- Kein Tippen über Touch-Bildschirmtastaturen; ohne Hardware-Tastatur erscheint ein Hinweis.
- Keine besonderen Barrierefreiheitsfunktionen (z. B. reduzierte Bewegung, Bildschirmleser); nicht die Zielgruppe.
## Technische Vorgaben
- Läuft als PWA auf GitHub Pages.
- Geräte: aktuelle Desktop-Browser (Chrome, Edge, Firefox, Safari) auf Windows, Mac, Linux und Chromebook. Tablets mit Tastatur sind nicht gezielt getestet.
- Offline: nach dem ersten Aufruf funktioniert alles ohne Internet.
- Speicher: Fortschritt nur lokal im Browser; Export/Import als JSON-Datei. Keine Erinnerung an den Export.
- Technik: einfaches JavaScript (ES-Module), kein Framework, kein Build-Schritt; Typprüfung per JSDoc-Kommentaren. Selbst geschriebener Service Worker.
- Tests: Lernlogik ohne Browser mit Node; kurzer Browser-Test mit Playwright.
- Veröffentlichung: GitHub Action prüft und veröffentlicht bei Push auf `main` nach `hilderonny.github.io/zehnfinger/`.
- Wortliste: eigene Liste mit ca. 2000 häufigen, kindgerechten deutschen Wörtern, fest eingebaut.
- Aussehen: ruhiger heller und dunkler Stil in Blautönen, augenschonend und nicht ablenkend; folgt anfangs der Systemeinstellung, per Knopf umschaltbar.
- Töne: dezente Töne bei Fehlern und am Lektionsende, abschaltbar.
## Ausbaustufen
| # | Stufe | Ergebnis |
|---|---|---|
| M1 | Grundgerüst | PWA auf GitHub Pages, installierbar, offline; ein Übungsbildschirm mit festem Text, Rückmeldung pro Anschlag, Bildschirmtastatur mit Taste und Finger; Tests und automatische Veröffentlichung laufen. |
| M2 | Lektionskurs | Lektionsfolge, erzeugte Texte aus Wortliste, Auswertung (Tempo, Fehler), gespeicherter Fortschritt, Freischalten ab 90 %. |
| M3 | Speicherstand und Feinschliff | Export/Import, abschaltbare Töne, Hinweis ohne Tastatur. Kern vollständig. |
| M4 | Belohnungen | Sterne, Abzeichen mit Vitrine, persönliche Rekorde, Pausen-Hinweis, Urkunde. |
| M5 | Einstellungen | Einstellungsdialog mit Farbschema, Ton, Speicherstand und „Von vorn beginnen“. |
| M6 | Kurs in Welten | Lektionen in Welten (Grundreihe, Zeigefinger-Strecke, obere und untere Reihe, Sonderzeichen, Großbuchstaben); pro neuer Taste Stufen von der Bewegung bis zu Wörtern; durchsichtige Finger machen Bewegungen vor; bisheriger Fortschritt bleibt erhalten. |
| M7 | Adaptive Übung | Gezieltes Üben der Tasten mit vielen Fehlern. |
| M8 | Sternenkarte | Übersicht als Reise durchs All: Sternenkarte, Sternensystem, Planet; Zurück-Knöpfe und Pfadangabe. |
| M9 | Meteoritenschauer | Erstes kleines Spiel: Wörter aus gelernten Tasten fallen als Meteoriten; Punkte und persönlicher Rekord. |
| M10 | Meisterung | „Gemeistert“ nach 5 schnellen fehlerfreien Läufen. |
| M11 | Wissenstexte | 30 Sachtexte zum Abtippen nach Kursende; Sammlung „Das weiß ich jetzt“ zum Nachlesen. |
| M13 | Raketenrennen | Zweites kleines Spiel: 100 Zeichen so schnell wie möglich gegen die Geisterrakete des eigenen Rekords. |
| M15 | Statistik | Auswertung nach Tasten, Tastenfolgen, Fingern und Bewegungen (M15a); Üben schwacher Tastenfolgen (M15b). |
| später | – | Weitere Spiele; werden geplant, wenn es so weit ist. |
