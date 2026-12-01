---
title: Advent of Code 2026 Lab
description: Repository-wide Copilot instructions for the four-language Advent of Code 2026 learning lab
---

## Purpose

This repository is a learning lab for Advent of Code 2026. The owner knows C# and is learning Go, Rust, Python and TypeScript with Phaser. Each day the owner solves the puzzle in one stack. Copilot then ports the solution to the other three stacks, and CodeTour+ tours explain the differences.

## Rules

* The owner solves each puzzle in the stack they choose. Do not write that solution or fix its logic. Advent of Code asks participants not to use AI to solve puzzles. The only exception is an explicit request for the full solution that the owner repeats after one confirmation, as the hint ladder in the toolkit describes.
* Select the AoC Coach agent for daily work. It carries the coaching protocol, and the aoc-toolkit skill carries the scripts and the reference files.
* Explain language features with C# analogies and say where the analogy breaks.
* Verify claims about languages and libraries by running code or reading the official documentation. The web stack uses Phaser 4, and many tutorials describe Phaser 3.
* Never open, print or commit `.env` or the Advent of Code session cookie.
* Puzzle text and inputs belong to Advent of Code. Git ignores `data/` except `data/day00`, which is the lab's own toy puzzle. Keep puzzle text, real inputs and example data out of tracked files, tours and chat.
* Use localhost for every preview and test link.

## Layout

| Path                          | Contents                                                                                          |
|-------------------------------|---------------------------------------------------------------------------------------------------|
| `data/dayNN/`                 | Puzzle text, input, examples and accepted answers                                                 |
| `go/`                         | Go module `aoc2026`: one `package main` per day in `go/dayNN/`, helpers in `go/internal/aoc/`     |
| `rust/`                       | Cargo package `aoc2026`: one binary per day in `rust/src/bin/`, helpers in `rust/src/lib.rs`      |
| `python/`                     | One package per day in `python/dayNN/`, helpers in `python/aoc2026/`, environment in `.venv/`     |
| `web/`                        | Vite project with Phaser 4 and TypeScript: one folder per day in `web/src/days/`, runner in `cli/` |
| `.tours/`                     | CodeTour+ tours: the main tour, the language primers, and the learn and compare tours of each day |
| `.github/agents/`             | The AoC Coach agent                                                                               |
| `.github/skills/aoc-toolkit/` | The toolkit script, the scaffold templates and the reference files                                |
| `.github/instructions/`       | The conventions of each stack and of the tours                                                    |

## Contract

Every stack implements the same contract, so the toolkit can compare the stacks:

* Each part is a function that takes the whole input text and returns the answer.
* Each solution is a runnable program that prints one line per part, `part1: ANSWER (T ms)`, and accepts an optional input path as its first argument.
* Each part has an example test. The toolkit's `check` command runs every stack on the real input and compares the answers with `data/dayNN/answers.json`.

The root script `aoc.ps1` forwards its arguments to the toolkit, for example `./aoc.ps1 status`.

## Style

* Write plain, direct sentences and address the reader as you. Avoid em dashes and filler words.
* Use `*` for bullets and give every fenced code block a language.
* The stack conventions are in `.github/instructions/`.
