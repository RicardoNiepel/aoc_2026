---
name: aoc-toolkit
description: 'Advent of Code helper: fetch puzzles, scaffold, run and compare Go, Rust, Python and Phaser days, author CodeTour+ tours'
---

# Advent of Code Toolkit

## Overview

The toolkit handles the mechanical parts of a four-language Advent of Code lab. It downloads a puzzle, creates a failing skeleton in each stack, runs and tests one stack, compares the answers of all stacks, records the answers that Advent of Code accepted, and wraps the CodeTour+ CLI for writing tours.

The stacks are Go (`go`), Rust (`rust`), Python (`python`) and TypeScript with Phaser (`ts`). The learner solves each day in one stack. Every other stack then gets an idiomatic port, and a comparison tour explains the differences.

The toolkit never solves a puzzle. The coaching rules live in the reference files listed below.

## Prerequisites

* Node.js 20.11 or later. The toolkit is one script without dependencies, so the commands are the same on Windows, macOS and Linux.
* Go 1.27, the version in `go/go.mod`.
* Rust stable with `cargo`, edition 2024.
* Python 3.12 or later, with the virtual environment `python/.venv` holding pytest and ruff.
* The Node packages of the `web/` project: Phaser, Vite, Vitest, tsx and TypeScript.
* Optional: the Advent of Code session cookie in `.env`, so `fetch` can download your personal puzzle input.

Run the `doctor` command to see what is missing, and `setup` to install the Node packages and build the Python virtual environment.

## Quick Start

Paths such as `scripts/aoc.mjs` are relative to this skill directory. The working directory can be any folder inside the lab, because the script walks up to find the repository root. Pass `--root DIR` to point at another lab. Day numbers are plain numbers, so `3` means `day03`.

```powershell
node scripts/aoc.mjs doctor
node scripts/aoc.mjs fetch 3
node scripts/aoc.mjs new 3 --stack go
node scripts/aoc.mjs test 3 --stack go
node scripts/aoc.mjs run 3 --stack go
node scripts/aoc.mjs check 3
```

Typical day:

1. `fetch` downloads `puzzle.md`, `meta.json` and `input.txt`. Save examples by hand as `example1.txt`, `example2.txt` and so on.
2. `new` creates the skeleton. Its first test uses the example and fails only because of the `TODO` placeholder.
3. The learner edits the solution, then uses `test`, `run` and `run --example` until the stack passes.
4. The learner submits the answer on the website. `fetch --refresh` reads the accepted answers from the page when a session cookie is set, and `accept` records them from a stack run or by hand. Both write `answers.json`.
5. `new --stack all` adds skeletons for the other stacks. After the ports are written, `check` proves that every stack gives the same answers.

## Parameters Reference

### Commands

| Command            | What it does                                                           | Options                                       |
|--------------------|------------------------------------------------------------------------|-----------------------------------------------|
| `status [day]`     | Shows every day, or the details of one day                             | `--json`                                      |
| `doctor`           | Checks toolchains, the Python venv, the CodeTour CLI and AoC settings  |                                               |
| `setup`            | Runs `npm install` in `web/` and builds `python/.venv`                 | `--stack`, `--force`                          |
| `fetch <day>`      | Downloads the puzzle text, your input and any accepted answers         | `--refresh`, `--year`                         |
| `new <day>`        | Creates a skeleton with a failing example test, never overwrites       | `--stack` (required), `--title`               |
| `run <day>`        | Runs one stack on `input.txt` or on an example                         | `--stack` (required), `--example [n]`         |
| `test <day>`       | Runs the tests of one stack                                            | `--stack` (required)                          |
| `check <day>`      | Runs every implemented stack and compares answers, lines and times     | `--example [n]`, `--json`                     |
| `accept <day>`     | Records accepted answers in `data/dayNN/answers.json`                  | `--stack`, `--part`, `--answer`, `--force`    |
| `tour <args>`      | Passes the arguments to the CodeTour+ CLI                              | Every CodeTour+ CLI option                    |

### Options

| Option         | Meaning                                                                                                  | Default                     |
|----------------|----------------------------------------------------------------------------------------------------------|-----------------------------|
| `--stack s`    | One of `go`, `rust`, `python`, `ts`. Aliases are `golang`, `py`, `typescript`, `phaser` and `web`. `new` also accepts `all` | none          |
| `--example [n]`| Uses `data/dayNN/exampleN.txt`. Without a number it uses example 1                                       | `input.txt`                 |
| `--refresh`    | Downloads the puzzle page again, for example to get Part 2 text. The input file is never replaced        | off                         |
| `--year Y`     | Event year                                                                                               | `AOC_YEAR` or `2026`        |
| `--part n`     | Limits `accept` to part 1 or 2                                                                           | all parts the run printed   |
| `--answer X`   | With `accept`, records an answer you read on the website instead of running a stack                      | none                        |
| `--force`      | `accept` replaces a different recorded answer. `setup` reinstalls the packages                           | off                         |
| `--title T`    | Title written into the skeleton                                                                          | the title in `meta.json`    |
| `--json`       | Machine-readable output for `status` and `check`                                                         | off                         |
| `--root DIR`   | Repository root                                                                                          | found from the working dir  |

### Settings

The toolkit reads each setting from the environment first, then from `.env` in the repository root. It never prints the cookie.

| Name                  | Purpose                                                                                       |
|-----------------------|-----------------------------------------------------------------------------------------------|
| `AOC_SESSION`         | Value of your `session` cookie on adventofcode.com. Needed only to download `input.txt`        |
| `AOC_USER_AGENT`      | Identifies your requests, for example with a contact address. A generic default is used if unset |
| `AOC_YEAR`            | Event year for `fetch` and the unlock calendar                                                 |
| `AOC_ROOT`            | Repository root, an alternative to `--root`                                                    |
| `NODE_USE_SYSTEM_CA`  | Set to `1` when TLS errors appear on a network with a custom certificate store                 |

## Script Reference

### Lab layout

Every stack follows the same contract, so `check` can compare them.

| Item                  | Location                                                                                             |
|-----------------------|------------------------------------------------------------------------------------------------------|
| Puzzle data           | `data/dayNN/puzzle.md`, `meta.json`, `input.txt`, `exampleN.txt`, `answers.json`                     |
| Go solution and tests | `go/dayNN/solution.go`, `go/dayNN/solution_test.go`                                                  |
| Rust solution         | `rust/src/bin/dayNN.rs`, with tests in the same file                                                 |
| Python solution       | `python/dayNN/solution.py`, `python/dayNN/test_solution.py`                                          |
| TypeScript solution   | `web/src/days/dayNN/solve.ts`, `solve.test.ts`, and the Phaser scene `scene.ts`                      |
| Tours                 | `.tours/*.tour`                                                                                      |

`answers.json` holds strings, for example `{"part1": "1234", "part2": "5678"}`. The data folder is found by walking up from the working directory.

Each solution is a runnable program. It prints one line per part, `part1: 1234 (0.42 ms)`, and accepts an optional input path as its first argument. The TypeScript runner prints `part1: ERROR message` when the solution throws. Skeletons contain Part 1 only; add Part 2 after Advent of Code reveals it.

### Examples

```powershell
node scripts/aoc.mjs status
node scripts/aoc.mjs status 3
node scripts/aoc.mjs run 3 --stack rust --example 2
node scripts/aoc.mjs check 3 --example
node scripts/aoc.mjs accept 3 --stack go
node scripts/aoc.mjs accept 3 --part 2 --answer 5678
node scripts/aoc.mjs setup --stack python
```

`check` exits with 1 when the stacks disagree, when an answer differs from `answers.json`, or when a stack fails.

### Writing tours

`tour` forwards to the CodeTour+ CLI, adds `--root` automatically, and falls back to `npx` when the `codetour` command is not installed. A global install makes each call faster, see [tours.md](references/tours.md). Long descriptions go in through standard input with `--description -`. The toolkit converts PowerShell line endings, so the text arrives clean.

```powershell
node scripts/aoc.mjs tour new "Day 3: Gear Ratios (learn Go)" --file .tours/day03-learn-go.tour --description "What you need for day 3 in Go"
@'
### Overview

The first paragraph of the step.
'@ | node scripts/aoc.mjs tour add day03-learn-go --content --description -
node scripts/aoc.mjs tour validate
```

The tour file name must follow `dayNN-learn-<stack>.tour` for the learner's tour, because `status` reads the stack from it. The full authoring flow is in [tours.md](references/tours.md).

## Reference Files

Load a reference file only when its task is active.

| File                                                   | Load it when                                                                  |
|--------------------------------------------------------|-------------------------------------------------------------------------------|
| [learning-brief.md](references/learning-brief.md)      | Analyzing a puzzle and writing the daily brief and learn tour                 |
| [hint-ladder.md](references/hint-ladder.md)            | The learner is stuck or asks for help during a solve                          |
| [tours.md](references/tours.md)                        | Creating or editing any `.tour` file                                          |
| [comparison.md](references/comparison.md)              | Porting the solution to the other stacks and writing the comparison tour      |
| [csharp-bridge.md](references/csharp-bridge.md)        | Explaining a language concept to a C# developer                               |
| [toolbox.md](references/toolbox.md)                    | Looking up the idiom for a common puzzle task in each stack                   |

## Troubleshooting

| Symptom                                           | Cause and fix                                                                                                                  |
|---------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------|
| `go` is not found after a fresh install           | Terminals opened before the install lack the new PATH entry. The toolkit finds Go anyway. Restart VS Code to fix your terminals |
| `fetch` says the day is not unlocked              | Puzzles unlock at 05:00 UTC. The toolkit never requests a locked day                                                           |
| `fetch` downloads the puzzle but not the input    | `AOC_SESSION` is unset or expired. Copy a fresh cookie into `.env`, or save the input by hand as `data/dayNN/input.txt`        |
| TLS or certificate errors on `fetch`              | Run with `NODE_USE_SYSTEM_CA=1`                                                                                               |
| `pip install` fails during `setup`                | The default package index or file host may be blocked. Configure pip with your approved feed, then run `setup --stack python` |
| `new` reports `kept` for files                    | The file already exists, and `new` never overwrites. Delete the file first if you want a fresh skeleton                        |
| Go tests ignore a changed data file               | Go caches test results and ignores files outside the module. The toolkit runs `go test -count=1`, so use `test` and not `go test` |
| `check` shows `failed` for the `ts` stack         | Run `setup --stack ts`, then `test <day> --stack ts` to see the compiler or runtime error                                      |
| `tour add` complains about a missing step link    | A forward link such as `[#4]` is valid only once step 4 exists. Add the step, then run `tour validate`                        |
