---
description: 'Go conventions for the Advent of Code lab: day layout, helpers, tests and tooling'
applyTo: 'go/**'
---

# Go Conventions

These rules apply to the Go stack in `go/`. The module is `aoc2026` and uses only the standard library. Each day is one `package main` in `go/dayNN/`.

## Day Layout

* `solution.go` holds the parsing helpers, `part1`, `part2` and `main`. `solution_test.go` holds the tests.
* `part1` and `part2` take the whole input text as a `string` and return the answer. `int` is the default type. Move to `int64` or `math/big` only when the puzzle needs it, and say why in a short comment.
* `main` only calls `aoc.Run(N, 1, part1)` and `aoc.Run(N, 2, part2)`. The helper reads the input, times the call and prints `part1: ANSWER (T ms)`.
* Tests call `aoc.Example(t, N, n)` for `data/dayNN/exampleN.txt` and `aoc.Input(t, N)` for the real input. Compare with `if got != want { t.Errorf(...) }`, and use a table of cases when several cases share one shape.

```go
func TestPart1Example(t *testing.T) {
    if got := part1(aoc.Example(t, 0, 1)); got != 170 {
        t.Errorf("part1 = %d, want 170", got)
    }
}
```

## Conventions

* Handle every `error`. Puzzle input is trusted, so `panic(err)` is acceptable for a failed parse. Never discard an error with `_`.
* Use short lowercase names, `:=` for local variables, and `for _, x := range xs` or `for i := range n` for loops.
* Reach for the standard library before you write a helper: `strings`, `strconv`, `slices`, `maps`, `bufio` and `math`.
* Add a short comment only where the Go idiom will surprise a C# developer, for example slice aliasing or an `err` check.

## Patterns to Avoid

* Third-party packages and edits to `go.mod`.
* Goroutines, channels and `init` functions, unless the puzzle needs concurrency.
* `interface{}`. Use `any` or generics.
* Global mutable state. Pass the data in.

## Validation

Run these from `go/`:

* `gofmt -l .` prints nothing, and `go vet ./...` is clean.
* `go test -count=1 ./dayNN/...` runs one day. The flag matters because the test cache does not notice changes to data files outside the module.
* `go run ./dayNN` runs both parts on the real input, and `go run ./dayNN ../data/dayNN/example1.txt` uses an example.
