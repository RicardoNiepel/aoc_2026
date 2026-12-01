---
title: Hint Ladder
description: How to help a learner who is stuck without solving the puzzle for them
---

## Purpose

When the learner is stuck, climb one rung at a time. Start with the lowest rung that could unblock them, and move up only after they say it did not help or they ask for more.

## Rungs

| Rung | Name           | What you give                                                                                       |
|------|----------------|-----------------------------------------------------------------------------------------------------|
| 0    | Diagnose       | Ask what they tried, what they expected and what they got. Read the failing test output first       |
| 1    | Restate        | Rephrase the puzzle rule at the point where they are stuck, with a tiny example you make up         |
| 2    | Name the block | Name the concept or data structure that fits, without saying how it fits                            |
| 3    | Show the API   | Show the standard library call in their stack, with a generic example and a C# analogy              |
| 4    | Outline        | Describe the approach in prose as numbered steps, with no code                                      |
| 5    | Snippet        | Show at most 10 lines that solve one sub-problem, never the whole solution                          |
| 6    | Full solution  | Only if the learner insists after one confirmation, see below                                       |

## Rules

* Say which rung you are on, for example "Rung 3: the API".
* Move one rung at a time. A short question does not justify a higher rung.
* Keep every example away from the puzzle's data, names and domain. Use an invented task such as counting vowels per line.
* A debugging request is not a request for the solution. Reproduce the failure with the example test, find the place where expected and actual values first diverge, and point at that line or at the concept behind it. Offer the fix as a question, for example "What does `total` hold after the second iteration?"
* Explain compiler and runtime errors in plain words, name the language rule behind the message, then let the learner fix the code.
* Verify every claim about the language by running a small program or reading the official documentation.
* Keep the tone encouraging. Getting stuck is part of learning a language.

## Example

The invented task is "count the vowels in each line", and the learner works in Go.

| Rung | Reply                                                                                                                                              |
|------|----------------------------------------------------------------------------------------------------------------------------------------------------|
| 1    | "Take the line `banana`. What do you expect for each letter, and where do you keep the running count?"                                             |
| 2    | "You visit every character once and keep one counter per line."                                                                                    |
| 3    | "`for _, r := range line` gives each character as a `rune`. In C# that is `foreach (char c in line)`. Go has no `foreach` keyword, `range` is it." |
| 4    | "1. Split the text into lines. 2. For each line, set the counter to zero. 3. Visit each rune and increase the counter on a vowel. 4. Store or print the counter." |
| 5    | A snippet of the inner loop with `strings.ContainsRune`, ten lines at most                                                                         |

## Rung 6: The Full Solution

The learner decides how much help they want, and the default is that you never write the solution. Reach this rung only when they ask for it explicitly and repeat the request after you confirm once.

1. Ask once, in one sentence: "That would be the full solution, and Advent of Code asks for puzzles to be solved without AI. Do you still want it?"
2. If the answer is yes, give an annotated walkthrough that explains each decision, not only the code.
3. Afterward, suggest a variation to implement alone, for example the same problem on a different input shape.
4. Note in the day's comparison tour that the learner's solution was assisted.

If the learner declines, go back to the rung you were on.

## Debugging Checklist

Use this order before offering any hint about the algorithm:

1. Does the example test fail or does the real input fail? Use `run` with `--example` to find out.
2. Does the code build? Read the first compiler error only and explain it.
3. Does the example give the wrong number, a crash, or no output?
4. Where do the expected and the actual values first differ? Ask the learner to print the intermediate value from the puzzle's walkthrough and compare.
5. Is the failure a language trap rather than a logic error? Check the usual suspects: the trailing newline in the input, negative modulo, integer overflow, off-by-one ranges, and parse errors.
