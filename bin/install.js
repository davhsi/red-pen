#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const args = process.argv.slice(2);
const home = os.homedir();

function has(name) {
  return args.includes(name);
}

function option(name, fallback) {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
}

if (has('--help') || has('-h')) {
  console.log(`red-pen — install the Red Pen skill

Usage:
  npx red-pen [options]

Options:
  --claude       Install to ~/.claude/skills/red-pen   (Claude Code; default)
  --codex        Install to ~/.agents/skills/red-pen   (Codex CLI / ChatGPT desktop)
  --all          Install to both Claude Code and Codex locations
  --dir <path>   Install into a custom skills directory
                 (e.g. ~/.config/opencode/skills, .claude/skills, .agents/skills)
  --list         Print install target(s) and exit
  -h, --help     Show this help

Examples:
  npx red-pen
  npx red-pen --codex
  npx red-pen --all
  npx red-pen --dir ~/.config/opencode/skills
  npx red-pen --dir .agents/skills
`);
  process.exit(0);
}

let targets;
const customDir = option('--dir', null);
if (customDir) {
  targets = [path.resolve(customDir)];
} else if (has('--all')) {
  targets = [
    path.join(home, '.claude', 'skills'),
    path.join(home, '.agents', 'skills'),
  ];
} else if (has('--codex')) {
  targets = [path.join(home, '.agents', 'skills')];
} else {
  // --claude or default
  targets = [path.join(home, '.claude', 'skills')];
}

const srcRoot = path.join(__dirname, '..');
const items = ['SKILL.md', 'references'];

if (has('--list')) {
  for (const t of targets) console.log(path.join(t, 'red-pen'));
  process.exit(0);
}

for (const targetRoot of targets) {
  const dest = path.join(targetRoot, 'red-pen');
  fs.mkdirSync(dest, { recursive: true });

  for (const item of items) {
    const src = path.join(srcRoot, item);
    const target = path.join(dest, item);
    if (!fs.existsSync(src)) {
      console.error(`red-pen: missing ${item} in package (${src})`);
      process.exit(1);
    }
    fs.rmSync(target, { recursive: true, force: true });
    fs.cpSync(src, target, { recursive: true });
  }

  console.log(`Red Pen skill installed to ${dest}`);
}

console.log('Start a new session (or restart your agent) and ask for a stress test or a non-trivial coding task.');
