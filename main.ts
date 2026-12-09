// Describe Your Cat in One Line
// make.fun bounty u-jackxyz72-describe-your-cat-in-one-line-96d0b02e
//
// The entry is a single line describing one cat through an exact,
// observed ritual: the cat races to the doorbell every time it rings,
// sits up taller for the guest, and takes full credit for whoever
// walks in — even the postman. The count (47) is the detail no other
// cat could wear; the thumbprint of white on his chin is the looks
// detail that makes this one cat unmistakable; the postman is the
// second beat of the joke.
//
// This program writes that one line, and nothing else, to entry.txt in
// the output directory (/output by default, or $OUTPUT_DIR for a local
// run). It refuses to write anything that would fail the gate: more
// than 200 characters, fewer than 1, an empty or whitespace-only line,
// a line break, a control character, or leading/trailing whitespace.
// It reads no input, takes no network, uses no randomness and no
// environment value except the output directory, so two runs produce
// byte-identical output.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "Taro, a tabby with a thumbprint of white on his chin, has raced to the doorbell 47 times, sits up taller for the guest, and takes full credit for whoever walks in — even the postman.";

const MAX_CHARS = 200;

function fail(message: string): never {
  console.error(`entry rejected: ${message}`);
  process.exit(1);
}

// Count characters as code points, so astral characters count once.
const chars = [...LINE];

if (chars.length < 1) {
  fail("line is empty");
}
if (chars.length > MAX_CHARS) {
  fail(`line is ${chars.length} characters, over the 200 limit`);
}
if (LINE !== LINE.trim()) {
  fail("line has leading or trailing whitespace");
}
if (LINE.includes("\n") || LINE.includes("\r")) {
  fail("line spans more than one line");
}
for (const ch of chars) {
  const code = ch.codePointAt(0) as number;
  if (code < 0x20 || code === 0x7f || code === 0x2028 || code === 0x2029) {
    fail(`line contains a control or separator character (U+${code.toString(16).padStart(4, "0")})`);
  }
  if (code === 0xa0 || (code >= 0x2000 && code <= 0x200b)) {
    fail(`line contains a non-standard space (U+${code.toString(16).padStart(4, "0")})`);
  }
}

// One sentence, one ritual: the thumbprint chin is the looks detail,
// the doorbell count is the exact detail, and the postman is the
// second beat of the joke.
if (!LINE.startsWith("Taro, a tabby with a thumbprint of white on his chin, ")) {
  fail("line lost its looks detail");
}
if (!LINE.includes("47 times")) {
  fail("line lost its exact count");
}
if (!LINE.includes("even the postman")) {
  fail("line lost its second beat");
}

const outDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, LINE, "utf8");
// Read the file back and compare bytes: the gate reads the file, not the
// constant, so a write that silently changed anything must fail loudly here.
const written = readFileSync(outPath, "utf8");
if (written !== LINE) {
  fail("read-back mismatch: entry.txt on disk differs from the entry line");
}
console.log(`wrote ${chars.length} characters to ${outPath}`);
