import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { readInput } from "../src/core/data";

interface Solution {
  part1?: (input: string) => unknown;
  part2?: (input: string) => unknown;
}

function fail(message: string): void {
  console.error(message);
  process.exitCode = 2;
}

async function main(): Promise<void> {
  const [dayArgument, inputPath] = process.argv.slice(2);
  const day = Number(dayArgument);
  if (dayArgument === undefined || !Number.isInteger(day) || day < 0) {
    return fail("Usage: npm run aoc -- <day> [inputPath]");
  }

  const folder = `day${String(day).padStart(2, "0")}`;
  const solveUrl = new URL(`../src/days/${folder}/solve.ts`, import.meta.url);
  if (!existsSync(fileURLToPath(solveUrl))) {
    return fail(`Unknown day ${day}: src/days/${folder}/solve.ts does not exist.`);
  }

  const solution = (await import(solveUrl.href)) as Solution;
  const parts = [
    ["part1", solution.part1],
    ["part2", solution.part2],
  ] as const;
  if (solution.part1 === undefined && solution.part2 === undefined) {
    return fail(`src/days/${folder}/solve.ts exports neither part1 nor part2.`);
  }

  const input = readInput(day, inputPath);

  for (const [name, solve] of parts) {
    if (solve === undefined) continue;
    try {
      const start = performance.now();
      const answer = solve(input);
      const elapsed = performance.now() - start;
      console.log(`${name}: ${String(answer)} (${elapsed.toFixed(2)} ms)`);
    } catch (error) {
      console.log(`${name}: ERROR ${error instanceof Error ? error.message : String(error)}`);
      process.exitCode = 1;
      return;
    }
  }
}

main().catch((error: unknown) => {
  fail(error instanceof Error ? error.message : String(error));
});
