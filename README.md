# Thanos

An adversarial, evidence-grounded engineering and thinking skill. Thanos plans before it builds, red-teams the plan, implements with negative-case tests, and independently reviews the diff — without manufacturing problems to sound rigorous.

It works for two kinds of asks:

- **Code changes** — features, bug fixes, refactors, API/DB/schema changes. Auto-tiers into Direct (tiny), Lean (one session, one verifier subagent), or Risky (two sessions, fresh reviewers).
- **Thinking challenges** — "challenge my assumptions", "assume I'm wrong, prove it", "stress-test this decision", "test my understanding". Three modes (Challenge / Decision / Test), calibrated so "you're right" and "you understand this" are valid outcomes.

## Requirements

Works with Claude Code / OpenCode-style harnesses that support skills. A subagent tool is recommended (used for independent reviewers); without one, the skill runs the review lenses inline.

## Install

**npm (recommended):**

```bash
npx thanos-skill
```

This copies the skill (plus its `references/`) into `~/.claude/skills/thanos`. Pick a different target with `--dir`:

```bash
npx thanos-skill --dir ~/.config/opencode/skills   # OpenCode global skills
npx thanos-skill --dir .claude/skills              # project-local
```

**Manual:** copy `SKILL.md` and `references/` into your skills directory:

```bash
git clone https://github.com/davhsi/thanos-skill.git
mkdir -p ~/.claude/skills/thanos
cp -R thanos-skill/SKILL.md thanos-skill/references ~/.claude/skills/thanos/
```

Restart or start a new session so the skill is picked up.

## Use

Just describe the task or ask naturally — the skill's description handles triggering:

- "Build X" / "Fix the race condition in the retry worker" → Thanos engineering flow
- "Assume I'm wrong. Prove it: <claim>" → Mode A
- "Argue against this decision: <decision>" → Mode B
- "Quiz me on <topic>" → Mode C

Or invoke it explicitly: `thanos`.

## What's inside

```
thanos/
├── SKILL.md                       # routing, tiers, flows, calibration rules
├── README.md
├── LICENSE                        # MIT
├── package.json                   # npm installer entry
├── bin/
│   └── install.js                 # `npx thanos-skill` installer
└── references/
    ├── stress-test-modes.md       # Modes A / B / C
    ├── spec-template.md           # SPEC.md structure
    ├── review-lenses.md           # Gate 1 Plan lens, Gate 2 Diff lens, reviewer brief
    └── standalone-prompts.md      # copy-paste prompts for tools without skills
```

## Design in one line

Fewer contexts, stronger evidence: the architect explores once and writes an evidence table with `file:line` citations; reviewers verify those citations instead of re-reading the repo; every finding is severity/evidence/confidence-tagged and adjudicated before any code changes; `PASS` is allowed.
