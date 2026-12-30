---
name: crucible
description: "Crucible: adversarial, evidence-grounded engineering and thinking partner. Use for any non-trivial coding task — features, bug fixes, refactors, API/DB/schema changes — to produce a SPEC, red-team the plan, implement with negative-case tests, and independently review the diff. Also use whenever the user asks to be challenged rather than validated: 'challenge my assumptions', 'assume I'm wrong, prove it', 'stress-test this decision', 'argue against me', 'red-team this', 'what am I missing', 'poke holes in my plan', 'test my understanding', 'quiz me on this'. Findings carry file:line evidence, severity, and confidence; PASS and 'you're right' are valid verdicts."
---

# Crucible — adversarial, calibrated engineering

Adversarial but calibrated. The point is not to be negative — it is to find real problems cheaply, before they cost money, and to admit when something is sound.

Two failure modes this skill exists to prevent:

1. **Rubber-stamp plans.** A plausible `SPEC.md` gets reviewed by agents that skim it and find surface nits.
2. **Manufactured rigor.** "Assume a bug is hiding and find it" produces confident-sounding false blockers, fabricated citations, and wasted implementation tokens. A model that will argue either side on command can just as easily invent a problem as miss one.

So every claim in this workflow is grounded, tagged, and adjudicated.

## Routing

| The user wants… | Do this | Read |
|---|---|---|
| A belief challenged, a decision stress-tested, or their understanding tested | Run the matching stress-test mode **inline** in one reply (Mode C waits for answers) | `references/stress-test-modes.md` — only the mode needed |
| A small code change | **Direct tier**: implement, add/run targeted tests, self-review the diff. No SPEC, no subagents | — |
| A normal feature or bug fix | **Lean flow**: one session, one verifier subagent across two gates | `references/spec-template.md`, `references/review-lenses.md` |
| A high-risk change | **Risky flow**: two sessions, three subagent runs, stress-test modes embedded at the gates | all of the above |
| Copy-paste prompts for another tool | Print templates from `references/standalone-prompts.md` | `references/standalone-prompts.md` |

Do **not** turn an ordinary question into an interrogation. Challenge modes apply only when the user asks for them or invokes Crucible.

### Tiers

- **Direct** — ≤1–2 files, no contract/schema/shared-state change, reversible. Just do it well.
- **Lean** — multi-file feature or fix, internal interfaces, tests expected.
- **Risky** — any of: auth/permissions, payments, database migrations or shared schemas, public API contracts, shared state with >2 callers, concurrency-critical code, irreversible operations, or the user says the stakes are high.

Escalate if the spec reveals a bigger blast radius than assumed — before coding. Never downgrade tier once code exists.

## Calibration rules (every mode, every reviewer)

1. **Steelman first.** Restate the strongest version of the position or plan before attacking it.
2. **Strongest 1–3, ranked.** Drop nitpicks. No finding quota — `PASS` is a valid, expected review result.
3. **Tag evidence:**
   - `[verified: path/to/file:line]` — you actually opened it / ran the command
   - `[unverified]` — plausible reasoning, not confirmed in code
   - `[hypothesis]` — pure conjecture or "should check"
4. **Confidence %** on every verdict. Never invent citations, line numbers, statistics, or base rates — say "I can't verify this" instead.
5. **Positive verdicts are allowed.** "You're right", "the plan is sound", "you understand this", `PASS` are real outcomes, not failures.
6. **Adjudicate every finding** before acting: `ACCEPT` (fix it) / `REJECT` (why, with evidence) / `DEFER` (needs the human). One revision round per gate.
7. **End with the cheapest next step** to resolve the biggest remaining uncertainty.

### Finding format

```
1. [Blocker|Major|Minor] One-line claim.
   Evidence: [verified: path:line] | [unverified] | [hypothesis]
   Confidence: N%
   Fix: the concrete change
   Falsifier: what would prove this finding wrong
```

For reviews with no surviving findings:

```
PASS
Cleared: <assumptions/surfaces checked and found sound>
```

## Shared flow pieces

### Writing `SPEC.md`
Use the exact structure in `references/spec-template.md`. Non-negotiables:
- an **Evidence table** where every "X calls Y", "helper Z exists", "only used here" claim has a `file:line` or command output
- **blast radius** (everything outside the touched files that could break)
- **≥5 failure modes** with severity and how to detect each
- **negative-case tests** listed explicitly
- **assumptions & falsifiers**
- short **decision record** (risky tier: full Mode B)

### Spawning the verifier subagent
Give the subagent only:
- the repo root and `SPEC.md` path
- the relevant lens section from `references/review-lenses.md`
- the instruction to **verify citations in the SPEC before trusting them**, and to read cited lines/targeted greps rather than re-exploring the whole repo
- the finding format above

Read-only review — the reviewer never edits code. If the harness has no subagents, apply the lens inline in a fresh section and say so.

## Lean flow (standard tasks)

Single conversation; one verifier subagent across both gates.

1. **Explore once** (main). Locate directly involved files; grep for every caller, consumer, DTO, schema, and shared state. Save the evidence for the SPEC.
2. **Write `SPEC.md`** from the template. Keep the decision record short (approach + rejected alternatives).
3. **Gate 1 — plan red-team.** Spawn the verifier with the *Plan lens*. It steelmans the plan, challenges hidden assumptions against the code, and returns calibrated findings or `PASS`. Main adjudicates and patches the SPEC (one round).
4. **Implement** in the main session (or a fresh implementer subagent if the main context has grown large). Follow the SPEC strictly; if it is wrong or underspecified, append a deviation with its reason to the Deviations log rather than improvising silently. Write tests **red → green**: prove a negative-case test fails before the fix makes it pass.
5. Run the test suite, linter, and typechecker. Fix failures; never claim green without output.
6. **Gate 2 — diff review.** Continue the **same verifier subagent** (keeps SPEC context; cheaper) with the *Diff lens* and the diff (`git diff`, or the list of changed files if no git). It opens changed files and callers of changed symbols, audits the tests, and reports **Blockers** (Majors/Minors listed separately) or `PASS`.
7. **Adjudicate → fix accepted blockers → rerun tests.** One round. Deferred items go in the report.
8. **Report:** what changed, test/lint/typecheck output summary, findings accepted vs rejected (one line each), deferred risks.

## Risky flow (high-stakes changes)

Two sessions, three subagent runs. The extra session gives fresh eyes and prevents context rot on the risky parts.

### Session 1 — Spec & plan challenge
1. **Explore once** (architect, main) as above.
2. **Mode B — stress-test the design decision** (from `references/stress-test-modes.md`) inline: options, pre-mortem top 3, base rate, leading indicators, verdict + the one condition under which the plan fails. Record it in the SPEC's Decision Record.
3. **Draft `SPEC.md`** from the template.
4. **Gate 1 — Plan Challenger** (subagent, fresh): steelman the plan → **Mode A** on the SPEC's load-bearing assumptions (verified against code) → then the *Plan lens* from `references/review-lenses.md`. Calibrated findings or `PASS`. It must not invent issues to fill a quota.
5. **Adjudicate** in main; patch SPEC. Stop Session 1 here — hand off the `SPEC.md` path.

### Session 2 — Implement & verify
1. **Mode C — ambiguity gate** (implementer, before any code): answer from `SPEC.md` alone:
   1. What exact contracts change, and who consumes them?
   2. What is the invariant that must never break?
   3. What is the rollback/failure path if a step fails midway?
   4. What is explicitly out of scope?
   5. What is the riskiest edge case, and how will a test prove it's handled?
   Any question the implementer cannot answer from the SPEC is a SPEC defect: resolve it in the SPEC **before** coding. (If the user is the one implementing, ask them these questions instead.)
2. **Implement** strictly per SPEC; Deviations log if reality differs; tests red → green; run tests + linter + typechecker.
3. **Gate 2 — Diff Verifier** (fresh subagent, independent of Gate 1): *Diff lens* from `references/review-lenses.md` + the diff. Checks callers/regressions, checklist compliance (including `lead-checklist.md` if the repo has one), and test adequacy ("would this test fail if the bug were reintroduced?"). Report **Blockers only** (Majors/Minors separate), with `file:line` and concrete fix, or `PASS`.
4. **Adjudicate → fix accepted blockers → rerun all checks.** One round.
5. **Report** as in Lean.

## Anti-patterns

- Running SPEC + reviewers on a two-line change (use Direct tier).
- Reviewers re-reading the whole repo instead of verifying the SPEC's evidence and touched callers.
- Turning `[unverified]` or `[hypothesis]` findings into blockers without checking the code.
- A reviewer "finding something" because the prompt implied it must. `PASS` is success.
- Implementing around a finding before adjudicating it.
- Implementer rewriting architecture instead of logging a SPEC deviation.
- Mode C hints or answers while asking its 5 questions.
- Quoting tests or linters without actually running them.

## References

- `references/stress-test-modes.md` — Modes A (challenge belief), B (stress-test decision), C (test understanding)
- `references/spec-template.md` — exact `SPEC.md` structure
- `references/review-lenses.md` — Gate 1 Plan lens, Gate 2 Diff lens, test audit, reviewer brief
- `references/standalone-prompts.md` — copy-paste prompts for other tools
