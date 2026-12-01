---
title: Porting and Comparing
description: How to port the learner's solution to the other stacks and explain the differences in a comparison tour
---

## When This Applies

Start after the learner reports the day complete: their stack passes its tests, Advent of Code accepted the answers, and `data/dayNN/answers.json` holds them. Run `fetch` with `--refresh` or use `accept` if the answers are not recorded yet. If the learner wants a port after Part 1 only, port Part 1 and say so in the tour.

## Port Rules

* Read the learner's solution first. Keep the same algorithm so the comparison is about languages, not approaches.
* Create the missing skeletons with `new` and `--stack all`. Existing files are kept.
* Write idiomatic code for each language. Do not transliterate the learner's code line by line. When the idiomatic shape differs, for example iterator chains in Rust against loops in Go, explain the difference in the tour.
* Put the puzzle's example answer into the example test of every stack, then make the real input match `answers.json`.
* Keep the puzzle logic in functions that take the input text and return the answer, in all four stacks. The runner prints the parts and the tests call the same functions.
* Add Part 2 to every stack when the learner's stack has it.
* For the `ts` stack, keep the puzzle logic in `solve.ts` without Phaser imports, so Vitest and the command-line runner need no browser. Draw the puzzle in `scene.ts`: the input, the answers and, when it helps, a small animation. The menu finds the scene on its own.
* Do not rewrite the learner's solution file, even if you see improvements. Show them in the review instead.

## Verification

Run these checks and fix every finding before you write the tour.

| Check               | Command                                                                                  |
|---------------------|------------------------------------------------------------------------------------------|
| Tests of each stack | `test <day> --stack s` once for each of `go`, `rust`, `python` and `ts`                  |
| Same answers        | `check <day>` and `check <day> --example`, and expect `All stacks agree` in both          |
| Go style            | `gofmt -l .` and `go vet ./...` in the Go folder                                         |
| Rust style          | `cargo fmt --check` and `cargo clippy --all-targets` in the Rust folder                  |
| Python style        | `python -m ruff check .` and `python -m ruff format --check .` with the venv interpreter |
| TypeScript types    | `npm run typecheck` in the web folder                                                    |

## Review the Learner's Code

Before the comparison, read the learner's solution and give a short, friendly review in chat:

* Two or three things that work well
* One or two idiom suggestions with the idiomatic version, each with a reason
* Any language trap that the code avoided by luck rather than by design

The review is about the language. Do not grade the algorithm.

## The Comparison Tour

Create `.tours/dayNN-compare.tour` with the title `Day N: <title> (compare)`. See [tours.md](tours.md) for the authoring flow.

Choose the 3 to 5 dimensions that differ most on this puzzle and skip the rest.

| Dimension        | What to show                                                              |
|------------------|---------------------------------------------------------------------------|
| Parsing          | How each stack splits the input and turns text into numbers               |
| Iteration        | Loops, iterators and comprehensions for the main traversal                |
| Data structures  | Maps, sets, slices, vectors, tuples and structs                           |
| Errors and types | `error` values, `Result` and `?`, exceptions, `NaN`, nullable values      |
| Numbers          | Integer widths, overflow behavior, big integers                           |
| Tests            | The same example test in each framework                                   |
| Visualization    | How the Phaser scene draws the puzzle                                     |

Step layout:

1. A content step with the `check` table (answers, lines of code, solve times), the learner's stack, and the list of dimensions with step links.
2. For each dimension, one step per stack, in the order Go, Rust, Python, TypeScript. Anchor each step on the relevant line of that stack's solution. The first step of a dimension states the key difference in one sentence. Every step ends with links to the other three, such as `[Rust][#5]`.
3. A closing content step with the three most important takeaways and one suggestion for the learner to try next, such as re-implementing Part 2 in another stack.

Anchor on stable lines: function names or distinctive calls. Give every step its own line, because CodeTour+ warns when two steps of one tour point at the same line. The solution files are `go/dayNN/solution.go`, `rust/src/bin/dayNN.rs`, `python/dayNN/solution.py` and `web/src/days/dayNN/solve.ts`.

## Rules for Honest Comparisons

* Describe trade-offs. Do not declare a winning language.
* Lines of code and solve times come from `check`. Call them rough: the times cover the solve only, and a one-day puzzle is a small sample.
* Say when a difference comes from the author's style and not from the language.
* Mark the learner's stack in the overview so they find their own code first.
* Keep each step under about 80 words. The code carries the detail.

## Chat Summary

After the tour exists, reply with:

* The `check` table
* The three biggest differences, one line each
* How to open the tour, and which stack's code you changed or added
* Anything in the learner's code worth a second look
