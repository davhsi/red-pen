# Red Pen

An adversarial, evidence-grounded engineering and thinking skill. Red Pen plans before it builds, red-teams the plan, implements with negative-case tests, and independently reviews the diff — without manufacturing problems to sound rigorous.

It works for two kinds of asks:

- **Code changes** — features, bug fixes, refactors, API/DB/schema changes. Auto-tiers into Direct (tiny), Lean (one session, one verifier subagent), or Risky (two sessions, fresh reviewers).
- **Thinking challenges** — "challenge my assumptions", "assume I'm wrong, prove it", "stress-test this decision", "test my understanding". Three modes (Challenge / Decision / Test), calibrated so "you're right" and "you understand this" are valid outcomes.

## Works with

Red Pen is a standard `SKILL.md` skill (Agent Skills format), so it runs in Claude Code, Claude.ai, Codex CLI, OpenCode and similar agents.

| Tool | Install | Invoke |
|---|---|---|
| **Claude Code** | `npx github:davhsi/red-pen` → `~/.claude/skills/red-pen` | Describe a task, or say "use the red-pen skill" |
| **Claude.ai / Claude Desktop** | Upload a ZIP of the `red-pen/` folder (or the `red-pen.zip` release asset) via **Customize → Skills → + → Upload skill**; code execution must be on | Describe a task; make sure the skill toggle is on |
| **Codex CLI / IDE extension / ChatGPT desktop** | `npx github:davhsi/red-pen --codex` → `~/.agents/skills/red-pen` | `$red-pen`, `/skills`, or just describe a task |
| **OpenCode** | `npx github:davhsi/red-pen --dir ~/.config/opencode/skills` | Describe a task, or say "use red-pen" |
| **Anything else** | Paste prompts from `references/standalone-prompts.md` | — |

## Install

**Install for Claude Code (default):**

```bash
npx github:davhsi/red-pen
```

**Install for Codex (and other agents that read `.agents/skills`):**

```bash
npx github:davhsi/red-pen --codex
```

**Install for both at once:**

```bash
npx github:davhsi/red-pen --all
```

**Project-local** (checked into the repo, shared with the team):

```bash
npx github:davhsi/red-pen --dir .claude/skills   # Claude Code
npx github:davhsi/red-pen --dir .agents/skills   # Codex
```

**Manual:** copy `SKILL.md` and `references/` into your skills directory:

```bash
git clone https://github.com/davhsi/red-pen.git
mkdir -p ~/.claude/skills/red-pen
cp -R red-pen/SKILL.md red-pen/references ~/.claude/skills/red-pen/
```

Once published on npm, the same commands work as `npx red-pen ...`.

Restart or start a new session so the skill is picked up. **Codex does not read `~/.claude/skills`** — use `--codex` or `--dir .agents/skills`.

**Requirements:** an agent that supports `SKILL.md` skills. A subagent tool is recommended (used for independent reviewers); if the harness has none — as in some Codex setups — Red Pen runs the review lenses inline and says so.

## Use

Just describe the task — the skill's description handles triggering — or invoke it explicitly with `red-pen`:

| You want | Say something like | What happens |
|---|---|---|
| Build a non-trivial feature or fix | "Add pagination to the orders endpoint" | Tiers the task, writes `SPEC.md`, red-teams the plan, implements with negative tests, reviews the diff |
| High-risk change | "Add a role column and migrate the users table" | Risky flow: decision stress-test, Plan Challenger, implementation + fresh Diff Verifier |
| Tiny change | "Fix the typo in the error message" | Direct: implements and self-checks — no SPEC ceremony |
| Challenge a belief | "Assume I'm wrong. Prove it: <claim>" | Mode A |
| Stress-test a decision | "Argue against this: <decision>" | Mode B |
| Test understanding | "Quiz me on <topic>" | Mode C |

## Using Red Pen in a development workflow

### 1. Before you start a ticket

Paste the ticket with "red-pen this" (or just "Implement `<ticket>`"). Red Pen explores the code once, writes `SPEC.md` with an evidence table (`file:line`), blast radius, ≥5 failure modes and a negative-case test list, then a fresh verifier subagent attacks that plan. You get an adjudicated SPEC — commit it or drop it in the PR description as your design doc.

- **Standard feature / bug fix** — one conversation, one verifier subagent across plan review and diff review. No copy-pasting between chats.
- **High-risk change** (auth, payments, migrations, public APIs, shared state) — two sessions: Session 1 produces the adjudicated SPEC; Session 2 implements and gets a fresh diff review. Hand off just the `SPEC.md` path.

### 2. While implementing

Let Red Pen implement from the SPEC, or implement yourself and have it review. It follows the SPEC strictly, logs any deviation with a reason, and writes tests red → green. It runs tests, linter and typechecker before claiming anything is green.

### 3. At review time

Ask "review this diff with red-pen" (Gate 2 does this automatically after implementation). You get only actionable blockers with `file:line`, evidence tags, confidence and a concrete fix — paste them straight into the PR as review comments. `PASS` is a valid result and doesn't get padded with nitpicks.

### 4. Thinking-partner moments

Use the three modes standalone: before committing to an architecture ("argue against this: …"), when a claim feels too convenient ("assume I'm wrong. Prove it: …"), or to check your own understanding before a design review ("quiz me on our retry semantics").

### What stays human

- Answering the one clarifying question when the target is missing.
- Reading the Decision Record and Assumptions in `SPEC.md` before approving.
- Resolving anything marked `DEFER`.
- Final merge / approval.

## What's inside

```
red-pen/
├── SKILL.md                       # routing, tiers, flows, calibration rules
├── README.md
├── LICENSE                        # MIT
├── package.json                   # npm installer entry
├── bin/
│   └── install.js                 # `npx red-pen` installer
└── references/
    ├── stress-test-modes.md       # Modes A / B / C
    ├── spec-template.md           # SPEC.md structure
    ├── review-lenses.md           # Gate 1 Plan lens, Gate 2 Diff lens, reviewer brief
    └── standalone-prompts.md      # copy-paste prompts for tools without skills
```

## Design in one line

Fewer contexts, stronger evidence: the architect explores once and writes an evidence table with `file:line` citations; reviewers verify those citations instead of re-reading the repo; every finding is severity/evidence/confidence-tagged and adjudicated before any code changes; `PASS` is allowed.
