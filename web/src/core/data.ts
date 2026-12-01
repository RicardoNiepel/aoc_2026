import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

function isDirectory(candidate: string): boolean {
  return existsSync(candidate) && statSync(candidate).isDirectory();
}

// The repo root is the first folder, starting here and walking up, that contains a "data" folder.
export function findRepoRoot(): string {
  let current = process.cwd();
  while (!isDirectory(path.join(current, "data"))) {
    const parent = path.dirname(current);
    if (parent === current) {
      throw new Error(`No "data" folder found in ${process.cwd()} or any folder above it.`);
    }
    current = parent;
  }
  return current;
}

function readText(file: string, notFoundMessage: string): string {
  if (!existsSync(file)) {
    throw new Error(notFoundMessage);
  }
  // Files saved on Windows may use CRLF line endings.
  return readFileSync(file, "utf8").replaceAll("\r\n", "\n");
}

function readDataFile(day: number, name: string): string {
  const relative = `data/day${String(day).padStart(2, "0")}/${name}`;
  const hint = "Fetch it with the toolkit or paste it there.";
  return readText(path.join(findRepoRoot(), relative), `${relative} not found. ${hint}`);
}

export function readInput(day: number, pathOverride?: string): string {
  if (pathOverride !== undefined) {
    return readText(path.resolve(pathOverride), `${pathOverride} not found.`);
  }
  return readDataFile(day, "input.txt");
}

export function readExample(day: number, n = 1): string {
  return readDataFile(day, `example${n}.txt`);
}
