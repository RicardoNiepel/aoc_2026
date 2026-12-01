---
title: C# Bridge
description: Concept map from C# to Go, Rust, Python and TypeScript, plus verified gotchas that change puzzle answers
---

## Purpose

The learner knows C# and treats the four stacks as new. Anchor each explanation in the C# construct they already know, show the stack's form, then name the one difference that changes behavior. The gotchas at the end are the differences that most often produce a wrong answer.

## Explaining a Concept

1. Name the C# construct, for example `foreach` over a `List<int>`.
2. Show the stack's form with an invented example, never with the puzzle's data.
3. Say the difference out loud, and what happens when it bites: a compile error, a panic or a silently wrong number.
4. Verify any claim that is not in this file by running a small program or reading the official documentation before you state it.

> [!NOTE]
> Every behavior in this file was checked by running code in the language concerned. Features that depend on a language version say so.

## Go

| Concept          | C#                                            | Go                                                    | Watch for                                                                                                                         |
|------------------|-----------------------------------------------|-------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------|
| Entry point      | `static void Main()`                          | `func main()` in `package main`                       | Each day is one `package main` folder, started with `go run ./dayNN`                                                              |
| Variables        | `var n = 5;`                                  | `n := 5` or `var n int`                               | `:=` works only inside functions. An unused variable or import is a compile error                                                 |
| Integers         | `int` is 32-bit                               | `int` is 64-bit on 64-bit machines                    | `int` and `int64` do not mix without a conversion such as `int64(n)`                                                              |
| Strings          | UTF-16, `s[i]` is a `char`                    | UTF-8, `s[i]` is a `byte`                             | Use `[]rune(s)` or `for _, r := range s` to get characters                                                                        |
| Characters       | `char`                                        | `rune` and `byte`                                     | `'a'` is a rune and `"a"` is a string                                                                                             |
| Lists            | `List<int>`                                   | slice `[]int`                                         | `xs = append(xs, 3)` must be assigned back. `ys := xs` shares the same memory                                                     |
| Dictionaries     | `Dictionary<K, V>`                            | `map[K]V`                                             | A missing key reads as the zero value, and `v, ok := m[k]` tells you if it existed. Writing to a nil map panics                   |
| Sets             | `HashSet<T>`                                  | `map[T]struct{}`                                      | There is no set type                                                                                                              |
| Tuples           | `(int, int)`                                  | a struct or `[2]int`                                  | Both compare with `==` and work as map keys                                                                                       |
| Structs          | `record Point(int X, int Y)`                  | `type Point struct{ X, Y int }`                       | Assignment copies the value. `a == b` compares every field                                                                        |
| Methods          | members of a class                            | `func (p Point) Add(q Point) Point`                   | Changing the value needs a pointer receiver, `func (p *Point) Move(dx int)`                                                       |
| Null             | `null` and `int?`                             | `nil` for pointers, slices and maps, plus zero values | An `int` is never nil. For "no value", return a second `ok bool`                                                                  |
| Errors           | exceptions and `try`/`catch`                  | return an `error` and check `if err != nil`           | Ignoring the error still compiles. `panic` is for bugs                                                                            |
| Generics         | `T Max<T>(T a, T b) where T : IComparable<T>` | `func Max[T cmp.Ordered](a, b T) T`                   | The constraint is an interface, here from the `cmp` package                                                                       |
| Interfaces       | `class Square : IShape`                       | any type that has the methods satisfies the interface | There is no `implements` keyword                                                                                                  |
| Loops            | `for`, `foreach`, `while`                     | `for` is the only loop                                | `for i, v := range xs` and `for cond { }`                                                                                         |
| LINQ             | `Where`, `Select`, `Sum`                      | loops, plus the `slices` and `maps` packages          | There are no lazy pipelines. Write the loop                                                                                       |
| Pattern matching | `switch` expressions                          | `switch` without fall through, `switch v := x.(type)` | Cases need no `break`                                                                                                             |
| Tests            | xUnit `[Fact]`                                | `func TestX(t *testing.T)` in a `_test.go` file       | Run with `-count=1`, see the gotchas below                                                                                        |
| Packages         | NuGet and `using`                             | modules in `go.mod` and `import`                      | Start with the standard library                                                                                                   |
| Formatting       | `dotnet format`                               | `gofmt`                                               | The polish check is `gofmt -l .`                                                                                                  |

## Rust

| Concept          | C#                               | Rust                                                              | Watch for                                                                                                  |
|------------------|----------------------------------|-------------------------------------------------------------------|------------------------------------------------------------------------------------------------------------|
| Entry point      | `static void Main()`             | `fn main()`                                                       | Each day is its own binary in `src/bin/dayNN.rs`                                                           |
| Variables        | `var n = 5;`                     | `let n = 5;` and `let mut n = 5;`                                 | Immutable by default. Changing a value needs `mut`                                                         |
| Integers         | `int`, `long`, `uint`            | `i32`, `i64`, `u32`, `usize`                                      | No implicit conversions, cast with `as`. Indexes are `usize`, so `0usize - 1` is an overflow               |
| Strings          | `string`                         | `&str` (borrowed) and `String` (owned)                            | UTF-8 with no `s[i]`. Use `s.chars()` or `s.as_bytes()[i]`                                                 |
| Lists            | `List<int>`                      | `Vec<i32>` and `vec![1, 2]`                                       | `push`, `len` and `for x in &xs`                                                                           |
| Slices           | `Span<int>`                      | `&[i32]`                                                          | A borrowed view into a `Vec` or an array                                                                   |
| Dictionaries     | `Dictionary<K, V>`               | `HashMap<K, V>`                                                   | `*m.entry(k).or_insert(0) += 1` counts. `m[&k]` panics on a missing key, `m.get(&k)` returns an `Option`   |
| Sets             | `HashSet<T>`                     | `HashSet<T>`                                                      | `insert` returns whether the value was new                                                                 |
| Tuples           | `(int, int)`                     | `(i32, i32)`                                                      | Hashable when the members are, so `HashMap<(i32, i32), char>` works                                        |
| Structs          | `record Point(int X, int Y)`     | `struct Point { x: i32, y: i32 }`                                 | Add `#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]` for printing, copying, `==` and map keys         |
| Methods          | members of a class              | `impl Point { fn add(self, o: Point) -> Point { ... } }`          | `&self` borrows, `&mut self` can change the value, `self` consumes it                                      |
| Null             | `null` and `int?`                | `Option<i32>` as `Some(5)` or `None`                              | `unwrap()` panics on `None`. `if let Some(n) = x` unpacks                                                  |
| Errors           | exceptions                       | `Result<T, E>` and the `?` operator                               | `?` returns early from the function. `unwrap()` and `expect("...")` are fine for input you control         |
| Enums            | enum or class hierarchy          | `enum Command { Forward(i32), Stop }`                             | Variants carry data. A `match` must cover every variant                                                    |
| Generics         | `where T : IComparable<T>`       | `fn largest<T: Ord>(a: T, b: T) -> T`                             | The bound is a trait                                                                                       |
| Interfaces       | `interface IShape`               | `trait Shape` and `impl Shape for Square`                         | The implementation is always explicit                                                                      |
| Ownership        | garbage collector                | one owner per value, borrow with `&` and `&mut`                   | `let b = a;` moves a `Vec` or `String`. Borrow it or call `.clone()`. The compiler explains each error     |
| Loops            | `for`, `foreach`, `while`        | `for x in xs`, `for i in 0..n`, `while`, `loop`                   | `0..n` excludes `n` and `0..=n` includes it                                                                |
| LINQ             | `Where`, `Select`, `Sum`         | iterator adapters such as `.iter().filter(..).map(..).sum::<i32>()` | Lazy. Call `.collect::<Vec<_>>()` to get a list                                                          |
| Pattern matching | `switch` expressions             | `match`                                                           | Exhaustive                                                                                                 |
| Tests            | xUnit `[Fact]`                   | `#[test]` inside `#[cfg(test)] mod tests`                         | The tests live in the same file. Run with `cargo test --bin dayNN`                                         |
| Packages         | NuGet                            | crates in `Cargo.toml`                                            | The standard library has no regex support                                                                  |
| Formatting       | `dotnet format`                  | `cargo fmt` and `cargo clippy`                                    | The polish checks are `cargo fmt --check` and `cargo clippy --all-targets`                                 |

## Python

| Concept          | C#                               | Python                                                    | Watch for                                                                                         |
|------------------|----------------------------------|-----------------------------------------------------------|---------------------------------------------------------------------------------------------------|
| Entry point      | `static void Main()`             | the `if __name__ == "__main__":` block at the bottom      | Run from the `python` folder with `python -m dayNN.solution`                                      |
| Variables        | `var n = 5;`                     | `n = 5`                                                   | No declaration. The type belongs to the value. Type hints are optional and not enforced           |
| Integers         | `int`, `long`                    | `int`                                                     | Unlimited size, so it never overflows                                                             |
| Strings          | UTF-16, `s[i]` is a `char`       | `str` of code points, `s[i]` is a one-character string    | Immutable. Slicing is `s[1:3]`                                                                    |
| Lists            | `List<int>`                      | `list` and `[1, 2]`                                       | `xs.append(3)`. `xs[-1]` is the last item                                                         |
| Dictionaries     | `Dictionary<K, V>`               | `dict` and `{"a": 1}`                                     | `d[k]` raises `KeyError` on a missing key. `Counter` and `defaultdict` count and group            |
| Sets             | `HashSet<T>`                     | `set` and `{1, 2}`                                        | `{}` is an empty dict. Write `set()` for an empty set                                             |
| Tuples           | `(int, int)`                     | `(1, 2)`                                                  | Immutable and hashable, so they work as dict keys                                                 |
| Structs          | `record Point(int X, int Y)`     | `@dataclass(frozen=True) class Point`                     | `frozen=True` adds hashing. `==` compares the fields                                              |
| Null             | `null`                           | `None`                                                    | Compare with `is None`                                                                            |
| Errors           | exceptions                       | `try`/`except` and `raise`                                | `int("x")` raises `ValueError`                                                                    |
| Generics         | `List<T>`                        | none, but hints such as `list[int]`                       | Hints are not checked at run time                                                                 |
| Interfaces       | `interface IShape`               | duck typing                                               | Any object that has the method works                                                              |
| Loops            | `for`, `foreach`, `while`        | `for x in xs`, `for i in range(n)`, `while`               | `range(n)` excludes `n`                                                                           |
| LINQ             | `Where`, `Select`, `Sum`         | comprehensions with `sum`, `any` and `all`                | `[n * 10 for n in xs if n % 2 == 0]` builds a list. Round brackets build a lazy generator         |
| Pattern matching | `switch` expressions             | `match` and `case`                                        | Needs Python 3.10 or later                                                                        |
| Tests            | xUnit `[Fact]`                   | pytest: a function named `test_x` with a plain `assert`   | Run with `python -m pytest dayNN -q`                                                              |
| Packages         | NuGet                            | pip inside a virtual environment                          | The environment is `python/.venv`, the dependencies are in `requirements-dev.txt`                 |
| Formatting       | `dotnet format`                  | `ruff format` and `ruff check`                            | Run them as `python -m ruff ...` so the virtual environment is used                               |

## TypeScript

The project turns on `strict` and `noUncheckedIndexedAccess` in `web/tsconfig.json`.

| Concept          | C#                               | TypeScript                                                          | Watch for                                                                                          |
|------------------|----------------------------------|---------------------------------------------------------------------|----------------------------------------------------------------------------------------------------|
| Entry point      | `static void Main()`             | a module that exports functions                                     | A day exports `part1` and `part2` from `solve.ts`. `cli/run.ts` and the Phaser scene both call them |
| Variables        | `var n = 5;`                     | `const n = 5;` and `let n = 5;`                                     | `const` forbids reassignment, not changing the contents of an array                                |
| Numbers          | `int`, `long`, `double`          | `number` is a 64-bit float and `bigint` is the big integer          | Integers are exact up to 2^53 - 1. `bigint` literals end in `n` and do not mix with `number`       |
| Strings          | UTF-16                           | `string`, also UTF-16                                               | `s[i]` is a one-character string. `[...s]` splits by code point                                    |
| Lists            | `List<int>`                      | `number[]`                                                          | `xs[i]` has the type `number` or `undefined`. Write `xs[i]!` when you know the index is valid      |
| Sorting          | `OrderBy`                        | `xs.sort((a, b) => a - b)`                                          | Without a comparator `sort()` compares as strings, so `[10, 9, 1]` becomes `1, 10, 9`              |
| Dictionaries     | `Dictionary<K, V>`               | `Map<K, V>`                                                         | `map.get(k)` returns `undefined` for a missing key. Array and object keys compare by reference     |
| Sets             | `HashSet<T>`                     | `Set<T>`                                                            | Same key rule as `Map`. Use a string key such as `` `${r},${c}` `` for coordinates                 |
| Tuples           | `(int, int)`                     | `[number, number]`                                                  | Compared by reference, like every array                                                            |
| Structs          | `record Point(int X, int Y)`     | `interface Point { x: number; y: number }`                          | Objects compare by reference, so `===` is false for two equal copies                               |
| Null             | `null` and `int?`                | `undefined`, `null`, `?.` and `??`                                  | The compiler checks them in `strict` mode                                                          |
| Errors           | exceptions                       | `throw new Error("...")` and `try`/`catch`                          | `Number("x")` is `NaN` and does not throw                                                          |
| Generics         | `T Max<T>(T a, T b)`             | `function largest<T>(a: T, b: T): T`                                | Types disappear at run time                                                                        |
| Interfaces       | `class Square : IShape`          | `interface Shape`, matched by shape                                 | Any object with the right fields fits (structural typing)                                          |
| Loops            | `for`, `foreach`, `while`        | `for (const x of xs)`, `for (let i = 0; i < n; i++)`, `while`       | `for (const i in xs)` gives the indexes as strings                                                 |
| LINQ             | `Where`, `Select`, `Sum`         | `filter`, `map` and `reduce`                                        | Eager. Every step builds a new array                                                               |
| Pattern matching | `switch` expressions             | `switch` on the `kind` field of a union type                        | The compiler narrows the type inside each `case`                                                   |
| Tests            | xUnit `[Fact]`                   | vitest: `test("name", () => { expect(f()).toBe(2); })`              | Test files end in `.test.ts`                                                                       |
| Packages         | NuGet                            | npm and `package.json`                                              | `node_modules` is not committed                                                                    |
| Types            | checked at compile time          | `tsc --noEmit` checks them, Vite and tsx only strip them            | `npm run dev` does not type check. Run `npm run typecheck` in `web/`                               |

## Gotchas

### Numbers

| Topic                 | C#                | Go                   | Rust                                       | Python                          | TypeScript                                        |
|-----------------------|-------------------|----------------------|--------------------------------------------|---------------------------------|---------------------------------------------------|
| `-7 / 2`              | -3                | -3                   | -3                                         | `-7 // 2` is -4                 | `-7 / 2` is -3.5 and `Math.trunc` gives -3        |
| `-7 % 2`              | -1                | -1                   | -1, and `(-7i32).rem_euclid(2)` is 1       | 1                               | -1                                                |
| 64-bit overflow       | wraps silently    | wraps                | panics in debug, wraps in release          | cannot overflow                 | no 64-bit integers, exact up to 2^53 - 1          |
| Parsing `"5\r"`       | accepted          | error                | error                                      | accepted                        | accepted                                          |

* For a non-negative remainder use `((x % m) + m) % m` in C#, Go and TypeScript, `rem_euclid` in Rust and plain `%` in Python.
* TypeScript silently rounds above 2^53: `2 ** 53 + 1` prints `9007199254740992`, while `2n ** 53n + 1n` prints `9007199254740993`.
* Go and Rust reject whitespace around a number, so a stray space or `\r` fails loudly there and is accepted silently elsewhere.

> [!IMPORTANT]
> The toolkit builds Rust with `--release` for `run` and in debug mode for `test`. An overflow wraps silently in `run` and panics in `test`. Choose the integer width on purpose (`i64`, `u64`, `i128`) and use `checked_add` or `wrapping_add` when overflow is expected.

### Text

| Topic                           | C#                                          | Go                              | Rust                                    | Python                                  | TypeScript                  |
|---------------------------------|---------------------------------------------|---------------------------------|-----------------------------------------|-----------------------------------------|-----------------------------|
| Split text that ends in `\n`    | `Split('\n')` ends with an empty element    | `strings.Split` ends with one   | `lines()` has none, `split('\n')` has one | `splitlines()` has none, `split("\n")` has one | `split("\n")` ends with one |
| Split text that uses CRLF       | `Split('\n')` leaves `\r`                   | `strings.Split` leaves `\r`     | `lines()` removes it, `split('\n')` leaves it | `splitlines()` removes it, `split("\n")` leaves it | `split("\n")` leaves `\r`   |
| Split on runs of whitespace     | `Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries)` | `strings.Fields` | `split_whitespace()`                    | `split()`                               | `trim().split(/\s+/)`       |
| `s[1]` of `"héllo"`             | the UTF-16 unit 233, and `Length` is 5      | the byte 195, and `len(s)` is 6 | no `s[1]`, `as_bytes()[1]` is 195       | `"é"`, and `len(s)` is 5                | `"é"`, and `s.length` is 5  |

* Splitting on a single space keeps empty elements between repeated spaces in every stack. Use the whitespace-run form for columns of numbers.
* `trim().split(/\s+/)` in TypeScript needs the `trim()`: `" a  b".split(/\s+/)` starts with an empty string.
* A full trim also removes leading spaces, and `TrimEnd()`, `trim_end()`, `rstrip()` and `trimEnd()` also remove trailing spaces. When spaces carry meaning, as in some grids, remove only the line ending: `TrimEnd('\r', '\n')`, `strings.TrimRight(s, "\r\n")`, `trim_end_matches(['\r', '\n'])`, `rstrip("\r\n")` or `replace(/[\r\n]+$/, "")`.
* Go and Rust count bytes in `len`. For ASCII input the counts match the other stacks.

### Collections

| Topic                       | C#                                    | Go                                       | Rust                                | Python                                   | TypeScript                                                |
|-----------------------------|---------------------------------------|------------------------------------------|-------------------------------------|------------------------------------------|-----------------------------------------------------------|
| Dictionary iteration order  | unspecified, so do not rely on it     | random on every loop                     | random on every run                 | insertion order                          | insertion order for `Map`                                 |
| Reading a missing key       | `d[k]` throws `KeyNotFoundException`  | the zero value                           | `m[&k]` panics, `m.get(&k)` is `None` | `d[k]` raises `KeyError`               | `map.get(k)` is `undefined`                               |
| Assigning a list to another variable | shares the array             | shares the memory                        | moves it, so the old name is unusable | shares the list                        | shares the array                                          |
| Copying a list              | `a.ToArray()`                         | `slices.Clone(xs)`                       | `xs.clone()`                        | `xs.copy()`                              | `[...xs]`                                                 |

* Go's `slices.Clone` is shallow, so a clone of a slice of slices still shares its rows. Rust's `clone()` copies the rows too.
* Python's `[[0] * n] * m` and TypeScript's `new Array(m).fill([])` repeat one row `m` times. Build each row separately with `[[0] * n for _ in range(m)]` or `Array.from({ length: m }, () => new Array(n).fill(0))`.
* An integer-like key in a plain TypeScript object is sorted numerically (`10, 2, 1` becomes `1, 2, 10`). Use a `Map` when order or key types matter.
* Go and Rust order changes between runs, so sort the keys before printing or comparing results.

### Tooling

* Go refuses to compile with an unused variable or import (`declared and not used`). Remove it, or write `_ = name` for a variable you still need while you experiment.
* Writing to a nil Go map panics with `assignment to entry in nil map`. Create it with `make(map[K]V)` first.
* `go test` caches a passing result when only a file outside the Go module changes. The puzzle data lives in the repository's `data/` folder, next to the module, so a changed example can still print `ok (cached)`. Always add `-count=1`, as the toolkit does.
* Rust `HashMap` order differs on every run, so a test that prints keys can pass once and fail the next time.
* Vite and tsx strip types without checking them, so a type error does not stop a day from running. Run the type check to find them.
