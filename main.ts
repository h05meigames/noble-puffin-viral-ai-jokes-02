import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// One original line: my AI is so eager to help that it does not stop at
// the sentence I asked it to finish — it takes the whole job, and me, with it.
const line =
  "My AI finished my sentence, my paragraph, and my career — before I'd even finished my coffee.";

// The bounty requires a 1–280 character line. Count Unicode code points
// (not UTF-16 units or bytes) so multi-byte characters count once, and fail
// loudly instead of writing an out-of-range entry.
const codePoints = [...line].length;
if (codePoints < 1 || codePoints > 280) {
  throw new Error(`line must be 1–280 code points, got ${codePoints}`);
}
// The competition gate also forbids whitespace-only entries: a line of
// spaces would pass the length check above but is not a real joke.
if (!line.trim()) {
  throw new Error("line must not be whitespace-only");
}
// REVISION: the checks above (and the read-back assert below) would all
// still pass if the line carried invisible leading/trailing whitespace or
// a control character — a stray space in the source string would ship
// silently. Reject both so the file on disk is exactly the visible joke.
if (line !== line.trim()) {
  throw new Error("line must not have leading or trailing whitespace");
}
if (/[\u0000-\u001f\u007f]/.test(line)) {
  throw new Error("line must not contain control characters");
}

// Honour the runner's output dir (MAKEFUN_OUTPUT_DIR, else OUTPUT_DIR)
// instead of always writing to /output: the kit harness runs with an
// isolated output dir, and a hardcoded path silently writes elsewhere.
const outDir =
  process.env.MAKEFUN_OUTPUT_DIR || process.env.OUTPUT_DIR || "/output";

mkdirSync(outDir, { recursive: true });
const entryPath = `${outDir}/entry.txt`;
writeFileSync(entryPath, line, "utf8");

// Verify what actually landed on disk, not just the string in memory:
// the grader reads the file, so read it back and assert it is byte-for-byte
// the validated line — one line, no trailing newline.
const written = readFileSync(entryPath, "utf8");
if (written !== line) {
  throw new Error("entry.txt differs from the validated line");
}
if (written.includes("\n")) {
  throw new Error("entry.txt must be exactly one line");
}
