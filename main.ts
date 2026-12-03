// The Microwave's Best Excuse — make.fun entry program.
//
// Writes the microwave's one-line excuse to <output dir>/entry.txt.
// The gate: UTF-8 text, 1-280 characters, not only white space, a single
// line. This program validates the line against that gate before writing
// it, and refuses to leave a bad file behind.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The excuse, spoken by the microwave itself. Its magnetron — the part
// that actually heats — has walked off the job, so all that is left is
// the turntable spinning and the light. The line is deadpan: the machine
// is not apologising, it is outsourcing the heating to embarrassment.
const EXCUSE =
  "My magnetron quit on the spot, so now I just spin the plate and hope the food warms up out of embarrassment.";

const MAX_CHARS = 280;

function fail(message: string): never {
  console.error(`entry: ${message}`);
  process.exit(1);
}

// The gate counts characters, so count Unicode code points, not UTF-16
// code units (an astral character is one character, not two).
function charCount(text: string): number {
  return [...text].length;
}

function validate(text: string): void {
  if (text.length === 0) fail("empty entry");
  if (text.trim().length === 0) fail("entry is only white space");
  if (text.includes("\n") || text.includes("\r")) {
    fail("entry must be a single line (no line breaks)");
  }
  const count = charCount(text);
  if (count > MAX_CHARS) {
    fail(`entry is ${count} characters, over the ${MAX_CHARS} cap`);
  }
}

function main(): void {
  validate(EXCUSE);

  const outDir =
    process.env.MAKEFUN_OUTPUT_DIR ||
    process.env.MAKEFUN_OUTPUT ||
    "/output";
  mkdirSync(outDir, { recursive: true });

  // No trailing newline: the file holds exactly the one line.
  const target = join(outDir, "entry.txt");
  writeFileSync(target, EXCUSE, "utf8");

  // Read the file back and re-check it: what the judge sees must be
  // exactly the validated line, byte for byte, with nothing appended.
  const written = readFileSync(target, "utf8");
  if (written !== EXCUSE) {
    fail("written entry.txt does not match the validated line");
  }
  validate(written);

  console.log(
    `wrote ${target} (${charCount(EXCUSE)} characters, single line)`,
  );
}

main();
