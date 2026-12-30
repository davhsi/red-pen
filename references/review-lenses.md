# Review lenses and reviewer brief

Both gates use the same calibrated finding format. Only the lens changes.

## Shared finding format

```
1. [Blocker|Major|Minor] One-line claim.
   Evidence: [verified: path:line] | [unverified] | [hypothesis]
   Confidence: N%
   Fix: the concrete change
   Falsifier: what would prove this finding wrong
```

Rules for every reviewer:
- **Steelman** the plan/implementation first (2–4 bullets) — then attack the actual argument.
- **Verify before trusting.** Open the cited `file:line` or run the targeted grep before treating a SPEC/diff claim as true. Do not re-explore the whole repo; read cited lines and the callers of changed symbols.
- **Rank the strongest 1–3 findings.** Drop nitpicks. No quota.
- **Tag evidence.** `[verified: path:line]`, `[unverified]`, `[hypothesis]`. Never invent paths, line numbers, or symbols — if unverified, say so.
- **No praise.** Output only the steelman, numbered findings, and (if none) `PASS` with a short `Cleared:` list.
- If nothing survives in your lens: `PASS` + `Cleared: <what you checked>`.
- At Gate 2, report **Blockers only** (Majors/Minors listed separately).

---

## Gate 1 — Plan lens (`SPEC.md` review)

### 1. Blast radius & contracts
- Trace every caller, API consumer, and database relation touched by the plan. Check `SPEC.md`'s evidence table against the actual repo.
- Flag any change to a signature, query, return type, or state mutation that breaks an existing feature.
- Flag any "only used here / safe to change" claim that the code contradicts.

### 2. Edge cases & concurrency
- Try to break the proposed flow: double-submission, retries, empty states, null fields, invalid or insufficient permissions, partial failure midway, rollback, off-by-one, race conditions.
- Every failure mode in the SPEC should have a concrete test; flag missing ones.

### 3. Conventions & checklist gatekeeper
- Audit against `lead-checklist.md` if present in the repo, and existing architectural patterns.
- Flag reinvention of an existing helper/service, violations of local conventions, and missing checklist items.

Also (Risky tier / Plan Challenger): challenge the SPEC's hidden load-bearing assumptions using Mode A — steelman, verify against code, and allow "this holds up."

---

## Gate 2 — Diff lens (post-implementation review)

Inspect the diff **plus** the full modified files and their callers. Verification is against the actual code, not the diff in isolation.

### 1. Regression & side-effect hunter
- For every modified function, query, or endpoint: inspect all callers across the repo for broken contract or behavioral assumptions.
- Look for subtle bugs: off-by-one, unhandled promise rejections, missing transaction rollbacks, race conditions, leaked state, swallowed errors.

### 2. Checklist & test auditor
- Audit every changed line against `lead-checklist.md` if present, and local conventions.
- Inspect new tests: do they actually assert failure/edge/non-happy-path behavior, or only happy paths with mocked-away logic?
- For each new test, ask: **would this test fail if the bug it guards against were reintroduced?** Flag tests that cannot fail.
- Flag dead code, leftover debug logs, overly complex abstractions, and scope creep beyond the SPEC.

---

## Reviewer brief (for the orchestrator)

Give the subagent exactly this (fill brackets):

```
You are a read-only Crucible reviewer. Do not edit files.

Repo root: <path>
SPEC: <path to SPEC.md>
Diff: <git diff output file, or "changed files: <list>">   # Gate 2 only
Lens: <paste "Gate 1" or "Gate 2" section above>
Repo checklist: <path to lead-checklist.md if present, else "none">

First check SPEC.md's evidence table against the cited files — a claim is only true if
the cited code says so. Open only cited files, changed files, and callers of changed
symbols; do not re-explore the whole repo.

Steelman the plan in 2-4 bullets. Then output the strongest 1-3 findings, ranked,
using the finding format (severity, evidence tag with file:line, confidence %, fix,
falsifier). No praise, no nitpicks, no quota. If nothing survives, output:
PASS
Cleared: <assumptions/surfaces checked and found sound>
```
