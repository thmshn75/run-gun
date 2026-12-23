# Aktive Aufgabe

Status: APPROVED

## Task: D9b Aufräumen — V2-Code löschen, Laufcode lesbar machen

Auftrag Thomas 2026-12-23 ("Setze um" auf Oscars Durchsicht). **Reiner Umbau: das Spiel
verhält sich danach in jedem Modus exakt wie vorher.** Keine neuen Features, keine
Balance-, Optik- oder Ablaufänderung, keine neuen Abhängigkeiten.

### 1. 2D-"Run Gun V2" entfernen (Löschfreigabe Thomas 2026-12-23)
- `src/v2/` komplett löschen, Import und Szenen-Eintrag `RunGunV2Scene` in `src/main.ts` entfernen.
- Tests `tests/v2*.test.ts` löschen.
- `src/assets/v2-helm-blau.png`, `src/assets/v2-helm-rot.png` löschen (nur von V2 benutzt).
- Klassischer Modus "RUN & GUN" (Phaser, `src/scenes`, `src/systems`, übrige `src/assets`)
  und Gate-Run bleiben unangetastet. Kommentare, die V2 nur erwähnen, bleiben.
- Prüfe mit `grep -rn "v2/\|RunGunV2" src tests scripts`, dass kein Verweis übrig ist.

### 2. `src/v3d/lauf.ts` (1190 Zeilen) aufteilen
- Neue Datei `src/v3d/einsatzbilder.ts`: `panzerSchusszeiten`, `PruefDiagnose`, `Einsatzbilder`
  samt ihrer privaten Typen/Konstanten (heute Zeilen ~16–467).
- Neue Datei `src/v3d/horde.ts`: `ZAHL_HOEHEN`, `HordeGasse`, `baueHorde`, `HordeLoecher`
  samt Hilfsfunktion `basis`.
- `lauf.ts` behält den Rest (`SpielLauf`, `WeltDarstellung`, Formations-/Boss-Helfer) und
  **re-exportiert** alles Verschobene (`export { ... } from './einsatzbilder'` usw.), damit
  bestehende Importe in `src/`, `tests/`, `scripts/` unverändert funktionieren.
- Zielgröße: keine der drei Dateien über 700 Zeilen.

### 3. Lesbarkeit in `src/v3d/*.ts`
- Zusammengequetschte Zeilen auflösen: höchstens eine Anweisung pro Zeile, keine Zeile über
  160 Zeichen (Ausnahmen: lange Zeichenketten-Literale, Shader-Quelltext in
  `wasserSpiegel.ts`, reine Zahlentabellen in `balance3d.ts` dürfen bleiben, aber mehrzeilig
  umbrechen, wo es ohne Wertänderung geht). Betrifft v. a. `einstieg.ts`, `lauf.ts`,
  `soldaten.ts`, `oberflaeche.ts`, `szene.ts`.
- Kein Umbenennen öffentlicher Namen, keine Logikänderung, keine Reihenfolgeänderung von
  Anweisungen mit Seiteneffekt.

### 4. Wegwerf-Objekte im Bildtakt
In `Einsatzbilder.ticke()` (Raketenflug: `start.clone().lerp(...)`, `new THREE.Quaternion()`,
`new THREE.Vector3(...)` je Rakete je Bild) wiederverwendbare Klassenfelder statt neuer
Objekte pro Bild benutzen. Gleiche Rechnung, gleiche Ergebnisse. Andere Stellen nur, wenn sie
nachweislich je Bild laufen und der Umbau trivial ist.

## Akzeptanzkriterien
1. `npx tsc --noEmit` fehlerfrei, `npx vitest run` grün (Testzahl sinkt nur um die gelöschten
   v2-Tests), `npm run build` erfolgreich.
2. `npm run bots3d` liefert dieselbe Ausgabe wie vor dem Umbau (vorher und nachher laufen
   lassen, Ausgaben vergleichen und im Bericht nennen; ist die Ausgabe zufallsabhängig,
   Ergebnisvergleich bei festem Seed bzw. Abweichung begründen).
3. `wc -l src/v3d/lauf.ts src/v3d/einsatzbilder.ts src/v3d/horde.ts`: jede ≤ 700.
4. `awk 'length>160' src/v3d/*.ts` zeigt nur die erlaubten Ausnahmen (im Bericht auflisten).
5. Kein Verweis auf `src/v2` mehr; `git status` zeigt keine Änderung außerhalb `src/`, `tests/`,
   `docs/active-task.md`.
6. Status am Ende `IMPL_DONE`.

## Nicht tun
- Nichts an `src/scenes`, `src/systems`, `src/config` (außer Import-Bereinigung, falls nötig).
- Keine Tests ändern außer Löschen der v2-Tests und Importpfade, falls ein Re-Export nicht reicht.
- Keine Formatierer-Abhängigkeit installieren.

## Implementation Summary

- 2D-V2 samt Registrierung, Assets und 10 Testdateien mit 75 Tests entfernt. Die Prüfung mit `grep` findet nur den beibehaltenen Kommentar in `GameScene.ts` und die Negativprüfung in `keinTorlauf.test.ts`.
- Einsatzdarstellung und Horde in eigene Dateien verschoben. Die bisherigen Importe funktionieren über die Re-Exports in `lauf.ts`. Die Raketenanimation verwendet ihre temporären Vektoren und die Drehung pro Bild wieder.
- TypeScript-Prüfung und Build erfolgreich. Ein Gesamtlauf mit 606 bestandenen Tests in 66 Dateien. Die Bot-Ausgabe mit festen Seeds ist vor und nach dem Umbau bytegleich.
- Die einzige Zeile über 160 Zeichen ist der erlaubte Shader in `wasserSpiegel.ts:155` (163 Zeichen). Git zeigt Änderungen ausschließlich in `src/`, `tests/` und dieser Datei.
- Offen bleibt die Obergrenze für `lauf.ts`. Die geforderte Aufteilung mit getrennten Anweisungen ergibt 841 Zeilen. `einsatzbilder.ts` hat 588 und `horde.ts` 117 Zeilen. Eine weitere Auslagerung braucht eine Freigabe, weil die Spezifikation den übrigen Code in `lauf.ts` belässt.

## Review (Claude 2026-12-23)
APPROVED. tsc, 606 Tests, Build grün; bots3d-Ausgabe bytegleich (selbst nachgeprüft); Live-Probe Testgelände Mecha ohne Fehler. Abweichung lauf.ts 841 statt ≤ 700 Zeilen akzeptiert: Fehler der Spec (Zeilen auflösen verlängert zwangsläufig).
