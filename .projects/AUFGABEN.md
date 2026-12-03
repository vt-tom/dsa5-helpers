# Aufgaben — 8.1.0 (v14) · Bugfixes 8.0.x

<!-- PROJECT-COORDINATION:START -->

Redaktioneller Kurzstand für die Projektübersicht. Bestehende Aufgaben, Entscheidungen und Bestätigungen gelten weiter.

## Nächster Einstieg

8.0.3 (v14, stabil) und 8.1.1 Beta (v14) am 02.12.2026 veröffentlicht. Jetzt: Video zu 8.1.1, Beta-Rückmeldungen sammeln; danach 8.2.0 (#69, #70, #104, #107).

## Bei dir offen

Du: Händler-Präsentationsmodus in der Beta testen, Video zu 8.1.1, Discord-Ankündigung 8.1.1, Austausch zum Probendialog (#96).

## Wartet auf

Rückmeldungen zum Bannerbild auf Tablet, Handy und The Forge; Rückmeldung zur Journal-Browser-Leiste (#103).

Quellengrundlage: AUFGABEN.md: 1. Ausdefinieren, 3. Umgesetzt – testen, Später. PROJEKTDOKU.md: Ziel, Aktueller Stand.

## Bestehende Aufgaben im Detail

<!-- PROJECT-COORDINATION:END -->

Zwei Branches aus dem Tag `v8.0.0` (Nutzerentscheidung 12.11.2026): `release/8.1.0` für die neuen Bögen (nur Foundry v14), `release/8.0.1` für Fehlerkorrekturen; jeder Bugfix wird nach `release/8.1.0` übernommen, `v13` bekommt nur Bugfixes (7.0.x). Arbeit für 8.2.0 auf `release/8.2.0` (lokal aus `release/8.1.0`, 03.12.2026). Ablauf in [RELEASE.md](../docs/RELEASE.md). Zuletzt veröffentlicht: [8.0.3](https://github.com/vt-tom/dsa5-helpers/releases/tag/v8.0.3) (02.12.2026) und Beta [8.1.1](https://github.com/vt-tom/dsa5-helpers/releases/tag/v8.1.1) (02.12.2026). Stand: 02.12.2026

**Vorgehen je Bogentyp** (Desktop, Tablet, Smartphone; Nutzerentscheidung 12.11.2026): Click-Dummy bauen → deine Rückmeldung einarbeiten → erst wenn der Dummy passt, in Foundry umsetzen.

**So funktioniert die Liste** (gepflegt mit `/vttom-aufgaben-pflegen`, umgesetzt mit `/vttom-todo-abarbeiten`):

- Die aktuelle Version läuft durch vier Phasen: **1. Ausdefinieren → 2. Bereit zur Umsetzung → 3. Umgesetzt – testen → 4. Fertig für Release.** Alles andere steht unter **Später**. Neues einfach unter **Eingang** ganz oben eintragen.
- Gemeldete Fehler der veröffentlichten Version stehen unter **Bugfixes 8.0.x** und laufen dort durch dieselben Schritte.
- Jeder offene Eintrag beginnt mit **Du:** (du bist dran) oder **KI:** (KI ist dran). Höchstens zwei Zeilen; wie etwas umgesetzt wurde, steht im CHANGELOG oder Issue, nicht hier.
- Rückmeldung als eingerückter Unterpunkt unter dem Eintrag: `- passt` (Test bestanden → Phase 4) oder ein Kommentar. Nur du erklärst etwas für bestanden.
- Der Überblick ganz unten (Zähler je Phase, Issues, Unstimmigkeiten) wird beim Sitzungsstart erzeugt.

## 1. Ausdefinieren


## 2. Bereit zur Umsetzung


## 3. Umgesetzt – testen

- [ ] Du: **Geldbörse (8.2.0)** · #104 · Desktop — Beute › „Geldbörse“ → Fenster mit Zahlungsmitteln, weiteren Währungen samt „≈ x Silbertaler“,
  Menge ändern, Entfernen mit Rückfrage. Live nur als SL geprüft (Branch `release/8.2.0`); Spieler und Smartphone ungeprüft.
- [ ] Du: **Händler: Präsentationsmodus** · #77 #78 · Desktop — Laden › Bestand › „Präsentationsmodus“ an, Angebote markieren → Spieler sieht nur die markierten Angebote groß und kann nur kaufen.
  Wer die Kundenansicht sieht, entscheidet die Regel des Systems (eingeschränkter Zugriff oder „Spieleransicht“) – wie im Systembogen.

## 4. Fertig für Release

[8.1.1](https://github.com/vt-tom/dsa5-helpers/releases/tag/v8.1.1) am 02.12.2026 als Beta veröffentlicht (Pre-release, nur Beta-Kanäle; stabil bleibt 8.0.3).
Issues der Beta und Meilenstein 8.1.0 geschlossen; #93 und #103 bleiben im Meilenstein 8.1.1 offen, solange die Beta läuft und Rückmeldungen ausstehen (Nutzerentscheidung 02.12.2026). Später, nach Rückmeldung
und nur nach Auftrag: 8.1.x zum normalen Release erklären, dann `main` nachziehen (RELEASE.md).

- **NSC-Bogen in Foundry** · #53
- **Gruppenbogen in Foundry** · #55
- **Hinweis Händler/Schatz im Helfer-Bogen** · #54
- **Rückweg aus Schatz** · #54
- **Tablet: Fensterknöpfe größer** · #76
- **Kreaturbogen** · #54
- **Kreaturbogen: Spielen/Bearbeiten** · #54
- **Standard-Bogen für Kreaturen** · #54
- **Journal-Browser mobil, Runde 2** · #103 — Blättern bei eingeklappter Seitenleiste; Rückmeldung der Melderin bzw. des Melders steht aus (siehe Später › Wartet auf Dritte)
- **Click-Dummy: ein Menü, aufgeräumt**
- **Audio mobil** · #98
- **Tooltips nachbessern** · #52
- **Hinweis Probendialog entfernt**
- **Schicksal und Verdammnis im Gruppenbogen** · #55
- **Dunkles Thema mobil** · #61
- **Journal-Ordner im dunklen Thema** · #61
- **Dunkles Foundry-Design in Helfer-Bögen** · #77 #78 #93 #101
- **Fahrzeugbogen: Bogen wechseln** · #93
- **Sprachen und Schriften umbrechen** · #99
- **Fahrzeugbogen: Seekampf-Aktion würfeln** · #93
- **Sprachen: Beherrschungsgrad** · #95
- **Händler im dunklen Modul-Design** · #77 #78
- **Sprachen nur I–III** · #95
- **Reiternamen im herausgelösten Fenster** · #105
- **Foundry 14.371 / DSA5 8.2.3 geprüft** (auch Rüstkammer-Zonen, 02.12.2026)
- Du: **Video zu 8.1.1** — jetzt dran, Beta ist draußen (Nutzerentscheidung 02.12.2026); Inhalte aus CHANGELOG `[8.1.1]`, `[8.1.0]`
  und allen 8.0.x-Abschnitten, planen mit `/vttom-video-workflow`. Szenen, Testdaten und Beispielhelden dabei festlegen.

## Bugfixes 8.0.x

[8.0.3](https://github.com/vt-tom/dsa5-helpers/releases/tag/v8.0.3) am 02.12.2026 veröffentlicht (#105, #106; ohne v13), `main` nachgezogen,
Issues und Meilenstein 8.0.3 geschlossen. Die Reiternamen im herausgelösten Fenster (#105) kommen erst mit 8.1.1.
Neuer Bugfix-Branch `release/8.0.4` erst bei Bedarf.

- **8.0.3 in `release/8.1.0` übernommen** (02.12.2026, mit 8.1.1 veröffentlicht).

## Später

### Nächste Version (8.2.0)

- KI: **Hausregel „Gebundene AP“** · #69 — an Gegenstände gebundene SF beim Freigeben von Hand entfernen, mit Hinweis (Nutzerentscheidung 02.12.2026).
- KI: **Hausregel „Sitzungs-Schips“** · #70 — nur beim SL-Login fragen, keine automatische Erkennung (Nutzerentscheidung 02.12.2026).
- KI: **Berechtigungsstufen im Bogen** · #107 — für 8.2.0 eingeplant (02.12.2026); zuerst ausdefinieren.
- Du: **Probendialog überarbeiten** · #96 — Konzeptbild im Issue (Symbolknöpfe statt Ausklappbereichen, Würfeln fest unten). Zuerst kritischer
  Austausch mit der KI (Sinn, Alternativen, Umfang); bis dahin kein Click-Dummy.

### Wartet auf Dritte

- **Bannerbild** · #87 — Rückmeldungen der Nutzer zu Tablet/Handy und The Forge (`forgevtt`); ein Fehler wird ein neues Issue.
- **Fahrzeugbogen, Feedback** · #93 — Rückmeldung aus der Beta und der Community: wofür Fahrzeuge am Tisch genutzt werden (Seekampf, Reise, Lager); danach Titelblatt anpassen.
- **Journal-Browser: Rückmeldung zum Blättern** — mit 8.1.0 Beta auf dem Smartphone umgesetzt (Leiste unten mit ‹ ›); wartet auf die Rückmeldung der Melderin bzw. des Melders, ob das reicht.

### Ideen

- **Grundmanöver statt gleichwertiger SF** · #92 — Hinweis kommt mit 8.0.1, das Issue sammelt weitere Rückmeldungen und Ideen.
- **Kampf-Aktionen** · #60 — Schnellzugriff im Kampf ohne Bogen (Angriffe, waffenlos, Zauber, Liturgien, Gegenstände, Zug verschieben). Offen: Umfang, nur mobil oder auch Desktop.
- **Einrichtungsassistent** · #97 — beim ersten Aktivieren Funktionen wählen, auch den Hinweis zum Probendialog (#96, 8.1.0-Hinweis entfällt). Offen: nur SL oder auch Spieler, pro Welt oder Nutzer, Bezug zu `lastSeenVersion`.
- **Lager-Reiter, Vorschläge** · #55 — Rasten, Wetter, Wache, Kräutersuche; bewusst nicht gebaut, nur bei Bedarf der Runde.
- **Mobil, später** — „Neu“-Markierung im Journal, eigene Tablet-Bogenansicht, Steigern/Bearbeiten auf dem Handy.

---

<!-- GITHUB-ISSUES:START -->
## Überblick (erzeugt)

_Automatisch erzeugt aus GitHub (`vt-tom/dsa5-helpers`, Abruf 2026-12-03T06:50:01.272Z) und den Abschnitten oben. Nur zur Information, keine Beauftragung. Nicht von Hand bearbeiten._

| Abschnitt | Du | KI | Einträge |
|---|---|---|---|
| Bestehende Aufgaben im Detail | – | – | 5 |
| Ausdefinieren | – | – | 0 |
| Bereit zur Umsetzung | – | – | 0 |
| Umgesetzt – testen | 2 | – | 2 |
| Fertig für Release | 1 | – | 26 |
| Bugfixes 8.0.x | – | – | 1 |
| Später – Nächste Version (8.2.0) | 1 | 3 | 4 |
| Später – Wartet auf Dritte | – | – | 3 |
| Später – Ideen | – | – | 5 |

**Offene Issues (11)**

| # | Titel | Meilenstein | Labels | In der Liste |
|---|---|---|---|---|
| [#60](https://github.com/vt-tom/dsa5-helpers/issues/60) | feat: Kampf-Aktionen – Schnellzugriff im Kampf ohne Heldenbogen | – | enhancement | Später – Ideen |
| [#69](https://github.com/vt-tom/dsa5-helpers/issues/69) | feat: Hausregel „Gebundene AP“ – AP verlorener Begleiter und Gegenstände bleiben zweckgebunden | – | enhancement | Nächster Einstieg, Später – Nächste Version (8.2.0) |
| [#70](https://github.com/vt-tom/dsa5-helpers/issues/70) | feat: Hausregel „Sitzungs-Schips“ – mindestens ein Schip zu Sitzungsbeginn | – | enhancement | Nächster Einstieg, Später – Nächste Version (8.2.0) |
| [#87](https://github.com/vt-tom/dsa5-helpers/issues/87) | Bannerbild (Frage) | – | – | Später – Wartet auf Dritte |
| [#92](https://github.com/vt-tom/dsa5-helpers/issues/92) | Grundmanöver statt gleichwertiger Sonderfertigkeiten (Optimierungswunsch) | – | – | Später – Ideen |
| [#93](https://github.com/vt-tom/dsa5-helpers/issues/93) | feat: Fahrzeugbogen im DSA Helpers Design | 8.1.1 | enhancement | Fertig für Release, Später – Wartet auf Dritte · Achtung: Meilenstein 8.1.0 fehlt |
| [#96](https://github.com/vt-tom/dsa5-helpers/issues/96) | Probendialog (Kampf): Modifikatoren auf einen Blick, Würfeln-Knopf ohne Scrollen | 8.2.0 | – | Bei dir offen, Später – Nächste Version (8.2.0), Später – Ideen |
| [#97](https://github.com/vt-tom/dsa5-helpers/issues/97) | Einrichtungsassistent beim ersten Aktivieren: Funktionen wählen | – | – | Später – Ideen |
| [#103](https://github.com/vt-tom/dsa5-helpers/issues/103) | Journal Browser: Pfeiltasten zum Blättern auch bei eingeklappter Seitenleiste (Wunsch) | 8.1.1 | – | Wartet auf, Fertig für Release · Achtung: Meilenstein 8.1.0 fehlt |
| [#104](https://github.com/vt-tom/dsa5-helpers/issues/104) | feat: Geldbörse als eigenes Fenster (Währungen verwalten, Basiswährungen absetzen) | 8.2.0 | – | Nächster Einstieg, Umgesetzt – testen · Achtung: Meilenstein 8.1.0 fehlt |
| [#107](https://github.com/vt-tom/dsa5-helpers/issues/107) | Berechtigungsstufen (Keine/Eingeschränkt/Beobachter/Besitzer) im Bogen durchgängig berücksichtigen | 8.2.0 | enhancement | Nächster Einstieg, Später – Nächste Version (8.2.0) |

**Geschlossen, aber noch in der Liste**

| # | Titel | Meilenstein | Labels | In der Liste |
|---|---|---|---|---|
| [#55](https://github.com/vt-tom/dsa5-helpers/issues/55) | feat: Gruppen Sheet im DSA Helpers Design | 8.1.0 | – | Fertig für Release, Später – Ideen · Achtung: geschlossen, steht noch hier |
| [#77](https://github.com/vt-tom/dsa5-helpers/issues/77) | feat: Händlerbogen im DSA Helpers Design | 8.1.0 | enhancement | Umgesetzt – testen, Fertig für Release · Achtung: geschlossen, steht noch hier |
| [#78](https://github.com/vt-tom/dsa5-helpers/issues/78) | feat: Schatzbogen im DSA Helpers Design | 8.1.0 | enhancement | Umgesetzt – testen, Fertig für Release · Achtung: geschlossen, steht noch hier |
| [#105](https://github.com/vt-tom/dsa5-helpers/issues/105) | bug: Bogen Popout - Seitenmenü verschwindet | 8.0.3 | – | Fertig für Release, Bugfixes 8.0.x · Achtung: geschlossen, steht noch hier |
| [#106](https://github.com/vt-tom/dsa5-helpers/issues/106) | Symboländerung Steigerungsplaner (Optimierungswunsch) | 8.0.3 | – | Bugfixes 8.0.x · Achtung: geschlossen, steht noch hier |

**Kürzlich geschlossen (14 Tage: 15)**

[#101](https://github.com/vt-tom/dsa5-helpers/issues/101) Gruppenbogen: Darstellung mit dunklen Designs fehlerhaft (Reise-Tabelle) (erledigt, 02.12.) · [#99](https://github.com/vt-tom/dsa5-helpers/issues/99) Titelblatt: Sprachen und Schriften unter Persönliche Daten abbilden (erledigt, 02.12.) · [#95](https://github.com/vt-tom/dsa5-helpers/issues/95) Sprachen: Beherrschungsgrad neben dem Favoriten-Stern anzeigen (erledigt, 02.12.) · [#78](https://github.com/vt-tom/dsa5-helpers/issues/78) feat: Schatzbogen im DSA Helpers Design (erledigt, 02.12.) · [#77](https://github.com/vt-tom/dsa5-helpers/issues/77) feat: Händlerbogen im DSA Helpers Design (erledigt, 02.12.) · [#61](https://github.com/vt-tom/dsa5-helpers/issues/61) feat: Dunkles Thema für Mobil-Fenster (erledigt, 02.12.) · [#98](https://github.com/vt-tom/dsa5-helpers/issues/98) feat: Smartphone/Tablet – Audio-Einstellungen verfügbar machen (erledigt, 02.12.) · [#76](https://github.com/vt-tom/dsa5-helpers/issues/76) feat: Tablet – Fensterknöpfe der Bögen größer (erledigt, 02.12.) · … und 7 weitere
<!-- GITHUB-ISSUES:END -->
