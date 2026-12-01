---
title: Learning Brief
description: How to analyze a puzzle and turn it into the daily brief and learn tour without solving it
---

## Purpose

The brief answers one question: which concepts and language features does the learner need for today's puzzle in the chosen stack? It names the building blocks and teaches them. It never says how to combine the blocks into the solution.

> [!IMPORTANT]
> Advent of Code asks participants not to use AI to solve puzzles. The learner solves the day. Teach the tools and leave the thinking to the learner.

## Inputs

* `data/dayNN/puzzle.md`, for your private analysis
* `data/dayNN/input.txt` and the example files, to learn the shape of the data
* The learner's stack for the day
* The day 00 code and the earlier days in the same stack, as "where you saw it" sources
* The primer tour of the stack (`.tours/primer-<stack>.tour`), to see which first-contact basics are taught already
* The earlier learn tours of the same stack, to see which concepts were taught already

## Step 1: Analyze Privately

Work out these facts and keep them to yourself until the brief needs them:

* The shape of the input: lines, blocks separated by blank lines, a grid, numbers, tokens, a small language
* The sizes that matter, such as the number of lines, the largest number, and whether a result can exceed 32 bits
* The building blocks the puzzle needs
* The traps in the text: off-by-one counts, ties, wrap-around, inclusive ranges, unusual separators

Check facts about the data by running commands instead of guessing: line counts, maximum values, character sets. Do not print the real input into chat or into tracked files.

## Step 2: Pick 3 to 6 Concepts

Choose only concepts the puzzle needs. If a loop and a counter are enough, do not introduce a map.

| Category        | Examples                                                       |
|-----------------|----------------------------------------------------------------|
| Input           | Split lines, split blocks, parse integers, regular expressions |
| Data structures | List, set, map, queue, stack, grid, struct, tuple              |
| Control flow    | Loops, ranges, windows, early exit, recursion                  |
| Numbers         | Integer widths, overflow, big integers, modulo, gcd            |
| Language        | Error handling, ownership, slices, generics, pattern matching  |
| Testing         | Example test first, table-driven tests                         |
| Visualization   | Phaser scene, game objects, text and graphics (`ts` stack only) |

Prefer the hurdles that belong to the stack over general computer science.

| Stack      | Typical first hurdles                                                                                          |
|------------|----------------------------------------------------------------------------------------------------------------|
| Go         | Errors as values, `:=`, slices and maps, the line limit of `bufio.Scanner`, unused variables as compile errors |
| Rust       | `&str` versus `String`, `Result` and `?`, iterators, borrowing in loops, integer types and `as` casts          |
| Python     | Slicing, comprehensions, tuple unpacking, `collections`, indentation as syntax                                 |
| TypeScript | `number` is a double, `Number("x")` is `NaN`, `Map` and `Set`, the Phaser scene lifecycle                      |

Each stack has a primer tour that teaches the first-contact basics on the day 00 code: how the program starts, how the input arrives, how a test is shaped, and which command runs it. The first time the learner uses a stack, point to its primer and add only the basics the primer lacks.

## Step 3: Teach Each Concept

Use the same five beats for every concept so the learner knows what to expect:

1. What it is, in one sentence
2. The syntax or standard library call in the stack, shown with an example that has nothing to do with today's puzzle
3. The C# analogy, and the difference that causes bugs (see [csharp-bridge.md](csharp-bridge.md))
4. Where the learner has seen it: a file and an anchor in day 00 or an earlier day
5. One pitfall

Run every snippet you show and check every signature against the documentation. Do not rely on memory for an API you have not verified.

## Step 4: Write the Learn Tour

Create `.tours/dayNN-learn-<stack>.tour` with the title `Day N: <title> (learn <Stack>)`, where `<Stack>` is Go, Rust, Python or TypeScript. The file name pattern matters because `status` reads the learner's stack from it, and `<stack>` there is the stack key: `go`, `rust`, `python` or `ts`. The authoring flow is in [tours.md](tours.md).

| Step | Content                                                                                           |
|------|---------------------------------------------------------------------------------------------------|
| 1    | A content step: the puzzle in two or three paraphrased sentences, the toolbox list with step links |
| 2..k | One step per concept, anchored on the day 00 or earlier code where the concept appears            |
| Last | Anchored on the new skeleton: what the function receives and returns, and how to run the tests    |

Keep the tour under 10 steps. On the learner's first day in a stack, step 1 also links that stack's primer by title, for example `[Primer: Go]`. Paraphrase the puzzle and do not copy its text, its names or its example data.

## Step 5: Brief in Chat

After the tour exists, reply with:

* The title and a two-sentence paraphrase of the puzzle
* The concept list, one line each
* How to open the tour: the CodeTour+ view in the Explorer, or the Command Palette entry "CodeTour+: Start Tour"
* The first command to run: the example test
* A reminder that Part 2 appears on the website after Part 1 is accepted

Stop there. Do not describe the algorithm.

## Spoiler Control

* Name building blocks, not recipes. "A set answers membership questions quickly" is a block. "Put every seen value in a set and look for the complement" is a recipe.
* When the learner asks for more, move to the hint ladder in [hint-ladder.md](hint-ladder.md) instead of extending the brief.
* Keep examples away from the puzzle's data, names and domain.
