// u-kiencx-explain-make-fun-to-a-grandma-61a5cf38: one-line text entry for make.fun.
// Reads entry.txt, enforces the competition gate, writes it byte-identical
// to $MAKEFUN_OUTPUT_DIR/entry.txt (default /output/entry.txt), reads the
// output back and exits non-zero unless the bytes match.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_CHARS = 280;
const MAX_WORDS = null;
const here = dirname(fileURLToPath(import.meta.url));
const input = readFileSync(join(here, "entry.txt"));
const text = input.toString("utf8");

// Improvement B: validate the gate up front, before any filesystem side
// effect, and report every violation at once so a bad entry fails fast with
// one clear message instead of exiting on the first failure after partial
// work. Returns the list of violations (empty when the entry passes).
function validateEntry(entryText) {
  const violations = [];
  const chars = [...entryText].length;
  if (chars < 1 || chars > MAX_CHARS) {
    violations.push(chars + " characters, need 1 to " + MAX_CHARS);
  }
  if (entryText.trim().length === 0) {
    violations.push("entry is only white space");
  }
  if (entryText.includes("\n") || entryText.includes("\r")) {
    violations.push("entry must be a single line");
  }
  if (MAX_WORDS !== null) {
    const words = entryText.split(/\s+/).filter(Boolean).length;
    if (words > MAX_WORDS) {
      violations.push(words + " words, need at most " + MAX_WORDS);
    }
  }
  return violations;
}

const gateFailures = validateEntry(text);
if (gateFailures.length > 0) {
  console.error("gate failed: " + gateFailures.join("; "));
  process.exit(1);
}
const chars = [...text].length;
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
// Improvement A: verify the output file's parent directory exists (and
// create it if missing) right before writing, so a nested MAKEFUN_OUTPUT_DIR
// can never fail the write even if the earlier mkdir was skipped or raced.
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, input);
const back = readFileSync(outPath);
if (!back.equals(input)) {
  console.error("output bytes differ from entry.txt");
  process.exit(1);
}
console.log("wrote " + outPath + " (" + chars + " characters, bytes match)");
