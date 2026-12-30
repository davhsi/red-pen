# Red Pen

An adversarial, evidence-grounded engineering and thinking skill. Red Pen plans before it builds, red-teams the plan, implements with negative-case tests, and independently reviews the diff — without manufacturing problems to sound rigorous.

It works for two kinds of asks:

- **Code changes** — features, bug fixes, refactors, API/DB/schema changes. Auto-tiers into Direct (tiny), Lean (one session, one verifier subagent), or Risky (two sessions, fresh reviewers).
- **Thinking challenges** — "challenge my assumptions", "assume I'm wrong, prove it", "stress-test this decision", "test my understanding". Three modes (Challenge / Decision / Test), calibrated so "you're right" and "you understand this" are valid outcomes.

## Works with

Red Pen is a standard `SKILL.md` skill (Agent Skills format), so it runs in Claude Code, Claude.ai, Codex CLI, OpenCode and similar agents.

| Tool | Install | Updates | Invoke |
|---|---|---|---|
| **Claude Code** (plugin, auto-updating) | `claude plugin install red-pen --marketplace davhsi/red-pen` or `npx github:davhsi/red-pen --plugin` | **Automatic** — plugin marketplace with `autoUpdate: true` | Describe a task, or `/red-pen` |
| **Codex CLI / IDE extension / ChatGPT desktop** (plugin) | `codex plugin marketplace add davhsi/red-pen` then `codex plugin add red-pen@red-pen`, or `npx github:davhsi/red-pen --codex-plugin` | `codex plugin marketplace upgrade red-pen && codex plugin add red-pen@red-pen` | `$red-pen`, `/skills`, or just describe a task |
| **Claude.ai / Claude Desktop** | Upload `red-pen-skill.zip` release asset via **Customize → Skills → + → Upload skill**; code execution must be on | Re-upload the new ZIP | Describe a task; make sure the skill toggle is on |
| **Claude Code** (copy) | `npx github:davhsi/red-pen` → `~/.claude/skills/red-pen` | Re-run the command | Describe a task, or say "use the red-pen skill" |
| **Codex** (copy) | `npx github:davhsi/red-pen --codex` → `~/.agents/skills/red-pen` | Re-run the command | `$red-pen`, `/skills`, or describe a task |
| **OpenCode** | `npx github:davhsi/red-pen --dir ~/.config/opencode/skills` | Re-run the command | Describe a task, or say "use red-pen" |
| **Anything else** | Paste prompts from `references/standalone-prompts.md` | — | — |

## Install

### Claude Code — plugin marketplace (set up once, updates automatically)

```bash
claude plugin install red-pen --marketplace davhsi/red-pen
```

Then turn on auto-update for the `red-pen` marketplace: run `/plugin` → **Marketplaces** → **red-pen** → enable auto-update. Or do both in one step:

```bash
npx github:davhsi/red-pen --plugin
```

`--plugin` runs the marketplace add + install, and writes `autoUpdate: true` (and `red-pen@red-pen` enabled) into `~/.claude/settings.json`. After that, new Red Pen versions arrive in the background — no reinstall; restart Claude Code / `/reload-plugins` when it tells you an update was fetched.

Manual equivalent if you prefer to edit settings yourself (`~/.claude/settings.json`):

```json
{
  "extraKnownMarketplaces": {
    "red-pen": {
      "source": { "source": "github", "repo": "davhsi/red-pen" },
      "autoUpdate": true
    }
  },
  "enabledPlugins": { "red-pen@red-pen": true }
}
```

### Codex — plugin marketplace

```bash
codex plugin marketplace add davhsi/red-pen
codex plugin add red-pen@red-pen
# or: npx github:davhsi/red-pen --codex-plugin
```

Update later (Codex does not auto-upgrade third-party Git marketplaces in the background):

```bash
codex plugin marketplace upgrade red-pen && codex plugin add red-pen@red-pen
```

### Copy installs (any agent)

```bash
npx github:davhsi/red-pen           # Claude Code  -> ~/.claude/skills/red-pen
npx github:davhsi/red-pen --codex   # Codex        -> ~/.agents/skills/red-pen
npx github:davhsi/red-pen --all     # both
```

**Project-local** (checked into the repo, shared with the team):

```bash
npx github:davhsi/red-pen --dir .claude/skills   # Claude Code
npx github:davhsi/red-pen --dir .agents/skills   # Codex
```

**Manual:** copy `skills/red-pen/SKILL.md` and `skills/red-pen/references/` into your skills directory:

```bash
git clone https://github.com/davhsi/red-pen.git
mkdir -p ~/.claude/skills/red-pen
cp -R red-pen/skills/red-pen/SKILL.md red-pen/skills/red-pen/references ~/.claude/skills/red-pen/
```

Once published on npm, the same commands work as `npx red-pen ...`.

Restart or start a new session so the skill is picked up. **Codex does not read `~/.claude/skills`** — use `--codex`, `--codex-plugin`, or `--dir .agents/skills`.

If you previously copy-installed Red Pen and now switch to the plugin, remove the old copy to avoid duplicates: `rm -rf ~/.claude/skills/red-pen ~/.agents/skills/red-pen`.

**Requirements:** an agent that supports `SKILL.md` skills. A subagent tool is recommended (used for independent reviewers); if the harness has none — as in some Codex setups — Red Pen runs the review lenses inline and says so.

## Use

Just describe the task — the skill's description handles triggering — or invoke it explicitly with `red-pen`:

| You want | Say something like | What happens |
|---|---|---|
| See what's wrong first | "Find the issues in this module" / "Audit this" | **Diagnose only**: findings in a plain-language plan card. Nothing is edited |
| Build a non-trivial feature or fix | "Add pagination to the orders endpoint" | Writes `SPEC.md`, red-teams the plan, **shows a plan card and waits**, then implements approved items with negative tests and reviews the diff |
| High-risk change | "Add a role column and migrate the users table" | Risky flow: decision stress-test, Plan Challenger, plan card + approval, implementation + fresh Diff Verifier |
| Skip the approval gate | "just do it" / "auto" / "no approval needed" | Auto mode: plans, red-teams, implements and verifies without stopping |
| Review a diff | "Review this diff with red-pen" | Gate 2 only: actionable blockers with `file:line` |
| Tiny change | "Fix the typo in the error message" | Direct: implements and self-checks — no SPEC ceremony |
| Challenge a belief | "Assume I'm wrong. Prove it: <claim>" | Mode A |
| Stress-test a decision | "Argue against this: <decision>" | Mode B |
| Test understanding | "Quiz me on <topic>" | Mode C |

**Default posture: propose first, edit only on approval.** The plan card lists findings with stable IDs (`1`, `2`, …) and asks:

```
Reply:  go  ·  go 1,3  ·  explain 4  ·  plan only  ·  cancel
```

`explain N` gives you what's wrong, the evidence, the impact and fix options without dumping code. Approved IDs map straight through implementation, tests and the final report.

## Using Red Pen in a development workflow

### 1. Before you start a ticket

Paste the ticket with "red-pen this" (or just "Implement `<ticket>`"). Red Pen explores the code once, writes `SPEC.md` with an evidence table (`file:line`), blast radius, ≥5 failure modes and a negative-case test list, then a fresh verifier subagent attacks that plan. You get an adjudicated SPEC and a **plan card** — the summary of what's wrong, what it will change, risk, and tests. Nothing is edited until you reply `go` (or pick IDs, or ask `explain N`). Commit the SPEC or drop it in the PR description as your design doc.

- **Standard feature / bug fix** — one conversation, one verifier subagent across plan review and diff review. No copy-pasting between chats.
- **High-risk change** (auth, payments, migrations, public APIs, shared state) — two sessions: Session 1 produces the adjudicated SPEC and plan card; after you approve, Session 2 implements and gets a fresh diff review. Hand off just the `SPEC.md` path.
- **In a hurry** — add "auto" / "just do it" to skip the approval gate.

### 2. While implementing

Let Red Pen implement the approved items from the SPEC, or implement yourself and have it review. It follows the SPEC strictly, logs any deviation with a reason, pauses if scope grows beyond the approved plan, and writes tests red → green. It runs tests, linter and typechecker before claiming anything is green. Progress is one concise line per finding ID; the final report maps each ID to its change, test/proof and status.

### 3. At review time

Ask "review this diff with red-pen" (Gate 2 does this automatically after implementation). You get only actionable blockers with `file:line`, evidence tags, confidence and a concrete fix — paste them straight into the PR as review comments. `PASS` is a valid result and doesn't get padded with nitpicks.

### 4. Thinking-partner moments

Use the three modes standalone: before committing to an architecture ("argue against this: …"), when a claim feels too convenient ("assume I'm wrong. Prove it: …"), or to check your own understanding before a design review ("quiz me on our retry semantics").

### What stays human

- Answering the one clarifying question when the target is missing.
- Approving the plan card (`go`, `go 1,3`, `explain N`, `plan only`, `cancel`).
- Reading the Decision Record and Assumptions in `SPEC.md` for high-risk work.
- Resolving anything marked `DEFER`.
- Final merge / approval.

## What's inside

```
red-pen/
├── plugin.json                    # portable plugin manifest (Agent Plugins)
├── .claude-plugin/
│   ├── marketplace.json           # Claude Code marketplace catalog
│   ├── plugin.json                # Claude Code plugin manifest (version)
│   └── icon.png                   # 512px listing icon
├── .agents/plugins/
│   └── marketplace.json           # Codex marketplace catalog
├── skills/red-pen/
│   ├── SKILL.md                   # routing, tiers, flows, calibration rules
│   └── references/
│       ├── stress-test-modes.md   # Modes A / B / C
│       ├── spec-template.md       # SPEC.md structure
│       ├── review-lenses.md       # Gate 1 Plan lens, Gate 2 Diff lens, reviewer brief
│       ├── plan-approval.md       # approval gate, plan card, explain format, final report
│       └── standalone-prompts.md  # copy-paste prompts for tools without skills
├── README.md
├── LICENSE                        # MIT
├── package.json                   # npm installer entry
└── installer/
    └── install.js                 # `npx red-pen` installer (copy + plugin modes)
```

## Design in one line

Fewer contexts, stronger evidence, no surprises: the architect explores once and writes an evidence table with `file:line` citations; reviewers verify those citations instead of re-reading the repo; every finding is severity/evidence/confidence-tagged and adjudicated; you approve the plan card before any edit; `PASS` is allowed.
