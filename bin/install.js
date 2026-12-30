#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const args = process.argv.slice(2);

function flag(name) {
  return args.includes(name);
}

function option(name, fallback) {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
}

if (flag('--help') || flag('-h')) {
  console.log(`thanos-skill — install the Thanos skill

Usage:
  npx thanos-skill [options]

Options:
  --dir <path>   Skills directory to install into
                 (default: ~/.claude/skills)
  --list         Print where the skill would be installed and exit
  -h, --help     Show this help

Examples:
  npx thanos-skill
  npx thanos-skill --dir ~/.config/opencode/skills
  npx thanos-skill --dir .claude/skills
`);
  process.exit(0);
}

const skillsDir = path.resolve(
  option('--dir', path.join(os.homedir(), '.claude', 'skills'))
);
const dest = path.join(skillsDir, 'thanos');
const srcRoot = path.join(__dirname, '..');
const items = ['SKILL.md', 'references'];

if (flag('--list')) {
  console.log(dest);
  process.exit(0);
}

fs.mkdirSync(dest, { recursive: true });

for (const item of items) {
  const src = path.join(srcRoot, item);
  const target = path.join(dest, item);
  if (!fs.existsSync(src)) {
    console.error(`thanos-skill: missing ${item} in package (${src})`);
    process.exit(1);
  }
  fs.rmSync(target, { recursive: true, force: true });
  fs.cpSync(src, target, { recursive: true });
}

console.log(`Thanos skill installed to ${dest}`);
console.log('Start a new session and ask for a stress test or a non-trivial coding task.');
