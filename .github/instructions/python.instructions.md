---
description: 'Python conventions for the Advent of Code lab: packages, helpers, tests and tooling'
applyTo: 'python/**'
---

# Python Conventions

These rules apply to the Python stack in `python/`. The code targets Python 3.12 or newer. Each day is a package, `python/dayNN/`, with `__init__.py`, `solution.py` and `test_solution.py`. The shared helpers live in the `aoc2026` package: `run`, `example` and `puzzle_input`. The only dependencies are pytest and ruff, listed in `requirements-dev.txt`.

## Day Layout

* `part1` and `part2` take the whole input text as `str` and return the answer. Put type hints on every signature.
* The `if __name__ == "__main__":` block only calls `run(N, 1, part1)` and `run(N, 2, part2)`. The helper reads the input, times the call and prints `part1: ANSWER (T ms)`.
* Tests use pytest with plain `assert`, `example(N)` and `puzzle_input(N)`. Use `@pytest.mark.parametrize` when several cases share one shape.

```python
from aoc2026 import example
from day00.solution import part1


def test_part1_example():
    assert part1(example(0)) == 170
```

## Conventions

* Use comprehensions and generator expressions for simple transformations, and a loop when the body does more than one thing.
* Reach for the standard library first: `itertools`, `collections` (`Counter`, `defaultdict`, `deque`), `functools`, `re` and `math`.
* Integers have no fixed width, so they never overflow. `//` and `%` round toward negative infinity, unlike C#, Go, Rust and TypeScript.
* Add a short comment only where the Python idiom will surprise a C# developer, for example slicing or tuple unpacking.

## Patterns to Avoid

* Mutable default arguments, wildcard imports and bare `except:`.
* Global state. Pass the data in.
* Dependencies beyond pytest and ruff.

## Validation

Run these from `python/` with the interpreter of `python/.venv`:

* `python -m ruff check .` and `python -m ruff format --check .` pass. The line length is 100 and the line endings are LF.
* `python -m pytest dayNN -q` runs the tests of one day.
* `python -m dayNN.solution` runs both parts on the real input, and a path argument selects another input.

## Environment

On Windows on ARM the virtual environment is built from the x64 Python, because many packages ship no ARM64 wheels. pip installs through the package feed configured on the machine, so never write an index URL into the repository.
