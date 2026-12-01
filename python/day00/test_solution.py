from aoc2026 import example, puzzle_input
from day00.solution import part1, part2


def test_part1_example():
    assert part1(example(0)) == 170


def test_part2_example():
    assert part2(example(0)) == 4


def test_real_input():
    text = puzzle_input(0)
    assert part1(text) == 7023
    assert part2(text) == 27
