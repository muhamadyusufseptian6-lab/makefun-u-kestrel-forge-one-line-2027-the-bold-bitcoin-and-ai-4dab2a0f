// TDD-lite checks for the kestrel-2027 entry. Run with: node test-entry.mjs
// 1. main.ts runs (exit 0) twice; 2. outputs byte-identical; 3. entry.txt is
// UTF-8, 1-180 chars, a single line, not only whitespace; 4. it names
// Bitcoin, AI and 2027; 5. main.ts imports only node: stdlib modules.
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ENTRY = new URL("./main.ts", import.meta.url).pathname;
let failures = 0;
function check(name, ok, extra = "") {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${extra ? " — " + extra : ""}`);
  if (!ok) failures++;
}

check("main.ts exists", existsSync(ENTRY));
const dir1 = mkdtempSync(join(tmpdir(), "kestrel-a-"));
const dir2 = mkdtempSync(join(tmpdir(), "kestrel-b-"));
const out1 = join(dir1, "entry.txt");
const out2 = join(dir2, "entry.txt");
const r1 = spawnSync(process.execPath, [ENTRY, out1], { encoding: "utf8" });
check("run 1 exits 0", r1.status === 0, (r1.stderr || "").trim().slice(0, 200));
const r2 = spawnSync(process.execPath, [ENTRY, out2], { encoding: "utf8" });
check("run 2 exits 0", r2.status === 0, (r2.stderr || "").trim().slice(0, 200));
const b1 = readFileSync(out1);
const b2 = readFileSync(out2);
check("deterministic: two runs byte-identical", b1.equals(b2));
const text = b1.toString("utf8");
check("valid UTF-8 round-trip", Buffer.from(text, "utf8").equals(b1));
check("1-180 chars", text.length >= 1 && text.length <= 180, `${text.length} chars`);
check("single line", !text.includes("\n") && !text.includes("\r"));
check("not only whitespace", text.trim().length > 0);
check("names Bitcoin", /Bitcoin/.test(text));
check("names AI", /\bAI\b/.test(text));
check("names 2027", /2027/.test(text));
const src = readFileSync(ENTRY, "utf8");
const imports = [...src.matchAll(/^import .* from ["']([^"']+)["']/gm)].map((m) => m[1]);
check(
  "stdlib-only imports",
  imports.length > 0 && imports.every((m) => m.startsWith("node:")),
  imports.join(", "),
);
console.log(failures === 0 ? "ALL TESTS GREEN" : `${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
