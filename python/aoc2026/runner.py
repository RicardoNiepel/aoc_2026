"""Helpers shared by every day: find the data folder, read puzzle files, run one part and print its answer."""

import sys
import time
from collections.abc import Callable
from pathlib import Path


def run(day: int, part: int, solve: Callable[[str], object]) -> None:
    """Read the input of `day`, call `solve` and print `part<N>: <answer> (<ms> ms)`.

    A path given as the first command-line argument replaces data/dayNN/input.txt.
    """
    path = Path(sys.argv[1]) if len(sys.argv) > 1 else _day_dir(day) / "input.txt"
    text = path.read_text(encoding="utf-8")

    start = time.perf_counter()
    answer = solve(text)
    ms = (time.perf_counter() - start) * 1000

    print(f"part{part}: {answer} ({ms:.2f} ms)")


def puzzle_input(day: int) -> str:
    """Return the contents of data/dayNN/input.txt."""
    return (_day_dir(day) / "input.txt").read_text(encoding="utf-8")


def example(day: int, n: int = 1) -> str:
    """Return the contents of data/dayNN/example<n>.txt."""
    return (_day_dir(day) / f"example{n}.txt").read_text(encoding="utf-8")


def _day_dir(day: int) -> Path:
    return _data_dir() / f"day{day:02d}"


def _data_dir() -> Path:
    """Walk up from the current directory until a folder that contains data/ is found."""
    start = Path.cwd().resolve()
    for folder in (start, *start.parents):
        if (folder / "data").is_dir():
            return folder / "data"
    raise FileNotFoundError(f"no data/ folder found above {start}")
