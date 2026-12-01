package main

import (
	"strconv"
	"strings"

	"aoc2026/internal/aoc"
)

func readings(input string) []int {
	var values []int
	for _, field := range strings.Fields(input) {
		n, err := strconv.Atoi(field)
		if err != nil {
			panic(err)
		}
		values = append(values, n)
	}
	return values
}

func part1(input string) int {
	sum := 0
	for _, n := range readings(input) {
		sum += n
	}
	return sum
}

func part2(input string) int {
	values := readings(input)
	rises := 0
	for i := 1; i < len(values); i++ {
		if values[i] > values[i-1] {
			rises++
		}
	}
	return rises
}

func main() {
	aoc.Run(0, 1, part1)
	aoc.Run(0, 2, part2)
}
