---
description: 'Rules for writing CodeTour+ tours in the Advent of Code lab'
applyTo: '.tours/**'
---

# CodeTour+ Conventions

The tours in `.tours/` teach the languages and compare the stacks. The CodeTour+ extension (`tylercoffman.codetour-plus`) plays them. The original CodeTour extension (`vsls-contrib.codetour`) must stay uninstalled, because two extensions fight over `.tour` files.

## Authoring

* Create and edit tours with the toolkit's `tour` command. It forwards to the CodeTour+ CLI, anchors steps correctly and validates them. The tours reference of the aoc-toolkit skill describes the flow.
* Finish every edit with `tour validate`, which must report zero errors, and read the result with `tour show`.
* File names are `main.tour`, `primer-<stack>.tour`, `dayNN-learn-<stack>.tour` and `dayNN-compare.tour`. The name of a learn tour is how `status` finds the learner's stack.
* Titles are `Primer: <Stack>`, `Day N: <title> (learn <Stack>)` and `Day N: <title> (compare)`. Never start a title with a number and a dash, because CodeTour+ treats that shape as the primary tour.
* Anchor steps with `FILE:/TEXT/` and `--pattern`, not with line numbers.

## Step Content

* One idea per step. Start with a `### Heading`, and keep the text under about 120 words, or 80 words in compare tours.
* Explain why and how things connect, because the code already shows what happens.
* Link steps with `[#N]` and other tours with `[Tour title]`. Put a runnable command on its own line behind `>>`.
* Paraphrase puzzles. Never copy puzzle text, real input or example data into a tour.
* Follow the repository writing style: address the learner as you, use no em dashes, and avoid filler words such as simply, just and easily.
