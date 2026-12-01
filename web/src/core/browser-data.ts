// The data folder lives outside web/, one level above the project root.
// Vite turns each matching file into a lazy loader, so only the files that exist are listed.
const inputs = import.meta.glob<string>("../../../data/day*/input.txt", { query: "?raw", import: "default" });
const examples = import.meta.glob<string>("../../../data/day*/example*.txt", { query: "?raw", import: "default" });

async function load(files: Record<string, () => Promise<string>>, day: number, name: string): Promise<string> {
  const relative = `data/day${String(day).padStart(2, "0")}/${name}`;
  const loadFile = files[`../../../${relative}`];
  if (loadFile === undefined) {
    throw new Error(`${relative} not found. Fetch it with the toolkit or paste it there.`);
  }
  // Files saved on Windows may use CRLF line endings.
  return (await loadFile()).replaceAll("\r\n", "\n");
}

export function loadInput(day: number): Promise<string> {
  return load(inputs, day, "input.txt");
}

export function loadExample(day: number, n = 1): Promise<string> {
  return load(examples, day, `example${n}.txt`);
}
