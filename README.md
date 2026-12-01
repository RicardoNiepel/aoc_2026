---
title: Advent of Code 2026 Lab
description: Learn Go, Rust, Python and TypeScript with Phaser by solving Advent of Code 2026, with GitHub Copilot as your language coach
---

You solve each [Advent of Code 2026](https://adventofcode.com/2026) puzzle yourself, in a language you want to learn. Copilot does not solve it for you. It explains the language features the puzzle needs and helps when you are stuck. After you solve the puzzle, it ports your solution to the other three stacks and shows what differs. The lab covers Go, Rust, Python and TypeScript with Phaser 4, and the explanations use C# as the reference point.

## How a Day Works

1. Pick the stack you want to learn from today. Balance the four stacks over the 12 days.
2. Open Copilot Chat, choose the AoC Coach agent in the agent picker and say, for example, `Day 3, I will do Go`.
3. The coach fetches the puzzle, creates a skeleton with a failing example test in your stack and gives you a short brief. It also writes a CodeTour+ tour, for example `.tours/day03-learn-go.tour`, that explains the language features the puzzle needs without describing the algorithm.
4. You solve Part 1 and then Part 2. When you are stuck, ask for a hint. The coach climbs a hint ladder that starts with questions and small examples unrelated to the puzzle.
5. You submit your answers on the website.
6. Tell the coach when Advent of Code accepted them. It ports your solution to the other three stacks, checks that all four print the same answers and writes a compare tour, for example `.tours/day03-compare.tour`, that walks through the differences.

## Quick Start

1. Install the tools: Node.js 22.12, 24 or 26 and later, Go 1.27 or later, Rust 1.85 or later with clippy and rustfmt, and Python 3.12 or later. VS Code offers the extensions listed in `.vscode/extensions.json`.
2. Copy `.env.example` to `.env` and fill in the two values described below.
3. Install the dependencies and check the setup:

   ```powershell
   ./aoc.ps1 setup
   ./aoc.ps1 doctor
   ```

4. Try the practice puzzle in all four stacks. The four stacks print the same answers:

   ```powershell
   ./aoc.ps1 check 0
   ```

5. Start the Phaser preview and open `http://localhost:5173/?day=0`. Press E to switch between the input and the example, and M for the menu of days:

   ```powershell
   cd web
   npm run dev
   ```

6. Play the tours from the CodeTour+ view in the Explorer, or run `CodeTour+: Start Tour` from the Command Palette. Start with Welcome to the Advent of Code Lab.

### Environment Values

The toolkit reads these from the environment first and then from `.env`:

```text
AOC_SESSION=<the value of the session cookie on adventofcode.com>
AOC_USER_AGENT=github.com/you/aoc_2026 by you@example.com
```

* `AOC_SESSION` lets the toolkit download your personal puzzle input and read Part 2 after you unlock it. Log in to adventofcode.com and copy the `session` cookie from your browser's developer tools. Treat it like a password: never paste it into chat or commit it. The coach never opens `.env`. Without it, save your input by hand as `data/dayNN/input.txt` and describe Part 2 to the coach when it unlocks.
* `AOC_USER_AGENT` identifies you to Advent of Code, as its automation guidelines ask. Use a URL or an email address that reaches you.

## Stacks

You run and test each stack from its own folder. Replace `NN` with the two-digit day and `N` with the day number.

| Stack      | Folder    | Your solution                 | Run                                        | Test                              |
|------------|-----------|-------------------------------|--------------------------------------------|-----------------------------------|
| Go         | `go/`     | `go/dayNN/solution.go`        | `go run ./dayNN`                           | `go test -count=1 ./dayNN/...`    |
| Rust       | `rust/`   | `rust/src/bin/dayNN.rs`       | `cargo run --release --bin dayNN`          | `cargo test --bin dayNN`          |
| Python     | `python/` | `python/dayNN/solution.py`    | `.venv\Scripts\python -m dayNN.solution`   | `.venv\Scripts\python -m pytest dayNN -q` |
| TypeScript | `web/`    | `web/src/days/dayNN/solve.ts` | `npm run aoc -- N`                         | `npm test`                        |

The toolkit wraps these commands so that you do not have to remember them.

```powershell
./aoc.ps1 status                          # overview of all days
./aoc.ps1 status 3                        # details of day 3
./aoc.ps1 doctor                          # check tools, the Python venv, the CodeTour CLI and the AoC settings
./aoc.ps1 setup                           # npm install in web/, create the Python venv, install pytest and ruff
./aoc.ps1 fetch 3                         # download the puzzle text, and your input when AOC_SESSION is set
./aoc.ps1 new 3 --stack go                # create a skeleton with a failing example test
./aoc.ps1 run 3 --stack go                # run one stack on the real input
./aoc.ps1 run 3 --stack go --example      # run it on example 1
./aoc.ps1 test 3 --stack go               # run the tests of one stack
./aoc.ps1 check 3                         # run every stack, compare answers and timings
./aoc.ps1 accept 3 --stack go             # record the answers Advent of Code accepted
./aoc.ps1 tour validate                   # pass through to the CodeTour+ CLI
```

The stack names are `go`, `rust`, `python` and `ts`. The preview of the Phaser scenes runs with `npm run dev` in `web/`, and `?day=N` opens one day.

## The Practice Puzzle

Day 0 is the lab's own toy puzzle: add up a list of gauge readings, then count how often a reading rises. It lives in `data/day00` and has a solution in every stack, which makes it the reference for the tours and for the checks of the toolkit. The real input gives 7023 and 27, and the example gives 170 and 4.

The tours in `.tours/` cover the lab:

* Welcome to the Advent of Code Lab explains how the coach, the shared runner contract and the toolkit fit together
* Primer: Go, Primer: Rust, Primer: Python and Primer: TypeScript and Phaser introduce each language through the day 0 code
* Day 0: Gauge Check (compare) shows what a comparison tour looks like

## Environment Notes

* Go is not on the PATH of terminals that were open when you installed it. Restart VS Code once. The toolkit also finds Go in `C:\Program Files\Go\bin`.
* The Python virtual environment comes from the `python` command, or `py -3`, on your PATH. On a Windows on ARM device, use the x64 build of Python, which runs under emulation. `doctor` warns when it finds a `win-arm64` build. pip follows your own pip configuration, so a corporate package feed works, and the repository does not pin an index.
* The `web/.npmrc` file keeps registry URLs out of `web/package-lock.json`, so the lockfile works with any npm feed. npm 11 does not run dependency install scripts unless `allowScripts` in `web/package.json` allows them. That file keeps the esbuild script off, and nothing in the web stack needs it.
* Without the `codetour` command on the PATH, each `./aoc.ps1 tour` call starts the CodeTour+ CLI through `npx`, which takes 10 to 20 seconds and can take minutes when the `npx` cache is cold. A day needs many such calls, so `npm install --global @tylercoffman/codetour-plus@0.0.62` is worth doing once. The toolkit uses the installed `codetour` command from then on, and `doctor` shows which one it found.
* If requests to adventofcode.com fail with a certificate error, for example behind a corporate proxy, set `NODE_USE_SYSTEM_CA=1` before you run the toolkit.

## Advent of Code and Your Data

* Advent of Code asks participants not to use AI to solve puzzles. The coach teaches and hints, and it writes code only for the stacks you did not solve in, after Advent of Code accepted your answers.
* Puzzle text and inputs belong to Advent of Code, and its author asks people not to redistribute them. Git ignores `data/` except `data/day00`, and the tours paraphrase puzzles and use invented examples.
* This folder is not a Git repository yet. Run `git init` if you want a history. The `fix` command of CodeTour+ needs one to repair tours after code moves, and the tours anchor on text patterns, so they survive most edits without it.

## More

* [Repository instructions](.github/copilot-instructions.md) describe the layout, the contract that all four stacks follow and the rules for Copilot.
* [Stack conventions](.github/instructions) hold the rules for each language and for the tours.
* [The aoc-toolkit skill](.github/skills/aoc-toolkit/SKILL.md) documents every command. After you change the toolkit, run `node --test .github/skills/aoc-toolkit/scripts/tests`.
