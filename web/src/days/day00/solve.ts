// Day 0: Gauge Check
export function readings(input: string): number[] {
  return input.trim().split("\n").map(Number);
}

export function part1(input: string): number {
  return readings(input).reduce((sum, reading) => sum + reading, 0);
}

// Counts the readings that are larger than the one right before them.
export function part2(input: string): number {
  let rises = 0;
  let previous: number | undefined;
  for (const reading of readings(input)) {
    if (previous !== undefined && reading > previous) {
      rises++;
    }
    previous = reading;
  }
  return rises;
}
