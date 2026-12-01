from itertools import pairwise

from aoc2026 import run


def readings(text: str) -> list[int]:
    return [int(token) for token in text.split()]


def part1(text: str) -> int:
    return sum(readings(text))


def part2(text: str) -> int:
    return sum(1 for before, after in pairwise(readings(text)) if after > before)


if __name__ == "__main__":
    run(0, 1, part1)
    run(0, 2, part2)
