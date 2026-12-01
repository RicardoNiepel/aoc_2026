import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { findRepoRoot, readExample, readInput } from "../../core/data";
import { part1, part2 } from "./solve";

interface Answers {
  part1: string;
  part2: string;
}

function readAnswers(): Answers {
  const file = path.join(findRepoRoot(), "data/day00/answers.json");
  return JSON.parse(readFileSync(file, "utf8")) as Answers;
}

describe("day 0: Gauge Check", () => {
  it("part 1 sums the example readings", () => {
    expect(part1(readExample(0, 1))).toBe(170);
  });

  it("part 2 counts the rises in the example", () => {
    expect(part2(readExample(0, 1))).toBe(4);
  });

  it("part 1 matches the real answer", () => {
    expect(String(part1(readInput(0)))).toBe(readAnswers().part1);
  });

  it("part 2 matches the real answer", () => {
    expect(String(part2(readInput(0)))).toBe(readAnswers().part2);
  });
});
