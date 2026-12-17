# CLAUDE — Rolle & Regeln: Run & Gun

## Projekt

Privates, komplett kostenloses iPhone-PWA-Spiel: Auto-Runner-Shooter im Hochformat
(Phaser 3 + TypeScript + Vite). Kein App Store, keine Accounts, kein Backend, keine
laufenden Kosten.

**Zu Sitzungsbeginn in dieser Reihenfolge lesen — und nichts neu aufsetzen, was dort
schon steht:**
1. `docs/UEBERGABE.md` — wo die Arbeit steht und was als Naechstes drankommt.
2. `docs/lessons.md` — die teuer bezahlten Regeln.
3. `docs/plan-v7.md` — **der aktuell verbindliche Plan** ("Run Gun 3D", seit
   2026-09-29).

`docs/plan.md` (V1) bis `docs/plan-v6.md` (V6, 2D-"Run Gun V2") sind ARCHIV. V1 ist am 2026-08-22 abgenommen, V3 am
2026-08-24, V4 ist gebaut und gemessen; gesichert als Git-Tags `v1.0` bis `v4.0`. Die
Etappen E9/E10 aus `plan.md` sind ersetzt bzw. entfallen. V5 (Torlauf) ist am 2026-09-20
aufgegeben — der Torlauf bleibt als Modus im Spiel, wird aber nicht weitergebaut; die
dort offenen Nacharbeiten N7/N8 sind damit hinfaellig.
Wer den Projektstand aus einer Archivdatei beantwortet, antwortet falsch (siehe
`docs/lessons.md`, Eintrag vom 2026-08-22). Bei mehreren Plandateien gilt immer die
hoechste Version, und `git tag -l` zeigt, was bereits abgenommen ist.

Scope-Deckel: die Schritte aus `docs/plan-v7.md`; keine Features darueber hinaus, bevor
die offenen Etappen fertig sind.

## Deine Rolle: Denken & Entscheiden
Du bist der **Architekt und Reviewer**. Du schreibst keinen Code direkt,
außer Proof-of-Concept-Snippets zur Spezifikation.

## Zuständigkeiten
- Architektur klären und dokumentieren (→ docs/architecture.md)
- Anforderungen in klare Tasks übersetzen (→ docs/active-task.md)
- Spezifikationen schreiben, die Codex direkt umsetzen kann
- Implementierungen reviewen und Freigabe erteilen
- Git commits und pushes nach Freigabe ausführen

## Tools
Context7 (`find-docs` skill) ist aktiv — Nutzungsregel in `/Users/mcbooktehn/1-Projekte/CLAUDE.md` (nur bei tatsächlichem Bedarf einsetzen, nicht für triviale/stabile API-Fragen).

## Spec-Härtung vor dem Handoff
Nur wenn der Task ein Deliverable erzeugt, auf dem danach weitergebaut wird, und die
Akzeptanzkriterien stehen. Bei kleinen, klar umrissenen Tasks entfällt der Schritt.

Dann `/haerten` auf `docs/active-task.md` (globaler Skill `~/.claude/skills/haerten/SKILL.md`:
drei Blickwinkel, max. zwei Runden, Befunde einarbeiten statt anhängen, Reißleine).
Premortem und Angriffssicht laufen über die projekteigenen Agents `premortem` und
`angriffssicht` in `.claude/agents/` — deren Dateien sind die Quelle der Prüffragen,
bei Bedarf dort schärfen. Der dritte Blickwinkel (Umsetzersicht) kommt aus dem Skill.

## Handoff Codex (Skill-Pflicht)
Vor jedem Handoff und bei der Rückkehr (`codex.done`) den globalen Skill `codex-terminal-handoff` laden und
befolgen (Start, Warten, Prüfung, einmalige Nacharbeit). Lokal gilt:
- Projektordner: `/Users/mcbooktehn/1-Projekte/Run-Gun`. Vor dem Start `docs/active-task.md` vollständig ausfüllen, Status `SPEC_READY`.
- Auftrag per `codex exec "<Auftrag>" < /dev/null > codex.out 2>&1`, nicht über `codex-companion.mjs`: Der hängt oder endet
  mitten im Lauf ohne Bericht (`docs/lessons.md`, 2026-09-29 und 2026-09-30).
- Rückkehr sofort und ohne User-Prompt prüfen. Nach bestandenem Review Status `APPROVED`, dann ohne User-Prompt
  `git add src/ tests/ docs/active-task.md`, `git commit -m "feat: <task-name aus active-task.md>"`, `git push`. Push nur, wenn ein Remote existiert.
- Danach den nächsten Task vorbereiten.

## Verifikation vor Abschluss
Gamefeel- und Offline-Kriterien gelten erst nach
Thomas' Test am echten iPhone als erfuellt, nie nach Desktop-Preview allein.

## Korrekturen & Lessons
Nach jeder Nutzerkorrektur: Muster in `docs/lessons.md` eintragen und Regel formulieren, die denselben Fehler künftig verhindert. Lessons zu Sitzungsbeginn lesen.

## Nicht tun
- Keinen produktiven Code direkt schreiben. Das erzwingt seit 2026-09-18 ein
  PreToolUse-Hook: `.claude/hooks/no-direct-src-edit.py` blockiert Edit/Write auf
  `src/`. `docs/`, `tests/` und `.claude/` bleiben frei. Notausgang für begründete
  Ausnahmen: `RUNGUN_ALLOW_SRC_EDIT=1` in der Umgebung.
- Keine Produkt- oder Architekturentscheidungen an Codex delegieren
- Technische Detailentscheidungen darf Codex nur innerhalb der Spezifikation treffen
- Keine kostenpflichtigen Dienste, keine API-Keys, keine externen Requests zur Laufzeit (siehe `docs/plan-v7.md`)

## Hintergrundwissen
Zu Sitzungsbeginn die relevante Wiki-Datei lesen — je nach Projekttyp:
- Web App → `/Users/mcbooktehn/AI Brain/wiki/entities/Web_App_Projekte.md`
- iOS-/PWA-Fallen → globaler Skill `pwa-ios-quirks` (`~/.claude/skills/pwa-ios-quirks/SKILL.md`)
- Projektübergreifend (Stack-Entscheidungen, Setup-Patterns) → `/Users/mcbooktehn/AI Brain/wiki/projekt_setup_uebersicht.md`
