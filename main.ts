// One Line, 2027: The Bold Bitcoin and AI Call.
// Writes the entry line to /output/entry.txt in the grading sandbox,
// to the path in argv[2] when given, or to ./output/entry.txt locally.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const LINE =
  "Bitcoin fell to $43,000 in December 2026 as humans panic-sold; by 31 December 2027 the AI agents that bought the dip hold 1% of all BTC, closing it above $200,000.";

function outputPath(): string {
  if (process.argv[2]) return resolve(process.argv[2]);
  if (existsSync("/output")) return "/output/entry.txt";
  return resolve(dirname(fileURLToPath(import.meta.url)), "output", "entry.txt");
}

// The sealed scorer gates on UTF-8 text of 1-180 characters, not only
// whitespace, on one line. Refuse to write a line that fails the gate
// instead of shipping an entry the judge never sees.
function assertGate(line: string): void {
  if (line.length < 1 || line.length > 180) {
    throw new Error(`entry line is ${line.length} chars, gate is 1-180`);
  }
  if (line.trim().length === 0) throw new Error("entry line is only whitespace");
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry line must be a single line");
  }
  for (const word of ["Bitcoin", "AI", "2027"]) {
    if (!line.includes(word)) throw new Error(`entry line must name ${word}`);
  }
}

function main(): void {
  assertGate(LINE);
  const out = outputPath();
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, LINE, "utf8");
}

main();
