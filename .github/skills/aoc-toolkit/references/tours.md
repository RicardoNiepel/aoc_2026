---
title: Writing CodeTour+ Tours
description: How to create, edit and validate .tour files with the CodeTour+ CLI so that they stay anchored to the code
---

## Tours in This Lab

| Tour                       | Purpose                                                          | Created by              |
|----------------------------|------------------------------------------------------------------|-------------------------|
| `main.tour`                | Welcome, the coach, the shared contract, the toolkit, data rules | Committed with the lab  |
| `primer-<stack>.tour`      | Language primer for one stack, built on the day 00 code          | Committed with the lab  |
| `day00-compare.tour`       | Worked comparison of the four stacks on the toy puzzle           | Committed with the lab  |
| `dayNN-learn-<stack>.tour` | Concepts for one day in the learner's stack                      | The coach, each day     |
| `dayNN-compare.tour`       | Side-by-side comparison of all four solutions                    | The coach, each day     |

The file name pattern `dayNN-learn-<stack>.tour` is how `status` finds the learner's stack, and `<stack>` there is the stack key: `go`, `rust`, `python` or `ts`. Titles follow `Day N: <title> (learn <Stack>)` and `Day N: <title> (compare)`, and `<Stack>` in a title is the language name: Go, Rust, Python or TypeScript. Never start a title with a number and a dash such as `1 -`, because CodeTour+ treats that shape as the primary tour.

The committed tours are titled `Welcome to the Advent of Code Lab`, `Primer: Go`, `Primer: Rust`, `Primer: Python`, `Primer: TypeScript and Phaser` and `Day 0: Gauge Check (compare)`. Link to them with exactly these titles.

## Authoring Flow

Use the toolkit's `tour` command, which forwards to the CodeTour+ CLI and adds `--root` for you. Edit tours through the CLI instead of by hand, because it anchors steps correctly and validates them.

1. Plan 5 to 12 steps before you create anything. Decide the file, the anchor text and the one idea of each step.
2. Create the tour with an explicit file name.
3. Add a content step first, then one code step per idea, in reading order.
4. Run `validate` and fix every error. Run `show` and read the result as the learner would.

```powershell
node scripts/aoc.mjs tour new "Day 3: Gear Ratios (learn Go)" --file .tours/day03-learn-go.tour --description "What you need for day 3 in Go"
@'
### What today needs

A short paraphrase of the puzzle, then the toolbox: [#2], [#3] and [#4].
'@ | node scripts/aoc.mjs tour add day03-learn-go --content --description -
@'
Go reads text with `bufio.Scanner`. In C# you would use `File.ReadLines`, and a `foreach` consumes it the same way.
'@ | node scripts/aoc.mjs tour add day03-learn-go --at 'go/day00/solution.go:/func parse(/' --pattern --title "Reading lines" --description -
node scripts/aoc.mjs tour validate
node scripts/aoc.mjs tour show day03-learn-go
```

Pass `-` as the description to read it from stdin. The closing `'@` of a single-quoted here-string must start in column 0, and the single quotes keep backticks and `$` as they are. The toolkit converts the line endings of piped text, so no stray carriage returns reach the tour.

Without a global install, each `tour` command starts the CLI through `npx`, which takes 10 to 20 seconds and can take minutes when the `npx` cache is cold. For a long authoring session, install the CLI once, with the version that `CODETOUR_CLI` pins in `scripts/aoc.mjs`, for example `npm install --global @tylercoffman/codetour-plus@0.0.62`. The toolkit then runs the `codetour` command from the PATH, and `doctor` reports which of the two it found.

### Locations

| Form                | Meaning                                                              |
|---------------------|----------------------------------------------------------------------|
| `FILE:/TEXT/`       | The one line that contains the plain text TEXT. Preferred form       |
| `FILE:LINE`         | A line number, only for files that do not change                     |
| `FILE:FIRST-LAST`   | A selection of whole lines                                           |
| `FILE:/START/-/END/` | From the START line to the next END line at the same or lower indent |

Add `--pattern` to anchor a single line by its text, so the step follows the line when the learner edits the file. Pick text that stays put, such as a function signature, not a line inside a body the learner will rewrite. The text must match exactly one line, so extend it when the CLI reports several matches.

Write TEXT exactly as it appears in the file. The CLI escapes regular expression characters, so slashes, brackets and `|` need no backslash. Keep quotes and `$` out of TEXT, because the shell may rewrite them before the CLI sees them, and anchor on a fragment of the line without them.

CodeTour+ warns when two steps of one tour point at the same line. Give each step its own line: anchor a step about a function on its signature, and a step about one detail on the line that holds it. When a one-line function holds both ideas, merge the steps.

### Editing

| Task                          | Command                                                                |
|-------------------------------|------------------------------------------------------------------------|
| Replace the text of a step    | `tour edit <tour> <step> --description -` with the text on stdin       |
| Move the anchor of a step     | `tour edit <tour> <step> --at 'FILE:/TEXT/'`                           |
| Insert a step                 | `tour add ... --after <step>`                                          |
| Reorder or delete             | `tour move <tour> <step> <position>`, `tour rm <tour> <step>...`       |
| Read one step as written      | `tour show <tour> --step <n> --raw`                                    |
| Tidy the file                 | `tour fmt`                                                             |

`<tour>` can be the file name without the extension, the title, or a unique part of the title.

## Step Design

* One idea per step, anchored on one line. Use a selection only when a few lines belong together.
* Start each description with a `### Heading`, or pass `--title`.
* Write each paragraph on one line and do not wrap it by hand.
* Explain why and how things connect. The code shows what happens.
* Refer to names, never to line numbers, because lines move.
* Link steps with `[#N]` or `[text][#N]`, and other tours with `[Tour title]` or `[Tour title#2]`. A link to a step that does not exist yet is reported until you add the step. Square brackets inside backticks are not links, so `values[i]` is safe. Outside code, any `[word]` that is not followed by `(` is read as a link to the tour with that title.
* Put a runnable command on its own line behind `>>`, for example `>> go test -count=1 ./day03/...`. The learner can click it to run the command in a terminal.
* Keep step text under about 120 words. Move extra detail into a later step.
* Use a C# comparison when it saves words, and say where the analogy breaks.
* Paraphrase puzzle text. Never copy puzzle statements, the learner's puzzle input or example data into a tour, because tours are committed and the puzzle text is not redistributable.

## Writing Style

Apply the repository writing style to tour text:

* Address the learner as "you".
* Use no em dashes and no filler words such as "simply", "just" or "easily".
* Prefer short sentences and concrete names.
* Use backticks for code and file names.

## Opening Tours

Tell the learner how to open a tour: the CodeTour+ view in the Explorer lists every tour, or the Command Palette command "CodeTour+: Start Tour" does. Tours link to each other, so one entry point is enough. The main tour is marked as primary, so CodeTour+ offers it first.

## Troubleshooting

| Symptom                                    | Cause and fix                                                                                          |
|--------------------------------------------|--------------------------------------------------------------------------------------------------------|
| `"func" appears on 4 lines of ...`         | The anchor text is not unique. Use a longer fragment, such as the whole signature, or `FILE:LINE`      |
| `"text" doesn't appear in ...`             | The text is not in the file. Check the spelling, or create the skeleton before you write the tour      |
| `file not found: ...`                      | The path is wrong or the file does not exist yet. Use paths relative to the repository root            |
| `content steps need a --title ...`         | A content step without a file needs a `### Heading` as its first line, or a `--title`                  |
| A forward link such as `[#5]` is reported  | Step 5 does not exist yet. Add the later steps, then run `validate` again                              |
| `links to a tour that doesn't exist: ...`  | The `[title]` in a description matches no tour. Fix the title, or put code in backticks                |
| `is on the same line as step #N`           | Two steps share an anchor line. Move one step to another line, or merge the two steps                  |
| A step shows the wrong line                | The step uses a line number. Re-add it with `--at 'FILE:/TEXT/' --pattern`                             |
| `fix` complains about git                  | `fix` needs git history. The lab is not a git repository unless the learner runs `git init`            |
| Two tour extensions fight over `.tour`     | Only CodeTour+ should be installed. Uninstall the original CodeTour extension `vsls-contrib.codetour`  |

If the CLI cannot express something, edit the `.tour` JSON with the editor tools and then run `tour fmt` and `tour validate`. In the JSON file, `pattern` is a regular expression, so escape characters such as parentheses.
