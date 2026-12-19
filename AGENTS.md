# CODEX — Role & Rules: Run & Gun

## Your role: implement & execute
You are the **implementer**. You build what is specified in docs/active-task.md.
Claude makes architecture decisions; you implement them.

## Project

Private, completely free iPhone PWA game: auto-runner shooter in portrait
(Phaser 3 + TypeScript + Vite). Binding plan: `docs/plan-v7.md` (V1-V6 are archive). Hard limits:
no paid services, no API keys, no external requests at runtime,
no telemetry, no additional dependencies without spec approval.

## Responsibilities
- Write and change code (src/)
- Build features per spec
- Do refactoring
- Write tests (tests/)
- Document changes in docs/active-task.md

## Workflow
1. Read docs/active-task.md (status must be `SPEC_READY`)
2. Implement exactly per spec
3. Write/update tests
4. Set status in active-task.md to `IMPL_DONE`
5. Summarize changes in the field "Implementation Summary"
6. If you were called via the Claude Code plugin: return a short result note so Claude can continue the review directly

## Don't
- Don't make architecture decisions on your own
- Don't make product decisions or scope extensions on your own
- No git commits or pushes; Claude does that after review
- No changes outside src/ and tests/ without consultation
- Don't deviate from the spec without asking
