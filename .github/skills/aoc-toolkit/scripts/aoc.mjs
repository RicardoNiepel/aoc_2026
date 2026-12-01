#!/usr/bin/env node
// Toolkit for the daily Advent of Code workflow. Run "node aoc.mjs help" for the commands.
import fs from 'node:fs';
import path from 'node:path';
import { DEFAULT_YEAR, fetchDay, lastDay, unlockTime } from './lib/fetch.mjs';
import { STACKS, STACK_NAMES, countLoc, isImplemented, normalizeStack, scaffold, venvPython } from './lib/stacks.mjs';
import { UserError, exec, findRoot, isWindows, pad2, parseArgs, parseDay, readJson, setting, table, which, writeJson } from './lib/util.mjs';

const CODETOUR_CLI = '@tylercoffman/codetour-plus@0.0.62';

const HELP = `aoc toolkit

Usage: node aoc.mjs <command> [options]

  status [day]                         Overview of all days, or the details of one day
  doctor                               Check toolchains, the Python venv, the CodeTour CLI and the AoC settings
  setup [--stack s] [--force]          Install dependencies (npm install in web/, venv and pip in python/)
  fetch <day> [--refresh]              Download puzzle text and input into data/dayNN/
  new <day> --stack s|all [--title T]  Create a skeleton with a failing example test (never overwrites)
  run <day> --stack s [--example [n]]  Run one stack on the input or on example n
  test <day> --stack s                 Run the tests of one stack
  check <day> [--example [n]]          Run every implemented stack, compare answers, show lines and times
  accept <day> --stack s [--part n] [--force]
                                       Record the stack's answers as accepted by Advent of Code
  accept <day> --part n --answer X     Record an answer you read on the website
  tour <args...>                       Pass through to the CodeTour+ CLI (list, show, validate, fmt, ...)

Stacks: go, rust, python, ts (aliases: phaser, typescript, py)
Everywhere: --root DIR. Also: --json for status and check, --year Y for fetch.
`;

const log = (text = '') => console.log(text);

// ---------------------------------------------------------------------------------------------
// helpers

function dataDir(root, nn) {
  return path.join(root, 'data', `day${nn}`);
}

function listDir(root, ...parts) {
  try {
    return fs.readdirSync(path.join(root, ...parts));
  } catch {
    return [];
  }
}

function dayTitle(root, nn) {
  const meta = readJson(path.join(dataDir(root, nn), 'meta.json'));
  if (meta?.title) return meta.title;
  const puzzle = path.join(dataDir(root, nn), 'puzzle.md');
  if (fs.existsSync(puzzle)) {
    const match = /^title:\s*"?(?:Day\s+\d+:\s*)?(.*?)"?\s*$/m.exec(fs.readFileSync(puzzle, 'utf8'));
    if (match) return match[1];
  }
  return '';
}

function runSpec(spec, root, options = {}) {
  const result = exec(spec.cmd, spec.args, { cwd: path.join(root, spec.cwd), ...options });
  if (result.missing) {
    const tool = path.basename(spec.cmd).replace(/\.exe$/i, '');
    throw new UserError(`${tool} was not found. Run "node aoc.mjs doctor" to see what is missing.`);
  }
  return result;
}

function requireImplemented(root, stack, nn) {
  if (!isImplemented(root, stack, nn)) {
    throw new UserError(`There is no ${STACKS[stack].label} solution for day ${Number(nn)} yet (${STACKS[stack].solution(nn)}). Create it with: new ${Number(nn)} --stack ${stack}`);
  }
}

/** The path argument that makes a stack read an example instead of the real input. */
function inputArgs(root, nn, flags) {
  if (!flags.example) return [];
  const n = flags.example === true ? 1 : Number(flags.example);
  const file = path.join(dataDir(root, nn), `example${n}.txt`);
  if (!fs.existsSync(file)) throw new UserError(`${path.relative(root, file)} does not exist.`);
  return [file];
}

/** Reads the "partN: answer (T ms)" lines a stack prints. */
function parseParts(stdout) {
  const parts = {};
  for (const line of stdout.split(/\r?\n/)) {
    const ok = /^part(\d+):\s*(.*?)\s*\(([\d.]+)\s*ms\)\s*$/.exec(line);
    if (ok) {
      parts[Number(ok[1])] = { answer: ok[2], ms: Number(ok[3]) };
      continue;
    }
    const failed = /^part(\d+):\s*ERROR\s*(.*)$/.exec(line);
    if (failed) parts[Number(failed[1])] = { error: failed[2] };
  }
  return parts;
}

function calendar(year) {
  const now = Date.now();
  let unlocked = 0;
  for (let day = 1; day <= lastDay(year); day++) {
    if (now >= unlockTime(year, day).getTime()) unlocked = day;
  }
  const next = unlocked < lastDay(year) ? unlockTime(year, unlocked + 1) : null;
  return { unlocked, next };
}

function untilText(date) {
  const minutes = Math.max(0, Math.round((date.getTime() - Date.now()) / 60_000));
  return `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, '0')}m`;
}

// ---------------------------------------------------------------------------------------------
// status

function discoverDays(root) {
  const days = new Set();
  const collect = (names, pattern) => {
    for (const name of names) {
      const match = pattern.exec(name);
      if (match) days.add(Number(match[1]));
    }
  };
  collect(listDir(root, 'data'), /^day(\d+)$/);
  collect(listDir(root, 'go'), /^day(\d+)$/);
  collect(listDir(root, 'rust', 'src', 'bin'), /^day(\d+)\.rs$/);
  collect(listDir(root, 'python'), /^day(\d+)$/);
  collect(listDir(root, 'web', 'src', 'days'), /^day(\d+)$/);
  collect(listDir(root, '.tours'), /^day(\d+)-/);
  return [...days].sort((a, b) => a - b);
}

function dayInfo(root, day) {
  const nn = pad2(day);
  const dir = dataDir(root, nn);
  const tours = listDir(root, '.tours').filter((file) => file.startsWith(`day${nn}-`));
  const learn = tours.map((file) => /^day\d+-learn-(\w+)\.tour$/.exec(file)?.[1]).find(Boolean);
  const meta = readJson(path.join(dir, 'meta.json'), {});
  return {
    day,
    title: dayTitle(root, nn),
    parts: meta.parts ?? null,
    data: {
      puzzle: fs.existsSync(path.join(dir, 'puzzle.md')),
      input: fs.existsSync(path.join(dir, 'input.txt')),
      examples: listDir(root, 'data', `day${nn}`).filter((file) => /^example\d+\.txt$/.test(file)).length,
    },
    stacks: STACK_NAMES.filter((stack) => isImplemented(root, stack, nn)),
    learner: learn ?? null,
    tours,
    answers: readJson(path.join(dir, 'answers.json'), {}),
  };
}

function status(root, positional, flags) {
  const year = Number(setting(root, 'AOC_YEAR') || DEFAULT_YEAR);
  const cal = calendar(year);
  if (positional[0] !== undefined) {
    const info = dayInfo(root, parseDay(positional[0]));
    if (flags.json) return log(JSON.stringify(info, null, 2));
    const nn = pad2(info.day);
    log(`Day ${info.day}${info.title ? `: ${info.title}` : ''}`);
    log(`  data:     ${info.data.puzzle ? 'puzzle.md' : 'no puzzle.md'}, ${info.data.input ? 'input.txt' : 'no input.txt'}, ${info.data.examples} example file(s)`);
    log(`  parts:    ${info.parts ?? 'unknown'} visible`);
    log(`  answers:  ${JSON.stringify(info.answers)}`);
    log(`  learner:  ${info.learner ?? 'not chosen yet'}`);
    for (const stack of STACK_NAMES) {
      const file = STACKS[stack].solution(nn);
      log(`  ${stack.padEnd(8)}${isImplemented(root, stack, nn) ? file : '-'}`);
    }
    log(`  tours:    ${info.tours.join(', ') || 'none'}`);
    return undefined;
  }
  const days = discoverDays(root).map((day) => dayInfo(root, day));
  if (flags.json) return log(JSON.stringify({ year, unlocked: cal.unlocked, days }, null, 2));
  log(`Advent of Code ${year} lab at ${root}`);
  log(
    cal.unlocked > 0
      ? `Unlocked: days 1 to ${cal.unlocked}.${cal.next ? ` Day ${cal.unlocked + 1} unlocks in ${untilText(cal.next)}.` : ''}`
      : `Nothing is unlocked yet.${cal.next ? ` Day 1 unlocks in ${untilText(cal.next)}.` : ''}`,
  );
  log();
  const rows = days.map((info) => [
    pad2(info.day),
    info.title,
    [info.data.puzzle && 'puzzle', info.data.input && 'input', info.data.examples && `${info.data.examples} ex`].filter(Boolean).join(' ') || '-',
    info.stacks.join(' ') || '-',
    info.learner ?? '-',
    info.tours.length,
    [info.answers.part1, info.answers.part2].filter((a) => a !== undefined).join(' / ') || '-',
  ]);
  log(table(['Day', 'Title', 'Data', 'Stacks', 'Learner', 'Tours', 'Answers'], rows));
  return undefined;
}

// ---------------------------------------------------------------------------------------------
// doctor and setup

function firstLine(result) {
  return (result.stdout || result.stderr).trim().split(/\r?\n/)[0] ?? '';
}

/** Finds a Python 3.12 or newer and reports its build (win-amd64, win-arm64, ...). */
function findPython() {
  const candidates = isWindows ? [['python', []], ['py', ['-3']]] : [['python3', []], ['python', []]];
  const probe = 'import sys, sysconfig; print(sys.version.split()[0], sysconfig.get_platform()); sys.exit(0 if sys.version_info >= (3, 12) else 1)';
  for (const [cmd, args] of candidates) {
    const result = exec(cmd, [...args, '-c', probe], { capture: true, timeout: 20_000 });
    if (result.status === 0) {
      const [version, platform] = result.stdout.trim().split(' ');
      return { cmd, args, version, platform };
    }
  }
  return null;
}

function doctor(root) {
  const rows = [];
  const add = (name, ok, detail) => rows.push([name, ok === true ? 'ok' : ok === false ? 'missing' : 'note', detail]);
  const probe = (cmd, args, cwd) => {
    const result = exec(cmd, args, { capture: true, timeout: 30_000, cwd });
    return result.status === 0 ? firstLine(result) : null;
  };

  add('node', true, process.version);
  add('go', ...(probe('go', ['version']) ? [true, probe('go', ['version'])] : [false, 'install with: winget install GoLang.Go']));
  for (const [name, cmd, args] of [
    ['cargo', 'cargo', ['--version']],
    ['clippy', 'cargo', ['clippy', '--version']],
    ['rustfmt', 'rustfmt', ['--version']],
  ]) {
    const found = probe(cmd, args);
    add(name, Boolean(found), found ?? 'install Rust from rustup.rs');
  }

  const python = findPython();
  if (python) {
    add('python', true, `${python.version} (${python.platform})`);
    if (isWindows && python.platform === 'win-arm64') {
      add('python build', null, 'ARM64 build: many packages ship no ARM64 wheels. Prefer the x64 build, which runs through emulation.');
    }
  } else {
    add('python', false, 'Python 3.12 or newer not found');
  }
  const venv = venvPython(root);
  if (venv) {
    const pytest = probe(venv, ['-m', 'pytest', '--version']);
    add('python venv', Boolean(pytest), pytest ?? 'pytest missing: run setup --stack python');
  } else {
    add('python venv', false, 'python/.venv not found: run setup --stack python');
  }

  const npm = probe('npm', ['--version']);
  add('npm', Boolean(npm), npm ?? 'npm not found');
  const modules = fs.existsSync(path.join(root, 'web', 'node_modules'));
  add('web packages', modules, modules ? 'web/node_modules present' : 'run setup --stack ts');

  const codetour = which('codetour');
  add('codetour cli', null, codetour ? `codetour on PATH (${codetour})` : `not on PATH, the tour command falls back to npx ${CODETOUR_CLI}`);

  const hasSession = Boolean(setting(root, 'AOC_SESSION'));
  add('AOC_SESSION', hasSession ? true : null, hasSession ? 'set (value not shown)' : 'not set: fetch cannot download your input, paste it by hand instead');
  const hasAgent = Boolean(setting(root, 'AOC_USER_AGENT'));
  add('AOC_USER_AGENT', hasAgent ? true : null, hasAgent ? 'set' : 'not set: requests identify as aoc-toolkit without contact details');

  log(table(['Check', 'State', 'Detail'], rows));
  const problems = rows.filter((row) => row[1] === 'missing').length;
  log();
  log(problems === 0 ? 'Everything required is in place.' : `${problems} item(s) missing.`);
}

function setup(root, flags) {
  const only = flags.stack ? normalizeStack(flags.stack) : null;
  const wants = (stack) => !only || only === stack;
  const force = Boolean(flags.force);

  if (wants('go')) log(which('go') ? 'go: found, nothing to install (the standard library is enough).' : 'go: not found, install it with: winget install GoLang.Go');
  if (wants('rust')) log(which('cargo') ? 'rust: found, nothing to install (no dependencies).' : 'rust: not found, install it from https://rustup.rs');

  if (wants('ts')) {
    const web = path.join(root, 'web');
    if (force || !fs.existsSync(path.join(web, 'node_modules'))) {
      log('ts: npm install in web/');
      const result = exec('npm', ['install'], { cwd: web });
      if (result.status !== 0) throw new UserError('npm install failed.');
    } else {
      log('ts: web/node_modules is present.');
    }
  }

  if (wants('python')) {
    const dir = path.join(root, 'python');
    let venv = venvPython(root);
    if (!venv) {
      const base = findPython();
      if (!base) throw new UserError('Python 3.12 or newer was not found. Install the x64 build from python.org, then run this again.');
      log(`python: creating python/.venv with ${base.version} (${base.platform})`);
      const created = exec(base.cmd, [...base.args, '-m', 'venv', '.venv'], { cwd: dir });
      if (created.status !== 0) throw new UserError('Creating the virtual environment failed.');
      venv = venvPython(root);
    }
    const ready = exec(venv, ['-m', 'pytest', '--version'], { capture: true }).status === 0;
    if (force || !ready) {
      log('python: pip install -r requirements-dev.txt');
      const result = exec(venv, ['-m', 'pip', 'install', '-r', 'requirements-dev.txt'], { cwd: dir });
      if (result.status !== 0) throw new UserError('pip install failed. If the default index is blocked, configure pip with your approved package feed.');
    } else {
      log('python: venv and test tools are ready.');
    }
  }
}

// ---------------------------------------------------------------------------------------------
// fetch, new, run, test

async function fetchCommand(root, positional, flags) {
  const day = parseDay(positional[0]);
  const report = await fetchDay({ root, day, refresh: Boolean(flags.refresh), year: flags.year });
  log(`Day ${day}: ${report.title || '(title unknown)'}`);
  log(`  folder: ${report.dir}`);
  log(`  puzzle: ${report.puzzle}${report.parts ? `, ${report.parts} part(s) visible` : ''}`);
  log(`  input:  ${report.input}`);
  for (const note of report.notes) log(`  note:   ${note}`);
}

function newCommand(root, positional, flags) {
  const day = parseDay(positional[0]);
  if (!flags.stack) throw new UserError('Pass --stack go|rust|python|ts|all.');
  const stacks = flags.stack === 'all' ? STACK_NAMES : [normalizeStack(flags.stack)];
  const title = typeof flags.title === 'string' ? flags.title : dayTitle(root, pad2(day)) || `Day ${day}`;
  for (const stack of stacks) {
    for (const entry of scaffold(root, stack, day, title)) {
      log(`${entry.status === 'created' ? 'created' : 'kept   '}  ${entry.file}`);
    }
  }
}

function runCommand(root, positional, flags, kind) {
  const day = parseDay(positional[0]);
  const stack = normalizeStack(flags.stack);
  const nn = pad2(day);
  requireImplemented(root, stack, nn);
  const spec = STACKS[stack][kind]({ root, day, nn, extra: kind === 'run' ? inputArgs(root, nn, flags) : [] });
  const result = runSpec(spec, root);
  process.exitCode = result.status;
}

// ---------------------------------------------------------------------------------------------
// check and accept

function check(root, positional, flags) {
  const day = parseDay(positional[0]);
  const nn = pad2(day);
  const stacks = STACK_NAMES.filter((stack) => isImplemented(root, stack, nn));
  if (stacks.length === 0) throw new UserError(`No stack has a solution for day ${day} yet.`);
  const extra = inputArgs(root, nn, flags);
  const usesExample = extra.length > 0;

  const results = {};
  for (const stack of stacks) {
    const spec = STACKS[stack].run({ root, day, nn, extra });
    const run = runSpec(spec, root, { capture: true });
    results[stack] = { parts: parseParts(run.stdout), exit: run.status, output: `${run.stdout}${run.stderr}`.trim(), loc: countLoc(root, stack, nn) };
  }

  const partNumbers = [...new Set(Object.values(results).flatMap((r) => Object.keys(r.parts).map(Number)))].sort();
  const answers = usesExample ? {} : readJson(path.join(dataDir(root, nn), 'answers.json'), {});
  const problems = [];
  const agreement = {};
  for (const part of partNumbers) {
    const values = stacks.map((stack) => results[stack].parts[part]?.answer);
    const distinct = new Set(values.filter((v) => v !== undefined));
    agreement[part] = distinct.size <= 1 && !values.includes(undefined);
    if (!agreement[part]) problems.push(`part${part}: the stacks disagree (${stacks.map((s, i) => `${s}=${values[i] ?? 'none'}`).join(', ')})`);
    const expected = answers[`part${part}`];
    if (expected !== undefined && distinct.size > 0 && ![...distinct].every((v) => v === String(expected))) {
      problems.push(`part${part}: expected ${expected} from answers.json`);
    }
  }
  for (const stack of stacks) {
    if (results[stack].exit !== 0) problems.push(`${stack}: exited with code ${results[stack].exit}`);
  }

  if (flags.json) {
    log(JSON.stringify({ day, input: usesExample ? path.basename(extra[0]) : 'input.txt', stacks: results, agree: agreement, problems }, null, 2));
  } else {
    log(`Day ${day}, ${usesExample ? path.basename(extra[0]) : 'input.txt'}`);
    const headers = ['Stack', ...partNumbers.map((p) => `part${p}`), ...partNumbers.map((p) => `ms p${p}`), 'Lines', 'Result'];
    const rows = stacks.map((stack) => {
      const r = results[stack];
      const known = partNumbers.map((p) => r.parts[p]);
      return [
        stack,
        ...known.map((p) => p?.answer ?? (p?.error ? 'ERROR' : '-')),
        ...known.map((p) => (p?.ms !== undefined ? p.ms.toFixed(2) : '-')),
        r.loc ?? '-',
        r.exit === 0 ? 'ran' : 'failed',
      ];
    });
    log(table(headers, rows));
    for (const stack of stacks.filter((s) => results[s].exit !== 0)) {
      log();
      log(`${stack} output:`);
      log(results[stack].output.split(/\r?\n/).slice(0, 12).map((line) => `  ${line}`).join('\n'));
    }
    log();
    if (problems.length === 0) {
      log(usesExample ? 'All stacks agree.' : `All stacks agree${Object.keys(answers).length ? ' and match answers.json' : ' (no answers.json to compare with)'}.`);
    } else {
      for (const problem of problems) log(`Problem: ${problem}`);
    }
  }
  process.exitCode = problems.length === 0 ? 0 : 1;
}

function accept(root, positional, flags) {
  const day = parseDay(positional[0]);
  const nn = pad2(day);
  const file = path.join(dataDir(root, nn), 'answers.json');
  const answers = readJson(file, {});
  let found = {};
  if (flags.answer !== undefined) {
    if (flags.part === undefined || flags.part === true) throw new UserError('--answer needs --part 1 or --part 2.');
    found = { [Number(flags.part)]: { answer: String(flags.answer) } };
  } else {
    const stack = normalizeStack(flags.stack);
    requireImplemented(root, stack, nn);
    const run = runSpec(STACKS[stack].run({ root, day, nn, extra: [] }), root, { capture: true });
    if (run.status !== 0) throw new UserError(`${stack} failed, nothing was recorded:\n${`${run.stdout}${run.stderr}`.trim()}`);
    found = parseParts(run.stdout);
  }
  const wanted = flags.part !== undefined && flags.part !== true ? [Number(flags.part)] : Object.keys(found).map(Number);
  if (wanted.length === 0) throw new UserError('The run printed no partN lines, nothing was recorded.');
  for (const part of wanted) {
    const value = found[part]?.answer;
    if (value === undefined) throw new UserError(`part${part} produced no answer.`);
    const key = `part${part}`;
    if (answers[key] !== undefined && answers[key] !== value && !flags.force) {
      throw new UserError(`${key} is already recorded as ${answers[key]}. Use --force to replace it.`);
    }
    answers[key] = value;
    log(`${key} recorded: ${value}`);
  }
  writeJson(file, answers);
}

// ---------------------------------------------------------------------------------------------
// tour

function tour(root, args) {
  const rootArgs = args.includes('--root') ? [] : ['--root', root];
  const direct = which('codetour');
  const [cmd, prefix] = direct ? ['codetour', []] : ['npx', ['--yes', CODETOUR_CLI]];
  // "--description -" makes the CLI read the text from stdin. PowerShell pipes CRLF text,
  // which would leave a stray \r at the end of the description, so normalize it first.
  const fromStdin = args.includes('-');
  const input = fromStdin ? fs.readFileSync(0, 'utf8').replace(/\r\n/g, '\n').replace(/\s+$/, '') : undefined;
  const result = exec(cmd, [...prefix, ...args, ...rootArgs], { cwd: root, input });
  if (fromStdin) {
    process.stdout.write(result.stdout);
    process.stderr.write(result.stderr);
  }
  if (result.missing) throw new UserError('Neither codetour nor npx was found. Install Node.js, which provides npx.');
  process.exitCode = result.status;
}

// ---------------------------------------------------------------------------------------------

async function main() {
  const [command, ...rest] = process.argv.slice(2);
  if (!command || ['help', '--help', '-h'].includes(command)) return log(HELP);
  if (command === 'tour') return tour(findRoot(), rest);

  const { positional, flags } = parseArgs(rest);
  const root = findRoot(flags.root);
  switch (command) {
    case 'status':
      return status(root, positional, flags);
    case 'doctor':
      return doctor(root);
    case 'setup':
      return setup(root, flags);
    case 'fetch':
      return fetchCommand(root, positional, flags);
    case 'new':
      return newCommand(root, positional, flags);
    case 'run':
      return runCommand(root, positional, flags, 'run');
    case 'test':
      return runCommand(root, positional, flags, 'test');
    case 'check':
      return check(root, positional, flags);
    case 'accept':
      return accept(root, positional, flags);
    default:
      throw new UserError(`Unknown command "${command}". Run: node aoc.mjs help`);
  }
}

main().catch((error) => {
  if (error instanceof UserError) {
    console.error(error.message);
    process.exitCode = 2;
  } else {
    console.error(error);
    process.exitCode = 1;
  }
});
