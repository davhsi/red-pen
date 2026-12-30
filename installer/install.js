#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const args = process.argv.slice(2);
const home = os.homedir();
const REPO = 'davhsi/red-pen';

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
  npx github:davhsi/red-pen [options]

Plugin installs (auto-updating, recommended for Claude Code):
  --plugin       Install as a Claude Code plugin marketplace with auto-update
                 (runs \`claude plugin marketplace add\` + \`claude plugin install\`
                 and sets autoUpdate=true in ~/.claude/settings.json)
  --codex-plugin Print and run the Codex plugin marketplace install
                 (\`codex plugin marketplace add\` + \`codex plugin add\`)

Copy installs (any agent that reads SKILL.md):
  --claude       Copy to ~/.claude/skills/red-pen   (Claude Code, default)
  --codex        Copy to ~/.agents/skills/red-pen   (Codex CLI / ChatGPT desktop)
  --all          Copy to both Claude Code and Codex locations
  --dir <path>   Copy into a custom skills directory
                 (e.g. ~/.config/opencode/skills, .claude/skills, .agents/skills)
  --list         Print install target(s) and exit
  -h, --help     Show this help

Examples:
  npx github:davhsi/red-pen --plugin
  npx github:davhsi/red-pen --codex-plugin
  npx github:davhsi/red-pen
  npx github:davhsi/red-pen --codex
  npx github:davhsi/red-pen --dir .agents/skills
`);
  process.exit(0);
}

const srcRoot = path.join(__dirname, '..', 'skills', 'red-pen');
const items = ['SKILL.md', 'references'];

function patchClaudeSettings() {
  const settingsPath = path.join(home, '.claude', 'settings.json');
  let settings = {};
  if (fs.existsSync(settingsPath)) {
    try {
      settings = JSON.parse(fs.readFileSync(settingsPath, 'utf8'));
    } catch {
      console.error(`red-pen: could not parse ${settingsPath}; leave it untouched and enable auto-update via /plugin -> Marketplaces -> red-pen.`);
      return false;
    }
  }
  settings.extraKnownMarketplaces = settings.extraKnownMarketplaces || {};
  const existing = settings.extraKnownMarketplaces['red-pen'] || {};
  settings.extraKnownMarketplaces['red-pen'] = {
    source: existing.source || { source: 'github', repo: REPO },
    ...existing,
    autoUpdate: true,
  };
  settings.enabledPlugins = settings.enabledPlugins || {};
  settings.enabledPlugins['red-pen@red-pen'] = true;
  fs.mkdirSync(path.dirname(settingsPath), { recursive: true });
  fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2) + '\n');
  return true;
}

function run(cmd, cmdArgs, label) {
  const res = spawnSync(cmd, cmdArgs, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 90000 });
  if (res.error || res.status !== 0) {
    const detail = res.error ? res.error.message : `${res.stderr || res.stdout || ''}`.trim().split('\n').slice(-3).join(' ');
    console.error(`red-pen: ${label} failed${detail ? ` — ${detail}` : ''}`);
    return false;
  }
  if (res.stdout && res.stdout.trim()) console.log(res.stdout.trim());
  return true;
}

if (has('--plugin')) {
  const claude = spawnSync('claude', ['--version'], { encoding: 'utf8' });
  if (claude.error || claude.status !== 0) {
    console.error('red-pen: `claude` CLI not found on PATH. Install Claude Code, or copy-install with --claude.');
    process.exit(1);
  }
  const added = run('claude', ['plugin', 'marketplace', 'add', `https://github.com/${REPO}.git`], 'marketplace add');
  const installed = run('claude', ['plugin', 'install', 'red-pen@red-pen'], 'plugin install');
  const patched = patchClaudeSettings();
  if (!patched) process.exit(1);
  if (added || installed) {
    console.log('Red Pen plugin configured with auto-update enabled.');
    console.log(`Marketplace: https://github.com/${REPO}`);
    console.log('Start a new Claude Code session (or run /reload-plugins) to load it.');
  } else {
    console.log('red-pen: wrote the red-pen marketplace + plugin into ~/.claude/settings.json instead.');
    console.log('Start a new Claude Code session to install and load it.');
  }
  process.exit(0);
}

if (has('--codex-plugin')) {
  const codex = spawnSync('codex', ['--version'], { encoding: 'utf8' });
  if (codex.error || codex.status !== 0) {
    console.error('red-pen: `codex` CLI not found on PATH. Install Codex CLI, or copy-install with --codex.');
    process.exit(1);
  }
  const added = run('codex', ['plugin', 'marketplace', 'add', REPO, '--ref', 'main'], 'marketplace add');
  const installed = added && run('codex', ['plugin', 'add', 'red-pen@red-pen'], 'plugin add');
  if (!installed) {
    console.error('red-pen: Codex plugin install did not complete. Run manually:');
    console.error(`  codex plugin marketplace add ${REPO} --ref main`);
    console.error('  codex plugin add red-pen@red-pen');
    process.exit(1);
  }
  console.log('Red Pen installed as a Codex plugin. Start a new session; use $red-pen or /skills to invoke it.');
  console.log(`Update later:  codex plugin marketplace upgrade red-pen && codex plugin add red-pen@red-pen`);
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
