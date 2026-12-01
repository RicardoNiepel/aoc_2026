// Package aoc holds the helpers shared by every day: find the data folder,
// read puzzle files, run one part and print its answer.
package aoc

import (
	"fmt"
	"os"
	"path/filepath"
	"testing"
	"time"
)

// Run reads the puzzle input of day, calls solve and prints "part<N>: <answer> (<ms> ms)".
// A path given as the first command-line argument replaces data/dayNN/input.txt.
func Run[T any](day, part int, solve func(string) T) {
	path := dayFile(day, "input.txt")
	if len(os.Args) > 1 {
		path = os.Args[1]
	}
	input := mustRead(path)

	start := time.Now()
	answer := solve(input)
	ms := float64(time.Since(start).Microseconds()) / 1000

	fmt.Printf("part%d: %v (%.2f ms)\n", part, answer, ms)
}

// Input returns the contents of data/dayNN/input.txt for use in tests.
func Input(tb testing.TB, day int) string {
	tb.Helper()
	return readForTest(tb, dayFile(day, "input.txt"))
}

// Example returns the contents of data/dayNN/example<n>.txt for use in tests.
func Example(tb testing.TB, day, n int) string {
	tb.Helper()
	return readForTest(tb, dayFile(day, fmt.Sprintf("example%d.txt", n)))
}

func readForTest(tb testing.TB, path string) string {
	tb.Helper()
	data, err := os.ReadFile(path)
	if err != nil {
		tb.Fatalf("cannot read puzzle file: %v", err)
	}
	return string(data)
}

func mustRead(path string) string {
	data, err := os.ReadFile(path)
	if err != nil {
		fmt.Fprintf(os.Stderr, "cannot read puzzle file: %v\n", err)
		os.Exit(2)
	}
	return string(data)
}

func dayFile(day int, name string) string {
	return filepath.Join(dataDir(), fmt.Sprintf("day%02d", day), name)
}

// dataDir walks up from the current directory until it finds a folder that contains data/.
func dataDir() string {
	dir, err := os.Getwd()
	if err != nil {
		panic(err)
	}
	for {
		candidate := filepath.Join(dir, "data")
		if info, err := os.Stat(candidate); err == nil && info.IsDir() {
			return candidate
		}
		parent := filepath.Dir(dir)
		if parent == dir {
			panic("no data/ folder found above the current directory")
		}
		dir = parent
	}
}
