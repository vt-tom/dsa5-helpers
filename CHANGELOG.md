# Changelog

Alle nennenswerten Änderungen an DSA5 Helpers. Neueste Version oben.

Kennzeichnung: **[v13/v14]** gilt für Foundry v13 und v14, **[nur v14]** bzw. **[nur v13]** nur für diese Generation. Versionen bis 0.6.1 gab es nur für v14; ihre mit v13 gekennzeichneten Funktionen kommen dort erst mit der v13-Ausgabe an.

Ab 7.0.0/8.0.0 gibt es getrennte Linien: **8.x für Foundry v14**, **7.x für Foundry v13**. Das installierte Modul zeigt
nur die Abschnitte seiner eigenen Linie und die gemeinsamen 0.x-Versionen.

## [8.2.0] — unveröffentlicht

### Neu

- **[nur v14]** Geldbörse ([#104](https://github.com/vt-tom/dsa5-helpers/issues/104)): Im Beute-Reiter steht neben „Geld“ der Knopf „Geldbörse“; er zählt weitere Währungen („+2 weitere“) und öffnet ein eigenes Fenster mit allen Währungen des Charakters. Oben stehen die Zahlungsmittel, darunter abgesetzt die weiteren Währungen mit ihrem Gegenwert in Silbertalern (nur zur Anzeige, nichts wird umgetauscht). Mengen lassen sich direkt ändern, weitere Währungen nach einer Rückfrage entfernen. Neue Währungen kommen wie bisher als Gegenstand auf den Bogen. Im Geld-Panel des Bogens stehen nur noch die Zahlungsmittel, damit die Zeile nicht mehr umbricht.
- **[nur v14]** Hausregel „Gebundene AP“ ([#69](https://github.com/vt-tom/dsa5-helpers/issues/69), Idee: TWolli): Stirbt ein Begleiter oder geht ein magischer Gegenstand endgültig verloren, kehren die AP nicht aufs freie Konto zurück, sondern bleiben als gebundene AP für neue Begleiter bzw. Gegenstände erhalten. Frühestens einen Monat (Spielzeit, aventurischer Kalender) nach dem Verlust lassen sie sich einsetzen, auf mehrere verteilbar; eingesetzte AP gehen zurück aufs freie Konto. Spieler stellen einen Antrag, den die Spielleitung im Chat freigibt. Zu finden im Reiter „Eigenschaften“ unter „Erfahrung“, im Kopfmenü des Systembogens und im HUD-Reiter; von der Spielleitung im Hausregelbuch zuschaltbar.
- **[nur v14]** Hausregel „Sitzungs-Schips“ ([#70](https://github.com/vt-tom/dsa5-helpers/issues/70), Idee: TWolli): Beim Einloggen fragt das Modul die Spielleitung „Neue Sitzung beginnen?“. Jeder ausgewählte Held ohne Schip bekommt einen, wer noch Schips hat, behält sie; eine Chatnachricht fasst zusammen. Dazu kann die Spielleitung Bonus-Schips (bis zur Obergrenze) und Gruppen-Schips vergeben – im Kopfmenü der Heldenbögen, im HUD-Reiter und auf der Buchseite. Gruppen-Schips füllen sich nie von selbst auf.

### Behoben

- **[nur v14]** Steigerungsplaner ([#121](https://github.com/vt-tom/dsa5-helpers/issues/121)): Mit der Planer-Version 14.1.0 fehlte im Heldenbogen der Reiter „Steigerungsplaner“, weil der Planer seine Dateien umgezogen hat. Der Reiter erscheint wieder; ältere Planer-Versionen werden weiter unterstützt.
- **[nur v14]** Händler und Schatz ([#122](https://github.com/vt-tom/dsa5-helpers/issues/122)): Wurde unter „Bogen konfigurieren“ der Händlerbogen gewählt, blieb der Helpers-Bogen ein normaler Akteurbogen, weil die Wahl zwischen Normale Person, Händler, Schatz und Garadan fehlte. Sie steht jetzt wie im Systembogen im Reiter „Ausrüstung“ unter „Zugang“; danach wird der Reiter zu „Laden“ bzw. „Schatz“. Ist der Händlerbogen des Moduls nicht verfügbar, wird der des Systems verwendet statt des normalen Bogens.

## [8.1.3] — unveröffentlicht

### Behoben

- **[nur v14]** Zugriffsrecht „Beschränkt“ ([#116](https://github.com/vt-tom/dsa5-helpers/issues/116)): Die eingeschränkte Ansicht zeigte immer die Hintergrundgeschichte, auch wenn sie im Systembogen verborgen war. Sie zeigt jetzt wie der Systembogen Name, Bild und Spezies sowie Persönliche Daten, Hintergrundgeschichte und Notizen – jeweils nur, wenn der Bereich freigegeben ist. Freigeben oder verbergen lässt sich jeder Bereich im Reiter „Notizen“ über die Zeile mit dem Auge, die Einstellung gilt für beide Bögen. Bei Kreaturen und Fahrzeugen gilt das für Beschreibung und Notizen, bei Gruppen für Hintergrundgeschichte und Notizen. Die Notizen lassen sich wie im Systembogen auch ohne Besitzrecht über „Bearbeiten“ ändern.
- **[nur v14]** Gruppenbogen ([#120](https://github.com/vt-tom/dsa5-helpers/issues/120)): Lange Professionen ragten aus den Mitgliederkacheln und überdeckten Porträt und Nachbarkachel. Die Zeile wird jetzt mit „…“ gekürzt; der vollständige Text steht im Tooltip.
- **[nur v14]** Journale und Journal-Browser im dunklen Thema auf Smartphone und Tablet ([#117](https://github.com/vt-tom/dsa5-helpers/issues/117), Lösungsansatz: Scaby79): In den hellen Pergamentkästen des Systems war auch die Schrift hell und kaum lesbar. Sie ist dort jetzt dunkel.
- **[nur v14]** Blätter von unten auf Smartphone und Tablet ([#118](https://github.com/vt-tom/dsa5-helpers/issues/118)): Der Anfasser oben hatte keine Funktion. Alle Blätter (Spielermenü, Bogen-Menü, Kraftspeicher, Wurfergebnis, Seitenliste …) lassen sich jetzt daran nach unten ziehen und so schließen. Das Spielermenü hat zusätzlich ein ✕ und scrollt, wenn es nicht auf den Bildschirm passt.
- **[nur v14]** Steigerungsplaner ([#121](https://github.com/vt-tom/dsa5-helpers/issues/121)): Mit der Planer-Version 14.1.0 fehlte im Heldenbogen der Reiter „Steigerungsplaner“, weil der Planer seine Dateien umgezogen hat. Der Reiter erscheint wieder; ältere Planer-Versionen werden weiter unterstützt.
- **[nur v14]** Händler und Schatz ([#122](https://github.com/vt-tom/dsa5-helpers/issues/122)): Wurde unter „Bogen konfigurieren“ der Händlerbogen gewählt, blieb der Helpers-Bogen ein normaler Akteurbogen, weil die Wahl zwischen Normale Person, Händler, Schatz und Garadan fehlte. Sie steht jetzt wie im Systembogen im Reiter „Ausrüstung“ unter „Zugang“; danach wird der Reiter zu „Laden“ bzw. „Schatz“. Ist der Händlerbogen des Moduls nicht verfügbar, wird der des Systems verwendet statt des normalen Bogens.

## [8.1.2] — 2026-12-16

Erste stabile Version der Linie 8.1 für **Foundry v14**. Sie enthält alles aus den Betas 8.1.0 und 8.1.1; wer von 8.0.3
kommt, findet die Neuerungen in deren Abschnitten unten.

### Geändert

- **[nur v14]** Mit DSA5 8.2.7 geprüft.

### Behoben

- **[nur v14]** Moduleinstellungen „Heldenbogen“ und „Darstellung und Geräte“ ([#108](https://github.com/vt-tom/dsa5-helpers/issues/108)): Auf kleineren Bildschirmen (etwa am Tablet) ragte das Fenster unten über den Rand; die letzten Einstellungen und „Speichern“ waren nicht erreichbar, und das Fenster ließ sich weder scrollen noch in der Größe ändern. Es passt jetzt auf den Bildschirm, die Liste scrollt, „Speichern“ bleibt sichtbar, und die Größe lässt sich ändern.
- **[nur v14]** Übersicht der Götterschips im Bogen: Bei vielen Göttern ragte sie über den Bildschirm hinaus; sie scrollt jetzt.
- **[v13/v14]** Probenfenster: Die Knöpfe unten („Wurf“, „Routine“, „Vergleichsprobe“, „SL-Willkür“) bauten sich beim Öffnen eine halbe Sekunde lang sichtbar um; sie stehen jetzt sofort an ihrem Platz.
- **[nur v14]** Herausgelöster Bogen ([#111](https://github.com/vt-tom/dsa5-helpers/issues/111)): Ging das neue Fenster beim Herauslösen zu schmal auf (gemeldet mit Brave), lag die Reiterleiste rechts außerhalb und erschien erst nach dem Größerziehen. Das Fenster wird jetzt passend verbreitert; lässt der Browser das nicht zu, wird der Bogen schmaler.
- **[v13/v14]** Knopfleiste oben am Bogen ([#112](https://github.com/vt-tom/dsa5-helpers/issues/112)): In Firefox war das ✕ zum Schließen rechts abgeschnitten; die Leiste ist jetzt in allen Browsern gleich breit.
- **[v13/v14]** Gruppen-Schips im Heldenbogen ([#109](https://github.com/vt-tom/dsa5-helpers/issues/109)): Hat die Spielleitung Gruppen-Schips vergeben, zeigt der Kopf sie jetzt wie der Systembogen hinter den eigenen Schips und den Götterschips, nur zur Ansicht. Wo es eng ist (Titelblatt, Smartphone), stehen sie als ein Symbol mit „verfügbar/gesamt“.
- **[v13/v14]** Größe ändern im dunklen Bogen: Der Griff unten rechts war schwarz auf dunklem Grund und dadurch unsichtbar; im dunklen Modul-Design ist er jetzt hell.

## [8.1.1] — 2026-12-02 (Beta)

### Behoben

- **[nur v14]** Dunkles Foundry-Design ([#77](https://github.com/vt-tom/dsa5-helpers/issues/77), [#78](https://github.com/vt-tom/dsa5-helpers/issues/78), [#93](https://github.com/vt-tom/dsa5-helpers/issues/93), [#101](https://github.com/vt-tom/dsa5-helpers/issues/101)): Mit dunklem Foundry-Design und den DSA5-Designs „Aventurisch“ oder „Drachenleder“ waren die Kästen aus dem System in hellen Helfer-Bögen dunkel und ihre Schrift kaum lesbar – etwa „Zugang“ im Händler- und Schatzbogen, „Seekampf“ im Fahrzeugbogen sowie Inventar und Reise im Gruppenbogen. Sie folgen jetzt dem hellen Bogen; mit dunklem Modul-Design bleiben sie dunkel.
- **[nur v14]** Fahrzeugbogen ([#93](https://github.com/vt-tom/dsa5-helpers/issues/93)): Der Knopf „Bogen wechseln“ steht jetzt auch in der Titelleiste von Fahrzeugen, mit Systembogen, Helfer-Fahrzeugbogen und den beiden Händlerbögen.
- **[nur v14]** Dunkles Modul-Design: Beschriftungen, Hinweise und Reiter aus dem System (etwa „Zugang“ im Händler- und Schatzbogen: „Typus“, „Für Spieler verbergen“, „Waren“/„Zugang“) waren dunkel auf dunkel. Sie sind jetzt hell, bei hellem wie dunklem Foundry-Design.
- **[nur v14]** Herausgelöstes Bogenfenster ([#105](https://github.com/vt-tom/dsa5-helpers/issues/105)): Der Name eines Reiters erscheint beim Überfahren der Leiste links von ihr, statt am Fensterrand abgeschnitten zu werden. Steht die Leiste in einem schmalen Fenster oben, entfällt der Name (er lag hinter den Nachbarknöpfen); der Reitertitel steht über dem Inhalt.
- **[nur v14]** Dunkles Thema auf Smartphone und Tablet ([#61](https://github.com/vt-tom/dsa5-helpers/issues/61)): Ordner im Journal und bei den Akteuren hatten einen hellen Hintergrund mit heller Schrift; sie sind jetzt dunkel.

### Geändert

- **[nur v14]** Sprachen ([#95](https://github.com/vt-tom/dsa5-helpers/issues/95)): Hinter dem Namen steht nur noch die Stufe I–III. Die Kennzeichnung „MS“ für die Muttersprache entfällt; Sprachen gehen nur bis Stufe III, und das System hält nicht fest, welche Sprache die Muttersprache ist.
- **[nur v14]** Titelblatt › Persönliche Daten ([#99](https://github.com/vt-tom/dsa5-helpers/issues/99)): Lange Listen bei „Sprachen“ und „Schriften“ brechen um, statt mit „…“ abgeschnitten zu werden.

## [8.0.3] — 2026-12-02

### Geändert

- **[nur v14]** Mit Foundry 14.371 und DSA5 8.2.3 geprüft.

### Behoben

- **[nur v14]** Bogen im eigenen Fenster ([#105](https://github.com/vt-tom/dsa5-helpers/issues/105)): Wird ein Bogen aus dem Foundry-Fenster herausgelöst und das Browserfenster in der Größe geändert, bleibt die Reiterleiste am rechten Rand jetzt sichtbar. Bisher füllte der Bogen nach dem Ändern die ganze Fensterbreite und schob die Leiste aus dem Bild; erst Schließen und Neuöffnen im Hauptfenster half. Gilt für Helden-, NSC-, Kreatur-, Gruppen-, Fahrzeug-, Händler- und Schatzbogen.
- **[nur v14]** Reiterleiste des Heldenbogens ([#106](https://github.com/vt-tom/dsa5-helpers/issues/106)): Der Steigerungsplaner hat ein eigenes Symbol (Hammer). Bisher teilte er sich das Symbol mit den Aufträgen und war nur über den Tooltip zu unterscheiden.

## [8.1.0] — 2026-11-19 (Beta)

### Neu

- **[nur v14]** Händler- und Schatzbogen im Design der Helfer-Bögen ([#77](https://github.com/vt-tom/dsa5-helpers/issues/77), [#78](https://github.com/vt-tom/dsa5-helpers/issues/78)) für Helden, NSC, Kreaturen und Fahrzeuge, zusätzlich zu den Bögen des Systems. Wer einen Helfer-Bogen nutzt, bekommt ihn beim Umschalten auf Händler oder Schatz automatisch (und beim Rückweg wieder den vorherigen Bogen). Spieler und die SL in der Kundensicht sehen **Ware und Beutel** nebeneinander (am Smartphone untereinander): links die Ware des Ladens bzw. der Schatzkiste, rechts der Beutel des Käufers zum Verkaufen bzw. Hineinlegen, dazu Suche, Sortierung, Filter, Kassenbuch und Käuferwahl. Kaufen, Preise, Kassenbuch und Zugriffe bleiben die des Systems. Die SL sieht im Reiter „Laden“ bzw. „Schatz“ Bestand, Einstellungen und Zugang in den Vorlagen des Systems. Garadan zeigt die Karte des Systems. Beim Fahrzeug erscheint die Ladenansicht für Kunden; der Händlerbogen ist dort über „Bogen anpassen“ wählbar.
- **[nur v14]** Kreaturbogen im Design des Heldenbogens ([#54](https://github.com/vt-tom/dsa5-helpers/issues/54)): für Kreaturen zusätzlich wählbar (Bogen konfigurieren oder Bogen-Umschalter in der Titelleiste); unter „Heldenbogen einrichten“ kann die Spielleitung ihn mit „Standard-Bogen für Kreaturen“ zum Standard für alle Kreaturen machen (ausdrücklich gewählte Bögen bleiben), sonst bleibt der Bogen des Systems Standard. Das Titelblatt zeigt die Angriffe (natürliche Angriffe und ausgerüstete Waffen) mit Würfeln, alle Talente mit Wert – Sinnesschärfe und Willenskraft immer oben – sowie Zauber und Liturgien, falls die Kreatur welche hat. Links stehen Rüstungsschutz, Initiative, Geschwindigkeit, Seelenkraft und Zähigkeit, daneben die Statuseffekte. Im Kopf steht der Typus mit Größe und Anzahl statt Spezies, Kultur und Profession. Eigenschaften mit Kreatur-Fähigkeiten und allen Werten der Kreatur, Kampf mit Kampfwerten (humanoide Kreaturen mit Waffen bekommen dazu Hände und Körper wie beim Helden), Beute (die Ausrüstung der Kreatur) und Notizen mit Beschreibung, Kampfverhalten, Flucht und Sonderregeln. Nur Spielen und Bearbeiten, kein Steigern; umgeschaltet wird wie beim Helden über das Schloss in der Titelleiste, das jetzt bei jeder Kreatur erscheint. Natürliche Rüstung zählt beim Rüstungsschutz mit.
- **[nur v14]** NSC-Bogen im Design des Heldenbogens ([#53](https://github.com/vt-tom/dsa5-helpers/issues/53)), erste Fassung: für NSC zusätzlich wählbar (Bogen konfigurieren oder Bogen-Umschalter in der Titelleiste), der Bogen des Systems bleibt Standard. Das Titelblatt zeigt die Angriffe der ausgerüsteten Waffen mit Würfeln, die Talente mit Wert – Sinnesschärfe und Willenskraft immer oben, die übrigen in wählbarer Anzahl (− / +, je Benutzer und NSC) – und darunter die Favoriten wie beim Helden. Links stehen drei Reiter: Werte (Rüstungsschutz, Initiative, Geschwindigkeit, Seelenkraft, Zähigkeit), Status und Person. Eigenschaften wie beim Helden, aber ohne Erfahrung; kein AP-Band, keine Talent-Vorschläge, nur Spielen und Bearbeiten über das Schloss in der Titelleiste. Wird ein NSC zum Händler oder Schatz gemacht und wieder zurück, öffnet er wieder im Helfer-Bogen; solange er Händler ist, zeigt der Helfer-Bogen den Hinweis auf den Händlerbogen des Systems.
- **[nur v14]** Gruppenbogen im Design des Heldenbogens ([#55](https://github.com/vt-tom/dsa5-helpers/issues/55)), erste Fassung: für Gruppen zusätzlich wählbar, der Bogen des Systems bleibt Standard. Alle Funktionen kommen aus dem Gruppenbogen des Systems. Titelblatt mit den Mitgliedern als Kacheln in drei Größen (Klein, Mittel, Groß; jeder wählt für sich); links Gruppenkasse, Reisetempo und für die Spielleitung Gruppen-Schips, Proben auf Eigenschaften und die Summen von LeP/AsP/KaP. Eigene Helden ändern LeP/AsP/KaP direkt in der Kachel. Spieler sehen bei fremden Mitgliedern wie im System nur Porträt, Name und Spezies; die Spielleitung kann im Bearbeiten-Modus (und im Reiter Spielleitung) zusätzlich Kultur, Profession und Schips, LeP, AsP/KaP und Zustände freigeben. Reiter Talente mit dem besten Wert je Talent, wer ihn hat, und den übrigen Werten, für die Spielleitung mit „Gruppenprobe“ und „Anfordern“. Inventar und Reise zeigen vorerst die Ansichten des Systems. Der Reiter Spielleitung sammelt alle Funktionen der Spielleitung (verdeckt würfeln, Regeneration, zufälliges Mitglied, AP vergeben, Bezahlung, Hauptgruppe, Besitz teilen, Ereignisjournal). Im Reiter Lager stehen die Funktionen, die DSA5-Inhaltsmodule für die Gruppe mitbringen, dazu Würfelstatistik und Hausregelbuch; Funktionen, die nur die Spielleitung ausführen darf, können Spieler mit einem freiwilligen Anlass bei ihr anfragen. Die Anfrage geht als Chat-Nachricht nur an die Spielleitung, mit „Ausführen“ und „Ablehnen“, und steht zusätzlich oben im Lager der Spielleitung. Smartphone und schmales Fenster: Kasse, Schips und Reisetempo oben im Titelblatt.
- **[nur v14]** Kreaturen und Helden kehren aus „Schatz“ und „Händler“ auf ihren vorherigen Bogen zurück ([#54](https://github.com/vt-tom/dsa5-helpers/issues/54)): Wandelt die Spielleitung eine Kreatur mit „In Schatz umwandeln“ in einen Schatz und wieder zurück (oder stellt im Händlerbogen wieder „Normale Person“ ein), öffnet sie danach wieder im Helfer-Bogen bzw. im Standard-Bogen, statt wie bisher fest im Bogen des Systems. Wer im Bogen-Umschalter ausdrücklich „Systemstandard“ wählt, bleibt beim Systembogen. Der Händlerbogen erscheint nicht mehr im Bogen-Umschalter der Kreaturen; er kommt wie bisher automatisch mit dem Händler- oder Schatzmodus.
- **[nur v14]** Hinweis im Helfer-Bogen für Händler und Schatz ([#54](https://github.com/vt-tom/dsa5-helpers/issues/54)): Ist ein Held oder eine Kreatur gerade „Händler“, „Schatz“ oder „Garadan“ und wird trotzdem im Helfer-Bogen geöffnet, steht über dem Reiter-Titel ein Hinweis, dass Laden und Schatzkiste nur der Händlerbogen des Systems zeigt, und wie man im Fenstermenü dorthin wechselt. Eigene Händler- und Schatzbögen sind geplant ([#77](https://github.com/vt-tom/dsa5-helpers/issues/77), [#78](https://github.com/vt-tom/dsa5-helpers/issues/78)).
- **[nur v14]** Fahrzeugbogen im Design des Heldenbogens ([#93](https://github.com/vt-tom/dsa5-helpers/issues/93)), erste Fassung: für Fahrzeuge zusätzlich wählbar (Bogen konfigurieren oder Bogen-Umschalter in der Titelleiste), der Bogen des Systems bleibt Standard. Alle Funktionen kommen aus dem Fahrzeugbogen des Systems. Links stehen die Leisten Strukturpunkte und Besatzung (Werte direkt änderbar) mit den wichtigsten Werten, im Kopf Fahrzeugtyp, Größe und Antrieb. Reiter: Titelblatt (Aktionen der Helden wie Reparieren, Segeln, Entern, Breitseite und wer an Bord ist), Seekampf (Bordwaffen, Rammen, Geschützkunde, Fortbewegung, Rumpfschutz), Reise (Tempo, Reisearten, Ladung mit Füllstand, Besatzung), Besatzung (Besatzung per Ziehen hinzufügen), Ladung, Status und Beschreibung; jeder Reiter beginnt mit einem Satz, was er am Tisch tut. Seekampf, Besatzung, Ladung, Status und Beschreibung zeigen die Ansichten des Systems in unserem Rahmen. Smartphone und schmales Fenster: die Übersicht steht oben im Titelblatt.
- **[nur v14]** Standard-Bogen für alle Bogentypen: Unter „Heldenbogen einrichten“ gibt es jetzt für NSC, Gruppen und Fahrzeuge je eine Einstellung „Standard-Bogen für …“ (wie für Helden und Kreaturen; ausdrücklich gewählte Bögen am Akteur bleiben). Auf Tablet und Smartphone gilt unabhängig davon immer der Bogen von DSA5 Helpers (dort kehren auch Händler und Schatz in den Helfer-Bogen zurück).
- **[nur v14]** Dunkles Thema auf Smartphone und Tablet ([#61](https://github.com/vt-tom/dsa5-helpers/issues/61)): „Darstellung › Dunkel“ im Konto-Menü färbt jetzt alles dunkel: Oberfläche, Panels (Chat, Journal, Akteure, Kampf), Dialoge, Item-Bögen, Journal, Einstellungen und den Bogen. Bisher blieben Fenster immer hell. Die Einstellung gilt je Gerät und ist dieselbe wie der Hell/Dunkel-Schalter im Bogen; Foundrys eigenes Farbschema wird nicht verändert (DSA5 fragt dann nicht nach einem anderen Skin).
- **[nur v14]** Audio auf Smartphone und Tablet ([#98](https://github.com/vt-tom/dsa5-helpers/issues/98)): Im Konto-Menü stehen unter „Audio“ drei Regler für Musik, Umgebung und Oberfläche. Sie schreiben in die Lautstärke-Einstellungen von Foundry und gelten für dieses Gerät. „Stumm“ setzt einen Kanal auf 0 (statt des Werts steht „stumm“), „Laut“ stellt die vorige Lautstärke wieder her.
- **[nur v14]** Journal-Browser auf Smartphone und Tablet: Der Journal-Browser des Systems (am Desktop Taste J) öffnet mobil über den Knopf „Journal-Browser“ oben im Journal-Verzeichnis und ist jetzt gut bedienbar. Auf dem Smartphone steht alles in einer Spalte; das Inhaltsverzeichnis öffnet über „Inhalt“ in der Leiste unten, dort auch vorige/nächste Seite und unter „⋮“ Bibliothek, Verlauf und Schriftgröße. Auf dem Tablet bleiben die zwei Spalten, die Knöpfe sind größer. Bücher erscheinen als Schaltflächen, oben links im Fensterkopf führt eine beschriftete Schaltfläche „Bibliothek“ zur Bücherübersicht zurück (in der Übersicht selbst ausgeblendet), der Buchtitel oben im Inhaltsverzeichnis führt sichtbar als „‹ Titel“ zur Startseite des Buchs zurück, die SL-Knöpfe (Personen einrichten, Freigabe für Spieler) und der Pfeil zum Einklappen des Inhaltsverzeichnisses sind fingergroß, und vorige/nächste Seite sind gesperrt, wo das System nicht blättert (Startseite, Vorbereitung). Bilder im Text öffnen per Antippen die Bildanzeige (am Desktop Rechtsklick). Welche Bücher Spieler sehen, legt die SL wie bisher im Journal-Browser fest.

- **[nur v14]** Tooltips im Bogen ([#52](https://github.com/vt-tom/dsa5-helpers/issues/52)): Wer am Desktop mit der Maus kurz auf einem Namen verweilt (Talente, Kampftechniken, Zauber, Liturgien, Sonderfertigkeiten, Vor- und Nachteile, Ausrüstung, Favoriten und Vorschläge auf dem Titelblatt, Zustände, Waffen in den Händen und Rüstung im Reiter „Körper“), sieht die Karte des Systems wie im Systembogen – im Helden-, NSC-, Kreatur- und Gruppenbogen, auch im gelösten Fenster. Die Karte steht neben dem Fenster; sehr lange Texte sind in der Höhe begrenzt, ein Hinweis zeigt das an. Mittelklick heftet sie an (dann scrollbar, Rechtsklick schließt), ein Klick auf den Namen öffnet wie bisher das Item. Abschaltbar je Spieler unter „Heldenbogen einrichten“ › „Tooltips beim Überfahren“. Auf Tablet und Smartphone gibt es keine Tooltips. Die Tooltips sind standardmäßig aus; jeder Spieler schaltet sie unter „Heldenbogen einrichten“ für sich ein. Bei Talenten, Kampftechniken, Sonderfertigkeiten sowie Vor- und Nachteilen stehen in der Karte zusätzlich Regel und Beschreibung des Eintrags (bei Talenten und Kampftechniken die Beschreibung des Systems).

### Behoben

- **[nur v14]** Gruppenbogen mit dunklen Foundry-Designs ([#101](https://github.com/vt-tom/dsa5-helpers/issues/101)): Die Tabelle „Geschwindigkeit je Modus“ im Reiter Reise (und die übrigen Zeilen der Systemvorlagen in Inventar und Reise) war dunkel auf dunkel kaum lesbar, die Eingabefelder hatten helle Rahmen auf dunklem Grund. Zeilen, Text und Felder folgen jetzt den Farben des Bogens.

### Geändert

- Sprachen ([#95](https://github.com/vt-tom/dsa5-helpers/issues/95)): Im Panel „Sprache und Schrift“ steht hinter dem Namen der Beherrschungsgrad (I–III, ab Stufe 4 „MS“ für die Muttersprache); der Tooltip nennt ihn ausgeschrieben.
- Titelblatt ([#99](https://github.com/vt-tom/dsa5-helpers/issues/99)): Unter „Persönliche Daten“ stehen jetzt auch die Sprachen (mit Stufe, z. B. „Garethi MS, Tulamidya III“) und die Schriften des Helden.
- **[nur v14]** Gruppenbogen ([#55](https://github.com/vt-tom/dsa5-helpers/issues/55)): Schicksal und Verdammnis steht in der linken Spalte unter den Gruppen-Schips – je Mitglied eine Zeile mit den Götter- und Erzdämonen-Schips (bei Platzmangel „+n“, der Tooltip nennt die übrigen), dazu der Knopf „Schips zuweisen“ (SL) bzw. „Schip tauschen anfragen“ (Spieler) für den Helfer von „Götter Aventuriens 2“. In den Kacheln stehen nur noch die eigenen Schips, in einer Zeile ohne Umbruch. Zustände sind in „Klein“ und „Mittel“ eine Zähl-Plakette mit Tooltip aller Zustände, ein Klick öffnet den Bogen des Mitglieds auf dem Reiter Status; im Bearbeiten-Modus liegen ⋮ und ✕ nicht mehr über „Bogen öffnen“.
- **[nur v14]** Tablet: Die Fensterknöpfe der Helfer-Bögen oben rechts (Spieleransicht, Sperre, Thema, Bogen wechseln, ⋮, ✕) sind jetzt fingergroß, etwa doppelt so groß wie bisher ([#76](https://github.com/vt-tom/dsa5-helpers/issues/76)). Am Desktop bleibt alles wie gehabt.

## [8.0.2] — 2026-11-19

### Behoben

- **[nur v14]** Smartphone und Tablet ([#102](https://github.com/vt-tom/dsa5-helpers/issues/102)): Der Schalter „Ansicht mit Beschränkt-Rechten“ steht im Menü „⋮“ nicht mehr zur Wahl. Die Ansicht blendet dort Kopfleiste und Menü aus, man kam nicht mehr zurück, auch nicht nach erneutem Anmelden. Wer sie schon eingeschaltet hat, bekommt sie beim Öffnen des Bogens auf Smartphone und Tablet automatisch ausgeschaltet.
- **[v13/v14]** Beute-Reiter ([#94](https://github.com/vt-tom/dsa5-helpers/issues/94)): Das Geld-Panel schrumpft nicht mehr, wenn der Bogen größer gezogen wird; eigene Währungen brechen in weitere Zeilen um, so bleibt jede Münze sichtbar.
- **[nur v14]** DSA5 8.2.2 ([#100](https://github.com/vt-tom/dsa5-helpers/issues/100)): Das System hat die Felder Tradition, Leiteigenschaft, Energiefaktor und Glückliche Talente am Helden aus dem Datenmodell entfernt (sie werden aus der Traditions-Sonderfertigkeit berechnet). Magie- und Götter-Reiter zeigen sie jetzt als reine Anzeige, statt beim Bearbeiten ins Leere zu schreiben. Bis 8.2.1 bleibt alles wie bisher.

## [8.0.1] — 2026-11-16

### Behoben

- **[v13/v14]** Waffenwechsel an der Hand (Kampf › Körper, [#79](https://github.com/vt-tom/dsa5-helpers/issues/79)): Bei Helden mit der Einstellung „Handbeschränkung ignorieren“ (Kampf-Reiter des Systembogens) blieb nach dem Wechsel die alte Waffe in der Hand stehen, die neue landete unter „Ebenfalls angelegt“. Jetzt zeigt die Hand die gewählte Waffe; die bisherige bleibt, wie die Einstellung es erlaubt, angelegt und steht unter „Ebenfalls angelegt“. Gilt für die Handauswahl, das Rechtsklick-Menü am Ausrüsten-Schild und den Griffwechsel.
- **[v13/v14]** Bannerbild blieb leer ([#87](https://github.com/vt-tom/dsa5-helpers/issues/87)): Enthielt der Dateiname ein Apostroph oder Klammern (etwa „Al'Anfa.webp“, über den Foundry-Dateibrowser gewählt), zeigte der Kopf statt des Bildes nur den dunklen Hintergrund. Jetzt erscheint das Bild unabhängig vom Dateinamen.

### Neu

- **[nur v14]** Hausregel „Passive Verteidigung“, Raufen gegen Waffen ([#90](https://github.com/vt-tom/dsa5-helpers/issues/90)): Wehrt die Automatik eine Waffe waffenlos ab, meldete sie bisher nur „abgewehrt“. Jetzt erscheint wie im Regelwerk zusätzlich eine Hinweiskarte: Der Verteidiger erleidet trotzdem den vollen Schaden. Wird umgekehrt ein waffenloser Angriff mit einer Waffe abgewehrt, verletzt sich der Angreifer mit dem halben Waffenschaden. Angewendet wird der Schaden über den Knopf „Schaden anwenden“ auf der Karte, nichts wird automatisch abgezogen.
- **[nur v14]** Hausregel „Passive Verteidigung“, nur zulässige Verteidigungen ([#90](https://github.com/vt-tom/dsa5-helpers/issues/90)): Gegen große Gegner verteidigt die Automatik nur noch mit Schild oder Ausweichen, gegen riesige nur mit Ausweichen. Mit Kettenwaffen und Peitschen pariert sie nicht, mit Dolchen und Fechtwaffen keine Kettenwaffen, Stangenwaffen, Zweihandhiebwaffen und Zweihandschwerter. Gegen Fernkampf bleibt es wie bisher bei Ausweichen und Schild. Ist die fest gewählte oder die sonst beste Verteidigung im Einzelfall nicht zulässig, nimmt sie die beste zulässige und nennt den Grund in der Chatkarte, auch bei „Automatisch: beste Verteidigung“.
- **[nur v14]** Hausregel „Passive Verteidigung“, selbst verteidigen ([#90](https://github.com/vt-tom/dsa5-helpers/issues/90)): Die Karte der automatischen Verteidigung hat für Spielleitung und Besitzer des Verteidigers den Knopf „Selbst verteidigen“. Er nimmt das automatische Ergebnis zurück und stellt den normalen Reaktionsknopf wieder her, etwa für Sonderfälle am Tisch. Ist der Schaden schon angewendet, weist er darauf hin, statt zurückzunehmen.
- **[nur v14]** Zauber-Erweiterungen aufklappen ([#84](https://github.com/vt-tom/dsa5-helpers/issues/84)): Zauber, Rituale, Liturgien und Zeremonien mit gelernten Erweiterungen haben hinter dem Namen einen Knopf „✦ Anzahl +“. Er klappt die Erweiterungen mit ihrer Beschreibung unter dem Eintrag auf, ein Klick auf den Namen öffnet die Erweiterung. Das ✦-Zeichen am Bild entfällt dafür.
- **[nur v14]** Personen-Reiter ([#91](https://github.com/vt-tom/dsa5-helpers/issues/91)): Suche nach Name, Untertitel und Fraktion, Filter „Alle“, „Wichtige“ und für die Spielleitung „Verborgene“, Gruppen nach Fraktion (abschaltbar) und eine Listenansicht neben den Kacheln. Wichtige Personen tragen den Stern vor dem Namen, verborgene den Hinweis „verborgen“ vor dem Untertitel.
- **[nur v14]** Götterschips und andere Zusatz-Schips ([#89](https://github.com/vt-tom/dsa5-helpers/issues/89)): Schips, die andere Module dem Helden geben (etwa die Götterschips aus „Götter Aventuriens 2“), stehen jetzt im Kopf hinter den eigenen Schips: je Gott ein Symbol mit „verfügbar/gesamt“, Klick gibt einen aus, Rechtsklick stellt einen wieder her. Reicht der Platz nicht, verschwinden hintere Götter hinter „+n“; Überfahren zeigt alle Götter, ein Klick (am Handy Tippen) heftet die Übersicht an, mit − / + je Gott.
- **[nur v14]** Vor- und Nachteile als Favoriten ([#81](https://github.com/vt-tom/dsa5-helpers/issues/81)): Auch Vor- und Nachteile haben auf dem Reiter Eigenschaften einen Stern. Markierte stehen auf dem Titelblatt in der Gruppe „Vor- und Nachteile“, mit Stufe.
- **[nur v14]** Sprachen und Schriften als Favoriten ([#82](https://github.com/vt-tom/dsa5-helpers/issues/82)): Sprachen und Schriften lassen sich ebenso markieren und stehen dann mit ihrer Stufe auf dem Titelblatt.

### Geändert

- **[nur v14]** Eigenschaften im Kopf einheitlich ([#85](https://github.com/vt-tom/dsa5-helpers/issues/85)): Im Spielmodus zeigt auch der Reiter Eigenschaften die Würfelleiste im Kopf wie alle anderen Reiter. Die großen Eigenschaftskacheln mit Steigern und Senken erscheinen dort nur noch beim Bearbeiten und Steigern.
- **[nur v14]** Behältnisse (Ausrüstung, [#80](https://github.com/vt-tom/dsa5-helpers/issues/80)): Ein Klick auf eine Behälter-Kachel öffnet das Behältnis gleich auf dem Reiter mit seinem Inhalt statt auf „Beschreibung“. Dort steht unter jedem Feld jetzt der Name des Gegenstands (lange Namen auf zwei Zeilen gekürzt), statt nur das Bild.
- **[nur v14]** Kraftspeicher ([#86](https://github.com/vt-tom/dsa5-helpers/issues/86)): Hat ein Gegenstand mit Kraftspeicher eine Anzahl größer als 1 (etwa drei gestapelte Edelsteine), weist das Kraftspeicher-Menü darauf hin, dass er nur als ein Speicher zählt, und empfiehlt einen eigenen Gegenstand je Speicher. So rechnet das DSA5-System, auch beim Bezahlen von Zaubern.
- **[nur v14]** Bannerbild ([#87](https://github.com/vt-tom/dsa5-helpers/issues/87)): Der Knopf „Bannerbild wählen“ und die Einstellung „Standardordner für Bannerbilder“ nennen jetzt das empfohlene Format: 1600 × 200 px, das Motiv in die Mitte, weil der Bogen je nach Reiter und Gerät die Seiten beschneidet.
- **[nur v14]** Hausregelbuch, Grundmanöver ([#92](https://github.com/vt-tom/dsa5-helpers/issues/92)): Unter „So funktioniert es im Modul“ steht ein Hinweis zu Kampfsonderfertigkeiten, die ein Grundmanöver gleichwertig abdeckt (etwa Wuchtschlag): Wie die Runde damit umgeht, legt die Spielleitung fest.

## [8.0.0] — 2026-11-12

Erste stabile Version für **Foundry v14** (Desktop, Tablet und Smartphone). Sie enthält alles aus den Betas 0.6.0 bis 0.6.3;
wer von 0.5.1 kommt, findet die Einzelheiten in deren Abschnitten unten.

### Geändert

- **[nur v14]** Eigene Versionslinie für Foundry v14: Versionsnummern 8.x.x, Updates über den Kanal `foundry-v14` (Beta-Tester: `foundry-v14-beta`). Bestehende Installationen über die bisherige Manifest-URL oder den alten Beta-Kanal werden mit diesem Update automatisch umgestellt; Einstellungen, Bogenwahl und Weltdaten bleiben unverändert. Manifest-URLs im README.
- **[nur v14]** Mit Foundry 14.370 geprüft; Foundry zeigt das Modul unter 14.370 nicht mehr als ungeprüft an. Das Update betrifft das Modul sonst nicht.
- **[v13/v14]** Moduleinstellungen: „Talent-Vorschläge auf dem Titelblatt“ steht jetzt unter „Heldenbogen einrichten“ statt unter „Darstellung und Geräte“ ([#75](https://github.com/vt-tom/dsa5-helpers/issues/75)). Das Menü „Heldenbogen einrichten“ können dafür jetzt alle öffnen; Spieler sehen darin nur diese eigene Einstellung, die Welt-Einstellungen weiter nur die Spielleitung.
- **[nur v14]** Angepasst an DSA5 8.2.1 (dort geprüft): Traditionen kommen jetzt aus der Sonderfertigkeit „Tradition (…)“. Hat ein Held genau eine solche Sonderfertigkeit, zeigen Magie und Religion Leiteigenschaft und Energiefaktor nur noch an; die wohlgefälligen Talente stammen dann aus der Sonderfertigkeit, so wie das System sie für Proben verwendet. Der Name der Tradition ist in dem Fall nicht mehr frei editierbar, das Merkmal bzw. der Aspekt bleibt es. Ohne Traditions-Sonderfertigkeit (oder mit älterem DSA5) bleibt alles bearbeitbar wie bisher. Die Traditions-Sonderfertigkeit steht außerdem weiter in der Liste der Sonderfertigkeiten, die DSA5 8.2 dort nicht mehr führt.

### Behoben

- **[v13/v14]** Escape im Auswahlmenü des Bogens (Modus unter dem Schloss, Bannerbild) schließt nur noch das Menü; bisher gingen dabei der Bogen und alle anderen Fenster zu.
- **[v13/v14]** Würfelstatistik: Manuell eingegebene Würfel werden jetzt als echte Würfel gezählt; bisher fehlten sie ganz. Lässt man ein Feld leer oder schließt die Eingabe, würfelt Foundry selbst; diese Würfe zählen als digital.
- **[nur v14]** Kraftspeicher am AsP-Vorrat ([#73](https://github.com/vt-tom/dsa5-helpers/issues/73)): Das Rundmenü öffnet sich nicht mehr schon beim Überfahren mit der Maus, sondern nur per Klick auf die Kugel (oder Pfeil nach unten). Ein Klick daneben oder Escape schließt es. Bisher klappte es beim Vorbeifahren auf und verdeckte den Bogen.
- **[nur v14]** Darstellungen („Design“) von DSA5 8.2: Der Heldenbogen sieht jetzt am Desktop, auf dem Tablet und auf dem Smartphone in jedem Design gleich aus, auch bei dunklem Foundry-Thema; Hell oder Dunkel bestimmt allein die Einstellung des Bogens. Bisher übernahm er unter „Klassisch – Drachenleder“ Teile des Systembogens (Holzleiste, Drachen-Ornamente, DSA-Logo), unter „Aventurisch“ und „Drachenleder“ waren Talentnamen und der Kopf des Reittier-Kastens (Gefährten) teils kaum lesbar, Eingabefelder wechselten ihre Farbe (bei dunklem Foundry schwarze Felder mit kaum lesbarem Wert), und Rahmen, Knopfleiste und Größenänderungs-Griff änderten sich. Würfelstatistik und Hausregelbuch behalten unter „Drachenleder“ ihren Papierhintergrund.
- **[nur v14]** Munitionswahl an der Fernkampfwaffe (Kampf › Körper, [#74](https://github.com/vt-tom/dsa5-helpers/issues/74)): Die Auswahl wurde von der Waffenkarte abgeschnitten und war auf Tablet und Smartphone nicht bedienbar. Sie erscheint jetzt vollständig über der Karte, auf Touch-Geräten mit fingergroßen Einträgen; der Pfeil verdeckt die Anzahl nicht mehr.

## [7.0.0] — 2026-11-12

Erste stabile Version für **Foundry v13** (DSA5 7.5.1, nur Desktop). Sie entspricht der Beta 0.6.3 für Foundry v13.

### Geändert

- **[nur v13]** Eigene Versionslinie für Foundry v13: Versionsnummern 7.x.x, Updates über den Kanal `foundry-v13`. Wer die v13-Beta installiert hat, bekommt 7.0.0 automatisch und bleibt im Beta-Kanal `foundry-v13-beta`; für die stabile Fassung einmal mit der Manifest-URL aus dem README neu installieren.
- **[nur v13]** Foundry 13.351 und DSA5 7.5.1 gelten jetzt als geprüft; Foundry zeigt das Modul in der Modulverwaltung nicht mehr als ungeprüft an.
- **[v13/v14]** Moduleinstellungen: „Talent-Vorschläge auf dem Titelblatt“ steht jetzt unter „Heldenbogen einrichten“ statt unter „Darstellung und Geräte“ ([#75](https://github.com/vt-tom/dsa5-helpers/issues/75)). Das Menü „Heldenbogen einrichten“ können dafür jetzt alle öffnen; Spieler sehen darin nur diese eigene Einstellung, die Welt-Einstellungen weiter nur die Spielleitung.

### Behoben

- **[v13/v14]** Escape im Auswahlmenü des Bogens (Modus unter dem Schloss, Bannerbild) schließt nur noch das Menü; bisher gingen dabei der Bogen und alle anderen Fenster zu.
- **[v13/v14]** Würfelstatistik: Manuell eingegebene Würfel werden jetzt als echte Würfel gezählt; bisher fehlten sie ganz. Lässt man ein Feld leer oder schließt die Eingabe, würfelt Foundry selbst; diese Würfe zählen als digital.

## [0.6.3] — 2026-11-02

### Neu

- **[nur v13]** Hausregel „Passive Verteidigung“ gibt es jetzt auch in der Ausgabe für Foundry v13 (DSA5 7.5.1), mit allem wie unter v14: Auswahl je Akteur im Kampf-Reiter, im Menü ⋮ des Systembogens und in der DSA-Leiste, Chatkarte mit Symbol, 1 und 20 auf dem Verteidigungswurf, Schip auf den Angriff würfelt die Verteidigung neu.
- **[v13/v14]** Die neu aufgebauten Probendialoge gibt es jetzt auch am Desktop ([#63](https://github.com/vt-tom/dsa5-helpers/issues/63)): Talent, Eigenschaft, Angriff, Parade, Ausweichen, Fernkampf, Zauber und Liturgie erscheinen als schmales, einspaltiges Fenster (480 px, höchstens 70 % der Bildschirmhöhe, der Inhalt scrollt, frei verschiebbar) auf schlichtem Papier mit dunkler Kopfleiste – oben Zielwert, Eigenschaftswürfel und Ziel, darunter der Modifikator mit −/+, die Zauberkosten als eine Zeile, Grundmanöver und Sonderfertigkeiten als kleine Chips (die Probe steht im Tooltip) und die häufigen Felder. „Umstände und Gegner“ bzw. „Modifikationen“, „Feinheiten“ und der Würfelmodus sind eingeklappt, eine Zahl zeigt, wie viel darin verstellt ist; Umstände und bedingte Modifikatoren sind kleine Chips zum An- und Abwählen (lange Texte brechen im Chip um), die Auswahlfelder stehen zweispaltig; das Symbol „Im Chat posten“ an Sonderfertigkeiten steht neben dem Namen statt darüber. Gewürfelt und gerechnet wird weiter vom System. Felder anderer Module wie „Gezielter Angriff“ der Trefferzonen-Regel aus dem Kompendium stehen unter „Umstände und Gegner“; mit dieser Regel lässt sich der Angriffsdialog auch nach oben und unten verschieben. Ob am Desktop die neuen Dialoge oder die des Systems erscheinen (etwa wegen eines anderen Moduls, das sie erweitert), legt die SL in den Moduleinstellungen unter „Darstellung und Geräte“ › „Probendialoge am Desktop“ für die ganze Welt fest; Tablet und Smartphone nutzen immer die neuen.
- **[nur v14]** Hausregel „Grundmanöver“ von Paladose: neues Manöver „Stören und Ablenken“ ([#66](https://github.com/vt-tom/dsa5-helpers/issues/66)). Gegner markieren, dann im Kampf-Reiter (Block „Grundmanöver“), im Menü ⋮ des Systembogens oder in der DSA-Leiste auslösen; gewürfelt wird auf Wurfwaffen oder Einschüchtern, ohne Vergleichsprobe und ohne Schaden. Gelingt die Probe, ist beim Gegner bis zum Ende der Kampfrunde −1 auf AT, PA, AW und Schaden in seinen Probendialogen angehakt, im Fernkampf ebenso FK −1. Bei Untoten und Geistern erinnert die Chatkarte daran, dass die Spielleitung entscheidet, ob sie intelligent genug sind. Regeltext im Hausregelbuch, einzeln abschaltbar.
- **[nur v14]** Smartphone und Tablet: Nach dem Würfeln erscheint die Chatkarte des eigenen Wurfs als Blatt von unten über dem Bogen ([#64](https://github.com/vt-tom/dsa5-helpers/issues/64)) – auf dem Smartphone liegt der Chat ja dahinter. Das gilt auch für Folgewürfe wie einen Neuwurf mit Schip. Kommt ein weiterer Wurf, steht der neueste vorn, mit ‹ › blättert man zu älteren; ✕ oder ein Tipp daneben schließt das Blatt. Über ⋮ im Kartenkopf stehen die Aktionen der Nachricht (Schip verwenden usw.) wie im Chat. Bei offenem Chat-Panel bleibt das Blatt aus. Auf dem Tablet lässt es sich in den Einstellungen abschalten („Wurfergebnis einblenden (Tablet)“).
- **[nur v14]** Smartphone und Tablet: Ein Tipp auf die Anzahl eines Gegenstands in der Ausrüstung öffnet ein kleines Feld mit −/+, Eingabe und −10/+10 ([#65](https://github.com/vt-tom/dsa5-helpers/issues/65)) – bisher ließ sich die Anzahl auf Touch-Geräten nur erhöhen, weil das System zum Verringern einen Rechtsklick braucht. Das Menü „⋮“ der Gegenstände ist größer und leichter zu treffen.

### Geändert

- **[v13/v14]** Moduleinstellungen aufgeräumt: In der Liste stehen nur noch Knöpfe – Änderungen, Heldenbogen, Würfelstatistik, Hausregelbuch und neu „Darstellung und Geräte“. Dort liegen Probendialoge am Desktop, Talent-Vorschläge und das hybride Spiel samt Oberfläche und Wurfergebnis je Gerät; Spieler sehen darin nur ihre eigenen Geräte-Einstellungen. Beide Untermenüs zeigen Bezeichnung und Feld nebeneinander mit kurzem Hinweis darunter. Ob die Würfelstatistik läuft (Spielleitung) und ob die eigenen Würfe ausgewertet werden (jeder Spieler), stellt man jetzt unten im Fenster Würfelstatistik ein.
- **[v13/v14]** Die Eigenschaftswürfel unter dem Reitertitel tragen jetzt ihr Kürzel (MU, KL, IN …) klein über dem Wert ([#71](https://github.com/vt-tom/dsa5-helpers/issues/71)) – besonders für Einsteiger war nicht erkennbar, welcher Würfel welche Eigenschaft ist. Die Würfel sind dafür etwas größer.
- **[nur v14]** Hausregel „Passive Verteidigung“ ([#62](https://github.com/vt-tom/dsa5-helpers/issues/62)): Die Chatkarte zeigt das Ergebnis auf einen Blick – links ein rundes Symbol (rotes Schwert bei einem Treffer, grüner Schild bei einer Abwehr), daneben groß „Treffer“ bzw. „Abgewehrt“, darunter wie bisher der Satz und der Verteidigungswurf.
- **[nur v14]** Hausregel „Passive Verteidigung“: Eine 1 auf dem Verteidigungs-W20 wehrt den Angriff immer ab, eine 20 nie – auch wenn V darüber oder darunter liegt.
- **[nur v14]** Smartphone: Die Talent-Vorschläge auf dem Titelblatt stehen jetzt untereinander wie die Favoriten – Namen werden nicht mehr mitten im Wort umgebrochen, Grund und Probe stehen in einer Zeile darunter. Die Knöpfe zum Ein-/Ausklappen und für mehr/weniger Vorschläge sind groß genug zum Antippen.
- **[nur v14]** Smartphone und Tablet: Fenster des Systems und der Module haben einen einheitlichen, fingergerechten Kopf statt der Desktop-Leiste. Große Fenster (Gegenstandsblätter, Journal, Changelog …) füllen den Bildschirm; kleine Fenster wie der Kraftspeicher-Ladedialog oder „Zone bearbeiten“ erscheinen als Blatt von unten, nur so hoch wie nötig. Geschlossen wird jetzt überall gleich mit „✕“ oben rechts – auch der Heldenbogen auf dem Smartphone (vorher „‹“ links). Eingabefelder darin sind größer, das Menü „⋮“ entfällt, wenn es nur „Fenster lösen“ enthielte.
- **[nur v14]** Smartphone und Tablet: Fenster werden immer hell dargestellt, auch wenn Foundry auf dunkel steht – das Pergament des DSA5-Systems ist nur hell lesbar. Das Thema des Heldenbogens bleibt wie eingestellt.
- **[nur v14]** Smartphone und Tablet: Im Kampftracker steht oben eine Karte „Am Zug“ mit Bild und Name, einem großen Knopf „Zug beenden“ (für die Spielleitung und den, der am Zug ist) und für die Spielleitung den Pfeilen zum vorigen/nächsten Zug; darunter steht, wer danach dran ist. Die Zug-Knöpfe unten im Tracker entfallen dafür, Runde zurück/vor und „Kampf beenden“ bleiben. Die übrigen Knöpfe im Tracker sind größer.
- **[nur v14]** Smartphone und Tablet: Die Probendialoge (Talent, Eigenschaft, Angriff, Parade, Ausweichen, Fernkampf, Zauber, Liturgie) sind neu aufgebaut, auf schlichtem Papier statt des gestreckten Pergaments. Oben stehen Zielwert und Ziel, der Modifikator mit großen −/+-Knöpfen, Grundmanöver bzw. Sonderfertigkeiten als Kacheln und die häufigen Felder wie Sicht oder Schwierigkeit; bei Zaubern zusätzlich Dauer, Kosten und Reichweite. Seltenes ist eingeklappt: „Umstände und Gegner“ (Ankreuzfelder als Chips), „Feinheiten“ (Eigenschaften, FW, QS) und der Würfelmodus. Eine Zahl an der Gruppe zeigt, wie viel darin verstellt ist; bei Zaubern und Liturgien steht über den Modifikationen, wie viele höchstens erlaubt sind (FW/4, mehr nimmt das System zurück). „Wurf“ steht breit unten, Routine, Vergleichsprobe und SL-Willkür darunter. Gewürfelt und gerechnet wird weiter vom System. Bei Talent-, Zauber- und Liturgieproben stehen oben neben dem FW die drei Eigenschaften, auf die gewürfelt wird, als Würfel mit ihrem Wert – wie im Heldenbogen; ein Modifikator unter „Feinheiten“ wird eingerechnet.
- **[nur v14]** Smartphone und Tablet: Ein Tipp auf die Kraftspeicher-Kugel an den AsP öffnet ein Blatt mit allen Kraftspeichern; jeder Speicher hat −/+ und einen Balken, jede Änderung wird sofort gespeichert. Das Rundmenü bleibt am Desktop. Im eingeklappten Kopf steht die Kraftspeicher-Kugel klein und kreisrund neben der AsP-Kugel statt halb darüber.
- **[nur v14]** Smartphone und Tablet: Ein Tipp auf eine Person oder einen Auftrag (Reiter Personen und Aufträge, [#67](https://github.com/vt-tom/dsa5-helpers/issues/67)) zeigt den Eintrag direkt als Blatt von unten – Bild, Name, Beschreibung, bei Aufträgen auch Zusammenfassung und Ziele – statt den großen Almanach zu öffnen. Die Spielleitung kann von dort in den Almanach wechseln, um zu bearbeiten.
- **[nur v14]** Smartphone und Tablet: Ein Tipp auf die LeP-, AsP- oder KaP-Kugel öffnet direkt darunter ein kleines Feld mit −/+, Eingabe und den Kurzwahlen −5, 0, voll und +5; jede Änderung wird sofort gespeichert. Ein Tipp daneben, Scrollen oder ein zweiter Tipp auf die Kugel schließt es. Vorher musste man die kleine Zahl in der Kugel antippen und eintippen.
- **[nur v14]** Smartphone und Tablet: Ein Tipp auf eine Talent-, Zauber- oder Liturgiezeile in den Reitern und auf eine Favoriten- oder Vorschlagskarte würfelt die Probe. Langes Drücken öffnet stattdessen das Blatt des Eintrags. Am Tablet öffnet zusätzlich ein Tipp auf den Namen das Blatt; auf dem Smartphone würfelt auch der Name.

### Behoben

- **[v13/v14]** Behälter ([#72](https://github.com/vt-tom/dsa5-helpers/issues/72)): Aus dem geöffneten Behälterfenster ließ sich ein Gegenstand nicht herausziehen – nur Rechtsklick nahm ihn heraus. Jetzt lässt er sich auf einen anderen Behälter im Bogen, in ein anderes Behälterfenster oder ins Inventar ziehen. Ein Klick öffnet den Gegenstand wie bisher, erst nach dem Loslassen, damit das Ziehen nicht abgefangen wird.
- **[nur v14]** Smartphone und Tablet: Im Kampftracker waren Namen, Initiative, Runde und die Symbolknöpfe hell auf dem hellen Pergament kaum lesbar. Sie stehen jetzt in dunkler Schrift.
- **[nur v14]** Probendialog Fernkampf mit der Hausregel Grundmanöver „Zielen“: Beim Würfeln erschien „Cannot read properties of null (reading 'disabled')“ und der Wurf brach ab, weil der ausgeblendete Zielen-Knopf des Systems ganz entfernt wurde. Er wird jetzt nur noch versteckt.
- **[v13/v14]** Kraftspeicher-Ladedialog: War er schon offen und wurde erneut aufgerufen (z. B. über das Rundmenü), erschien „Der Kraftspeicherdialog konnte nicht geöffnet werden“. Der offene Dialog kommt jetzt einfach nach vorn.
- **[v13/v14]** Modul-Reiter der DSA-Leiste (seit 0.6.2): Die Knöpfe rechts (Einstellungen, Hausregelbuch, Würfelstatistik) waren riesig und abgeschnitten, weil die Leiste ihre eigene Slot-Größe und Symbolgröße darüberlegte. Sie stehen jetzt wieder als kleine Symbolknöpfe untereinander; auch die Kacheln links behalten ihre Größe.
- **[nur v14]** Smartphone und Tablet: Die Pause-Anzeige („Spiel pausiert“) lag über der Kopfleiste offener Panels (Journal, Chat, Kampf). Auf dem Smartphone ist sie bei offenem Panel ausgeblendet, auf dem Tablet steht sie über der Szene links neben dem Panel.

## [0.6.2] — 2026-10-28

### Neu

- **[v13/v14]** Talent-Vorschläge auf dem Titelblatt (Idee und Umsetzung: Lyynix): Über den Favoriten schlägt der Bogen Talente vor, die gerade wahrscheinlich gebraucht werden – oft gewürfelte, kürzlich gesteigerte, im Chat erwähnte, im Kampf nützliche und solche, in denen der Held der Beste der Gruppe ist. Favoriten erscheinen dort nicht doppelt, ein Klick auf den Würfel würfelt, der Stern macht das Talent zum Favoriten.
  - Fordert die Spielleitung eine Probe an, steht sie ganz vorn und lässt sich direkt beantworten (nur v14; unter v13 ein normaler Talentwurf).
  - Der Bereich lässt sich einklappen; die Anzahl (2–12, Standard 6) stellt jeder Spieler je Held mit − / + ein. In den Moduleinstellungen lässt sich die Grundanzahl festlegen oder die Vorschläge ganz ausschalten.
- **[nur v14]** Kraftspeicher am AsP-Vorrat ([#50](https://github.com/vt-tom/dsa5-helpers/issues/50)): Eine kleine Kugel neben den AsP zeigt die Summe aller Kraftspeicher. Überfahren, Anklicken oder Pfeil nach unten fächert die einzelnen Speicher kreisförmig auf (fünf je Seite, bei mehr wird geblättert); ein Klick öffnet den Ladedialog des Systems. Die eigenen AsP bleiben davon getrennt. Erscheint nur, wenn der Held Kraftspeicher besitzt.
- **[nur v14]** Lebensenergiezonen im Zonenkreuz ([#47](https://github.com/vt-tom/dsa5-helpers/issues/47)): Mit der Zonenregel von Rüstkammer II zeigt Kampf › Körper je Zone einen LeP-Balken, den Widerstands-Malus und ob die Zone ausgefallen ist, auf dem Smartphone als Liste. Rüstung und Zonenenergie haben getrennte Knöpfe; bearbeitet wird im Dialog von Rüstkammer II, der auch Schaden, Heilung und Ausfall verwaltet. Beobachter sehen die Werte nur.
- **[nur v14]** Neue Hausregel „Passive Verteidigung“ ([#56](https://github.com/vt-tom/dsa5-helpers/issues/56)): Akteure können automatisch verteidigen, ohne Reaktionsdialog. Gelingt die Attacke auf ein markiertes Ziel (Nah- oder Fernkampf), würfelt das Modul offen einen W20 gegen dessen Verteidigung – abgewehrt bei W20 ≤ V, also genauso oft wie mit einer normalen Parade.
  - Je Akteur einstellbar: im Heldenbogen unter Kampf › Körper, bei NSC und Kreaturen im Menü ⋮ des Systembogens, für den gewählten Token auch im Modul-Reiter der DSA-Leiste (zeigt die aktuelle Wahl). Zur Wahl stehen „Selbst würfeln“, „Automatisch: beste Verteidigung“ oder eine bestimmte Waffe, ein Schild oder Ausweichen. Ohne Wahl würfeln Spielercharaktere selbst, NSC und Kreaturen verteidigen automatisch.
  - Zustände, weitere Verteidigungen in der Runde, Finte und Ähnliches sind eingerechnet; eine 1 im Angriff halbiert die Verteidigung. Gegen Fernkampf zählen nur Ausweichen und Schild. Krit, Patzer und Schips der Attacke gelten wie gewohnt, ein Schip würfelt auch die Verteidigung neu.
  - Spieler sehen „trifft“ oder „wehrt ab“ und den Verteidigungswurf; die Spielleitung kann die Rechnung an der Chatkarte aufklappen.
- **[v13/v14]** Modul-Reiter in der DSA-Leiste neu gestaltet: links die Hausregel-Aktionen des gewählten Tokens als Kacheln mit kurzem Namen – aktive Zustände leuchten golden, Zähler stehen direkt auf der Kachel –, rechts eine schmale Spalte mit Einstellungen, Hausregelbuch und Würfelstatistik. Alles passt ohne Bildlauf in die Leiste; der volle Name steht im Tooltip.
- **[v13/v14]** Kampf › Körper: Sind mehr als zwei Waffen angelegt, ohne einer Hand zugeordnet zu sein (z. B. Nahkampf- und Fernkampfwaffe aus älteren Helden), stehen die übrigen jetzt unter „Ebenfalls angelegt“ statt unauffällig unter „Weitere Waffen“ – würfelbar wie bisher, mit Knopf „In die Hand“ für die Handwahl des Systems.
- **[nur v13]** Testausgabe für Foundry v13 (DSA5 7.5.1, nur Desktop, [#51](https://github.com/vt-tom/dsa5-helpers/issues/51)): Der Heldenbogen läuft mit den Funktionen, die DSA5 7.5.1 mitbringt, einschließlich Reittier im Kampf-Reiter, Munitionswahl und magischer Traditionsartefakte. Nicht enthalten sind die Mobil-Oberfläche, der neue Gefährten-Reiter, Aufträge, Zeremonialgegenstände sowie die Hausregeln „Helfen“ und Grundmanöver, weil das ältere System die nötigen Grundlagen nicht hat. Die Wundeinschätzung würfelt dort als private Probe. Installation über den eigenen v13-Beta-Kanal (Manifest-URL im README).

## [0.6.1] — 2026-10-21

### Neu

- **[v13/v14]** Drei Modi im Heldenbogen: Spielen, Steigern, Bearbeiten ([#34](https://github.com/vt-tom/dsa5-helpers/issues/34)). Das Schloss in der Titelleiste öffnet eine Auswahl und zeigt den aktuellen Modus (Schloss, Pfeil nach oben, Stift).
  - **Spielen:** würfeln, LeP, Zustände und Statuseffekte, Anzahl von Gegenständen – sonst ändert sich nichts.
  - **Steigern:** alle +/−-Knöpfe, die AP kosten oder erstatten (Eigenschaften, LeP/AsP/KaP-Zukauf, Talente, Kampftechniken, Zauber, Liturgien), dazu Neues lernen (Ziehen aus dem Kompendium) und Entfernen mit AP-Erstattung. Werte direkt eintippen geht hier nicht.
  - **Bearbeiten:** zusätzlich alle Werte direkt ändern, ohne die AP zu berühren, und Gegenstände anlegen oder löschen.
  - Neue Welt-Einstellung „Spieler: Werte ohne AP ändern (Bearbeiten-Modus)“ (Standard an): ausgeschaltet können Spieler nur spielen und steigern, die Spielleitung darf immer bearbeiten.
  - Löschen-Knöpfe an Vor-/Nachteilen, Zaubern und Liturgien heißen jetzt „Löschen (AP zurückerstatten)“.
  - Im Spielmodus lässt sich nichts Neues lernen; wer eine Sonderfertigkeit, einen Zauber o. Ä. hineinzieht, bekommt einen Hinweis.
- **[v13/v14: Wundeinschätzung; nur v14: Helfen]** Hausregeln auch im Standardbogen des Systems ([#44](https://github.com/vt-tom/dsa5-helpers/issues/44)): Ist eine Hausregel aktiv, gibt es sie jetzt auch in den Helden- und NSC-Bögen des DSA5-Systems – die Wundeinschätzung als Herz hinter „Heilkunde Wunden“, „Helfen“ als Schalter „Als Hilfe würfeln“ im Probendialog jeder Talentprobe (auch im Bogen von DSA5 Helpers und in der DSA-Leiste). Hilfe ist nie vergleichend; nach dem Wurf nennt der Chat die QS als Erleichterung. Schaltet die Spielleitung eine Regel um, aktualisieren sich offene Bögen sofort.
- **[nur v14]** Neue Hausregel „Grundmanöver“ von Paladose ([#45](https://github.com/vt-tom/dsa5-helpers/issues/45)): Jeder Held darf Angriff antäuschen, Gezielter Angriff/Schuss, Mächtiger Angriff, Vorstoß, Verteidigungshaltung und Zielen einsetzen; wie stark, hängt von einer Leiteigenschaft ab. Das Hausregelbuch enthält den vollständigen Regeltext (deutsch und englisch), die Spielleitung schaltet jedes Manöver einzeln zu.
  - Die Manöver stehen im Probendialog für Angriff, Parade und Ausweichen in einem eigenen Abschnitt „Grundmanöver“ rechts unter den Sonderfertigkeiten, nur mit erlaubten Waffen. Bedienung wie bei den Sonderfertigkeiten: Klick schaltet zur nächsten Stufe (danach wieder aus), Rechtsklick eine zurück; die Zeile zeigt die Wirkung, ein Hinweis nennt die Kombinationsregel. Die Liste der Situationsmodifikatoren bleibt dadurch übersichtlich. Das funktioniert in jedem Bogen.
  - Vorstoß merkt sich den Malus auf Parade und Ausweichen bis zum Ende der Kampfrunde. Verteidigungshaltung und Zielen schaltet man im Kampf-Reiter (neuer Block „Grundmanöver“), im Menü ⋮ des Systembogens oder im Reiter des Moduls in der DSA-Leiste; beides endet mit dem Kampf. Ist das Grundmanöver Zielen an, entfällt das Zielen des Systems.
  - Grundmanöver Stufe 3 ([#48](https://github.com/vt-tom/dsa5-helpers/issues/48)): **Schwachpunkte erkennen** – Gegner markieren, Knopf im Kampf-Reiter, im Menü ⋮ des Systembogens oder in der DSA-Leiste. Das Talent (Menschenkenntnis, Tierkunde oder Sphärenkunde) richtet sich nach der Art des Gegners; nach der Probe verteilt man die QS auf PA und TP. Die Boni sind danach im Probendialog angehakt: TP beim Angriff auf diesen Gegner, PA bei der Parade gegen ihn, bis Kampfende. „Mitteilen“ in der Chatkarte gibt sie allen Verbündeten; ab dann gelten sie für alle nur noch bis zum Ende der nächsten Kampfrunde. Gegen Dämonen, Geister und Elementare gibt es nur PA.
  - **Folgen gezielter Treffer:** Trifft ein gezielter Angriff, nennt die Ergebniskarte die Folge passend zu den SP (z. B. „Kopf, 11 SP: 2 Stufen Betäubung“, Hals ab 8 SP tödlich) samt Widerstandsprobe. Knöpfe setzen den Zustand am Ziel, beim Torso würfelt ein Knopf die zusätzlichen 1W3+1 SP.
  - Ist ein Grundmanöver an, blendet der Probendialog die gleichwertige Sonderfertigkeit des Systems aus (Finte, Wuchtschlag, Vorstoß, Verteidigungshaltung), damit nichts doppelt zählt.
  - In englischen Welten heißen TP in den Grundmanövern jetzt DP wie im System.
  - Die lange Buchseite der Grundmanöver hat oben eine Sprungleiste (Im Modul, Aktionen im Kampf, jedes Manöver); sie bleibt beim Scrollen sichtbar, ein Klick springt zum Abschnitt.
- **[v13/v14: Personen; nur v14: Aufträge]** Neue Reiter „Aufträge“ und „Personen“ ([#39](https://github.com/vt-tom/dsa5-helpers/issues/39)): Der Heldenbogen zeigt die freigegebenen Aufträge aus dem Almanach (nach Haupt-, Neben- und persönlichen Aufträgen, Abgeschlossene zugeklappt) sowie Dramatis Personae und Bestiarium als gleich große Kacheln mit Bild und nur dem Nötigsten: beim Auftrag Titel und Stand der Ziele, bei Personen Name und Untertitel. Ein Klick öffnet den Eintrag im Almanach des Systems, dort stehen Details und Notizen. Unter v13 öffnen Personen über den älteren CalendarPicker; die neue DSA8-Eintragsnavigation gibt es dort nicht. Die Reiter erscheinen nur, wenn im Almanach Journale aktiviert sind und der Bereich für Spieler freigegeben ist; die Spielleitung kann jeden Reiter im Untermenü „Heldenbogen einrichten“ abschalten.
- **[v13/v14; Helfen/Grundmanöver nur v14]** Eigener Reiter in der DSA-Leiste (unten Mitte): Das Feder-Symbol öffnet die Schnellzugriffe des Moduls als beschriftete Chips. Oben die Moduleinstellungen (öffnen direkt auf der Seite von DSA5 Helpers), das Hausregelbuch und – wenn aktiviert – die Würfelstatistik; darunter die aktiven Hausregeln für den gewählten Token: Helfen, Wundeinschätzung, Verteidigungshaltung (rot umrandet, solange aktiv) und Zielen (mit Stand, z. B. 1/3).
- **[v13/v14]** Bannerbild ohne Foundry-Dateibrowser ([#46](https://github.com/vt-tom/dsa5-helpers/issues/46)): Die Spielleitung legt in den Moduleinstellungen einen Standardordner für Bannerbilder fest. Spieler wählen dann ein Bild von ihrem eigenen Rechner; es wird verkleinert, über die angemeldete Spielleitung in diesen Ordner hochgeladen und als Bannerbild gesetzt – ganz ohne Rechte auf den Dateibrowser. Fehlt der Ordner oder ist keine Spielleitung angemeldet, gibt es einen Hinweis. Wer den Dateibrowser öffnen darf (Spielleitung, Spieler mit diesem Recht), wählt zwischen „Vom Computer hochladen“ und „Foundry-Dateibrowser“.

### Geändert

- **[v13/v14; Aufträge nur v14]** Moduleinstellungen aufgeräumt: Das Changelog steht ganz oben. Standard-Bogen, Bearbeiten-Modus für Spieler, die Reiter Aufträge/Personen und Ordner für Bannerbilder liegen gesammelt im neuen Untermenü „Heldenbogen einrichten“ (nur Spielleitung).
- **[nur v14]** Gefährten: Im Bearbeiten-Modus hat jede Begleiter-Karte einen Knopf „Entfernen“ (mit Rückfrage); bisher ging das nur über das Menü ⋮.
- **[v13/v14]** Kampf › Körper: Die Rüstung steht jetzt mittig zwischen den Händen über der Figur statt in einer eigenen Zeile darunter, der Bogen wird dadurch kürzer ([#36](https://github.com/vt-tom/dsa5-helpers/issues/36)). Ein Wappenschild zeigt das Bild der Hauptrüstung mit Rüstungsschutz (samt Zauber-/Liturgieschutz) und Belastung, darunter ihren Namen. Trägt der Held mehrere Teile, stehen die übrigen klein darunter. Hauptrüstung ist das Teil mit dem höchsten RS; im Bearbeiten-Modus macht ein Klick auf ein anderes Teil es zur Hauptrüstung. In schmalen Fenstern (z. B. Tablet mit Chat daneben) zieht die Rüstung in eine freie oder von einer beidhändigen Waffe belegte Hand; sind beide Hände belegt, bleibt ein kleineres Schild in der Mitte, die weiteren Teile dann als Bildchen mit RS (Name beim Überfahren).
- **[nur v14]** Mit der Trefferzonen-Regel (Kompendium 1 und Rüstkammer 2, beide Einstellungen aktiv) zeigt der Körper-Reiter stattdessen ein Zonenkreuz: Kopf, Torso, beide Arme und Beine mit dem Rüstungsschutz je Zone, wie Rüstkammer 2 ihn berechnet. Die Waffenkarten werden dann etwas kompakter, im sehr schmalen Fenster stehen die Zonen als Kacheln mit Rüstungsteil unter den Händen.
- **[v13/v14]** Waffenkarte aufgeräumt: Name, Favoriten-Stern und Anwendungswürfel stehen in einer Zeile, darunter Kampftechnik · KtW · Reichweite. Daneben das Bild, AT und PA gleich breit nebeneinander, darunter der Schadenswurf über die volle Breite; Nachladen, Zielen, Magazin, Munition und „Beidhändig führen“ unten als gleich hohe Knöpfe. Der Schadenswurf vergrößert sich beim Überfahren nicht mehr stärker als AT/PA.
- **[v13/v14]** Bessere Lesbarkeit im Körper-Reiter: keine Beschriftung mehr kleiner als 13 px, kräftigere Farben für Nebentexte, Figur und Wasserzeichen im Hintergrund dezenter.

## [0.6.0] — 2026-10-20

### Neu

- **[nur v14]** Hybrides Spiel (Beta, [#43](https://github.com/vt-tom/dsa5-helpers/issues/43)): Mit der Welt-Einstellung „Hybrides Spiel (Tablet/Smartphone)“ (nur Spielleitung, Standard aus) bekommen Tablets und Smartphones eine eigene Oberfläche. Welche, wählt jedes Gerät automatisch: Smartphone, Tablet oder – an Rechnern mit Maus – die normale Foundry-Oberfläche. Ändern lässt sich das im Konto-Menü (Kreis oben rechts) oder in den Moduleinstellungen; hilft gar nichts mehr, `?dsa5h-ui=foundry` an die Adresse hängen.
- **[nur v14]** Konto-Menü der Mobil-Oberfläche: Oberfläche wählen, Spielfeld auf diesem Gerät an/aus (spart Akku), Hell/Dunkel, Foundry-Einstellungen, zur vollständigen Foundry-Oberfläche, Abmelden.
- **[nur v14]** In dieser Oberfläche ist oben die Szene: mit einem Finger verschieben, mit zwei Fingern zoomen, lange drücken pingt, den eigenen Token lange drücken und dann ziehen bewegt ihn (rastet ein, Wände gelten). Kurz antippen wählt wie ein Mausklick (Token, Türen) und zeigt den Namen. Knöpfe: auf den eigenen Helden zentrieren, Spielfeld vergrößern.
- **[nur v14]** Darunter die eigenen Helden mit LeP/AsP/KaP (Spielleitung: alle Helden der Gruppe mit Spielern und Online-Punkt); Antippen öffnet den Bogen bildschirmfüllend. Unten links Journal, unten rechts Chat mit Zähler für ungelesene Nachrichten; neue Nachrichten erscheinen kurz als Sprechblase darüber.
- **[nur v14]** Chat-Nachrichten: lange drücken oder ⋮ öffnet das Kontextmenü des Systems als Blatt von unten, z. B. „Schip verwenden“ oder „Schaden anwenden“. Ebenso öffnet langes Drücken auf einen Akteur im Akteure-Panel dessen Kontextmenü. Fenster und Dialoge erscheinen bildschirmfüllend.
- **[nur v14]** Spielleitung: „Probe anfordern“ an der Heldenkarte öffnet die Probenanfrage des Systems. Unter den Szenen-Knöpfen pausiert ▶ das Spiel für alle, ein eigener schwebender Knopf „Akteure“ öffnet das Akteur-Verzeichnis.
- **[nur v14]** Kampf: Unter der Kopfleiste stehen die Kampfreihenfolge, „Du bist dran!“ und „Initiative würfeln“; Antippen öffnet den Kampf-Tracker. Fremde Token antippen zeigt den Namen und „Ziel“ zum Markieren.
- **[nur v14]** Heldenbogen auf dem Smartphone: Reiterleiste unten (wischbar), Bogen-Menü über „⋮“ oben rechts, der Kopf klappt beim Scrollen zusammen, das Titelblatt ist einspaltig. Probendialoge erscheinen als Blatt von unten, eine Talent- oder Zauberzeile antippen würfelt. Kampf zeigt Waffen als Karten statt der Figur, Zauber und Liturgien haben Kosten, Dauer und Reichweite in einer Unterzeile, Status beginnt mit Schmerz, Belastung und Traglast, LeP/AsP/KaP/Schips lassen sich mit großen −/+-Knöpfen ändern, die Ausrüstung lässt sich über Kategorie-Chips filtern. Auf dem Tablet steht die Reiterleiste rechts im Fenster; im Querformat lassen sich Bogen und Chat nebeneinander anzeigen (Chat-Knopf in der Reiterleiste).
- **[nur v14]** Chat und Journal im Modul-Design: Nachrichten als Karten mit Porträt, Probenkarten mit großen Würfeln, Ergebnisband und QS-Rauten. Unter dem Chat Chips für die Sichtbarkeit (Öffentlich, Als Held, Privat · SL, Verdeckt, Nur ich) und für Empfänger zum Flüstern, Würfel-Schnellknöpfe (1W20, 3W20, 1W6, 2W6 und ein freier Wurf), ➤ zum Senden und „Aa“ für die Formatleiste. Journal-Einträge zeigen eine Seite auf einmal; auf dem Tablet stehen die Seiten links, auf dem Smartphone blättert eine Leiste unten (‹ › und „Seite x von y ▾“ für die Seitenliste).

- **[v13/v14]** Status › Zustände: „Zustand hinzufügen“ hat jetzt ein Suchfeld. Es filtert die Zustände beim Tippen, Enter fügt den einzigen Treffer hinzu, Escape leert die Suche bzw. schließt die Auswahl ([#37](https://github.com/vt-tom/dsa5-helpers/issues/37)).

### Geändert

- **[v13/v14]** Neuer Kopf im Heldenbogen ([#41](https://github.com/vt-tom/dsa5-helpers/issues/41)): Oben ein Bannerstreifen mit Name und Schicksalspunkten. Im Bearbeiten-Modus lässt sich je Held ein eigenes Bannerbild wählen oder wieder entfernen, ohne Bild bleibt der Kopf dunkel. Das Porträt hat eine kräftige Goldfassung und lässt sich im Bearbeiten-Modus zwischen eckig und rund umschalten; darunter zeigt ein rotes Band den AP-Wert und die freien AP. Spezies, Kultur und Profession stehen als schlichte Zeile in Großbuchstaben unter dem Namen. LeP, AsP und KaP sind jetzt Kugeln, deren Füllstand den Verlust zeigt – der aktuelle Wert lässt sich weiterhin direkt in der Kugel ändern. Auf dem Titelblatt stehen Porträt, AP-Band und Kugeln in der linken Leiste.
- **[nur v14]** Der neue Kopf auch auf dem Smartphone ([#42](https://github.com/vt-tom/dsa5-helpers/issues/42)): ein schmaleres Banner mit „‹“ und „⋮“, das Porträt-Medaillon links neben Name, Schicksalspunkten und Identität, darunter die Kugeln über die volle Breite. Beim Scrollen klappt der Kopf zu einer Zeile mit kleinem Porträt, Name und kleinen Kugeln zusammen. Die Knöpfe fürs Bannerbild liegen im Bearbeiten-Modus neben „⋮“. Das Tablet nutzt den Kopf der Desktop-Ansicht.
- **[v13/v14]** Neue Waffenkarte im Kampf-Reiter › Körper ([#40](https://github.com/vt-tom/dsa5-helpers/issues/40)): Jede Waffe in der Hand steht auf einer eigenen Karte mit einem Wimpel für die Hand, dem Namen groß obenauf, dem Waffenbild frei auf einem Lichtschein und der Waffe als blassem Wasserzeichen dahinter. Daneben stehen Kampftechnik und Reichweite, darunter AT/PA bzw. FK als Knöpfe und der Schadenswurf. Die Waffe wechselt man über ⇄ oben rechts, ausgerüstete Waffen lassen sich jetzt auch hier als Favorit markieren. Beide Hände sind gleich groß, auch eine freie oder von einer beidhändigen Waffe belegte Hand.
- **[v13/v14]** Porträts ohne Hintergrund (freigestellte Figuren) haben im Kopf und auf dem Titelblatt einen dezenten goldenen Schein entlang der Umrisse und heben sich so besser vom Rahmen ab, im hellen wie im dunklen Thema ([#35](https://github.com/vt-tom/dsa5-helpers/issues/35)).
- **[v13/v14]** Magie und Religion: Sonderfertigkeiten, Patron, Zaubertricks und Segnungen stehen jetzt zweispaltig nebeneinander statt jeweils über die volle Breite; ein allein stehendes letztes Feld nimmt die ganze Zeile, in schmalen Fenstern und auf dem Smartphone bleibt es einspaltig ([#38](https://github.com/vt-tom/dsa5-helpers/issues/38)).

### Behoben

- **[v13/v14]** Kampf-Reiter: Eine Waffe, die in einem Behälter liegt (z. B. im Rucksack), ließ sich in die Hand wählen, die Hand blieb aber leer. Jetzt wird sie dabei aus dem Behälter genommen. Solange sie in einem Behälter liegt, zeigt unter „Weitere Waffen“ ein kleines Bild des Behälters das an (Name im Tooltip), in der Handauswahl steht „(in …)“ dahinter.
- **[v13/v14]** Titelblatt in schmalen Fenstern (unter etwa 560 px): Der Kopf steht oben wie auf den anderen Reitern, der Kasten „Statuseffekte | Persönliche Daten“ unter den Favoriten, statt dass die linke Leiste den Inhalt zusammendrückt.
- **[v13/v14]** Titelblatt › Persönliche Daten: Die Bezeichnungen (z. B. „Sozialstatus“) hatten einen dunklen Textschatten aus Foundry und waren schlecht lesbar.

## [0.5.1] — 2026-10-07

### Neu

- **[v13/v14]** Bogen wechseln mit einem Klick: In der Titelleiste jedes Heldenbogens (auch des Systembogens) sitzt ein Knopf ⇄. Er zeigt die verfügbaren Heldenbögen – den Systembogen als „Systemstandard“ –, ein Klick wechselt sofort, der neue Bogen öffnet sich an derselben Stelle. Fährt man mit der Maus über einen Eintrag, erscheint der Held an derselben Stelle schon im anderen Bogen (nur als Vorschau, nicht bedienbar); verlässt man das Menü, ist wieder der bisherige Bogen zu sehen. Bisher ging das nur über ⋮ → „Bogen konfigurieren“. Den Knopf sehen alle, denen der Held gehört; die Wahl gilt wie dort für alle Nutzer dieses Helden.

### Geändert

- **[nur v14]** Kompatibel mit DSA5 8.1.9: Sammelproben zeigen die im System einstellbare Ziel-QS (statt fest „/ 10“) und „unbegrenzt“, wenn keine Höchstzahl an Proben gesetzt ist – wie im Systembogen.

### Behoben

- **[v13/v14]** Titelblatt › Persönliche Daten: Der Sozialstatus erscheint wieder als Unfrei, Frei, Niederadel, Adel oder Hochadel statt als Zahl; ist keiner gewählt, fehlt die Zeile.

## [0.5.0] — 2026-10-05

### Neu

- **[v13/v14]** Hausregelbuch (unter v13 nur unterstützte Regeln, derzeit Wundeinschätzung): In den Moduleinstellungen gibt es jetzt „Hausregelbuch öffnen“. Die Liste zeigt alle Hausregeln mit Kurzbeschreibung; jede lässt sich im Buch lesen. Das Buch beginnt mit einem Inhaltsverzeichnis, jede Regel hat eine eigene Seite, geblättert wird über die Pfeile neben der Seite oder mit den Pfeiltasten. Ob eine Regel gilt, steht oben rechts auf ihrer Seite. Die Spielleitung schaltet Hausregeln für die Welt ein und aus (in der Liste und auf der Buchseite), Spieler sehen, was gilt. Für Makros: `game.modules.get('dsa5-helpers').api.openHouseRules()`.
- **[v13/v14]** Erste Hausregel „Wundeinschätzung“ (Idee und erste Umsetzung: Knigge – danke!): Ein Held mit Heilkunde Wunden schätzt per verdeckter Probe ein, wie schwer das markierte Ziel verletzt ist – je mehr QS, desto genauer, von „verletzt“ bis zu den ungefähren LeP. Bei aktiver Regel steht im Reiter Talente neben Heilkunde Wunden der Hinweis „Wundeinschätzung“ (und ein Herz-Knopf auf dem Titelblatt, wenn Heilkunde Wunden ein Favorit ist): Ohne markiertes Ziel erinnert er daran, eines zu wählen, sonst öffnet er den gewohnten Probendialog. Das Ergebnis kommt als Flüsternachricht, die Spielleitung erhält nur einen Hinweis. Neu einschätzen lässt sich erst, wenn sich die LeP des Ziels um ein Viertel geändert haben. Mit dem Modul „Token Note Hover“ erscheint die Einschätzung auch beim Darüberfahren.
- **[nur v14]** Zweite Hausregel „Helfen“ (Idee: VTTom): Im Kampf nutzt ein Held seine Aktion für eine passende Talentprobe, die übrig behaltenen QS erleichtern die nächste Probe eines Mitstreiters (z. B. Einschüchtern, um einen Gegner auf sich zu lenken). Bei aktiver Regel gibt es im Reiter Kampf bei den Schnellaktionen den Knopf „Helfen“: Talent wählen (mit Suche), im gewohnten Probendialog würfeln, die Erleichterung erscheint im Chat – ist ein Mitstreiter markiert, wird er genannt. Eintragen muss der Unterstützte die Erleichterung bei seiner nächsten Probe selbst.
- **[v13/v14]** Favoriten für Ausrüstung und Sonderfertigkeiten: Gegenstände im Reiter Ausrüstung und Sonderfertigkeiten (Eigenschaften, Kampf, Magie, Religion) haben jetzt einen Stern. Auf dem Titelblatt erscheinen sie in eigenen Gruppen: Ausrüstung mit Anzahl und „Verbrauchen“ bei Verbrauchsgegenständen wie Tränken (mit Rückfrage, wie im Kontextmenü des Systems), sonst mit dem Anwendungs-Würfel, falls vorhanden; Sonderfertigkeiten mit dem Anwendungs-Würfel ([#30](https://github.com/vt-tom/dsa5-helpers/issues/30)).
- **[v13/v14]** Titelblatt: Ein Klick auf den Namen eines Favoriten öffnet sein Fenster (z. B. den Regeltext einer Sonderfertigkeit) ([#30](https://github.com/vt-tom/dsa5-helpers/issues/30)).
- **[v13/v14]** Beim Reiterwechsel gleiten Porträt, Name, Schicksalspunkte, LeP/AsP/KaP und Eigenschaftswürfel an ihren neuen Platz, der übrige Inhalt blendet sanft ein. Mit der Systemeinstellung „Bewegung reduzieren“ entfällt die Animation ([#1](https://github.com/vt-tom/dsa5-helpers/issues/1)).

### Geändert

- **[v13/v14]** Titelblatt: Die Leiste links ist neu aufgeteilt. LeP, AsP und KaP sind flacher, Schicksalspunkte und Regeneration stehen in einer Zeile. Darunter liegt ein Kasten mit zwei Reitern: „Statuseffekte“ zeigt jetzt alle Zustände (statt höchstens vier), „Persönliche Daten“ die ausgefüllten Angaben aus den Notizen, mit einem Sprung zum Bearbeiten ([#27](https://github.com/vt-tom/dsa5-helpers/issues/27), [#31](https://github.com/vt-tom/dsa5-helpers/issues/31)).
- **[v13/v14]** Waffen-Favoriten erscheinen auf dem Titelblatt jetzt auch, wenn die Waffe gerade nicht in der Hand ist.
- **[v13/v14]** Auf Touch-Geräten (Tablet, Touch-Laptop im Tabletmodus) bleiben Hover-Effekte wie der Würfel-Zoom nach dem Antippen nicht mehr hängen. Am Desktop sieht der Bogen unverändert aus; die Stildatei wurde dafür neu gegliedert ([#7](https://github.com/vt-tom/dsa5-helpers/issues/7)).
- **[v13/v14]** Kampf › Körper: „Weitere Waffen“ zeigt jetzt alle Waffen des Helden, die gerade nicht in einer Hand sind – bisher fehlten dort die nicht ausgerüsteten, sodass die Liste meist leer blieb. Jede Waffe ist würfelbar und lässt sich über das Schild in die Hand nehmen (Rechtsklick: Hand wählen), wie im Reiter Ausrüstung.
- **[v13/v14]** Kampf › Körper: Eine Nahkampfwaffe in der Hand lässt sich jetzt direkt dort zwischen einhändiger und beidhändiger Führung umschalten („Beidhändig führen“ / „Einhändig führen“). Bei beidhändiger Führung wird die Waffe der Nebenhand abgelegt. Dolche und Fechtwaffen lassen sich wie im System nicht umschalten.

### Behoben

- **[v13/v14]** Nach einer Eingabe in einem Feld (z. B. unter Notizen › Persönliche Daten) bleibt der Fokus jetzt im nächsten Feld, sodass man mit der Tab-Taste durch die Felder wechseln kann – bisher sprang er auf die Reiterleiste.

## [0.4.0] — 2026-10-02

### Neu

- **[v13/v14]** Würfelstatistik: Die Spielleitung kann sie in den Moduleinstellungen einschalten (standardmäßig aus). Jeder Spieler wird dann beim Verbinden gefragt, ob seine Würfe ausgewertet werden dürfen; die Antwort lässt sich jederzeit in den Moduleinstellungen ändern. Gezählt wird nur, wie oft welche Augenzahl je Würfeltyp fällt, getrennt nach digitalen und echten Würfeln – keine einzelnen Würfe. Das Fenster „Würfelstatistik öffnen“ (Moduleinstellungen) zeigt eine Karte mit Balkendiagramm, Durchschnitt, Anteil der 1en und 20en und einer Einschätzung, ob die Verteilung statistisch auffällig ist; die Tabelle mit allen Augenzahlen lässt sich aufklappen. Spieler sehen ihre eigene Statistik, die Spielleitung die aller Spieler. Ausgewertet werden kann alles, ein einzelner Tag oder ein eigener Zeitraum; Tage, die älter als 12 Monate sind, werden zusammengefasst und zählen nur noch zur Gesamtstatistik. Die Spielleitung kann die Statistik einzelner oder aller Spieler löschen. Für Makros: `game.modules.get('dsa5-helpers').api.openDiceStats()` ([#28](https://github.com/vt-tom/dsa5-helpers/issues/28)).

### Geändert

- **[v13/v14]** Die Unterreiter in Kampf, Magie, Religion und Notizen funktionieren jetzt wie bei den Talenten: alle Abschnitte stehen untereinander, ein Klick auf einen Unterreiter springt dorthin, und beim Scrollen wandert die Markierung mit ([#32](https://github.com/vt-tom/dsa5-helpers/issues/32)).

- **[v13/v14]** Kampf › Körper: Die Hände stehen links und rechts neben der Figur (Haupthand links, Nebenhand rechts). Eine beidhändige Waffe steht auf einer Seite und lässt sich im Bearbeiten-Modus per „⇄“ auf die andere Seite verschieben. Ganz oben stehen die Schnellaktionen (Ausweichen, Waffenlos, Sturzschaden) und die Initiative. Die Rüstung steht als Kachelreihe unter der Figur, rechts daneben ein Schild mit Rüstungsschutz und Belastung; beim Darüberfahren schlüsselt es die Werte je Rüstungsteil auf, inklusive Schutz aus Zaubern und Liturgien ([#29](https://github.com/vt-tom/dsa5-helpers/issues/29)).
- **[v13/v14]** Kampf: Der Unterreiter „Übersicht“ entfällt, „Körper“ ersetzt ihn. Statt der Waffentabellen zeigt „Weitere Waffen“ kurz die getragenen Waffen, die gerade nicht in einer Hand sind, sowie Angriffe aus Eigenschaften (z. B. Biss) – jeweils würfelbar. Die Munition wird jetzt direkt an der Fernkampfhand gewählt ([#29](https://github.com/vt-tom/dsa5-helpers/issues/29)).

## [0.3.3] — 2026-10-01

### Neu

- **[v13/v14]** Im Reiter „Notizen“ haben die persönlichen Daten (Geschlecht, Alter, Größe, Heimat …) einen eigenen Unterreiter „Persönliche Daten“. Er steht an erster Stelle und ist beim Öffnen ausgewählt. Die Textreiter nutzen dadurch die volle Breite ([#26](https://github.com/vt-tom/dsa5-helpers/issues/26)).

### Behoben

- **[v13/v14]** Lange Heldennamen im Kopf des Bogens werden kleiner dargestellt, bis sie ganz in die Zeile passen, auch wenn das Fenster schmaler gezogen wird. Erst bei sehr langen Namen wird mit „…“ gekürzt, und der volle Name erscheint beim Darüberfahren ([#25](https://github.com/vt-tom/dsa5-helpers/issues/25)).

## [0.3.2] — 2026-10-01

### Neu

- **[v13/v14]** Zusammenarbeit mit dem Modul „Lyynix: DSA5 - Steigerungsplaner“: Shift-Klick auf „+“/„−“ (Bearbeiten-Modus) plant eine Steigerung, statt sie auszuführen; neben dem „+“ zeigt ein Zähler die geplanten Schritte, und ein eigener Reiter „Steigerungsplaner“ listet sie zum Anwenden oder Verwerfen. Der Reiter erscheint nur, wenn der Planer aktiv ist, und nur für Besitzer des Helden ([#17](https://github.com/vt-tom/dsa5-helpers/issues/17)).
- **[v13/v14]** Neuer Fensterrahmen im Stil des bisherigen (Holz mit Knotenband), aber nicht mehr verzerrt: die Ecken bleiben fest, das Band wiederholt sich statt gestreckt zu werden; oben ist es etwas breiter. Die Knöpfe der Titelleiste sitzen rechts in einer Plakette auf dem oberen Rahmen, und am ganzen oberen Rahmen lässt sich der Bogen wieder verschieben bzw. per Doppelklick minimieren ([#22](https://github.com/vt-tom/dsa5-helpers/issues/22)).
- **[v13/v14]** Der Reiter „Titelblatt“ hat ein eigenes Symbol (aufgeschlagenes Buch) statt des Auges, das dem der Eigenschaften glich ([#20](https://github.com/vt-tom/dsa5-helpers/issues/20)).
- **[nur v14]** Der Reiter „Gefährten“ lässt sich je Held ausblenden: Menü „⋮“ oben rechts am Bogen › „Reiter Gefährten ausblenden“ (dort auch wieder einblenden). Nur für Besitzer des Helden ([#21](https://github.com/vt-tom/dsa5-helpers/issues/21)).

### Behoben

- **[v13/v14]** Lange Professions-, Kultur- und Speziesnamen ragen nicht mehr aus dem Kopf des Bogens heraus, sondern werden mit „…“ gekürzt; der volle Name erscheint beim Darüberfahren ([#14](https://github.com/vt-tom/dsa5-helpers/issues/14)).
- **[nur v14: Gefährten; v13/v14: Rüstung anlegen]** Eine Kreatur, die im Reiter „Gefährten“ auf die Fläche „Favoriten zum Schnellauswählen hierher ziehen“ gezogen wird, wird jetzt als Beschwörungs-Favorit angelegt statt als Begleiter, Reittier oder Gestaltwandlung ([#15](https://github.com/vt-tom/dsa5-helpers/issues/15)). Wie im Systembogen wird außerdem Rüstung, die im Reiter „Kampf“ auf den Bogen gezogen wird, gleich angelegt.
- **[v13/v14]** Spaltenköpfe brechen nicht mehr mitten im Wort um: „Aktionsdauer“ bei Zaubern/Liturgien, „Encumbrance“ (englisch) bei den Talenten sowie „Aktuell“ (englisch auch „Advance“) der Grundwerte im Bearbeiten-Modus ([#16](https://github.com/vt-tom/dsa5-helpers/issues/16)).
- **[v13/v14]** Das Traditions-Badge in den Reitern Magie und Religion zeigt jetzt Name und Symbol auch dann, wenn die Tradition nur als Sonderfertigkeit hinzugefügt wurde (z. B. „Tradition (Hesindekirche)“ → „Hesindekirche“) – wie im Systembogen hat die Sonderfertigkeit Vorrang vor dem Textfeld ([#23](https://github.com/vt-tom/dsa5-helpers/issues/23)).
- **[v13/v14]** Der Rahmen um das Porträt sieht im dunklen Thema wieder aus wie im hellen (dunkle Linie mit feinem Goldsaum) statt einer dicken hellen Linie ([#19](https://github.com/vt-tom/dsa5-helpers/issues/19)).

## [0.3.1] — 2026-09-30

### Neu

- **[v13/v14]** Doppelklick auf eine freie Stelle im dunklen Kopf minimiert den Bogen wie im Systembogen; minimiert zeigt er eine Leiste mit dem Heldennamen, per Doppelklick darauf klappt er wieder auf.

### Behoben

- **[v13/v14]** Ein Bogen, der geschlossen und wieder geöffnet wurde, ließ sich bis zum Neuladen (F5) nicht mehr am Kopf verschieben; ebenso fielen dann Hand-Auswahl im Reiter „Körper“, das Schließen des Zauberdialogs und das Merken der Scrollposition aus.

## [0.3.0] — 2026-09-30

### Neu

- **[v13/v14]** Nach einem Update (und nach der Erstinstallation) zeigt Foundry einmal je Nutzer, was sich geändert hat – auch Spielern ([#11](https://github.com/vt-tom/dsa5-helpers/issues/11)).
- **[v13/v14]** Der Changelog ist jederzeit unter *Einstellungen › Moduleinstellungen › DSA5 Helpers* aufrufbar; jede Version ist einzeln aufklappbar und über eine Versionsleiste oben direkt erreichbar ([#12](https://github.com/vt-tom/dsa5-helpers/issues/12)).
- **[v13/v14]** Neue Einstellung für die Spielleitung: „Standard-Bogen für Helden“ macht den Bogen zum Standard für alle Helden; ein am Helden ausdrücklich gewählter Bogen bleibt ([#13](https://github.com/vt-tom/dsa5-helpers/issues/13)).
- **[v13/v14]** Hat ein Held noch keine Spezies und ist der Charakterbauer installiert, steht im Kopf wie im Systembogen der Knopf „Heldenerschaffung“ ([#10](https://github.com/vt-tom/dsa5-helpers/issues/10)); nach dem Abschließen öffnet sich wieder der zuvor gewählte Bogen statt des Systembogens.

### Behoben

- **[nur v14]** Patrone werden im Reiter „Magie“ wieder angezeigt – DSA5 8.1.8 führt sie nicht mehr unter den magischen Sonderfertigkeiten.

### Kompatibilität

- **[nur v14]** Geprüft mit DSA5 8.1.8.

## [0.2.0] — 2026-09-30

### Neu

- **[v13/v14]** Fernkampfwaffen zeigen den Zielen-Fortschritt („Zielen 1/2“ bzw. „Gezielt“), sobald über den Knopf „Zielen“ im Probendialog gezielt wurde ([#8](https://github.com/vt-tom/dsa5-helpers/issues/8)).
- **[v13/v14]** Grüner Würfelknopf für Anwendungseffekte bei Waffen, Rüstung (auch im Reiter „Körper“), Vor-/Nachteilen, Sonderfertigkeiten, Traditionsgegenständen und in der Ausrüstung ([#9](https://github.com/vt-tom/dsa5-helpers/issues/9)).
- **[v13/v14]** Talente › Sammelproben: jedes Talent mit seinen drei Probenwürfeln und dem Fertigkeitswert, wie in der Talentliste.
- **[v13/v14]** Kampf: unter jeder Waffe steht ihre Kampftechnik mit Kampftechnikwert; ein Klick springt zur Kampftechnik im Unterreiter „Kampftechniken“ (Übersicht und Körper).
- **[v13/v14]** Kampf › Körper: Fernkampfwaffen in der Hand zeigen Nachladen und Zielen nebeneinander sowie das Magazin direkt unter dem Schadensknopf.
- **[v13/v14]** Eigenschaften › Grundwerte: Ausweichen und Initiative, im Bearbeiten-Modus zusätzlich Initiativewürfel und Initiative-Mod.; bei allen Grundwerten zeigt der Name beim Überfahren die Berechnungsformel des Systems.

### Geändert

- **[nur v14]** Getestet mit Foundry VTT 14.368.
- **[v13/v14]** Talente: die Liste zeigt immer alle Gruppen untereinander, die Sammelproben als letzten Abschnitt; die Gruppen-Reiter springen an die Stelle, die Markierung wandert beim Scrollen mit. Suche und „Nur gesteigerte“ bleiben beim Scrollen oben stehen.
- **[v13/v14]** Kampf › Körper: Rüstung und Waffen stehen auf gleicher Höhe (Titel und Kacheln oben bündig).
- **[v13/v14]** Kampf › Körper: eine freie Nebenhand steht nur noch als kleine „+“-Kachel unter der Haupthand (beide rechtsbündig, wie bei beidhändiger Führung); ein Klick darauf wählt die Waffe.
- **[v13/v14]** Kampf › Kampftechniken: die Leiteigenschaft steht klein unter dem Namen statt in einer eigenen Spalte.
- **[v13/v14]** Ausrüstung: Name und Füllstand der Behältnisse in größerer Schrift.

### Behoben

- **[v13/v14]** Kampf › Körper: eine Zauber- oder Liturgieprobe aus dem Dialog öffnet das Probenfenster nicht mehr dahinter – der Dialog schließt sich beim Würfeln.
- **[v13/v14]** Eigenschaften, Bearbeiten-Modus: die −/+-Knöpfe hinter „Karmaenergie“ rutschen nicht mehr in die nächste Zeile.
- **[v13/v14]** Kampf › Kampftechniken: lange Namen laufen nicht mehr in die Nachbarspalte.
- **[v13/v14]** Kampf › Kampftechniken: der Fertigkeitswert ist im Bearbeiten-Modus wieder sichtbar.

## [0.1.0] — 2026-09-30

Erste Version, installierbar über die Manifest-URL.

- **[v13/v14]** Alternativer Heldenbogen „DSA5 Helfer-Heldenbogen“ für Spielercharaktere, zusätzlich zum Systembogen wählbar.
- **[v13/v14; Gefährten nur v14]** Zehn Reiter: Titelblatt, Eigenschaften, Talente, Kampf (Übersicht, Körper, Kampftechniken), Magie, Religion,
  Ausrüstung, Status, Notizen, Gefährten. Unter v13 entfällt der Gefährten-Reiter; das vorhandene DSA7-Reittier bleibt im Kampf-Reiter verfügbar.
- **[v13/v14]** Spiel- und Bearbeiten-Modus, Favoriten (Stern) auf dem Titelblatt.
- **[v13/v14]** Magie/Religion nur bei passender Fähigkeit sichtbar.
- **[v13/v14]** Deutsch und Englisch.

[8.2.0]: https://github.com/vt-tom/dsa5-helpers/compare/v8.1.2...main
[8.1.2]: https://github.com/vt-tom/dsa5-helpers/compare/v8.1.1...v8.1.2
[8.1.1]: https://github.com/vt-tom/dsa5-helpers/compare/v8.1.0...v8.1.1
[8.0.3]: https://github.com/vt-tom/dsa5-helpers/compare/v8.0.2...v8.0.3
[8.1.0]: https://github.com/vt-tom/dsa5-helpers/compare/v8.0.2...v8.1.0
[8.0.2]: https://github.com/vt-tom/dsa5-helpers/compare/v8.0.1...v8.0.2
[8.0.1]: https://github.com/vt-tom/dsa5-helpers/compare/v8.0.0...v8.0.1
[8.0.0]: https://github.com/vt-tom/dsa5-helpers/compare/v0.6.3...v8.0.0
[7.0.0]: https://github.com/vt-tom/dsa5-helpers/compare/v13-0.6.3...v7.0.0
[0.6.3]: https://github.com/vt-tom/dsa5-helpers/compare/v0.6.2...v0.6.3
[0.6.2]: https://github.com/vt-tom/dsa5-helpers/compare/v0.6.1...v0.6.2
[0.6.1]: https://github.com/vt-tom/dsa5-helpers/compare/v0.6.0...v0.6.1
[0.6.0]: https://github.com/vt-tom/dsa5-helpers/compare/v0.5.1...v0.6.0
[0.5.1]: https://github.com/vt-tom/dsa5-helpers/compare/v0.5.0...v0.5.1
[0.5.0]: https://github.com/vt-tom/dsa5-helpers/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/vt-tom/dsa5-helpers/compare/v0.3.3...v0.4.0
[0.3.3]: https://github.com/vt-tom/dsa5-helpers/compare/v0.3.2...v0.3.3
[0.3.2]: https://github.com/vt-tom/dsa5-helpers/compare/v0.3.1...v0.3.2
[0.3.1]: https://github.com/vt-tom/dsa5-helpers/compare/v0.3.0...v0.3.1
[0.3.0]: https://github.com/vt-tom/dsa5-helpers/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/vt-tom/dsa5-helpers/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/vt-tom/dsa5-helpers/releases/tag/v0.1.0
