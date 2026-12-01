// Shared helpers for the aoc toolkit: arguments, repository root, tool discovery, processes, .env.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const isWindows = process.platform === 'win32';
export const STACK_DIRS = ['go', 'rust', 'python', 'web'];

/** An error whose message is meant for the user, printed without a stack trace. */
export class UserError extends Error {}

export const pad2 = (day) => String(day).padStart(2, '0');

const VALUE_FLAGS = new Set(['stack', 'title', 'part', 'root', 'year', 'answer', 'example']);

export function parseArgs(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--') {
      positional.push(...argv.slice(i + 1));
      break;
    }
    if (!arg.startsWith('--')) {
      positional.push(arg);
      continue;
    }
    const [name, inline] = arg.slice(2).split(/=(.*)/s, 2);
    if (inline !== undefined) {
      flags[name] = inline;
      continue;
    }
    const next = argv[i + 1];
    const takesValue =
      VALUE_FLAGS.has(name) &&
      next !== undefined &&
      !next.startsWith('--') &&
      (name !== 'example' || /^\d+$/.test(next));
    if (takesValue) {
      flags[name] = next;
      i++;
    } else {
      flags[name] = true;
    }
  }
  return { positional, flags };
}

export function parseDay(value) {
  if (!/^\d{1,2}$/.test(String(value ?? ''))) {
    throw new UserError('Pass the day as a number, for example: 3');
  }
  return Number(value);
}

/** Finds the repository root: the closest folder above the current one that holds data/ and a stack folder. */
export function findRoot(explicit) {
  const given = explicit || process.env.AOC_ROOT;
  if (given) return path.resolve(given);
  let dir = process.cwd();
  for (;;) {
    const hasData = fs.existsSync(path.join(dir, 'data'));
    if (hasData && STACK_DIRS.some((d) => fs.existsSync(path.join(dir, d)))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  // The skill normally lives in <root>/.github/skills/aoc-toolkit/scripts.
  return path.resolve(import.meta.dirname, '..', '..', '..', '..', '..');
}

const EXTRA_TOOL_DIRS = [
  'C:\\Program Files\\Go\\bin',
  '/usr/local/go/bin',
  path.join(os.homedir(), 'go', 'bin'),
  path.join(os.homedir(), '.cargo', 'bin'),
].filter((dir) => fs.existsSync(dir));

/** Finds an executable on PATH, then in the usual install folders of Go and Rust. */
export function which(cmd) {
  const exts = isWindows ? (process.env.PATHEXT || '.EXE;.CMD;.BAT').split(';') : [''];
  const dirs = [...(process.env.PATH || process.env.Path || '').split(path.delimiter), ...EXTRA_TOOL_DIRS];
  const hasExt = path.extname(cmd) !== '';
  for (const dir of dirs.filter(Boolean)) {
    for (const ext of hasExt ? [''] : exts) {
      const candidate = path.join(dir, cmd + ext);
      try {
        if (fs.statSync(candidate).isFile()) return candidate;
      } catch {
        // not here, keep looking
      }
    }
  }
  return null;
}

/** The current environment, with the Go and Rust install folders appended to PATH when they are missing. */
export function toolEnv() {
  const env = { ...process.env };
  const key = Object.keys(env).find((k) => k.toLowerCase() === 'path') ?? 'PATH';
  const current = (env[key] ?? '').split(path.delimiter);
  const missing = EXTRA_TOOL_DIRS.filter((d) => !current.some((p) => p.toLowerCase() === d.toLowerCase()));
  env[key] = [...current, ...missing].filter(Boolean).join(path.delimiter);
  return env;
}

// Node ships these as .cmd files on Windows, which can only be started through a shell.
const SHELL_TOOLS = new Set(['npm', 'npx', 'codetour']);

export function quoteArg(arg) {
  return /^[\w@+=:,./\\-]+$/.test(arg) ? arg : `"${arg.replace(/"/g, '\\"')}"`;
}

/**
 * Runs a program and waits for it.
 * With capture the output is returned; otherwise it streams to the terminal.
 */
export function exec(cmd, args = [], { cwd, capture = false, input, timeout } = {}) {
  const env = toolEnv();
  const stdio = capture || input !== undefined ? ['pipe', 'pipe', 'pipe'] : ['inherit', 'inherit', 'inherit'];
  const options = { cwd, env, encoding: 'utf8', stdio, input, timeout, windowsHide: true };
  let result;
  if (isWindows && SHELL_TOOLS.has(cmd)) {
    result = spawnSync([cmd, ...args].map(quoteArg).join(' '), { ...options, shell: true });
  } else {
    result = spawnSync(which(cmd) ?? cmd, args, options);
  }
  return {
    status: result.status ?? 1,
    stdout: result.stdout ?? '',
    stderr: result.stderr ?? '',
    error: result.error,
    missing: result.error?.code === 'ENOENT',
  };
}

/** Reads KEY=VALUE pairs from <root>/.env without touching process.env. */
export function readDotEnv(root) {
  const values = {};
  const file = path.join(root, '.env');
  if (!fs.existsSync(file)) return values;
  for (const raw of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const match = /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/.exec(raw);
    if (!match || raw.trimStart().startsWith('#')) continue;
    let value = match[2];
    if (/^(".*"|'.*')$/.test(value)) value = value.slice(1, -1);
    values[match[1]] = value;
  }
  return values;
}

/** An environment variable, falling back to the .env file. Returns '' when unset. */
export function setting(root, name) {
  return process.env[name] || readDotEnv(root)[name] || '';
}

export function readJson(file, fallback = null) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return fallback;
  }
}

export function writeJson(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
}

/** Renders rows as an aligned plain-text table. */
export function table(headers, rows) {
  const all = [headers, ...rows].map((row) => row.map((cell) => String(cell ?? '')));
  const widths = headers.map((_, i) => Math.max(...all.map((row) => row[i].length)));
  const line = (row) => row.map((cell, i) => cell.padEnd(widths[i])).join('  ').trimEnd();
  return [line(all[0]), line(widths.map((w) => '-'.repeat(w))), ...all.slice(1).map(line)].join('\n');
}
