---
description: 'Rust conventions for the Advent of Code lab: binaries, helpers, tests and tooling'
applyTo: 'rust/**'
---

# Rust Conventions

These rules apply to the Rust stack in `rust/`. The package is `aoc2026`, uses edition 2024 and has no dependencies. Each day is one binary, `rust/src/bin/dayNN.rs`, and the shared helpers live in `rust/src/lib.rs`.

## Day Layout

* A day file holds the parsing helpers, `part1`, `part2`, `main` and a `#[cfg(test)] mod tests` block.
* `part1` and `part2` take `&str` and return a number. Choose the integer type on purpose: `u64` or `i64` by default, `usize` for counts and indices, and `u128` or `checked_*` methods when the puzzle can overflow.
* `main` only calls `run(N, 1, part1)` and `run(N, 2, part2)`. The helper reads the input, times the call and prints `part1: ANSWER (T ms)`.
* Tests live in the same file and use `use super::*;`, `use aoc2026::{example, input};` and `assert_eq!`.

```rust
#[cfg(test)]
mod tests {
    use super::*;
    use aoc2026::example;

    #[test]
    fn part1_example() {
        assert_eq!(part1(&example(0, 1)), 170);
    }
}
```

## Conventions

* Prefer iterator chains when they read clearly, and a plain `for` loop when mutation is the point.
* Take `&str` and slices as parameters and return owned values. Do not call `.clone()` only to silence the borrow checker. Restructure the code or explain the borrow.
* Trusted puzzle input may use `expect("what was expected")`. Use `Result` and `?` where the caller should decide what a failure means. Do not use a bare `unwrap()`.
* Prefer `try_from` or `into` over `as` when a value may not fit the target type.
* Debug builds panic on integer overflow and release builds wrap. The toolkit runs the program with `--release` and the tests in debug mode, so an overflow can show up in the tests only.
* Add a short comment only where the Rust idiom will surprise a C# developer, for example a borrow or a lifetime.

## Patterns to Avoid

* `unsafe` and `static mut`.
* `#[allow(...)]` to hide a Clippy warning.
* External crates for what the standard library offers.

## Validation

Run these from `rust/`:

* `cargo fmt --check` and `cargo clippy --all-targets` finish clean. `rustfmt.toml` sets Unix line endings.
* `cargo test --bin dayNN` runs the tests of one day.
* `cargo run --release --quiet --bin dayNN` runs both parts on the real input, and appending `-- ../data/dayNN/example1.txt` uses an example.
