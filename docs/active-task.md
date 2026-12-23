# Aktive Aufgabe

Status: APPROVED

## Task: D10 Neue Ansicht (Kamera näher, Strecke kürzer dargestellt) + stärkere Säulen — hinter Schalter

Auftrag Thomas 2026-12-23 15:48: Variante „2 mittel“ aus Oscars Standbildern + Säulen lohnend
machen. Regel: Neues erst nach Thomas' Go in den normalen Lauf. Deshalb hinter einem
**Schalter, Standard AUS**; bei AUS ist das Spiel in jedem Detail wie heute (Benni spielt es).

### Messgrundlage (Claude, Bots 2026-12-23)
- Rechenkern-Strecke real zu kürzen (`startY` 60 → 45) machte L4–L10 unspielbar, auch mit
  langsamerem Marsch. Deshalb **nur die Darstellung** stauchen, Rechnung unverändert.
- `saeuleSchaden` 0,3 → 0,6: Säulen alle 25 s schießen gewinnt 20/20 (heute 0/20), L5 14/30
  statt 9/30 Spielweisen, L10 ohne Ausbau weiterhin praktisch unschaffbar (beste 1/20) — passt zu
  Thomas' Vorgabe 2026-10-02.

### 0. Verbindliche Regeln (Härtung 2026-12-23, Premortem + Angriffssicht; gehen den Abschnitten unten vor)
- **Umrechnung:** Welt-z = −(y · s), s = `STRECKE_SKALA` bei AN, 1 bei AUS. Immer **zuerst in
  Rechenkern-Einheiten rechnen und klemmen**, erst das Ergebnis umrechnen. Bekannte Stellen
  (vollständig prüfen, nicht nur diese): `lauf.ts` 107/576/601/632/670/673–674/688/697/700/717,
  `einsatzbilder.ts` 206/376/402/423/430/436/447/454/477/503/504/516/528 (Haltepunkte mit festen
  Weltmetern wie `(-5 - Math.max(5, z.y)) / 2` werden als Rechenkern-Strecke ausgedrückt und dann
  umgerechnet; `gasse.erweitere(... + z.y)` und Rückrechnungen Welt→Strecke teilen durch s).
- **Horde/Löcher:** `gruppenZ` ist überall genau `gruppe.position.z`; Reihen-/Spaltenabstand der
  Horde nie skalieren; gilt auch für die Niederlage-Animation (`niederlageHordeZ`).
- **Kamera:** neue Funktion `setzeAnsicht(camera, scene, an)` setzt Position, Neigung, Sichtfeld
  **und Dunst** vollständig; `passeKameraAn` bekommt das Basis-Sichtfeld als Parameter; `groesse()`
  benutzt den Schalterzustand **des laufenden Laufs** (beim Laufstart gemerkt), nicht den Livewert.
  Aufruf in `starteLauf` und `zeigeLobby`; Nahaufnahme-/Lobby-Kamerapfade (`einstieg.ts` 161–166)
  bleiben unverändert. Bei AUS werden exakt dieselben Werte gesetzt wie heute.
- **Dunst bei AN:** `ANSICHT_D10.DUNST_NAH: 70, DUNST_FERN: 180`; Kamera Nah/Fern unverändert.
- **Speicher:** Läufe mit AN zählen **nicht** fürs Konto: `zaehltFuerKonto` → false (keine Münzen,
  keine Bestläufe, kein Freischalten, kein WEITER), damit Bennis Spielstand sauber bleibt.
- **Bots:** vor dem Umbau `npm run -s bots3d > /tmp/rg-d10-vorher.txt`; nachher müssen die alten
  Zeilen als unveränderter Anfang erscheinen (`diff` belegen). D10-Block als eigener Block am Ende,
  mit Level-Klon `{ ...LEVELS[i], saeuleSchaden: 0.6 }`, ohne den Zufallsstrom der alten Zeilen zu
  berühren.
- **Tests zusätzlich:** Kamera-Matrix nach Folge AN-Lauf → Lobby → AUS-Lauf bitgleich zu einem
  AUS-Lauf ohne vorherigen AN-Lauf; Fingersteuerung mit AN-Kamera trifft Mitte/links/rechts auf
  0,1 m; Loch-Test: Horde bei y = 40, AN, Einschlag bei Punkt P → Loch-Mittelpunkt ≤ 0,5 m von P,
  auch während der Niederlage-Animation; Resize bei AN behält Sichtfeld 23 (vor Seitenverhältnis-Regel).
- **Abnahme Bild:** Referenz ist `.playwright-mcp/scharf-mittel.png` (Oscars Standbild „mittel“).
  Claude prüft bei AN: Front, rechte Fahrzeugsäulen und Einschlag-Löcher im Bild, oben kein
  Straßenende/Dunstsprung; bei AUS pixelgleich zum Stand vor dem Umbau (gleicher Zeitpunkt, gleicher Seed).
- **Leistung:** Thomas misst am iPhone mit AN (INFO → Leistung messen); bricht die Bildrate gegenüber
  AUS sichtbar ein, folgt eine Nacharbeit (nur bei AN Schärfe 1,5×) — nicht vorab einbauen.

### 1. Schalter „NEUE ANSICHT“
- In der Lobby im aufklappbaren TESTGELÄNDE-Bereich, oberhalb der Fahrzeugknöpfe: Knopf
  `NEUE ANSICHT: AUS` / `NEUE ANSICHT: AN`, gleiche Knopf-Optik wie dort.
- Gespeichert in `localStorage` `rg3d.d10.v1` (`'an'`/`'aus'`, Standard aus), Lese-/Schreibfehler
  → aus, kein Wurf. Eine reine Funktion `d10Aktiv(): boolean` in neuem Modul `src/v3d/ansicht.ts`
  liefert den Zustand; nach Thomas' Go wird nur sie auf `true` gesetzt.
- Wirkt beim **nächsten Laufstart** (Level und Testgelände), nicht mitten im Lauf.

### 2. Werte (in `balance3d.ts`, neue Konstante `ANSICHT_D10`)
`KAMERA_SICHTFELD: 23, KAMERA_POSITION: [0, 25, 38], KAMERA_NEIGUNG: 25, STRECKE_SKALA: 0.75,
SAEULE_SCHADEN: 0.6`. Bei AUS gelten unverändert `BUEHNE.*` und `saeuleSchaden` des Levels.

### 3. Kamera
- Beim Laufstart Kamera-Position, Neigung und Sichtfeld je nach Schalter setzen, danach
  `passeKameraAn` (Seitenverhältnis-Regel bleibt) und `updateMatrixWorld`. Zurück in der Lobby
  bzw. bei AUS wieder die `BUEHNE`-Werte. Die Fingersteuerung rechnet mit der aktuellen Kamera
  (`docs/lessons.md` 2026-09-20 „Ein Kamerazoom verschiebt die Zeigerkoordinaten“): Steuern muss
  bei AN genauso treffen wie bei AUS.

### 4. Strecke nur in der Darstellung stauchen
- Eine Funktion `streckeZuWeltZ(y: number): number` (bzw. ein Faktor in `ansicht.ts`), bei AUS
  exakt die heutige Umrechnung, bei AN Abstand vor der ×2-Wand × `STRECKE_SKALA`.
- **Alle** Stellen, an denen eine Rechenkern-Strecke (`z.y`, Trupp-`pos`, Boss-Abstand, Haltepunkte
  der Fahrzeuge, Front-/Hordenposition, Zahlen über Front/Horde, Schusstiefen, Einschlagziele,
  Löcher/Gasse in der Horde, Panzer-Schneise) in eine Welt-z-Koordinate umgerechnet wird, laufen
  darüber (`src/v3d/lauf.ts`, `einsatzbilder.ts`, `horde.ts`, ggf. `soldaten.ts`, `bosse.ts`,
  `fahrzeuge.ts`). Größen der Figuren, Hordentiefe, Abstände innerhalb der Horde und der Formation
  werden **nicht** gestaucht — nur die Lage entlang der Strecke.
- Treffer/Einschläge: Wo die Darstellung aus Weltpunkten zurück auf Hordenplätze rechnet
  (z. B. Löcher an der Einschlagstelle), muss dieselbe Skala gelten, sonst liegen Löcher neben dem
  Einschlag (`docs/lessons.md` 2026-09-20 „Raster und Darstellung müssen dieselbe Skala benutzen“).
- Statische Szene (+1-Schilder, Säulen, Wand, Straße) bleibt, wo sie ist.

### 5. Säulen
- Bei AN wird für den Lauf `saeuleSchaden = ANSICHT_D10.SAEULE_SCHADEN` gesetzt (dort, wo
  `einstieg.ts` das Level baut, `laufLevel`/`eisPruefLevel`). Rechenkern unverändert.
- `scripts/bots3d.ts`: zusätzliche Ausgabezeilen „Profil D10 Säulen 0,6 · Level n“ für L1–L10
  (gleiches Format wie die übrigen Profile), angehängt ans Ende; bestehende Zeilen bleiben bytegleich.

### 6. Tests
- `d10Aktiv`: Standard aus, `'an'` → an, `localStorage` wirft → aus.
- `streckeZuWeltZ` bei AUS identisch zur bisherigen Umrechnung (Stichproben y = 0, 10, 60),
  bei AN Abstand zur Wand × 0,75.
- Darstellung bei AN: Front-z, Front-Zahl-z, Hubschrauber-Kreismitte, Haubitzen-Einschlagziel und
  Loch-Mittelpunkt einer Horde-Treffer-Stelle liegen auf derselben gestauchten Strecke (Loch liegt
  am Einschlagpunkt, Abweichung < 0,5 m).
- Level-Bau: AN → `saeuleSchaden` 0,6, AUS → Levelwert.

## Akzeptanzkriterien
1. `npx tsc --noEmit`, `npx vitest run`, `npm run build` grün.
2. `npm run -s bots3d`: alle bisherigen Zeilen bytegleich zu vorher, neue D10-Zeilen angehängt.
3. Schalter AUS: kein sichtbarer Unterschied zu heute (Claude prüft per Browser-Standbild).
4. Schalter AN: Bild entspricht Oscars Standbild „mittel“ (Kampf groß, Fahrzeugsäulen rechts
   sichtbar), Einschläge und Löcher in der Horde decken sich.
5. Leistung: keine zusätzlichen Figuren, Bemalungen oder Lichter.
6. Status am Ende `IMPL_DONE`.

## Nicht tun
- Rechenkern (`rechnung.ts`, `rechnen.ts`) und Level-Tabellen nicht ändern.
- Nichts an `src/scenes`, `src/systems`, `src/config`. Kein Ton (Thomas 2026-12-23).

## Implementation Summary

- „NEUE ANSICHT“ im Testgelände gespeichert, Standard AUS. Level und Fahrzeugtests übernehmen den Zustand beim Start. AN setzt die nähere Kamera, den Dunst, die Darstellungsskala 0,75 und den Säulenschaden 0,6. Ein AN-Lauf schreibt weder Münzen noch Bestläufe oder Freischaltungen und bietet kein WEITER.
- Front, Trupps, Bosse, Fahrzeuge und Einschläge nutzen dieselbe Streckenumrechnung. Löcher und Schneisen orientieren sich an der Position der sichtbaren Horde. Figuren, Hordenraster, Bemalungen und Beleuchtung blieben unverändert.
- `npx tsc --noEmit` und `npm run build` erfolgreich. Gezielter Testlauf 50 bestanden, vollständige Testsuite einmal ausgeführt, 612 Tests in 67 Dateien bestanden. Geprüft sind auch Kamera und Dunst nach AN → Lobby → AUS, Sichtfeld beim Größenwechsel, Fingersteuerung und Trefferlöcher während der Niederlage.
- `npm run -s bots3d`: `diff -u /tmp/rg-d10-vorher.txt /tmp/rg-d10-nachher-alt.txt` ohne Ausgabe. Alle 46 bisherigen Zeilen sind bytegleich, zehn D10-Zeilen für Level 1 bis 10 folgen.
- Offen für die Abnahme durch Claude sind der Browservergleich mit „mittel“ und der pixelgenaue AUS-Vergleich. Der lokale Chromium-Start wurde vom System verweigert, auch die Browsersteuerung erreichte kein Fenster. Der iPhone-Leistungsvergleich bleibt wie vorgesehen bei Thomas.

## Review (Claude 2026-12-23 16:05)
APPROVED bis auf Thomas am iPhone (Gefühl + Leistung bei AN). tsc, 612 Tests, Build grün; bots3d alte 46 Zeilen bytegleich (selbst geprüft), D10-Block L1 26/30 … L10 beste 1/20. Browser bei 3× Dichte: AUS wie vorher (gleiche Lage von Wand, Front, Säulen), AN entspricht Standbild „mittel“.
