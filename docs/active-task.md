# Aktive Aufgabe

Status: IMPL_DONE

## Task: D12 Endlos-Level

Thomas 2026-12-23 16:22: Punkt 3 „Endlos-Level“ (Grund zum Weiterspielen nach Level 10 und Vollausbau).
Eigener Modus neben den 10 Leveln; die 10 Level, Werkstatt und Rechenkern bleiben unverändert.

### Ablauf
- Lobby: Knopf **ENDLOS** direkt unter „SPIELEN · LEVEL n“, gleiche Optik, **immer verfügbar**.
  Darunter eine Zeile „Rekord: Welle X · N besiegt“ (oder „Noch kein Rekord“).
- Der Lauf ist ein normaler Lauf mit eigenem Level `ENDLOS` (neu in `balance3d.ts`), gebaut aus
  `LEVELS[9]` (Level 10) mit: `wellen` = 200 Wellen im 20-s-Takt, `groesse` der Welle j =
  `round(G0 · W^j)`; `eliteBossZeit: Number.POSITIVE_INFINITY` (kein Endboss → kein Sieg; der Lauf
  endet nur durch Niederlage). Werkstatt-Stufen gelten wie in normalen Leveln (`wendeStufenAn`).
- **Rechenkern nicht ändern.** Prüfe, dass `eliteBossZeit = Infinity` im Kern keinen Sonderfall
  bricht (Vergleiche, Anzeigen „Elite in …“, Boss-Balken); wenn doch, in der Darstellung abfangen,
  nicht im Kern.
- Anzeige im Lauf: Titel oben „Endlos · Welle X“ (X = gestartete Wellen), sonst wie im Level.
- Ende: Tafel „Welle X erreicht · N besiegt“, bei neuem Rekord zusätzlich „NEUER REKORD“;
  Knöpfe NOCHMAL und LOBBY (kein WEITER). Münzen wie bei einer Niederlage im Level
  (`muenzenFuerLauf` mit Ausgang niederlage, Levelnummer 10), werden gutgeschrieben und angezeigt.
- Rekord: `localStorage` `rg3d.endlos.v1` = `{ version: 1, welle, besiegt }`; Vergleich zuerst
  nach Welle, dann nach besiegt; Lese-/Schreibfehler → kein Rekord, kein Wurf. Bestläufe/
  Freischalten der 10 Level unberührt.

### Kalibrierung (Codex, mit Bots)
- `scripts/bots3d.ts`: neuer Block am Ende „Endlos · Stufen 0/0/0“, „Endlos · Stufen 3/3/3“,
  „Endlos · alle Stufen voll“: je beste Spielweise der vorhandenen 30, Ø und Max erreichte Welle über
  20 Seeds. Bestehende Zeilen bytegleich.
- `G0` und `W` so wählen, dass die beste Spielweise erreicht: Stufen 0 → Ø Welle 5–7,
  Stufen 3/3/3 → Ø 9–12, voll → Ø 14–18. Starte mit `G0 = 300, W = 1.08` und passe an; gewählte
  Werte und Bot-Zeilen in den Bericht.
- Leistung: mehr als 600 Zombies laufen wie heute nur als Zahl (`HORDE_MAX`), nichts ändern.

### Tests
- Level `ENDLOS`: 200 Wellen, Größe wächst monoton, kein Endboss; ein Bot-Lauf passiv endet mit
  `niederlage`, nie mit `sieg`.
- Rekord: Speichern/Laden, Vergleich Welle vor besiegt, `localStorage` wirft → kein Wurf.
- Lobby: Knopf ENDLOS vorhanden, Rekordzeile korrekt.

## Akzeptanzkriterien
1. `npx tsc --noEmit`, `npx vitest run`, `npm run build` grün.
2. `npm run -s bots3d`: alte Zeilen bytegleich, Endlos-Block im Zielkorridor.
3. Status am Ende `IMPL_DONE`.

## Nicht tun
- Rechenkern (`rechnung.ts`, `rechnen.ts`), LEVELS 1–10, Werkstatt-Preise nicht ändern. Kein Ton.
  Nichts an `src/scenes`, `src/systems`, `src/config`.

## Implementation Summary

- Die 3D-Lobby bietet Endlos ab dem ersten Start an. Der Lauf zeigt die gestartete Welle und verwendet die Werkstatt-Stufen. Bei der Niederlage zeigt die Tafel Welle, besiegte Zombies, Rekordhinweis und gutgeschriebene Münzen. NOCHMAL startet erneut Endlos, LOBBY zeigt den getrennt gespeicherten Rekord.
- Die Endboss-Zeit `Infinity` bleibt ein Vergleichswert im Rechenkern. Der Endboss erscheint dadurch nie, die Siegbedingung bleibt aus und sein Balken ist nur bei sichtbarem Boss aktiv. Eine Countdown-Anzeige für den Endboss gibt es in der 3D-Ansicht nicht. Die Zombie-Anzeige bleibt auf 600 sichtbare Figuren begrenzt.
- `npx tsc --noEmit` und `npm run build` erfolgreich. Gezielte Tests 21/21, Gesamtsuite einmal ausgeführt, 619/619 grün. Die Lobby wurde automatisiert mit nachgebildeten Bedienelementen geprüft. Ein Lauf auf einem echten iPhone wurde nicht durchgeführt.
- `npm run -s bots3d` erfolgreich. Die 37 bisherigen Zeilen stimmen bytegenau mit der Ausgabe vor der Änderung überein. Alle 1.800 Endlos-Simulationen der 30 Spielweisen, drei Profile und 20 Startwerte endeten mit Niederlage.

Mit `G0 = 300` und `W = 1.08`:

```text
Endlos · Stufen 0/0/0: rhythmusSaeule(140) · Ø Welle 79.00 · Max Welle 79
Endlos · Stufen 3/3/3: rhythmusSaeule(150) · Ø Welle 127.00 · Max Welle 127
Endlos · alle Stufen voll: rhythmusSaeule(150) · Ø Welle 155.80 · Max Welle 159
```

Offen bleibt der Zielkorridor aus Akzeptanzkriterium 2. Die Tests mit steilerem Wachstum und mit einer Million Zombies ab der ersten Welle ergaben im Schnitt weiterhin Welle 79, 127 und 155. Der Rechenkern zählt höchstens 40 Zombies gleichzeitig zum Druck der Horde auf die Front, dazu kommt gegebenenfalls Bossdruck. Sobald die Horde diese Grenze dauerhaft erreicht, erhöht eine größere Welle den Druck nicht weiter. Die vorgegebenen Startwerte bleiben deshalb vorläufig im Code. Weitere Anpassungen brauchen eine Freigabe über die reine Wellengröße hinaus.

Der Sandbox-Fehler `Operation not permitted` beim Start der Shell über `screen` erforderte die Ausführung der Gesamtsuite über den Werkzeugprozess. Das projektübergreifende Logbuch liegt außerhalb der beschreibbaren Ordner.

### Ergebnis Nacharbeit 1

- In Endlos steigen Soldatenverlust und Bossdruck mit dem Faktor `1 + 0.48 × gestartete Wellen`. Die erste Welle hat vor der Zufallsstreuung 100 Zombies, die Wellengröße wächst um 5 % je Welle. Die zehn normalen Level verwenden den Faktor 1.
- Die beiden neuen Prüfungen bestätigen den exakten Referenzlauf von Level 1 und den steigenden Soldatenverlust bei gleicher Frontstärke. Die bestehenden Endlos-Lauftests sind ebenfalls grün.
- Die 37 bisherigen Zeilen der Bot-Ausgabe stimmen bytegenau mit der Ausgabe vor der Nacharbeit überein. Alle 1.800 Endlos-Simulationen endeten mit Niederlage. Die jeweils beste der 30 Spielweisen erreicht über 20 Startwerte die vorgesehenen Bereiche:

```text
Endlos · Stufen 0/0/0: rhythmus(10) · Ø Welle 7.00 · Max Welle 7
Endlos · Stufen 3/3/3: rhythmusSaeule(50) · Ø Welle 11.55 · Max Welle 13
Endlos · alle Stufen voll: rhythmusSaeule(60) · Ø Welle 15.25 · Max Welle 16
```

- TypeScript-Prüfung und Produktionsbuild erfolgreich. Die Gesamtsuite lief einmal mit 621 von 621 bestandenen Tests. Der Start über `screen` erreichte das Testskript in der Sandbox nicht, daher lief die Suite über den Werkzeugprozess. Das projektübergreifende Logbuch war in der Sandbox nicht beschreibbar. Ein Test auf einem iPhone wurde für diese Kalibrierung nicht durchgeführt.

## Nacharbeit 1 (Claude 2026-12-23 16:33) — Endlos wird wirklich schwerer

Befund: G0/W wirkungslos, weil `rechnung.ts` den Frontdruck über `C` deckelt (K, Zk ≤ C); größere
Wellen stauen sich nur. Freigabe für eine **minimale Rechenkern-Erweiterung** (Architektur-
entscheidung Claude), die normale Level nicht berührt:
- `Level` bekommt optional `steigungJeWelle?: number` (fehlt bei LEVELS 1–10 → Verhalten bytegleich).
- In `rechnung.ts` an genau den Stellen, wo `l.soldatenVerlust` und `l.bossDruck` benutzt werden,
  wird mit Faktor `f = 1 + (l.steigungJeWelle ?? 0) * z.gestarteteWellen` multipliziert. Sonst nichts.
- `ENDLOS`: `steigungJeWelle` so kalibrieren (Start 0,1), dass die beste Spielweise Ø Welle
  erreicht: Stufen 0 → 5–7, 3/3/3 → 9–12, voll → 14–18. `G0`/`W` dürfen auf moderate Werte
  zurück (z. B. 300 / 1,03), damit die Horde sichtbar wächst.
- Test: `steigungJeWelle` undefiniert → identische Ergebnisse wie vorher (ein bestehender Laufvergleich
  genügt); mit Steigung steigt der Soldatenverlust je Welle.
Akzeptanz wie oben: alte 37 Bot-Zeilen bytegleich, Endlos-Block im Korridor. Danach Status `IMPL_DONE`.
