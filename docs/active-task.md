# Aktive Aufgabe

Status: APPROVED

## Task: D11 Messzeile ausblenden, Arsenal entfernen

Thomas 2026-12-23 16:18: "Punkt 1 umsetzen, Punkt 2 dann können wir Arsenal entfernen".

### 1. Messzeile ausblenden
- Die Zeile `ui.zahlen` (`statusZeile`: „Level 1 · 30.1 s · T 6 · F 16 · Welle 2/3“) wird im Lauf
  **nicht mehr angezeigt** — außer mit `?pruefung=1` (dann wie bisher). Normal-Lauf, Testgelände
  und Direktstart: leer bzw. `display: none`. `statusZeile` selbst bleibt (Prüfmodus, Tests).
- Level-Titel oben („Level 1“ / „Testgelände · …“) bleibt.

### 2. Arsenal entfernen
- Lobby-Knopf ARSENAL, die Arsenal-Tafel (`ui.arsenal`, `fuelleArsenal`) und ihr Aufruf in
  `einstieg.ts` entfallen.
- `laufLevel` wendet keine Arsenal-Reihenfolge mehr an: Säulen kommen immer in der Standardreihenfolge
  (`LEVELS[i].saeulen`). `wendeArsenalAn`, `ladeArsenal`, `speichereArsenal`, `standardArsenal`,
  `ARSENAL_SCHLUESSEL` und zugehörige Tests entfernen, sofern nichts anderes sie braucht. Der
  gespeicherte Wert `rg3d.arsenal.v1` wird ignoriert, nicht gelöscht.
- `scripts/bots3d.ts`: die Zeilen „Profil Arsenal …“ entfernen; alle übrigen Zeilen bleiben bytegleich.

## Akzeptanzkriterien
1. `npx tsc --noEmit`, `npx vitest run`, `npm run build` grün.
2. `npm run -s bots3d`: alle Zeilen außer den entfernten „Profil Arsenal …“ bytegleich zu vorher
   (vorher in `/tmp/rg-d11-vorher.txt` sichern, `diff` im Bericht).
3. Lobby ohne ARSENAL-Knopf; im Lauf keine Messzeile; mit `?pruefung=1` Messzeile sichtbar.
4. Status am Ende `IMPL_DONE`.

## Nicht tun
- Rechenkern, Werkstatt, Kamera/Ansicht nicht ändern. Kein Ton. Nichts an `src/scenes`, `src/systems`, `src/config`.

## Implementation Summary

- Die Messzeile erscheint ausschließlich mit `?pruefung=1`. Level- und Testgelände-Titel bleiben sichtbar.
- Arsenal-Knopf, Tafel und Speicherzugriffe sind entfernt. Die Säulen folgen der Vorgabe des jeweiligen Levels. Ein bereits gespeicherter Arsenal-Wert bleibt im Browserspeicher.
- TypeScript-Prüfung und Build erfolgreich. Ein Gesamtlauf von Vitest war grün (610 Tests in 66 Dateien). Der ergänzte Oberflächentest lief anschließend separat mit vier grünen Fällen: Normal-Lauf, Testgelände, Direktstart und Prüfmodus. Er nutzt eine nachgebildete Browseroberfläche und Grafikausgabe. Ein echter Browserlauf war wegen fehlenden Browserzugriffs nicht möglich.
- Bot-Diff `/tmp/rg-d11-bots.diff`: neun entfernte Zeilen `Profil Arsenal …`. Der Bytevergleich nach Ausfiltern dieser Zeilen aus `/tmp/rg-d11-vorher.txt` bestätigt 37 identische Zeilen in `/tmp/rg-d11-nachher.txt`.
