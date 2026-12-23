# Aktive Aufgabe

Status: IMPL_DONE

## Task: D12b Endlos — nächste Welle spätestens 3 s nach geräumter Welle

Thomas 2026-12-23 16:46 ("Umsetzen"): Im Endlos-Level entsteht ab Welle 4 Leerlauf, weil Wellen im
festen 20-s-Takt kommen. Neu, **nur für ENDLOS**: Die nächste Welle startet zum früheren von
(a) 20 s nach Start der vorigen Welle, (b) 3 s, nachdem die Front geräumt ist.

### Rechenkern (minimal, normale Level bytegleich)
- `Level` bekommt optional `wellenNachfolgeS?: number` (ENDLOS: 3) und nutzt dann
  **relative Planung**: `naechsteWelle = min(startVorige + 20, geraeumtSeit + wellenNachfolgeS)`;
  „geräumt“ = `z.Z <= 0` und kein Mini-/Elite-Boss im Feld, gemessen in Spielzeit; Zähler
  setzt sich zurück, sobald wieder Gegner da sind. Wellengröße bleibt die der Welle j aus `wellen`.
- Fehlt `wellenNachfolgeS` (LEVELS 1–10): exakt die heutige Logik (absolute `wellen[i].t`).
- Neue Zustandsfelder nur so, dass bestehende Läufe identisch rechnen (Initialwerte neutral).

### Kalibrierung
- Mit dem neuen Takt `ENDLOS.steigungJeWelle` (heute 0,48), ggf. `G0`/`W`, neu einstellen, sodass
  die beste Spielweise wieder Ø Welle erreicht: Stufen 0 → 5–7, 3/3/3 → 9–12, voll → 14–18.
  Endlos-Bot-Block in `scripts/bots3d.ts` zeigt die neuen Werte.

### Tests
- ENDLOS: Welle geräumt bei t → nächste Welle startet bei t + 3 (± dt), wenn das vor dem 20-s-Takt liegt;
  nicht geräumt → nach 20 s wie bisher.
- LEVELS 1–10: Wellenstartzeiten unverändert (bestehende Tests + Bots).

## Akzeptanzkriterien
1. `npx tsc --noEmit`, `npx vitest run`, `npm run build` grün.
2. `npm run -s bots3d`: alle Zeilen außer dem Endlos-Block bytegleich zu vorher; Endlos-Block im Korridor.
3. Status am Ende `IMPL_DONE`.

## Nicht tun
- Nichts an LEVELS 1–10, Werkstatt, Ansicht. Kein Ton. Nichts an `src/scenes`, `src/systems`, `src/config`.

## Implementation Summary

- Endlos startet die nächste Welle drei Sekunden nach Räumung der Front oder 20 Sekunden nach dem tatsächlichen Start der vorigen Welle, je nachdem, was zuerst eintritt. Sobald wieder Gegner oder ein Boss im Feld sind, beginnt die Räumungsfrist erst nach erneuter Räumung.
- Kalibrierung mit `G0 = 115`, `W = 1,05` und `steigungJeWelle = 0,19`. Die besten Bots erreichen im Schnitt Welle 7,00 (0/0/0), 11,75 (3/3/3) und 14,25 (voll). Außerhalb des Endlos-Blocks sind alle 37 Zeilen von `npm run -s bots3d` bytegleich zum Ausgangsstand.
- `npx tsc --noEmit`, `npm run build` und `npx vitest run` erfolgreich. Die vollständige Suite lief einmal und bestand mit 625 Tests in 68 Dateien. Neue Tests prüfen beide Startfristen, den Neustart der Räumungsfrist bei Mini- und Elite-Boss sowie die absoluten Startzeiten der Level 1–10.
