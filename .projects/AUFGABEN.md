# Aufgaben — 8.2.0 (v14) · Bugfixes 8.1.x

<!-- PROJECT-COORDINATION:START -->

Redaktioneller Kurzstand für die Projektübersicht. Bestehende Aufgaben, Entscheidungen und Bestätigungen gelten weiter.

## Nächster Einstieg

8.1.2 (v14, stabil) und 7.0.3 (v13) am 16.12.2026 veröffentlicht. Jetzt 8.2.0 als nächste Beta: Geldbörse (#104) und Hausregeln #69/#70 testen, #107 ausdefinieren, Varianten für #97/#60 wählen.

## Bei dir offen

Du: Geldbörse, Hausregeln #69/#70, Einstellungsfenster (#108) und Präsentationsmodus testen, Varianten #97/#60 wählen, Video zu 8.1.2 aufnehmen, Austausch zum Probendialog (#96).

## Wartet auf

Rückmeldungen zum Bannerbild auf Tablet, Handy und The Forge; Rückmeldung zur Journal-Browser-Leiste (#103); Fahrzeug-Feedback (#93).

Quellengrundlage: AUFGABEN.md: 1. Ausdefinieren, 3. Umgesetzt – testen, Später. PROJEKTDOKU.md: Ziel, Aktueller Stand.

## Bestehende Aufgaben im Detail

<!-- PROJECT-COORDINATION:END -->

Arbeit für 8.2.0 auf `release/8.2.0` (aus `release/8.1.0`, 03.12.2026), nur Foundry v14; Fehlerkorrekturen auf eigenen Bugfix-Branches (`release/8.1.3` erst bei Bedarf aus `v8.1.2`), jeweils nach `release/8.2.0` übernommen; `v13` bekommt nur Bugfixes (7.0.x). Ablauf in [RELEASE.md](../docs/RELEASE.md). Zuletzt veröffentlicht: [8.1.2](https://github.com/vt-tom/dsa5-helpers/releases/tag/v8.1.2) (v14, stabil) und [7.0.3](https://github.com/vt-tom/dsa5-helpers/releases/tag/v7.0.3) (v13), beide 16.12.2026. Stand: 16.12.2026

**Vorgehen je Bogentyp** (Desktop, Tablet, Smartphone; Nutzerentscheidung 12.11.2026): Click-Dummy bauen → deine Rückmeldung einarbeiten → erst wenn der Dummy passt, in Foundry umsetzen.

**So funktioniert die Liste** (gepflegt mit `/vttom-aufgaben-pflegen`, umgesetzt mit `/vttom-todo-abarbeiten`):

- Die aktuelle Version läuft durch vier Phasen: **1. Ausdefinieren → 2. Bereit zur Umsetzung → 3. Umgesetzt – testen → 4. Fertig für Release.** Alles andere steht unter **Später**. Neues einfach unter **Eingang** ganz oben eintragen.
- Gemeldete Fehler der veröffentlichten Version stehen unter **Bugfixes 8.1.x** und laufen dort durch dieselben Schritte.
- Jeder offene Eintrag beginnt mit **Du:** (du bist dran) oder **KI:** (KI ist dran). Höchstens zwei Zeilen; wie etwas umgesetzt wurde, steht im CHANGELOG oder Issue, nicht hier.
- Rückmeldung als eingerückter Unterpunkt unter dem Eintrag: `- passt` (Test bestanden → Phase 4) oder ein Kommentar. Nur du erklärst etwas für bestanden.
- Der Überblick ganz unten (Zähler je Phase, Issues, Unstimmigkeiten) wird beim Sitzungsstart erzeugt.

## Eingang


## 1. Ausdefinieren

- Du: **Meisterschips und „Neue Sitzung“** · #114 — Neu in DSA5 8.2.7. Entscheiden: füllt „Neue Sitzung“ auch Meisterschips auf, und
  zeigt unser Bogen sie an? Nur v14.
- KI: **Feilschen im Laden** · #113 — Neu in DSA5 8.2.7 (Anfrage, Rabatt, Anzeige an der Ware). Nächster Schritt: Platz in Ladenzeile und
  Käuferbereich im Click-Dummy vorschlagen, dann entscheidest du. Nur v14.
- KI: **Handwerk-Reiter von Modulen** · #115 — Neue Reiter-Schnittstelle in DSA5 8.2.7. Nächster Schritt: Modul zum Testen finden
  (nur nach Rücksprache), Anzeige in der Leiste vorschlagen. Nur v14.
- KI: **Dialoge im dunklen Foundry-Design** — Fließtext schlichter Modul-Dialoge (z. B. Helfen, Grundmanöver) ist hell auf Pergament, kaum lesbar
  (live gesehen 08.12.); für die neuen Dialoge behoben. Nächster Schritt: alle Dialoge prüfen, dann entscheidest du.

- KI: **Berechtigungsstufen im Bogen** · #107 — Keine/Eingeschränkt/Beobachter/Besitzer durchgängig berücksichtigen. Nächster Schritt: Ist-Stand je Bogen
  aufnehmen und gewünschtes Verhalten vorschlagen, dann entscheidest du.
- Du: **Einrichtungsassistent** · #97 — Variante wählen: Click-Dummy › Menü › Fenster › „Einrichtungsassistent“, A Schritte · B Eine Seite · C Vorschläge.
  Geklärt 03.12.: SL je Welt, Spieler je Nutzer; bei Updates nur neue Schalter. Offen: fest in 8.2.0 oder später.
- Du: **Kampf-Aktionen** · #60 — Variante wählen: Click-Dummy › Menü › Fenster › „Kampf-Aktionen“, A Aktionsfenster · B Kacheln · C Eigener Reiter.
  Geklärt 03.12.: mobil und Desktop; je Variante Smartphone, Tablet, Desktop im Dummy. Offen: fest in 8.2.0 oder später.
- Du: **Probendialog überarbeiten** · #96 — Konzeptbild im Issue (Symbolknöpfe statt Ausklappbereichen, Würfeln fest unten). Zuerst kritischer
  Austausch mit der KI (Sinn, Alternativen, Umfang); bis dahin kein Click-Dummy.

## 2. Bereit zur Umsetzung


## 3. Umgesetzt – testen

- [ ] Du: **Hausregel „Sitzungs-Schips“** · #70 · Desktop, SL — Regel im Hausregelbuch an, neu laden → Frage „Neue Sitzung beginnen?“; Ja → Helden ohne Schip
  bekommen einen, Chat fasst zusammen. Bonus-Schip (Kopfmenü ⋮ bzw. HUD) und Gruppen-Schip (Buchseite/HUD) nur bis zur Obergrenze. HUD und Systembogen nur statisch geprüft.
- [ ] Du: **Hausregel „Gebundene AP“** · #69 · Desktop, Spieler + SL — Bogen › Eigenschaften › Erfahrung › „Konto“ → Verlust eintragen; als Spieler Antrag im Chat, SL gibt frei.
  Nach einem Spielmonat einsetzen → freie AP steigen. HUD-Reiter und Kopfmenü des Systembogens nur statisch geprüft.

- [ ] Du: **Geldbörse** · #104 · Desktop — Beute › „Geldbörse“ → Fenster mit Zahlungsmitteln, weiteren Währungen samt „≈ x Silbertaler“,
  Menge ändern, Entfernen mit Rückfrage. Live nur als SL geprüft; Spieler und Smartphone ungeprüft.
- [ ] Du: **Händler: Präsentationsmodus** · #77 #78 · 8.1.1 · Desktop — Laden › Bestand › „Präsentationsmodus“ an, Angebote markieren → Spieler sieht nur die markierten Angebote groß und kann nur kaufen.
  Wer die Kundenansicht sieht, entscheidet die Regel des Systems (eingeschränkter Zugriff oder „Spieleransicht“) – wie im Systembogen.

## 4. Fertig für Release


## Bugfixes 8.1.x

Fehlerkorrekturen von 8.1.2 auf `release/8.1.3` (bei Bedarf aus `v8.1.2`), danach in `release/8.2.0` übernommen.

- [ ] Du: **Zugriffsrecht „Beschränkt“** · #116 · 8.1.3 · SL und Spieler — Notizen › Zeile mit dem Auge je Bereich anklicken → Spieler mit „Beschränkt“
  sieht nur freigegebene Bereiche, im Systembogen dasselbe; „Bearbeiten“ an den Notizen speichert (SL angemeldet). Held, NSC, Kreatur, Fahrzeug, Gruppe.
- [ ] Du: **Gruppenbogen: lange Professionen** · #120 · 8.1.3 · Desktop, SL — Gruppe › Titelblatt, „Mittel“ und „Groß“, Mitglied mit langer Profession
  → Zeile endet mit „…“ in der Kachel, Maus darüber zeigt den vollen Text; Klick auf den Namen („Mittel“) öffnet den Bogen.
- [ ] Du: **Helle Kästen im dunklen Thema** · #117 · 8.1.3 · Smartphone, Darstellung „Dunkel“ — Journal-Browser › „Änderungen der 5. Edition?“
  → Text im hellen Kasten dunkel und lesbar, übriger Text hell. Live nur mit nachgebauten Kästen geprüft, nicht mit dieser Buchseite.
- [ ] Du: **Blätter nach unten ziehen** · #118 · 8.1.3 · Smartphone, Tablet — Konto-Knopf oben rechts, Blatt am Anfasser ziehen → schließt; kurz ziehen → springt
  zurück; ✕ schließt. Ebenso Bogen-Menü ⋮, Wurfergebnis, Kraftspeicher. Mit echtem Gerät noch nicht geprüft.
- [ ] Du: **Steigerungsplaner-Reiter** · #121 · 8.1.3 · Desktop — mit Planer 14.1.0 Helpers-Heldenbogen öffnen → Reiter „Steigerungsplaner“ da, planen und anwenden klappt.
  Live geprüft: Reiter, Inhalt, „Wert planen“ öffnet die Auswahl (SL); Anwenden und Spieler ungeprüft.
- [ ] Du: **NSC zu Händler/Schatz** · #122 · 8.1.3 · Desktop, SL — Helpers-NSC › Bogen konfigurieren › Händlerbogen → Ausrüstung › Zugang › „Händler“/„Schatz“ → Reiter heißt „Laden“/„Schatz“; „Normale Person“ → normaler Bogen.
  Live für NSC als SL geprüft; Held, Kreatur und Spielersicht ungeprüft. Click-Dummy hat keinen Zustand „Händlerbogen ohne Typ“.

## Später

### Wartet auf Dritte

- **Bannerbild** · #87 — Rückmeldungen der Nutzer zu Tablet/Handy und The Forge (`forgevtt`); ein Fehler wird ein neues Issue.
- **Fahrzeugbogen, Feedback** · #93 — Rückmeldung aus der Beta und der Community: wofür Fahrzeuge am Tisch genutzt werden (Seekampf, Reise, Lager); danach Titelblatt anpassen.
- **Journal-Browser: Rückmeldung zum Blättern** · #103 — mit 8.1.0 Beta auf dem Smartphone umgesetzt (Leiste unten mit ‹ ›); wartet auf die Rückmeldung, ob das reicht.

### Ideen

- **Grundmanöver statt gleichwertiger SF** · #92 — das Issue sammelt weitere Rückmeldungen und Ideen.
- **Lager-Reiter, Vorschläge** · #55 — Rasten, Wetter, Wache, Kräutersuche; bewusst nicht gebaut, nur bei Bedarf der Runde.
- **Mobil, später** — „Neu“-Markierung im Journal, eigene Tablet-Bogenansicht, Steigern/Bearbeiten auf dem Handy.

### Außerhalb der Versionen

- Du: **Video zu 8.1.2** — alles seit 8.0.0; Skript in Obsidian unter „DSA5 - Modul - DSA5 Helpers 8.1.2“ prüfen, jetzt aufnehmen (8.1.2 ist veröffentlicht).

---

<!-- GITHUB-ISSUES:START -->
## Überblick (erzeugt)

_Automatisch erzeugt aus GitHub (`vt-tom/dsa5-helpers`, Abruf 2026-12-22T06:28:06.077Z) und den Abschnitten oben. Nur zur Information, keine Beauftragung. Nicht von Hand bearbeiten._

| Abschnitt | Du | KI | Einträge |
|---|---|---|---|
| Bestehende Aufgaben im Detail | – | – | 5 |
| Ausdefinieren | 4 | 4 | 8 |
| Bereit zur Umsetzung | – | – | 0 |
| Umgesetzt – testen | 4 | – | 4 |
| Fertig für Release | – | – | 0 |
| Bugfixes 8.1.x | 4 | – | 4 |
| Später – Wartet auf Dritte | – | – | 3 |
| Später – Ideen | – | – | 3 |
| Später – Außerhalb der Versionen | 1 | – | 1 |

**Offene Issues (21)**

| # | Titel | Meilenstein | Labels | In der Liste |
|---|---|---|---|---|
| [#60](https://github.com/vt-tom/dsa5-helpers/issues/60) | feat: Kampf-Aktionen – Schnellzugriff im Kampf ohne Heldenbogen | – | enhancement | Ausdefinieren · Achtung: Meilenstein 8.2.0 fehlt |
| [#69](https://github.com/vt-tom/dsa5-helpers/issues/69) | feat: Hausregel „Gebundene AP“ – AP verlorener Begleiter und Gegenstände bleiben zweckgebunden | 8.2.0 | enhancement | Nächster Einstieg, Bei dir offen, Umgesetzt – testen |
| [#70](https://github.com/vt-tom/dsa5-helpers/issues/70) | feat: Hausregel „Sitzungs-Schips“ – mindestens ein Schip zu Sitzungsbeginn | 8.2.0 | enhancement | Umgesetzt – testen |
| [#87](https://github.com/vt-tom/dsa5-helpers/issues/87) | Bannerbild (Frage) | – | – | Später – Wartet auf Dritte |
| [#92](https://github.com/vt-tom/dsa5-helpers/issues/92) | Grundmanöver statt gleichwertiger Sonderfertigkeiten (Optimierungswunsch) | – | – | Später – Ideen |
| [#93](https://github.com/vt-tom/dsa5-helpers/issues/93) | feat: Fahrzeugbogen im DSA Helpers Design | 8.2.0 | enhancement | Wartet auf, Später – Wartet auf Dritte · Achtung: Meilenstein 8.2.0, aber nicht in Phase 1–4 |
| [#96](https://github.com/vt-tom/dsa5-helpers/issues/96) | Probendialog (Kampf): Modifikatoren auf einen Blick, Würfeln-Knopf ohne Scrollen | 8.2.0 | – | Bei dir offen, Ausdefinieren |
| [#97](https://github.com/vt-tom/dsa5-helpers/issues/97) | Einrichtungsassistent beim ersten Aktivieren: Funktionen wählen | – | – | Nächster Einstieg, Bei dir offen, Ausdefinieren · Achtung: Meilenstein 8.2.0 fehlt |
| [#103](https://github.com/vt-tom/dsa5-helpers/issues/103) | Journal Browser: Pfeiltasten zum Blättern auch bei eingeklappter Seitenleiste (Wunsch) | 8.2.0 | – | Wartet auf, Später – Wartet auf Dritte · Achtung: Meilenstein 8.2.0, aber nicht in Phase 1–4 |
| [#104](https://github.com/vt-tom/dsa5-helpers/issues/104) | feat: Geldbörse als eigenes Fenster (Währungen verwalten, Basiswährungen absetzen) | 8.2.0 | – | Nächster Einstieg, Umgesetzt – testen |
| [#107](https://github.com/vt-tom/dsa5-helpers/issues/107) | Berechtigungsstufen (Keine/Eingeschränkt/Beobachter/Besitzer) im Bogen durchgängig berücksichtigen | 8.2.0 | enhancement | Nächster Einstieg, Ausdefinieren |
| [#110](https://github.com/vt-tom/dsa5-helpers/issues/110) | Feature - Wish: New sheet for the GM | – | – | Achtung: fehlt in der Liste |
| [#113](https://github.com/vt-tom/dsa5-helpers/issues/113) | Feilschen im Laden (DSA5 8.2.7) unterstützen | 8.2.0 | enhancement | Ausdefinieren |
| [#114](https://github.com/vt-tom/dsa5-helpers/issues/114) | Meisterschips (DSA5 8.2.7) und „Neue Sitzung“ abstimmen | 8.2.0 | enhancement, question | Ausdefinieren |
| [#115](https://github.com/vt-tom/dsa5-helpers/issues/115) | Handwerk-Reiter und andere von Modulen registrierte Reiter anzeigen (DSA5 8.2.7) | 8.2.0 | enhancement | Ausdefinieren |
| [#116](https://github.com/vt-tom/dsa5-helpers/issues/116) | Hintergrundgeschichte & Persönliche Daten - Eingeschränkte Rechte | – | – | Bugfixes 8.1.x |
| [#117](https://github.com/vt-tom/dsa5-helpers/issues/117) | \[UI / Dark Mode\] Text in formatierten Journal-Boxen wegen fehlendem Kontrast kaum lesbar | – | – | Bugfixes 8.1.x |
| [#118](https://github.com/vt-tom/dsa5-helpers/issues/118) | \[UI / Spieler-Menü\] Option für Minimieren/Schließen fehlt | – | – | Bugfixes 8.1.x |
| [#120](https://github.com/vt-tom/dsa5-helpers/issues/120) | bug: Gruppenbogen – lange Professionen ragen aus den Mitgliederkacheln | – | bug | Bugfixes 8.1.x |
| [#121](https://github.com/vt-tom/dsa5-helpers/issues/121) | fix: Steigerungsplaner-Reiter fehlt im Helpers-Bogen (Planer 14.1.0) | 8.2.0 | bug | Achtung: fehlt in der Liste |
| [#122](https://github.com/vt-tom/dsa5-helpers/issues/122) | fix: NSC lässt sich im Helpers-Bogen nicht in Händler/Schatz umwandeln | 8.2.0 | bug | Achtung: fehlt in der Liste |

**Geschlossen, aber noch in der Liste**

| # | Titel | Meilenstein | Labels | In der Liste |
|---|---|---|---|---|
| [#55](https://github.com/vt-tom/dsa5-helpers/issues/55) | feat: Gruppen Sheet im DSA Helpers Design | 8.1.0 | – | Später – Ideen · Achtung: geschlossen, steht noch hier |
| [#77](https://github.com/vt-tom/dsa5-helpers/issues/77) | feat: Händlerbogen im DSA Helpers Design | 8.1.0 | enhancement | Umgesetzt – testen · Achtung: geschlossen, steht noch hier |
| [#78](https://github.com/vt-tom/dsa5-helpers/issues/78) | feat: Schatzbogen im DSA Helpers Design | 8.1.0 | enhancement | Umgesetzt – testen · Achtung: geschlossen, steht noch hier |
| [#108](https://github.com/vt-tom/dsa5-helpers/issues/108) | bug: Fenster „Heldenbogen einrichten“ schneidet Einstellungen ab, kein Scrollen und keine Größenänderung | 8.1.2 | bug | Bei dir offen · Achtung: geschlossen, steht noch hier |

**Kürzlich geschlossen (14 Tage: 4)**

[#112](https://github.com/vt-tom/dsa5-helpers/issues/112) bug: X in der Knopfleiste des Bogenkopfs abgeschnitten (Firefox) (erledigt, 16.12.) · [#109](https://github.com/vt-tom/dsa5-helpers/issues/109) Gruppenschips (erledigt, 16.12.) · [#111](https://github.com/vt-tom/dsa5-helpers/issues/111) bug: Herausgelöster Bogen – Reiterleiste erst nach Größerziehen sichtbar (Brave) (erledigt, 16.12.) · [#108](https://github.com/vt-tom/dsa5-helpers/issues/108) bug: Fenster „Heldenbogen einrichten“ schneidet Einstellungen ab, kein Scrollen und keine Größenänderung (erledigt, 16.12.)
<!-- GITHUB-ISSUES:END -->
