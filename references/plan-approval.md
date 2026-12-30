# Plan approval, explanation, and reporting

Red Pen **proposes before it edits**. This file defines the human checkpoint between planning and implementation, how to explain a finding on request, and what the final report looks like.

## When the approval gate applies

| Intent | Trigger examples | Behavior |
|---|---|---|
| **Diagnose only** | "find issues", "audit this", "what's wrong with X", "review this code", "diagnose" | Investigate and present findings as a plan card. **No edits, no SPEC unless asked.** Wait for the user to pick what to fix. |
| **Fix / implement** (default) | "fix X", "implement X", "build X", "red-pen this ticket" | Run the Lean or Risky flow, then stop at the **approval gate** and wait before editing. |
| **Auto** (opt-in) | "just do it", "auto", "no approval needed", "skip approval", "implement everything", "don't ask me" | Skip the approval gate; still run Gate 1 and Gate 2. Use only when the user explicitly asks (or project docs like `CLAUDE.md` / `AGENTS.md` set auto). |
| **Review diff only** | "review this diff", "review my PR" | Gate 2 Diff lens only; findings format, no edits. |
| **Thinking modes** | "challenge my assumptions", "stress-test this decision", "quiz me" | `references/stress-test-modes.md`. |

Direct tier (tiny, ≤1–2 files, no contract change, obvious fix) skips the gate — but if the work reveals unrelated issues, list them as deferred; do not expand scope.

The gate costs one message in the same session. It usually saves tokens by dropping work the user didn't want.

## The plan card

Present this after Gate 1 has been adjudicated and `SPEC.md` patched. Nothing has been edited yet — say so explicitly.

```
Found 4 issues in 3 files — nothing changed yet.

TL;DR: <one sentence: the main risk and the plan>.

1. [Blocker] <issue title> — `path/file.ts:190`
   Why it matters: <plain-language impact>
   Fix: <what will change>
2. [Major] ...
3. [Major] ...
4. [Minor] ...

Out of scope / deferred: <other findings you noticed but won't touch; include IDs>
Plan: <N files> · contract change: <none / what> · tests: <N negative + existing suite>
Risk / rollback: <low/med/high> — <how to undo>

Reply:
  go          → implement all
  go 1,3      → implement only these
  explain 4   → detail on item 4 before deciding
  plan only   → stop; keep SPEC.md, change nothing
  cancel      → stop and discard the plan
```

Rules for the card:
- Cap it at **7 visible items**; group the rest under "Other findings" or leave them in `SPEC.md`.
- Finding numbers are **stable IDs** — they map into `SPEC.md`, the implementation, the tests, and the final report.
- Lead with the summary; no raw diffs or code blocks in the card.
- If the harness has a structured question tool (Claude Code `AskUserQuestion`, OpenCode `question`, etc.), use it for the decision with options **Implement all / Pick subset / Plan only / Cancel**; otherwise print the card and wait.
- Do not mix the question with implementation in the same message — wait for the reply.

### Parsing the reply

| Reply | Action |
|---|---|
| `go`, "yes", "approved", "looks good", "implement all" | Implement every planned item |
| `go 1,3`, "only 1 and 3", "skip 2" | Implement only those IDs; move the rest to Deferred |
| `explain N`, "tell me more about N", "show me the code for N" | Use the Explain format below, then re-present the reply options |
| `plan only`, "don't code yet", "stop after the plan" | Stop. Leave `SPEC.md` on disk (or the findings list if no SPEC). Confirm no files were changed. |
| `cancel`, "stop", "never mind" | Stop. Edit nothing. Confirm no files were changed. |
| Anything else (questions, new constraints) | Answer or adjust the plan; the gate stays closed until an explicit approval |

**Scope guard:** approval covers only the listed items. If implementation uncovers a new contract change, a file outside the plan's blast radius, or an extra problem, pause and ask before expanding scope. Put newly found issues under Deferred.

## Explaining a finding (`explain N`)

Keep it under ~10 lines unless the user asks for depth:

```
### 4 — <issue title> [Major]
- What: <one sentence in plain language>
- Evidence: `path/file.ts:190` — "<short quote>"
- Impact: <who/what breaks in production>
- Options: A) <fix, effort/risk> · B) <alternative, effort/risk>
- Recommended: <A or B, and why>
- Confidence: N%
```

No code dump unless the user says "show me the code". If the user is a junior or asks "why is this dangerous?", add a 2–3 sentence mini-lesson, then return to the decision.

## Progress while implementing

One concise line per approved item, mapped to its ID:

```
[1/4] Fixing approval bypass — workspace-files.routes.ts
[2/4] Adding role re-check + negative test
```

Flag surprises immediately ("item 3 needs an extra file not in the plan — asking before I touch it"). Don't stream tool output.

## Final report

Use a table keyed by the same IDs:

```
Implemented 3 of 4 approved items — tests, lint, typecheck pass (commands below).

| # | Finding | Change | Proof | Status |
|---|---------|--------|-------|--------|
| 1 | Tool approval bypass | `routes/workspace-files.routes.ts:190` | `rejects non-owner approvals` + `pnpm test` ✓ | Done |
| 2 | ... | ... | ... | Done |
| 3 | ... | ... | ... | Deferred — needs migration |

Checks: `<test command>` ✓ · `<lint>` ✓ · `<typecheck>` ✓
Review (Gate 2): <PASS> or <accepted blocker fixed; rejected one-line reasons>
Deferred / out of scope: ...
Residual risk: ...
```

Never claim a pass without the command output. Keep accepted/rejected review findings to one line each.
