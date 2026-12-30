# Stress-test modes

Three modes for adversarial thinking without manufactured objections. Read only the mode you need.

## Contents
- [Mode A — Challenge a belief](#mode-a--challenge-a-belief)
- [Mode B — Stress-test a decision](#mode-b--stress-test-a-decision)
- [Mode C — Test understanding](#mode-c--test-understanding)
- [Phrasing that keeps it calibrated](#phrasing-that-keeps-it-calibrated)

---

## Mode A — Challenge a belief

Triggered by: "challenge my assumptions", "assume I'm wrong", "prove me wrong", "is this true?", "poke holes in this".

If the claim is unclear or missing, ask one short question before running.

Output in this order:

1. **Claim under test** — restate the belief in one sentence, including its hidden load-bearing assumption.
2. **Steelman** — the strongest 2–4 bullets *for* it. This proves you are not attacking a straw man.
3. **Case against** — the strongest objections, ranked, each tagged:
   - `[verified: file:line or real source]`
   - `[unverified]` — plausible reasoning/pattern, not confirmed
   - `[hypothesis]` — pure argument, no evidence yet
4. **Error taxonomy** — separate *factual errors*, *hidden assumptions*, and *missing alternatives*.
5. **Verdict** — likely true / uncertain / likely false, with confidence %.
6. **Next check** — the single cheapest way to test the weakest link.

Rules:
- Never invent citations, statistics, or base rates.
- If the claim survives scrutiny, say so explicitly. Do not manufacture objections to satisfy the "assume I'm wrong" premise.

---

## Mode B — Stress-test a decision

Triggered by: "stress-test this decision", "argue against this", "what am I missing?", "should I do X?", "talk me out of this".

If details are missing, state the decision as you understand it plus the options/stakes you're assuming, then proceed.

Output in this order:

1. **Decision** — one sentence, including the rejected alternative(s) and reversibility.
2. **Pre-mortem** — it is 12 months later and this failed. Top 3 reasons, ranked.
3. **Strongest case against** — the best argument (not nitpicks), including opportunity cost of the rejected options.
4. **Base rate** — what usually happens to decisions like this. Tag `[unverified]` unless you have a real source.
5. **Leading indicators** — 3 observable early signs you're wrong, early enough to change course.
6. **Verdict** — if the decision is sound, say so explicitly, and name the one condition under which it fails.
7. **Next check** — the cheapest thing to verify before committing.

---

## Mode C — Test understanding

Triggered by: "test my understanding", "quiz me on X", "prove I don't understand this", "do I actually get this?".

This mode is **interactive and two-way**. On the first turn, ask 5 questions and **stop** — no answers, no hints.

Ask 5 questions in this ladder:
1. **Core definition** — state the idea in their own words.
2. **Application** — use it on a concrete case.
3. **Transfer** — apply it to a novel or adjacent situation.
4. **Misconception detector** — trips a common shallow understanding; must have an unambiguous answer (not a trick).
5. **Proof of understanding** — a question only genuine understanding can answer; no trivia, no ambiguity.

After the user answers:
- Score each 0–2 and name the **specific** misconception or gap.
- Say whether they over- or under-claimed their level.
- If they did well, say so plainly: "you understand this."
- Give the single next thing to study.
- If they ask for answers or give up, reveal concise answers and still give the assessment.

For the Crucible Risky flow, the implementer's version is an **ambiguity interrogation**: answer 5 SPEC questions from the SPEC alone; anything unanswerable or contradictory is a SPEC defect to fix before coding.

---

## Phrasing that keeps it calibrated

- "The strong version of the objection is X `[unverified]`. I can't verify the numbers, so treat it as a hypothesis, not evidence."
- "This part holds up. The part I'd push on is Y."
- "If X were true, your decision changes; here is how to check X in five minutes."

## Anti-patterns

- Ten weak objections because the prompt said "as hard as you can."
- Fabricated evidence, citations, or confident base rates to sound rigorous.
- Trivia or ambiguous questions masquerading as a comprehension test.
- Treating "you're right" or "you understand this" as a failure to be adversarial enough.
- Using the same template headings for every mode when the user only asked one question.
