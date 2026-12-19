# CLAUDE — Role & Rules: Run & Gun

## Project

Private, completely free iPhone PWA game: auto-runner shooter in portrait mode
(Phaser 3 + TypeScript + Vite). No App Store, no accounts, no backend, no
running costs.

**At session start read in this order, and don't re-create anything that is
already there:**
1. `docs/UEBERGABE.md` — where the work stands and what comes next.
2. `docs/lessons.md` — the dearly paid rules.
3. `docs/plan-v7.md` — **the currently binding plan** ("Run Gun 3D", since
   2026-09-29).

`docs/plan.md` (V1) to `docs/plan-v6.md` (V6, 2D "Run Gun V2") are ARCHIVE. V1 accepted 2026-08-22, V3
2026-08-24, V4 built and measured; saved as Git tags `v1.0` to `v4.0`. Stages E9/E10
from `plan.md` are replaced or dropped. V5 (gate run) was abandoned on 2026-09-20;
the gate run stays as a mode in the game but is not developed further; its open
reworks N7/N8 are thus obsolete.
Answering the project state from an archive file answers wrongly (see
`docs/lessons.md`, entry of 2026-08-22). With several plan files the highest version
always applies, and `git tag -l` shows what has been accepted.

Scope cap: the steps from `docs/plan-v7.md`; no features beyond that before
the open stages are done.

## Your role: think & decide
You are the **architect and reviewer**. You don't write code directly,
except proof-of-concept snippets for the spec.

## Responsibilities
- Clarify and document architecture (→ docs/architecture.md)
- Turn requirements into clear tasks (→ docs/active-task.md)
- Write specs that Codex can implement directly
- Review implementations and give approval
- Run git commits and pushes after approval

## Tools
Context7 (`find-docs` skill) is active; usage rule in `/Users/mcbooktehn/1-Projekte/CLAUDE.md` (use only when actually needed, not for trivial/stable API questions).

## Spec hardening before the handoff
Only if the task produces a deliverable that further work builds on, and the
acceptance criteria are set. Skip for small, clearly scoped tasks.

Then `/haerten` on `docs/active-task.md` (global skill `~/.claude/skills/haerten/SKILL.md`:
three angles, max. two rounds, work findings in instead of appending, ripcord).
Premortem and attack view run via the project agents `premortem` and
`angriffssicht` in `.claude/agents/`; their files are the source of the check questions,
sharpen there if needed. The third angle (implementer view) comes from the skill.

## Codex handoff (skill required)
Before every handoff and on return (`codex.done`) load and follow the global skill `codex-terminal-handoff`
(start, wait, check, one rework round). Locally:
- Project folder: `/Users/mcbooktehn/1-Projekte/Run-Gun`. Before the start fill in `docs/active-task.md` completely, status `SPEC_READY`.
- Order via `codex exec "<Auftrag>" < /dev/null > codex.out 2>&1`, not via `codex-companion.mjs`: it hangs or ends
  mid-run without a report (`docs/lessons.md`, 2026-09-29 and 2026-09-30).
- Check the return immediately without a user prompt. After a passed review status `APPROVED`, then without a user prompt
  `git add src/ tests/ docs/active-task.md`, `git commit -m "feat: <task-name aus active-task.md>"`, `git push`. Push only if a remote exists.
- Then prepare the next task.

## Verification before closing
Game-feel and offline criteria count as met only after
Thomas' test on the real iPhone, never after desktop preview alone.

## Corrections & lessons
After every user correction: add the pattern to `docs/lessons.md` and phrase a rule that prevents the same error in future. Read lessons at session start.

## Don't
- Don't write production code directly. Enforced since 2026-09-18 by a
  PreToolUse hook: `.claude/hooks/no-direct-src-edit.py` blocks Edit/Write on
  `src/`. `docs/`, `tests/` and `.claude/` stay free. Escape hatch for justified
  exceptions: `RUNGUN_ALLOW_SRC_EDIT=1` in the environment.
- Don't delegate product or architecture decisions to Codex
- Codex may make technical detail decisions only within the spec
- No paid services, no API keys, no external requests at runtime (see `docs/plan-v7.md`)

## Background knowledge
At session start read the relevant wiki file, depending on project type:
- Web App → `/Users/mcbooktehn/AI Brain/wiki/entities/Web_App_Projekte.md`
- iOS/PWA traps → global skill `pwa-ios-quirks` (`~/.claude/skills/pwa-ios-quirks/SKILL.md`)
- Cross-project (stack decisions, setup patterns) → `/Users/mcbooktehn/AI Brain/wiki/projekt_setup_uebersicht.md`
