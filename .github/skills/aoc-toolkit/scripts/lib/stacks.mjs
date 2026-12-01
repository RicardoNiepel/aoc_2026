// What the toolkit knows about each stack: where files live, how to run and test, which templates to copy.
import fs from 'node:fs';
import path from 'node:path';
import { UserError, isWindows, pad2 } from './util.mjs';

export const SKILL_DIR = path.resolve(import.meta.dirname, '..', '..');
export const TEMPLATE_DIR = path.join(SKILL_DIR, 'assets', 'templates');

export const STACK_NAMES = ['go', 'rust', 'python', 'ts'];

const ALIASES = { golang: 'go', py: 'python', typescript: 'ts', phaser: 'ts', web: 'ts' };

export function normalizeStack(name) {
  const key = String(name ?? '').toLowerCase();
  const stack = ALIASES[key] ?? key;
  if (!STACK_NAMES.includes(stack)) {
    throw new UserError(`Unknown stack "${name}". Use one of: ${STACK_NAMES.join(', ')} (aliases: phaser, typescript, py).`);
  }
  return stack;
}

/** The interpreter of python/.venv when it exists. */
export function venvPython(root) {
  const exe = isWindows ? path.join('Scripts', 'python.exe') : path.join('bin', 'python');
  const file = path.join(root, 'python', '.venv', exe);
  return fs.existsSync(file) ? file : null;
}

/**
 * Per stack:
 *  label      display name
 *  solution   the file with the solution (used for "implemented" and for counting lines)
 *  templates  [template file, target path] pairs; {{NN}} is the padded day
 *  run, test  describe the command to start: { cmd, args, cwd }, cwd relative to the root
 */
export const STACKS = {
  go: {
    label: 'Go',
    solution: (nn) => `go/day${nn}/solution.go`,
    templates: [
      ['go/solution.go.tmpl', 'go/day{{NN}}/solution.go'],
      ['go/solution_test.go.tmpl', 'go/day{{NN}}/solution_test.go'],
    ],
    run: ({ nn, extra }) => ({ cmd: 'go', args: ['run', `./day${nn}`, ...extra], cwd: 'go' }),
    test: ({ nn }) => ({ cmd: 'go', args: ['test', '-count=1', `./day${nn}/...`], cwd: 'go' }),
  },
  rust: {
    label: 'Rust',
    solution: (nn) => `rust/src/bin/day${nn}.rs`,
    templates: [['rust/day.rs.tmpl', 'rust/src/bin/day{{NN}}.rs']],
    run: ({ nn, extra }) => ({
      cmd: 'cargo',
      args: ['run', '--release', '--quiet', '--bin', `day${nn}`, ...(extra.length ? ['--', ...extra] : [])],
      cwd: 'rust',
    }),
    test: ({ nn }) => ({ cmd: 'cargo', args: ['test', '--bin', `day${nn}`], cwd: 'rust' }),
  },
  python: {
    label: 'Python',
    solution: (nn) => `python/day${nn}/solution.py`,
    templates: [
      ['python/__init__.py.tmpl', 'python/day{{NN}}/__init__.py'],
      ['python/solution.py.tmpl', 'python/day{{NN}}/solution.py'],
      ['python/test_solution.py.tmpl', 'python/day{{NN}}/test_solution.py'],
    ],
    run: ({ root, nn, extra }) => ({
      cmd: venvPython(root) ?? 'python',
      args: ['-m', `day${nn}.solution`, ...extra],
      cwd: 'python',
    }),
    test: ({ root, nn }) => ({
      cmd: venvPython(root) ?? 'python',
      args: ['-m', 'pytest', `day${nn}`, '-q'],
      cwd: 'python',
    }),
  },
  ts: {
    label: 'TypeScript (Phaser)',
    solution: (nn) => `web/src/days/day${nn}/solve.ts`,
    templates: [
      ['ts/solve.ts.tmpl', 'web/src/days/day{{NN}}/solve.ts'],
      ['ts/solve.test.ts.tmpl', 'web/src/days/day{{NN}}/solve.test.ts'],
      ['ts/scene.ts.tmpl', 'web/src/days/day{{NN}}/scene.ts'],
    ],
    run: ({ day, extra }) => ({
      cmd: process.execPath,
      args: [path.join('node_modules', 'tsx', 'dist', 'cli.mjs'), 'cli/run.ts', String(day), ...extra],
      cwd: 'web',
    }),
    test: ({ nn }) => ({
      cmd: process.execPath,
      args: [path.join('node_modules', 'vitest', 'vitest.mjs'), 'run', `src/days/day${nn}`],
      cwd: 'web',
    }),
  },
};

export const isImplemented = (root, stack, nn) => fs.existsSync(path.join(root, STACKS[stack].solution(nn)));

/** Lines of code in the solution file: no blank lines, no comment-only lines, Rust tests excluded. */
export function countLoc(root, stack, nn) {
  const file = path.join(root, STACKS[stack].solution(nn));
  if (!fs.existsSync(file)) return null;
  const comment = stack === 'python' ? /^\s*#/ : /^\s*\/\//;
  let count = 0;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    if (stack === 'rust' && line.trim() === '#[cfg(test)]') break;
    if (line.trim() === '' || comment.test(line)) continue;
    count++;
  }
  return count;
}

/** Copies the templates of a stack for one day. Existing files are never overwritten. */
export function scaffold(root, stack, day, title) {
  const nn = pad2(day);
  const safeTitle = String(title).replace(/\s+/g, ' ').replace(/"/g, "'").replace(/\\/g, '/').trim();
  const results = [];
  for (const [template, target] of STACKS[stack].templates) {
    const source = path.join(TEMPLATE_DIR, template);
    if (!fs.existsSync(source)) throw new UserError(`Template missing: ${source}`);
    const destination = path.join(root, target.replaceAll('{{NN}}', nn));
    if (fs.existsSync(destination)) {
      results.push({ file: path.relative(root, destination), status: 'exists' });
      continue;
    }
    const text = fs
      .readFileSync(source, 'utf8')
      .replace(/\r\n/g, '\n')
      .replaceAll('{{NN}}', nn)
      .replaceAll('{{N}}', String(day))
      .replaceAll('{{TITLE}}', safeTitle);
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.writeFileSync(destination, text);
    results.push({ file: path.relative(root, destination), status: 'created' });
  }
  return results;
}
