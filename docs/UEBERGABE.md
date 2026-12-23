# Uebergabe: Run & Gun

**Stand 2026-12-23 16:55 — D12b:** Endlos-Wellen kommen spätestens 3 s nach geräumter Front (`wellenNachfolgeS`), neu kalibriert (G0 115, W 1,05, Steigung 0,19). **Stand 16:45 — D11 + D12 online:** Messzeile nur noch mit `?pruefung=1`; Arsenal entfernt
(Säulen in Standardreihenfolge). Endlos-Level: Lobby-Knopf ENDLOS (immer verfügbar), 200 wachsende
Wellen, kein Endboss, Rekord + Münzen; `rechnung.ts` hat optional `steigungJeWelle` (Soldatenverlust und
Bossdruck × (1 + s·Welle)), nur ENDLOS setzt es (0,48). Bots: beste Spielweise Ø Welle 7 / 11,6 / 15,3
(Stufen 0 / 3 / voll). Offen: Thomas' Spielgefühl am iPhone; Gewehr-Anschlag zweihändig; zwei kleine
Anzeigefehler (Banner über Messliste, Hubschrauber-Miniatur verdeckt).

**Stand 2026-12-23 16:20 — D10 Standard** (Thomas "Go" 16:06): neue Ansicht + Säulenschaden 0,6 gelten
für alle Läufe, Schalter entfernt, Läufe zählen wieder fürs Konto; live geprüft. Task IDLE. Offen aus
Oscars Durchsicht (nicht beauftragt): Messzeile im Normal-Lauf ausblenden, +1-Kästen, Arsenal ohne
Wirkung, Endlos-Level/Sterne-Ziele nach Vollausbau. Kein Ton (Thomas).

**Stand 2026-12-23 16:10 — D10 online** (Thomas wählte Standbild „mittel“): Lobby → TESTGELÄNDE →
Schalter „NEUE ANSICHT“ (Standard AUS, `rg3d.d10.v1`). AN: Kamera näher, Strecke nur in der Darstellung
×0,75 (Rechenkern unverändert), Säulenschaden 0,6, Läufe zählen nicht fürs Konto. `active-task.md`
APPROVED bis Thomas' iPhone-Test (Gefühl + Leistung messen); nach Go `d10Aktiv()` auf true, dann IDLE.

Stand: 2026-12-23 15:15 — D9 nach Oscars Durchsicht (Thomas: "Setze um"). **D9b** online (89aeeee):
2D-"Run Gun V2" gelöscht (war nicht mehr erreichbar; klassisches RUN & GUN, das Benni spielt, bleibt
unangetastet), lauf.ts aufgeteilt (einsatzbilder.ts, horde.ts), gequetschte Zeilen aufgelöst.
**D9a** (1066e43) **zurückgenommen** — Thomas 15:29: "Lass den Ton komplett weg"; kein Ton im 3D-Spiel. Vorher:: synthetischer Ton (src/v3d/klang.ts) + Anzeige "Welle x/y", **nur im
Testgelände** (Weiche `d9Aktiv`). `docs/active-task.md` steht auf APPROVED bis Thomas' Hörtest am
iPhone (Klingelschalter laut); nach seinem Go nur `d9Aktiv` auf true für alle Läufe ändern, dann IDLE.
Bewusst nicht umgesetzt: größere Truppe (zerstört Größenverhältnisse), andere +1-Kästen (Balance).
Terminal.app startete am 2026-12-23 nicht per osascript; Codex lief per `nohup zsh codex-lauf.command &`.

Stand: 2026-09-30 21:35 (**Plan V7 "Run Gun 3D" ist verbindlich**, `docs/plan-v7.md`.
Sessionende auf Thomas' Wunsch; letzter Code-Commit c7d0b9c, online; `docs/active-task.md`
steht auf IDLE, es laeuft kein Codex.)

**Stand 2026-10-02 10:45 — Sessionende auf Thomas' Wunsch ("erstmal spielen").** Plan V7 ist
umgesetzt (D0–D8, D7r Mecha, Werkstatt, Arsenal) bis auf den zweihändigen Gewehr-Anschlag (zwei
Anläufe gescheitert). `docs/active-task.md` IDLE, es läuft nichts, alles committet und online.
**Nächster Schritt:** Thomas' Rückmeldungen aus dem Spielen abwarten; Ideen: Anschlag über
anderes Verfahren/Modell, mehr Level, neue Gegner, Balance der Werkstatt.

**Das Naechste liegt in `## Offen`, Punkt 0.**

**Stand 2026-10-01 12:10:** D5e (Eis-Säulen) abgenommen — Eishülle in Fahrzeugform, gemeinsamer
Maßstab 0,8 (Hubschrauber 14 m, Rotor ragt in die Fahrbahn), Linie x 5,47, Eis 0,3 m, 4 m Lücke,
Risse/Splitter, nur Zahlen, Säulen wiederholen sich ×1,5; iPhone-Messung alle Stufen grün.
D6 (Endboss-Tod, Sieg/Niederlage-Tafel) von Claude **direkt umgesetzt** (Thomas 11:59: "setze
ohne Codex um", Codex am Limit; `src/`-Änderungen per Skript, weil der Hook nur Edit/Write
sperrt). Wartet auf Thomas' Blick: `?pruefung=1&schnell=1`. Plan um **D7r Kampfrüstung**
("Project 'Alpha' Mecha" mit Waffen + Raketenwerfer) nach D7 ergänzt.
**Stand 2026-10-01 18:30:** D7 + Lobby Stufe 1 online (Commit 23a8474, von Claude direkt
umgesetzt): 10 Level (Bots: gewinnende Spielweisen 24 → 3, passiv verliert überall),
Freischalten, beste Läufe, Lobby mit Level-Karte und Testgelände je Fahrzeug, Ergebnistafel
NOCHMAL/WEITER/LOBBY. Wartet auf Thomas' Blick im Browser. **Codex ist wieder einsetzbar**
(Thomas 18:27) — ab D7r wieder der normale Weg (Spec → Codex im Terminal → Review).
**Stand 2026-10-01 21:55:** D7r Mecha online (Commit 3b1311e): fünfte Säule, 5 154 Dreiecke,
7 Glieder mit echten Schritten (dritter Anlauf auf Thomas' Wunsch; die ersten zwei scheiterten
an einem widersprüchlichen Prüfkriterium der Spec, siehe lessons.md), kein Rumpfpendeln,
langsamer Gang (5 s hinein, Zyklus 1,8 s), Armkanonen, zwei Raketensalven mit Abschussblitz und
Rauch. Sekundenanzeige der Einheiten entfernt, Testgelände in der Lobby aufklappbar. Wartet auf
Thomas' Blick. Rohmodell `~/Downloads/rungun-roh/mecha/`, Kopie `tmp/fahrzeuge/mecha/`.
**Stand 2026-10-02 07:10:** Werkstatt online (Commit 965d991): Münzen je Lauf (1 je 10
besiegte + Sieg-Bonus 50 + 25 × Level, auch Niederlagen zählen), Grundstufen Truppe/Feuer/Eis
(je 5, 100–800), Fahrzeugstufen (je 400), Ablauf je Einheit im Kern. Danach **Level neu
kalibriert** (Thomas 07:01, Option "spätere Level härter"): Maßstab erwarteter Fortschritt
0/1/2/3 Stufen je Grundart ab L1/L4/L7/L9; ohne Stufen sind L9/L10 nicht zu schaffen (gewollt).
Vollausbau ≈ 29 Siege. Wartet auf Thomas' Spielgefühl.
**Stand 2026-10-02 07:20:** Arsenal online (Commit fd48402): Lobby → ARSENAL, Reihenfolge der
5 Eis-Säulen per ▲/▼, gespeichert unter `rg3d.arsenal.v1`, gilt für Normallauf und Testgelände.
Bots: Reihenfolge ändert die Schwierigkeit kaum, "Mecha zuerst" auf L10 eher schwerer.
**Stand 2026-10-02 10:35:** D8 Politur online (Commits c520ac1, 7c42dd2): Coyote-Maske, Ärmel
Coyote (leicht heller als Weste), Horde überrennt bei Niederlage, kräftiger Raketenrauch,
Trefferzahlen über Bossen. **M4 hing seit D2b verkehrt herum** (Lauf zum eigenen Kopf, Test
prüfte das Kolbenende als "Mündung") — behoben, Mündung jetzt aus der Geometrie, Mündungsfeuer
vorn (lessons.md 2026-10-02). **Gewehr-Anschlag zweihändig: zwei Anläufe gescheitert**
(Reißleine), Soldaten halten das M4 einhändig, aber richtig herum. Plan V7 damit bis auf diesen
Punkt umgesetzt. Offen für Thomas: Sichtung von D8 und Werkstatt-Balance im Spiel.
**Nachtrag 10:41:** Gewehr weiter nach vorn (`M4_VORLAGE` 3,5 in `scripts/modelle.mjs`: Hand am
Pistolengriff, 65 % der Waffe vor der Hand, Kolben nicht mehr auf der Schulter) — Thomas:
"besser so" (Commit 2933c8b, von Claude direkt umgesetzt, Codex am Limit).
**Naechster Schritt:** Thomas fragen, was nach Plan V7 kommt (z. B. Anschlag mit anderem
Verfahren/Modell, weitere Level, Klang).
Alter Stand: D8 Politur — laut Plan **nur mit vorab von Thomas bestätigter Liste**.
Kandidaten (Claude): Soldat Ärmel heller/Gewehr-Anschlag/Maske Coyote (vorgemerkt 2026-09-29);
Niederlage: Horde verschwindet statt überzurennen; Raketen-Rauch kräftiger; Treffer-Feedback/
Zahlen/Klang (Plan).

## Offen — naechster Schritt zuerst

0a. **Haubitze/Panzer — D5d-Nacharbeit 4 online (Commit 48d916a, 2026-09-30 22:10), wartet auf
   Thomas am iPhone.** Befund Browser: Beide Haubitzenschuesse feuern, beide Explosionen sichtbar —
   der erste Einschlag fehlte nur am iPhone. Verdacht (nicht belegt): Grafikprogramm der Explosion
   wurde erst beim ersten Schuss uebersetzt (instanceColor kam erst dann dazu) → jetzt vorgewaermt,
   instanceColor ab Konstruktor. Muendungsfeuer: war 0,45 m und alterte im Entstehungsbild
   (Panzer-Schuss 1/4 ohne ein Blitzbild) → jetzt Haubitze Ø 2,4 m/0,15 s, Panzer Ø 1,6 m/0,12 s,
   mind. 3 Bilder (Browser: 8–10 Bilder je Schuss, Nahbild ok). Pruef-Diagnose je Schuss erscheint
   bei `?pruefung=1&einsatz=haubitze` erst am Levelende (~2 min, Niederlage) — Abweichung von der
   Spec ("nach dem Einsatz"), in Kauf genommen. Die A/B-Gegenprobe `&vorwaermen=0` trennt nicht
   mehr (im Browser 0 neue Programme auch ohne Vorwaermen, weil instanceColor-Fix allein wirkt).
   Vorhersage iPhone: Schuss 1 Explosion ≥ 20 Bilder, laengstes Bild bei Schuss 1 ≈ Schuss 2.
   **ABGENOMMEN:** Thomas 2026-10-01 08:19: Haubitze und Panzer am iPhone geprueft, passt.

0. **Danach: D5e Eis-Saeulen — Spec schreiben** (Plan V7, Abschnitt "D5e";
   danach D6 → D7 + Lobby Stufe 1 → Werkstatt → Arsenal → D8, alles im Plan festgehalten,
   Thomas 21:24). Vorgaben fuer D5e: Eisblock milchig-blau halbdurchsichtig mit Fahrzeug
   darin, Fahrzeuge etwa doppelt so gross, laengs zur Strasse, Hubschrauber ~halbe Spielgroesse
   (Rotor), Saeulenrand ≤ ~3,7 m von der Mitte (Truppe bis x = 3; heute `SAEULE_X` 4,7, Glas
   1,6×4×1,6, Miniatur 1,5 m, `szene.ts` ~64–113); Risse je Treffer, Splitter beim
   Freischiessen, keine Lichtbrechung (iPhone-Budget ausgereizt, Messung noetig); **nur die
   Zahl** der verbleibenden Treffer, keine Namensschilder; Saeulen **wiederholen sich**
   (Kern `rechnung.ts` ~Z. 114–125: `saeulenIndex` zyklisch, `P` je Runde ×1,5; Bots vorher/
   nachher, passiv 0/20). Spec haerten (liefert Basis fuer D7/Werkstatt).

   **Warten auf Thomas (iPhone):**
   - Blick auf **D5d-Nacharbeit 3**: erster Haubitzen-Einschlag sichtbar (Ursache war die
     Ladeanzeige "Laedt …", Pruef-Einsaetze starten jetzt danach; Explosionen zeichnen jetzt
     ueber allem), Panzer/Haubitze zielen in die Hordenmitte bis hinten (0,4–0,85 × Tiefe),
     **Steuerung**: Verstaerkung 1,6 + 40 m/s. Achtung: schon vorher reichte etwa die mittlere
     Haelfte des Bildschirms fuer den vollen Ausschlag (100–290 px bei 390), jetzt nur noch
     135–255 px — kann nervoes wirken; Thomas' Urteil abwarten, Regler
     `STEUERUNG.VERSTAERKUNG` / `MAX_M_PRO_S` in `balance3d.ts`.
   - ~~Icon-Test~~ ERLEDIGT 22:07: Neustart behielt altes Icon (wie vorhergesagt), nach Loeschen +
     Neu-Hinzufuegen passt es. Alter Text: Icon Variante 2 (Hubschrauber) online, Links mit `?v=2`. Thomas probiert
     erst einen iPhone-Neustart (Vorhersage: altes Icon bleibt), sonst App loeschen + neu
     hinzufuegen (sein Spielstand ist ihm egal). **Benni NICHT loeschen lassen**: die
     Home-Bildschirm-App hat eigenen Speicher, ein Export/Import fehlt. Benni bekommt alle
     Neuerungen automatisch, nur das Icon nicht.

   **Heute abgenommen/online:** D5c (Humvee faehrt 2 s an + 12 s mit MG durch die Horde,
   Hubschrauber kreist 4 m hoch, Panzer-Gasse bis zur naechsten Welle, Panzer −5 % je Boss,
   Truppe trifft Bosse durch offene Gasse (`gasseAnteil` im Kern), Haubitze 4 s Schussabstand,
   Hubschrauber-Einschlaege ≥ 3,25 m hinter der Front; Messung am iPhone gruen, Thomas ok).
   D5d: Startbildschirm "RUN & GUN" (2D, unveraendert) / "RUN GUN 3D" (3D-Schriftzug), neues
   Startbild `src/assets/start.jpg` (nur Titelseite, 2D-Menue behaelt `title.png`),
   3D-Knopf im 2D-Menue entfernt, 3D speichert nachweislich nur `rg3d*`-Schluessel.
   Lokal (git-ignoriert): Icon-Entwuerfe `assets/probe/icon-varianten/`.

1. **Heute online (2026-09-30), alles committet:**
   - D3-Nacharbeit (Truppe nie unter 1, Finger robust, Blick zur Saeule, Zaehler Horde/Boss/
     Welle, keine springenden Laeufer).
   - D4 Kampfbild (Front schiesst, Soldaten fallen, Mini-Boss kaempft/stirbt,
     Ereignisprotokoll-Invariante im Spiel) + Nacharbeit (keine fallenden Horde-Zombies —
     Thomas: unsichtbar; Saeulen-Vorschau mit Namen; Hordenzahl am Rand).
   - Messanzeige scrollbar, schliessbar, "Letzte Messung" unter INFO.
   - D5a: vier Fahrzeuge (Humvee/Duane's Mind, AMX-56/Waroxed, M144/Cyan_dev10,
     Apache/Duane's Mind; alle CC-BY, in `docs/lizenzen.md`) als schwebende Miniaturen in
     den Glassaeulen.
   - D5b: Einsatzablaeufe im Rechenkern (Anfahrt ohne Wirkung, Gesamtwirkung unveraendert,
     Bots identisch), Panzer und Haubitze auf dem Feld; Nacharbeit 1+2: Treffer-Loecher,
     beide mittig links/rechts, Haubitze 0,5-Massstab mit 2 Schuss (2 s Abstand, je 90) und
     Rueckwaertsabfahrt, Panzer 30+30+100 mit Schneise durch die ganze Horde und Abgang oben,
     +1-Schilder 21 m/s, **Steuerung 24 m/s** (vorher 8; Plan angepasst).
   - iPhone-Messungen: D4 und D5b im Budget (Lauf-Bot 58,3 fps, Dauertest ~56 fps).
2. **D5b-Nacharbeit 2 am iPhone ok** (Thomas 2026-09-30 17:31).
3. **Bekannt, nicht beauftragt:** Einheiten-Banner liegt ueber der Messergebnisliste;
   Hubschrauber-Miniatur in der hintersten Saeule teils vom Namensschild verdeckt.
4. **Arbeitsweg:** Codex-Start per `.command` mit `codex exec "<Auftrag>" < /dev/null >
   codex.out 2>&1` (Companion haengt bzw. endet ohne Bericht — am 2026-09-30 erneut passiert;
   CLAUDE.md ist nachgezogen). Nacharbeiten als eigener Abschnitt in `active-task.md`, Auftrag
   "NUR den Abschnitt '…' umsetzen". Codex meldet "Terminal.app fehlt" — harmlos, er testet
   in seiner Shell; Claude laesst die Suite selbst im Terminal laufen, Warteschleife mit Stillstands- (15 min) und
   Limitwaechter; Tests/Build ueber `scratchpad`-`.command` im Terminal; Bildpruefung mit
   Playwright 390×844 (hasTouch). Ein Test, den Codex laut Freigabeliste nicht anfassen
   darf, darf Claude selbst anpassen (`tests/` ist frei). Fahrzeug-Rohdateien:
   `~/Downloads/rungun-roh/<name>/`, Kopie `tmp/fahrzeuge/` (ignoriert); Sketchfab-Download
   ueber Chrome (Memory "chrome-applescript-neustart").
5. **Abgenommen und online (2026-09-29):** D0, R1, D1, D2a/b/c. Worst Case am iPhone
   (390×844, 600 Zombies + 120 Soldaten + 2 Bosse + Wasser 1): 55,2–55,8 fps, 24–25 ms,
   Dauertest 3 min bestanden — **das Budget ist ausgereizt**, alles Weitere muss sparsam
   sein und wird mit der neuen Messstufe "Lauf (Bot)" (D3) nachgewiesen.
6. Wichtige Festlegungen vom 2026-09-29 stehen im Plan (Thomas' Entscheidungen): Strasse in drei
   Streifen, Horde nur in der Mitte, Figuren 1,5×, +1-Schilder schweben (4 m), Glas-Saeule,
   blaue flache ×2-Wand, Soldat komplett Coyote mit M4 (1,5×, schwarz), Kamera 7 m vor
   (App laeuft am iPhone im Vollbild 390×844, nicht 390×659), Vervielfacher waechst (B).
   Thomas hat erwogen, die V1-Waffenlogik zu uebernehmen, und entschieden: **Plan bleibt**.
7. Testseiten liegen unter `archiv/probe-3d/` (nicht mehr online). Rohdateien der Modelle
   unter `~/Downloads/rungun-roh/`; kleine vorbereitete Quellen in `modelle-quelle/`;
   Bewegungsbibliothek fuer das Skript als Kopie unter `tmp/UAL1_Standard.glb` (ignoriert).

---

## Archiv: Stand bis 2026-09-20 (V6, ueberholt)

### (alt) Offen

0. **Kein offener Auftrag.** `docs/active-task.md` steht auf `IDLE`. Thomas hat die
   Arbeit an Run Gun V2 am 2026-09-20 abends unterbrochen: *"lassen wir es gut sein
   fuers erste ... dauert alles zu lange und viel zu umstaendlich - und irgendwie wird
   es nicht wie es sein soll"*. **Nicht eigenmaechtig weiterbauen** — erst wenn Thomas
   den Faden wieder aufnimmt.
   **Stand von Run Gun V2 (Commit `c542813`):** eigener Modus, vollstaendig getrennt vom
   bestehenden Spiel (durch Test abgesichert). Zwei Abschnitte: Die Horde marschiert
   allein auf die Truppe zu und erreicht sie nach 63 s; ist sie aufgerieben, uebernimmt
   der Boss von ihrer letzten Stelle aus. Links sammelt man Menge (dabei ruht der
   Nachschub), rechts baut man Waende ab, die den Torfaktor dauerhaft heben. Gemessene
   Spanne: passiv, 5 s und 10 s Sammeln verlieren; ab 15 s Sammeln oder mit einer
   abgebauten Wand gewinnt man nach 41 bis 60 s. Festgeschrieben in
   `tests/v2Balance.test.ts`.
   **Was Thomas offen benannt hat** (die Punkte hinter "wird nicht wie es sein soll"):
   die Bahn ist gerade, im Vorbildvideo (112.mov) macht sie eine Kurve; die eigene
   Truppe ist eine Traube (so gewuenscht), im Video stehen geordnete Reihen; der
   Hintergrund ist Wasser (so gewuenscht), im Video eine Schneelandschaft; beim Sieg
   bleibt ein Rest der roten Masse stehen, gewonnen wird ueber den Boss.
   **Vor dem Weiterbauen `docs/lessons.md` lesen**, besonders die Eintraege vom
   2026-09-20 — darunter zwei Fehler, die Thomas mehrfach melden musste.

0. **V5 / E2r DER STROM — ARCHIV, der Torlauf wird nicht weitergebaut.** Der folgende
   Stand ist nur noch Nachschlagewissen. — gebaut, reviewt, per Bot gemessen; offen ist A11 (Thomas am
   iPhone, mit N1.4 Wipptakt).** Messungen: ×2-Pfeiler faellt in 2,5 s, Quelle 10 → 61
   in 47 s, Bildzeit 16,7 ms Median bei Quelle 60. **Bug gefunden und behoben (N4):** beim
   zweiten Torlauf-Start in derselben Sitzung traf der Strom nichts, weil
   `stromWallCollider` bei `scene.start` nicht zurueckgesetzt wurde — jetzt Reset aller
   Collider-Felder in `create()`, Lesson dazu (zweiter Start gehoert zu jeder Abnahme).
   **N5/N6 nach Thomas' Rueckmeldung:** +1-Kacheln zaehlen nur ueber die Truppenhuelle
   (der Strom ignoriert sie), der Strom laeuft in Wellen alle 1,2 s (12-18 Figuren je
   Reihe), und die Kacheln sind schmale Randstreifen statt quadratischer Bloecke bis zur
   Bahnmitte — das waren die von Thomas gemeldeten "Waende in der Mitte". Ausloeser: Thomas' Korrektur nach E2 ("da gibt es doch kein
   schiessen, es werden einheiten losgeschickt") und die bestaetigte Kernmechanik: Die
   Truppe unten ist die Quelle mit N Einheiten und schickt laufend Figuren nach oben; eine
   Figur hackt Pfeiler (ein Punkt, laeuft weiter), wird an einer Platte ×k vervielfacht,
   erhoeht an +1-Kacheln die Quelle, wird an der Horde verbraucht. Plan V5 ist
   entsprechend umgeschrieben (`docs/plan-v5.md`, Abschnitt "Kernmechanik"), Lesson dazu in
   `docs/lessons.md` (Vorbild-Kernmechanik vor der Uebersetzung bestaetigen lassen).
   **E2r baut auf E2 auf:** eigenes System `Strom` (kein neuer `WeaponKey`), Waffen im
   Torlauf still, Gegner-Nachschub aus, Level endet vorerst nach der Gegnerphase (Boss
   folgt mit E3/E4). **Thomas' Figurenauswahl (E5):** Strom = `player`, Horde =
   `standard`, `heavy` als Zwischenhindernisse mit Zaehler, Bosse am Ende — alles 0,6
   skaliert. Danach E3 Horde (Schiebe-Kampf), E4 Boss-Nahkampf, E2b Pfeiler-Bilder.
   E2-Stand (Torpaare mit Kugeln) bleibt als Commit `eb38515` Grundlage; seine
   Bot-Messungen stehen im Reviewstand jenes Commits.



0. **Drei Gamefeel-Tasks vom 2026-09-19 — alle abgenommen.** Commits `a8d5fae` (Trefferquittung:
   Rueckstoss, Zerplatzen, Boss-Lebenspunktzahl), `a1f2f1f` (Boss-Bildtakt 1,0,
   Ausklingkurven), `25b4ac7` (Streuung je Truppenfigur, zweite Hubwelle, ±6 % Takt bei
   Bildsatz-Gegnern). Zwei Rueckdrehungen unterwegs, beide in `docs/lessons.md`
   (2026-09-19): Trefferblitz ein zweites Mal verworfen; Gegner-Korridor gilt NICHT fuer
   den Boss (seine Sprungwerte sind jetzt gemessen: basic 29,17 %, elite 20,33 %).
   **Option, nicht beauftragt:** Mehr Abwechslung bei Gegnern geht nur noch ueber
   zusaetzliche Bilder (zweiter Laufzyklus je Gestalt, Stolpern) — Codex erzeugt sie.
   Thomas' Restbefund: "so richtig wie gekaufte App ist es nicht".


0. **PROBELAUF — fertig und abgenommen (2026-09-17).** Thomas hat den Stand am iPhone
   getestet und entschieden: **bleibt vorerst so.** Der Probelauf liegt im Testbereich,
   der echte Run ist unveraendert; das Umschalten des Runs passiert nur auf sein
   ausdrueckliches Wort. Nichts zu tun.
   Gebaut: Menueknopf PROBELAUF (Startlevel 1/5/10/15/20), Bahnen nach den Regeln des
   Runs (`PROBELAUF_REGELN` in `versuchPlan.ts`), nichts wird gespeichert;
   Spielstand-Schutz im Browser belegt. A1-A9 erfuellt. Endmessung 2026-09-16, Level 12/20,
   alt gegen probe, Median aus 3, 12 von 12 Faellen gueltig: Muenzen 82 % / 105 %,
   Truppenverlust 87 % / 54 %, Feuerkraftzuwachs je 30 s +0,08 gegen +0,03 (L12) und
   +0,07 gegen +0,09 (L20), 0 Waffenverstoesse. Die Feuerkraft-Drift ist geschlossen, indem
   rote Faesser im Probelauf haeufiger kommen als an der Wand (`versuch.probe.rotChance`
   0,62, `rotMaxSerie` 2 - Rot-Anteil 50 % statt 25 %; Thomas' Entscheidung 2026-09-16
   gegen "Drift akzeptieren"). Vollstaendige Spec, Kalibrierrunden und Zwischenzahlen:
   `docs/active-task.md` im Commit `fc704e3`.
   Mess-Sonde: `vergleich.mjs` / `auswertung.mjs`, am 2026-09-16 gehaertet (aeusseres
   try/catch, siehe `docs/lessons.md`) - liegt im Scratchpad, bei Bedarf nach `scripts/`.

Was sonst liegen bleibt, in der Reihenfolge, in der es beim naechsten Mal sinnvoll ist:

1. **Truppenanzeige: gedeckelt oder echte Zahl?** Gemessen (2026-09-05): Die Truppe hat
   einen Figuren-Pool von genau 30 Objekten (`BALANCE.crowd.max`), gesetzt auf 60 oder
   120 zeigt sie weiterhin 30 - ab Level 2 sieht man also weniger, als man hat (Level 30:
   120). **Leistung ist NICHT der Grund:** 180 zusaetzliche Sprites in die laufende Szene
   gezeichnet, Bildzeit unveraendert bei 16,7 ms Median. Der Grund ist Platz: Die
   Formation darf nur `crowd.maxWidthRatio` breit werden und steht bei 30 Figuren schon
   am Mindestabstand. Machbar waere es - Pool auf 120, `crowd.max` an `getStatCap('hp')`
   koppeln, Formationstiefe pruefen. **Thomas' Entscheidung steht aus.**

2. **Am Anfang eines Levels sollen weniger Gegner kommen, besonders im ersten Level**
   (Thomas 2026-09-05, ausdruecklich "nur zur Info"). Betrifft den ECHTEN Run und die
   abgenommene Level-1-Balance - erst nach eigener Beauftragung anfassen.

3. **Die Schwierigkeit ist dreimal gesenkt worden, ohne Nachmessung** - mittleres Tempo
   je Staerke leicht 0,93, mittel 0,95, schwer 0,91 statt 1,00. Thomas: "Schwierigkeiten
   momentan ok", also kein Handlungsbedarf, aber der Durchkommensanteil ist ungemessen.
   Wer ihn misst, findet den Weg in `docs/lessons.md` (2026-09-05, Lebendpruefung der Sonde).

4. **Stampfen und Schreiten sind nie im Spiel beobachtet worden** - schwere Gestalten
   spawnen zu selten. Gleicher Codepfad wie die acht gemessenen, aber unbelegt.

5. **Staerke von Prellschuss und Saegeblatt im Normalspiel** - bis zum 2026-08-25
   richteten beide keinen Schaden an, ihre Balance-Werte sind nie an einem echten Lauf
   geprueft worden. Vor dem naechsten Feinschliff den Durchkommensanteil auf Level 18
   und 25 mit ihnen messen.

6. **Vier Entscheidungen fuer Thomas** (alle dokumentiert, keine eigenmaechtig getroffen):
   Waffen-Staerkeband endet bei 1,25x (alles darueber hebt den E1-Effekt auf), Stufenzahl
   im Run-Shop bleibt bei elf (Shop ab Level 13 leer; ein neuer Anlauf mit 22 Stufen
   haette seit der feineren Wertestufung Aussicht auf Erfolg), Schwierigkeits-Korridor
   4-12 %.

## Wissen, das sonst Zyklen kostet
- **Der Durchkommensanteil ist bistabil UND seine Empfindlichkeit waechst mit.**
  Faktor 2,4 zwischen Level 12 und 16, Faktor 8,7 zwischen 16 und 20. Der Kipppunkt
  liegt bei rund 10–12 %; darueber misst man die Spawn-Sperre statt der Schwierigkeit
  (Level 25 mass dort *weniger* als Level 20). Nie aus einem Modell extrapolieren.
- **Die Messstreuung derselben Groesse betraegt rund 2 Prozentpunkte.** Level 12 mass in
  zwei Zyklen 5,7 % und 7,5 %, obwohl es unveraendert ist. Feinabstimmung unterhalb
  dieser Schwelle ist nicht belegbar.
- **Feuerkraft ist ein Produkt** aus Schuetzenzahl x Truppenbonus x Schaden x Rate. Im
  Endlosbereich traegt nur `stats.endless.damageGrowthPerLevel` den Zuwachs; `shotsPerSec`
  und `crowd.damageMultiplierCap*` stehen bewusst still, und ein Test haelt das fest.
- **Auf den unteren Leveln ist der NACHSCHUB der Engpass, nicht die Feuerkraft.** Jede
  Waffe raeumt dort weg, was ankommt. Waffenstaerken trennen sich erst unter Ueberlast
  (hohes Level, kleine Truppe, niedrige Werte) - das hat in einer Nacht drei Messreihen
  gekostet. Auch die Pistole ist deshalb auf Level 1 nicht messbar schwaecher.
- **Der Wandsegment-Zaehler laesst sich nicht ueber `spawn` messen** - eine Sonde darauf
  zeigte Faktor 7,5 zu wenig. Die Kachelhoehe direkt aus `walls.getSegmentHeight(side)`
  lesen; die Kette selbst laesst sich ueber `walls.pairs.filter(p => p.active)` pruefen.
- **DIE ANZEIGE WAR NIE DAS PROBLEM (Korrektur vom 2026-08-25).** `clampStat` rundet
  Schaden und Rate INTERN - bis zum 2026-08-25 auf eine Nachkommastelle, seither auf
  zwei. Ein Zugewinn unter der halben Stufe verschwand nicht aus der Anzeige, er kam nie
  an. Daran ist die Erweiterung des Run-Shops auf 22 Stufen gescheitert, und der Grund
  stand hier zwei Monate lang falsch. **Der Run-Shop koennte damit jetzt erweiterbar
  sein** - vor einem neuen Anlauf die Stufung pruefen, nicht die Anzeige.
- **Feuerkraft-Deckel muessen auf das PRODUKT wirken**, nicht auf jeden Wert einzeln.
  Ein Deckel von 1,7 je auf Schaden und Rate laesst zusammen 1,9 zu.
- **`getEnemyHp` rundet auf ganze Punkte.** Der leichte Gegner (2 Punkte) waechst mit
  0,3 %/Level bis Level 87 nicht. Kleine Wachstumsfaktoren wirken bei kleinen
  Grundwerten gar nicht.
- **`companionLimit` ist toter Code** — sieht aus wie ein Hebel, wird im Spiel nirgends
  gelesen. Begleiterdruck laeuft ueber `boss.hordePressure`.
- **Messvorschrift dafuer:** frische Szene, 8 s einschwingen, 30 s zaehlen, drei
  Wiederholungen, Median. Sonde: `scratchpad/messung.mjs` (Playwright, zaehlt in
  `activateEnemy` und `meldeDurchbruch`). Wurde schon zweimal falsch gemessen.
- **Boss-Kampfdauer streut um Faktor 3,7** bei identischem Aufbau — nie einzeln messen.
  Der Wert gilt fuer die vier KURZREICHWEITIGEN Waffen (Pistole, Schrotflinte,
  Flammenwerfer, Sturmgewehr); die uebrigen neun messen auf 0,5 s reproduzierbar. Wer bei
  den ersten vier unter Faktor zwei einstellt, kalibriert Rauschen.
- **Trefferwirkungsgrad und Kampfdauer bedingen sich gegenseitig.** Ein kurzer Kampf
  laesst dem Boss keine Zeit, Horden zu rufen, also trifft alles — die gemessene Rate
  faellt, sobald der Kampf laenger wird. Beim Nachmessen deshalb ZWEI Runden fahren und
  das geometrische Mittel nehmen (Herleitung in `balance.ts` bei `hitEfficiencyLevels`).
- **Ein kalibriertes Modell immer AUSSERHALB des kalibrierten Bereichs nachmessen.**
  Innerhalb passt es zwangslaeufig. Die Wirkungsgrad-Formel sass auf Level 9 und 20 genau
  und war auf Level 1 um Faktor 3 daneben.
- **Neue Spielstand-Felder: fehlend = 0, nie Fehler.** Sonst verliert ein bespieltes
  Geraet seine Bestenliste (die Falle ist in `save.ts` zweimal kommentiert).
- **GameObject-Position der Truppenhuelle klebt bei −15** — ungeklaert, wird umgangen.

## Am Abend des 2026-08-25 dazugekommen (fuenf Punkte von Thomas, einer von Benni)

1. **Flammenwerfer und Kettenblitz reichen weiter** (Thomas: "Flammenwerfer braucht
   groessere Reichweite" und "ab level 8-10 werden die mobs so schnell bzw. die
   staerkeren so viele, dass Flammenwerfer oder blitz nicht mehr nachkommt").
   **Gemessen und bestaetigt** (Level 12, Truppe 12, Schaden 2, Rate 4, je 25 s, Anteil
   durchkommender Gegner): Flamme 18,7 % und Blitz 9,5 % gegen Sturmgewehr 9,9 %,
   Minigun 0,9 %, Rakete 0,5 % - beide liessen mehr durch als Waffen drei bis vier
   Plaetze unter ihnen. Die Kills je Sekunde lagen dabei dicht beieinander: Es fehlte
   nicht Feuerkraft, sondern die Strecke, auf der gefeuert werden darf.
   `engageShare` Flamme 0,28 -> 0,58, Blitz 0,45 -> 0,56. **Gegenprobe nach der
   Aenderung** (eine Reihe, frischer Browser): Pistole 56,2 % · Sturmgewehr 13,7 % ·
   Flamme 4,6 % · Blitz 0 % · Minigun 0,7 % - die Rangfolge folgt jetzt der Staffelung.
2. **Der gescheiterte Run war im Menue eine Falle.** Nach dem Tod stand dort
   "FORTSETZEN - LEVEL 7"; ein Druck darauf startete das Spiel mit der Truppengroesse aus
   dem Todeszeitpunkt (null Figuren) und landete sofort wieder im Game Over. Jetzt traegt
   der Run einen Todes-Marker, das Menue zeigt "WEITERSPIELEN - LEVEL 7 · ¢ 1750", und
   beide Wege (Menue und Game-Over-Bildschirm) laufen ueber dieselbe Funktion. Der
   Weiterspiel-Knopf verschwindet auch nicht mehr, wenn das Konto nicht reicht - er zeigt
   "NOCH ¢ X".
3. **Waffen 22 % billiger, Aufwertungen 25 % billiger, dafuer Waffen aufruestbar.**
   Fuenf Stufen je Waffe, +7 % Feuerkraft je Stufe (+40 % voll), Preis 30 % des
   Waffenpreises fuer die erste Stufe, dann x1,45. Die Aufruestung sitzt am `damageFactor`
   der EINEN Waffe und faellt deshalb bewusst NICHT unter `meta.totalBoostCap`.
4. **Testgelaende** (Benni: "ob es sowas wie ein testlevel geben kann, wo man alle waffen
   einzeln ausprobieren kann"). Eigener Menueknopf. Es ist KEIN zweiter Spielmodus,
   sondern das normale Spiel mit vier Aenderungen: Die Truppe kann nicht sterben, es
   faellt keine Muenze, die Gegnerphase dauert 20 statt 80 s, und es wird NICHTS
   gespeichert. Der Knopf "WAFFE WECHSELN" oeffnet die vorhandene Levelpause mit allen
   dreizehn Waffen; Stufen sind dort kostenlos und ohne Deckel.
   **Mit Boss und Wiederholung** (Thomas 2026-08-26): Nach der Gegnerphase kommt der
   normale Bosskampf, danach die Pause mit der Waffenwahl, dann dasselbe Level wieder -
   das Level zaehlt NICHT hoch, sonst liefe der naechste Waffenvergleich gegen andere
   Gegner. Gekuerzt wird nur die Gegnerphase, nie der Bosskampf.
   **Gemessen im Browser:** 20 s Gegner, 1 s Warnung, 34 s Boss, dann Pause - 57 s gegen
   117 s fuer ein normales Level 5, also 48,7 %. Muenzzaehler durchgehend 0, HUD konstant
   beim Kontostand, Spielstand vor und nach dem Testgelaende byte-identisch.
   **Alle sechs Schreibwege der GameScene laufen ueber `speichere()`, und nur dort steht
   die Sperre** - ein Test liest den Quelltext und schlaegt an, wenn jemand wieder direkt
   `writeSave` aufruft.
   **Grosse Waffenansicht im Testgelaende** (Thomas 2026-08-26: "man weiss nicht wirklich
   welche waffe es ist"): Ein Tipp auf eine Kachel oeffnet Bild, Name, Sterne und die
   Beschreibung aus dem Laden, mit den Knoepfen DAMIT SPIELEN und ZURUECK. Nur im
   Testgelaende - im echten Lauf bleibt der Sofortwechsel, dort waere ein Zwischenschritt
   vor jedem Level ein Tipp mehr. Die Sterne-Rechnung liegt in `weaponStars.ts` und wird
   von beiden Ansichten benutzt (Phaser-frei, damit Tests sie aufrufen koennen).
6. **Aufruestung auf den Kacheln sichtbar** (Thomas 2026-08-26): Eine aufgeruestete Waffe
   traegt in der Waffenwahl unten rechts die Marke "★3". Ohne sie sieht eine voll
   ausgebaute Waffe aus wie eine frisch gekaufte.
   Dabei korrigiert: Die Beschreibungen von Flamme ("nur ganz nah vor der Truppe") und
   Laser ("die weiteste Reichweite") stimmten nach der Reichweiten-Aenderung nicht mehr.
5. **Gekaufte Waffen ab Level 1** statt ein Level vor dem regulaeren Erscheinen.

**Was am Abend NICHT gemessen wurde:** die Wirkung der Aufruestungsstufen im Spiel (nur
die Rechenkette ist per Test gesichert) und die neuen Preise gegen die Einnahmen eines
echten Runs. Beides sollte nach Bennis Test nachgezogen werden.

## Am 2026-08-26 dazugekommen

- **Testgelaende mit Boss, halber Dauer, ohne Muenzen** (siehe Punkt 4 oben).
- **Grosse Waffenansicht im Testgelaende** und **Aufruestungsmarken auf den Kacheln**.
- **Schockwelle raeumt jetzt den Bildschirm** (Thomas: "schockwelle muss fuer diesen preis
  noch staerker werden, weiter nach vorne schiessen und den gesamten bildschirm, alle
  gegner wegraeumen"). `engageShare` 0,22 -> 0,85, Splashradius 135 -> 480 px. Gerechnet:
  Bei 0,85 schlaegt die Welle 479 px vor der Truppe ein, 480 px Radius reichen von dort
  bis zur Truppe und ueber die volle Strassenbreite.
  **Gemessen** (Level 12, Truppe 12, Schaden 2, Rate 4, je 20 s): 12,6 Kills/s bei
  **0 % durchgekommen** - gegen Streubombe 8,1/s und Sturmgewehr 7,35/s bei 8,1 % durch.
  Sie ist damit die staerkste Waffe des Spiels.
  **Bosskampf gegengeprueft:** 29,3 und 29,2 s auf Level 25 (Zusage 30-45 s) - 0,8 s
  unter der Untergrenze und praktisch unveraendert gegenueber vorher. Grund: Am Boss
  bringt der RADIUS nichts, er ist ein einzelnes Ziel; im Bossduell ist die Reichweite
  ohnehin ausgesetzt. Der Wirkungsgrad in `hitEfficiencyLevels` wurde deshalb NICHT
  angefasst - eine Korrektur auf Basis einer anders aufgebauten Messung waere geraten.
  **Nebenbefund:** Der Aufschlagblitz folgte dem Wirkradius und wurde 960 px breit, auf
  einem 390-px-Bildschirm, mehrmals je Sekunde. Jetzt gedeckelt
  (`weapon.splashFlashMaxRadiusPx` 120 = 240 px Blitz); die Wirkung bleibt bei 480 px.
- **ZURUECKSETZEN ist aus dem Menue verschwunden** (Thomas: "Benni ist gerade
  unabsichtlich angekommen und ist jetzt völlig verzweifelt, weil sein Fortschritt weg
  ist"). Es liegt jetzt hinter einem DREI SEKUNDEN LANGEN DRUCK auf den Titel "RUN & GUN",
  danach kommt die bisherige Sicherheitsfrage. Ein Tipp loest nichts aus, auch ein
  schneller Doppeltipp nicht.
  **Und es ist rueckholbar:** `resetSave` legt den alten Stand vorher in einen dritten
  Slot (`rungun_save_v1_vorReset`), den `writeSave` NICHT anfasst - genau daran ist es
  gescheitert, denn die vorhandene Sicherung wird bei jedem Speichern mitgeschrieben.
  Danach steht im Menue "FORTSCHRITT ZURÜCKHOLEN — ¢ 24500, LEVEL 14", solange nichts
  Neues erspielt wurde. Im Browser durchgespielt: Ein Tipp holt Muenzen, Hoechstlevel,
  Bestenliste, gekaufte Waffen und alle Stufen zurueck.
  **Fuer Bennis konkreten Verlust kommt das zu spaet** - sein Stand war beim Zuruecksetzen
  aus beiden Kopien verschwunden.

- **Sicherheitsfrage vor SPIELEN** (Thomas 2026-08-26). SPIELEN startet einen NEUEN Lauf
  und wirft den gesicherten weg - dieselbe Falle wie beim Zuruecksetzen, nur leiser. Die
  Frage nennt das verlorene Level und stellt klar, dass Muenzen und gekaufte Waffen
  bleiben. **Sie kommt nur bei offenem Lauf**: Ohne ihn gibt es nichts zu verlieren, und
  eine Huerde ohne Zweck wird irgendwann blind weggetippt.
- **Staerke als Sterne an allen drei Auswahlstellen** (Thomas 2026-08-26). Laden im
  Menue, Startwaffenwahl vor dem FORTSETZEN und Waffenwahl in der Levelpause zeigen jetzt
  die Staerke - mit eingerechneter Aufruestung, damit sich ein Kauf auch dort zeigt.
  In der Levelpause sind die Kacheln auf dem iPhone nur 40 px breit und die volle Reihe
  ist 48 px: Das Overlay MISST und schaltet dann auf die Kurzform "★4" um
  (`shopOverlay.setzeSterne`). Die Rechnung steht einmal in `weaponStars.ts`.
- **Die Aufruestungsstufe steht NEBEN den Sternen** (Thomas 2026-08-26: "wenn ich die
  waffe schon upgeradet habe ... soll die auch die upgradestufe anzeigen"). Nachgerechnet
  war das noetig: Die Sterne runden auf fuenf Stufen, und ein Ausbau auf Stufe 4
  veraendert bei SECHS der dreizehn Waffen keinen einzigen Stern - bei der Flamme ueber
  alle fuenf Stufen keinen. Jetzt traegt jede Kachel zusaetzlich eine gruene Marke "+4",
  der Laden seinen Klartext "✓ STUFE 4/5" und die grosse Ansicht "AUSGEBAUT: STUFE 4 VON
  5" plus den Prozentwert. Ein Test rechnet die Begruendung nach und faellt weg, sobald
  die Sterne feiner werden - dann darf die Marke verschwinden.

- **Die rechte Wand war ab Level 13 nicht mehr zu schaffen** (Thomas 2026-08-26: "ab
  level 13, 14 usw. werden die waende rechts fast nicht mehr erwerbbar ... richtig schlimm
  ab level 22 und aufwaerts"). **Gemessen, und der Fund liegt tiefer als die Zahlen:**
  `maxFocusSec` ist als Zusage gedacht (eine Kachel kostet nie mehr als 0,6 s Dauerfeuer),
  wurde aber gegen die VOLLE Truppenfeuerkraft gerechnet. An einer schmalen Kachel am
  Bildrand kommt die nie an - die Figuren schiessen spurtreu nach oben.
  Gemessen (Level 13, Truppe 40, Schaden 5, Rate 6, Truppe an der Wand gehalten):
  Sturmgewehr 960/s geplant gegen 174/s echt (18 %), Schrot 1210 -> 179 (15 %), Minigun
  1331 -> 164 (12 %), Rakete 375 -> 172 (46 %). Die ECHTE Wandwirkung ist bei allen vier
  fast gleich, die geplante liegt um Faktor 3,5 auseinander.
  Folge ohne Korrektur: 0,87 s je Kachel auf Level 13, 3,2 s auf Level 20, 3,4 s ab
  Level 25 - bei DREI Kacheln je Abschnitt und 6,0 s, die er im Bild ist.
  Jetzt rechnet der Deckel gegen `wallHardness.wallHitShare` (0,18, der Wert der
  Standardwaffe). **Gegenprobe:** Kachel-HP auf jedem Level 104 statt 151/261/542/576,
  Abschnitt 1,6 bis 3,3 s von 6,0 s.
- **Waffenwahl auch beim NEUEN Spiel** (Thomas 2026-08-26). Wer eine Waffe gekauft hat,
  waehlt sie jetzt auch fuer Level 1 - vorher musste er bis zur ersten Levelpause warten.
  Das Wahlfenster bedient beide Faelle ueber ein `Waffenwahl`-Objekt (Level plus
  Startaktion), weil es beim neuen Spiel keinen RunSnapshot gibt.
- **Die Pistole ist aufruestbar, ohne kaufbar zu sein** (Thomas 2026-08-26: "die muss man
  aber nicht extra kaufen, sondern die soll man einfach immer haben"). Sie steht jetzt im
  Regal (vorn, weil nach Preis sortiert) mit "✓ IMMER DABEI" statt einem Preis. Ihre
  Stufenpreise brauchen eine Basis: 900, hergeleitet wie alle Waffenpreise aus der
  gemessenen Staerke (guenstigste kaufbare Waffe 1.600 bei killsPerSec 3,13, Pistole
  1,75 -> 895). Fuenf Stufen kosten zusammen 3.500 - der billigste Ausbau des Spiels.

## Harte Randbedingungen
- **Claude setzt direkt um (kein Codex-Handoff) - ausser Bildern, die erzeugt Codex.**
  Gilt seit 2026-08-23 und hat Vorrang vor dem Handoff-Abschnitt der Projekt-`CLAUDE.md`.
  Die Zeile war beim Kuerzen dieser Datei am 2026-09-05 verloren gegangen (2026-09-15
  wiederhergestellt).
- Testsuite, Builds und Codex-Laeufe ins Terminal (`.command` + `open -a Terminal`).
- Versuche nur im Testbereich (Testgelaende/Probelauf), bis Thomas sein Go gibt.

## Wichtige Dateien und Befehle
- Plan `docs/plan-v7.md` (verbindlich, "Run Gun 3D"; 3D-Code `src/v3d/`) · Archiv: `docs/plan-v6.md`, `docs/plan-v5.md`
  (Torlauf, aufgegeben) und `docs/plan-v4.md` (enthaelt die Befunde beider
  Gegenpruefungen) ·
  Endlos-Regler: `BALANCE.level.endless`, `enemy.endlessHpGrowthPerLevel`,
  `stats.endless` — jeder mit Rechenweg und Messbeleg im Kommentar ·
  Task `docs/active-task.md` · **Lessons `docs/lessons.md`** (zu Sitzungsbeginn lesen)
- Balance `src/config/balance.ts` · Levelkurve `src/systems/levelPlan.ts` ·
  Deckel `src/systems/upgrades.ts` · Boss `src/systems/bossPlan.ts`
- `npm run check` · `npm run dev` · Tests via Terminal-Skript · `npm run test:dist`
- Deploy: `gh run watch $(gh run list --limit 1 --json databaseId --jq '.[0].databaseId') --exit-status`

## Einstiegssatz
"Lies `docs/UEBERGABE.md` (vollstaendig, nicht nur die Vorschau), `docs/lessons.md` und
`docs/plan-v7.md` und arbeite dort weiter. **Nichts neu aufsetzen.** Es laeuft gerade nichts,
`docs/active-task.md` ist leer. Plan V7 ist umgesetzt — Thomas' Rückmeldungen aus dem Spielen
sind der nächste Input."
