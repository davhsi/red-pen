# `SPEC.md` template

Write this file in the repo root (or the task's designated docs folder) before implementation. Keep it factual and checkable — other agents will verify it against the code.

```markdown
# SPEC — <task title>

Status: draft | reviewed | approved
Tier: standard | risky
Date: <YYYY-MM-DD>

## 1. Goal and non-goals
- Goal: one sentence describing the user-visible outcome.
- Non-goals: what this explicitly does not do.

## 2. Decision record
<!-- Risky tier: full Mode B. Standard tier: first two bullets suffice. -->
- Chosen approach:
- Alternatives rejected and why:
- Reversibility (easy/hard) and stakes:
- Pre-mortem (top 3 reasons this fails):
- Leading indicators of failure:
- Verdict: verdict + confidence %; the one condition under which the plan fails:

## 3. Evidence table
Every claim about the codebase must cite where it came from. `[verified]` means someone
actually opened the file or ran the command.

| Claim | Evidence (`file:line` or command output) | Status |
|---|---|---|
| `foo()` is called by only these 3 places | `rg -n "foo\\(" src/` → paths | verified |

## 4. Files and contracts
### Files to modify / create
| File | Change |
|---|---|

### Contract / data-flow changes
- Signature / return type / schema changes:
- Request → handler → service → repository → response data flow:
- Shared state touched:

## 5. Blast radius
Everything outside the directly changed files that could break:
- Callers / consumers (with `file:line`):
- Other features relying on the same query/schema/state:
- What breaks if each contract change is wrong:

## 6. Failure modes (at least 5)
| # | Failure | Trigger | Impact | Severity | Detect / verify by |
|---|---|---|---|---|---|
| 1 | e.g. duplicate row on retry | double-submit / retry | high | Blocker | integration test with two concurrent requests |

Consider: race conditions, null/empty inputs, unauthorized roles, partial DB writes,
network retries, timeouts, idempotency, off-by-one, stale cache.

## 7. Implementation plan
Numbered, step-by-step, exact files:
1. ...

## 8. Edge cases and negative-case tests
| Case | Input / condition | Expected behavior | Test type |
|---|---|---|---|
| empty list | no rows | returns `[]` with 200, not 500 | unit |

Each negative test must be able to fail before the fix and pass after it.

## 9. Checklist compliance
If the repo has `lead-checklist.md` (or an equivalent conventions doc), list each item and
how this plan satisfies it. Otherwise note existing helpers/patterns being reused.

## 10. Assumptions and falsifiers
- Assumption: ... | If false: ... | How to check:
- What would falsify this plan:

## 11. Deviations log
<!-- Filled during implementation. Do not silently redesign. -->
- <date> — SPEC item # — what differed — reason — test added/adjusted
```

## Notes for the author

- An evidence row with no file/line is a liability — mark it `[unverified]` honestly rather than dressing up a guess.
- Keep the evidence table to claims that actually change the implementation or review.
- The verifier will check your evidence table first; a false citation invalidates the finding based on it.
