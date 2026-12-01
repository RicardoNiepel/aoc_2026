package main

import (
	"testing"

	"aoc2026/internal/aoc"
)

func TestPart1Example(t *testing.T) {
	if got := part1(aoc.Example(t, 0, 1)); got != 170 {
		t.Errorf("part1 = %d, want 170", got)
	}
}

func TestPart2Example(t *testing.T) {
	if got := part2(aoc.Example(t, 0, 1)); got != 4 {
		t.Errorf("part2 = %d, want 4", got)
	}
}

func TestRealInput(t *testing.T) {
	input := aoc.Input(t, 0)
	if got := part1(input); got != 7023 {
		t.Errorf("part1 = %d, want 7023", got)
	}
	if got := part2(input); got != 27 {
		t.Errorf("part2 = %d, want 27", got)
	}
}
