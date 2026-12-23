# Aktive Aufgabe

Status: APPROVED

## Task: D9a Ton und ruhige Anzeige — nur im Testgelände

Auftrag Thomas 2026-12-23 ("Setze um"). Regel: Neues nur im Testgelände, bis Thomas sein Go
gibt. **Im normalen Level-Lauf ändert sich nichts** (kein Ton, kein Ton-Knopf, Anzeige wie bisher).
Testgelände = Lauf mit `testFahrzeug !== null` in `src/v3d/einstieg.ts` (Lobby → TESTGELÄNDE).
Die Weiche ist **eine** exportierte Funktion `d9Aktiv(test: SpezialName | null): boolean` in
`src/v3d/klang.ts` (heute `test !== null`); nach Thomas' Go wird nur sie geändert.
Gehärtet 2026-12-23 (Premortem + Angriffssicht, eine Runde).

### 1. Neues Modul `src/v3d/klang.ts` — synthetischer Ton über Web Audio
**Grundsätze**
- Keine Audiodateien, keine neuen Abhängigkeiten, keine Netzanfragen. Klänge aus
  `OscillatorNode` / `AudioBufferSourceNode` + `GainNode` / `BiquadFilterNode`. Eine
  Ausgangskette: Stimmen → Gesamt-`GainNode` (0,5) → `DynamicsCompressorNode` → Ausgang.
- **Genau ein `AudioContext` pro Seitenlebensdauer** (Modul-Singleton, lazy beim ersten
  Freischalten erzeugt, nie `close()`, nie neu anlegen), wiederverwendet über alle Läufe und
  über Verlassen/Wiedereintritt des 3D-Teils. Der Import von `klang.ts` legt **keinen**
  Kontext an. Der Kontext wird nur angelegt, wenn ein Testgelände-Lauf läuft oder gestartet wird.
- **Ein gemeinsamer Rauschpuffer** (1 s, Mono), einmal beim Anlegen des Kontexts erzeugt,
  für alle Rauschklänge wiederverwendet.
- **Keine Ausnahme verlässt das Modul:** jede öffentliche Funktion (`verarbeite`, `freischalten`,
  `pausiere`, `stoppeAlle`, `setzeAn`) in `try/catch`, bei Fehler still „kein Ton“.
  `resume()` immer ohne `await` im Spielpfad, Promise mit `.catch(() => {})`.

**Freischaltung (iOS)**
- Ein dokumentweiter Listener für `touchend` **und** `click` (Capture-Phase), registriert beim
  Betreten des 3D-Teils, ruft **synchron im Handler** `freischalten()` auf: legt bei Bedarf den
  Kontext an (nur wenn `d9Aktiv` für den laufenden oder gerade gewählten Lauf gilt — der Tipp
  auf einen TESTGELÄNDE-Fahrzeugknopf zählt) und ruft `resume()`. Bei jedem weiteren Tipp
  erneut, solange `state !== 'running'` (`suspended`, `interrupted` gelten als nicht freigeschaltet).
- Vorher ist jeder Abspielaufruf ein stilles No-op.

**Lebenszyklus**
- In den bestehenden `sichtbar`-Handler (visibilitychange) einhängen: hidden → `pausiere()`
  (alle Stimmen stoppen und trennen, `suspend()`); visible → nichts erzwingen, der nächste
  Tipp schaltet wieder frei.
- `zeigeLobby`, „NOCHMAL“, „WEITER“, Laufwechsel: `stoppeAlle()` (Stimmen stoppen und trennen,
  Drosseln zurücksetzen), **außer** ein gerade klingender `sieg`/`niederlage`-Klang, der darf
  ausklingen. Kein `suspend()` dabei.
- `verlasse` (3D-Teil verlassen): `stoppeAlle()` + `suspend()`, und **jeder in D9a neu
  registrierte Listener wird im selben Block wie `visibilitychange` entfernt.**

**Aufruf aus der Spielschleife**
- In `einstieg.ts` direkt nach `const ereignisse = lauf.schritt(...)`: wenn
  `d9Aktiv(testFahrzeug)` und der Frame nicht pausiert ist,
  `klang.verarbeite(ereignisse, hatKontakt(lauf.zustand), lauf.zustand.t)` — **in jedem
  nicht pausierten Frame, auch bei leerer Ereignisliste.** Im pausierten Frame kein Aufruf.
- Alle Drosseln rechnen mit der übergebenen **Spielzeit** (`lauf.zustand.t`), nicht mit der Wanduhr.
- Höchstens 4 neue Stimmen pro Aufruf; Überzählige verfallen.

**Stimmen und Klänge**
- Stimmenklassen: **Dauerfeuer** höchstens 2 gleichzeitig, verdrängt nie andere Klänge.
  **Übrige** höchstens 10 gleichzeitig; ist voll, wird die älteste verdrängbare Stimme sofort
  per `stop()` + `disconnect()` beendet. `sieg`/`niederlage` sind nicht verdrängbar.
- Jede Stimme wird freigegeben bei `onended` **oder** spätestens nach Ablauf
  (`start + dauer + 0,1 s` Spielzeit, geprüft beim nächsten `verarbeite`-Aufruf danach) — mit
  `disconnect()` aller ihrer Knoten.
- Klangtabelle (Drossel = höchstens N Starts pro Sekunde Spielzeit, Überzählige verfallen):
  | Auslöser (`Ereignis.art`) | Klang | Drossel |
  |---|---|---|
  | `eingesammelt`, `vervielfacht` | kurzes helles „Pling“ (Sinus 880→1320 Hz, 80 ms) | 8/s |
  | `saeuleTreffer` | Eis-Klirren (Rauschen, Hochpass 3 kHz, 60 ms) | 6/s |
  | `einheitFrei` | Glas zerspringt (Rauschen + 3 fallende Sinus-Töne, 400 ms) | 2/s |
  | `spezialTreffer` | dumpfer Einschlag (Rauschen, Tiefpass 400 Hz, 350 ms) | 4/s |
  | `bossTreffer` | metallischer Treffer (Rechteck 220 Hz + Rauschen, 90 ms) | 6/s |
  | `sieg` / `niederlage` | Tonfolge aufwärts (C-E-G-C) / abwärts (G-E-C), je < 1,2 s | 1 je Lauf |
  | Dauerfeuer: solange `hatKontakt` true | leises Knattern (Rauschen, Bandpass 1,5 kHz, 25 ms, Pegel 0,15) | 10/s |

**Schalter TON**
- Knopf `🔊`/`🔇` in der Laufoberfläche oben neben INFO, gleiche Knopf-Optik, 44×44 px.
  Sichtbarkeit per `style.display`, gesetzt in `starteLauf` und `zeigeLobby` nach
  `d9Aktiv(testFahrzeug)`: im Normal-Lauf und in der Lobby unsichtbar.
- Zustand in `localStorage` unter `rg3d.ton.v1` (`'an'`/`'aus'`, Standard an), **einmal beim
  Laden gelesen** und im Speicher gehalten, beim Umschalten geschrieben; Lese-/Schreibfehler
  → Speicher-Wert gilt weiter, kein Wurf. Ton aus → `stoppeAlle()`, nichts startet.

### 2. Ruhige Anzeige im Testgelände
- Neue reine Funktion `laufZeile(test, pruefung, ...)` in `oberflaeche.ts`: im Testgelände
  ohne `?pruefung=1` → `Welle x/y`; sonst exakt die bisherige `statusZeile(...)`.
  `einstieg.ts` benutzt `laufZeile` an der Stelle von `statusZeile`.

### 3. Tests (`tests/klang.test.ts`, Anzeige-Test)
Mit Attrappe statt echtem `AudioContext` (zählt Konstruktoraufrufe, Knoten, `connect`/`disconnect`):
- `d9Aktiv(null) === false`, `d9Aktiv('panzer') === true`.
- Import von `klang.ts` legt keinen Kontext an; `verarbeite` ohne Freischaltung wirft nicht,
  startet nichts.
- Mehrfaches Freischalten und `stoppeAlle`/`pausiere` legen nie einen zweiten Kontext an.
- Drossel: 30 `saeuleTreffer` über 1 s Spielzeit → höchstens 6 Starts.
- Höchstens 4 Starts pro Aufruf; Dauerfeuer nie > 2 Stimmen; Gesamt nie > 12.
- Verdrängen: verdrängte Stimme bekommt `stop` + `disconnect`; `sieg` wird nie verdrängt.
- Nach Ablauf ohne `onended` sind alle Knoten getrennt (Zeit-Freigabe).
- Ton aus: nichts startet. `localStorage.getItem`/`setItem` wirft → kein Wurf aus dem Modul.
- `laufZeile`: Testgelände → `Welle x/y`; Testgelände + Prüfmodus → alte Zeile; Normal-Lauf → alte Zeile.

## Akzeptanzkriterien
1. `npx tsc --noEmit`, `npx vitest run`, `npm run build` grün; `npm run -s bots3d` bytegleich zu vorher.
2. Normaler Level-Lauf: kein Ton-Knopf, Messzeile wie bisher, kein `AudioContext`
   (Tests oben + Browser-Prüfung durch Claude).
3. Testgelände: Ton-Knopf sichtbar, Anzeige `Welle x/y`. **„Klänge erklingen“ gilt erst nach
   Thomas' iPhone-Test** (PWA, Klingelschalter auf laut). Codex liefert im Bericht eine kurze
   Hör-Checkliste der 7 Klänge mit dem jeweiligen Auslöser im Spiel.
4. Kein neuer Netzzugriff, keine neue Datei unter `public/`, keine neue Abhängigkeit.
5. Status am Ende `IMPL_DONE` (Vermerk „Ton am Gerät ungeprüft“).

## Nicht tun
- Nichts an `src/scenes`, `src/systems`, `src/config`, Phaser-Ton (`noAudio`) bleibt.
- Keine Balance-, Optik- oder Ablaufänderung im Normal-Lauf.

## Implementation Summary

- Das Testgelände hat sieben synthetische Klänge, einen gespeicherten 🔊/🔇-Schalter neben INFO und ohne Prüfmodus die Zeile `Welle x/y`. Die gemeinsame Weiche `d9Aktiv` schaltet die Neuerungen für Testläufe frei. Die Tonfreigabe erfolgt beim Tippen, die Stimmen und Freigabe-Listener werden beim Verlassen aufgeräumt. Keine Audiodateien, zusätzlichen Netzzugriffe oder Abhängigkeiten.
- `npx tsc --noEmit` und `npm run build` erfolgreich. `npm run -s bots3d` vor und nach der Änderung bytegleich. Die erste Gesamtsuite fand einen Fehler in der Anbindung der Tonknopf-Beschriftung an eine DOM-Attrappe. Nach der Korrektur waren der Einzeltest und die zweite Gesamtsuite grün (618/618 Tests in 67 Dateien).
- Ton am Gerät ungeprüft. Thomas prüft ihn in der iPhone-PWA mit Klingelschalter auf laut. Claudes Browserprüfung für Normal-Lauf und Testgelände steht aus.
- Hörprobe im Testgelände: Pling beim Sammeln oder Vervielfachen, Eisklirren beim Säulentreffer, Glasbruch bei der Freigabe eines Fahrzeugs, dumpfer Einschlag beim Fahrzeugtreffer, metallischer Ton beim Bosstreffer, steigende oder fallende Tonfolge bei Sieg oder Niederlage und leises Knattern, solange die eigenen Soldaten an der Front Gegnerkontakt haben.

## Review (Claude 2026-12-23 15:10)
APPROVED bis auf Hörtest. tsc, 618 Tests, Build grün; bots3d bytegleich (selbst nachgeprüft). Browser (Vorschau): Normal-Lauf 0 AudioContext, kein Ton-Knopf, alte Messzeile; Testgelände Ton-Knopf sichtbar, Zeile "Welle 1/3", 1 AudioContext state running, Umschalten 🔊/🔇 geht, nach Lobby + neuem Testlauf weiterhin 1 Kontext. Offen: Thomas hört am iPhone (Klingelschalter laut), danach Go für Übernahme in den Normal-Lauf (nur d9Aktiv ändern).
