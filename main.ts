// Entry writer for "Santa's Backup Reindeer: The One-Line Naming Contest"
// Reads entry.txt next to this file, validates it against the 160-byte
// gate, and writes the single line (plus one trailing newline) to the
// output directory. Node 22, only node: built-ins.

import { readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const INPUT_FILE = join(__dirname, 'entry.txt');
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || join(__dirname, 'out');
const MAX_BYTES = 160;

function fail(msg: string): never {
  console.error('ERROR:', msg);
  process.exit(1);
}

// Read and normalize the entry file. Missing file must fail loudly;
// CRLF and bare CR line endings are folded to LF; only a single line is
// allowed, so any internal newline is a gate failure too.
function readEntry(): string {
  let raw: string;
  try {
    raw = readFileSync(INPUT_FILE, 'utf-8');
  } catch {
    fail(`entry.txt not found next to main.ts (${INPUT_FILE})`);
  }
  raw = raw.replace(/\r\n?/g, '\n');
  if (!raw.trim()) fail('entry.txt is empty or whitespace only');
  const lines = raw.split('\n').filter((l) => l !== '');
  if (lines.length > 1) fail(`entry.txt holds ${lines.length} lines, not one`);
  const line = lines[0].replace(/\s+$/, '');
  const bytes = Buffer.byteLength(line, 'utf-8');
  if (bytes < 1) fail('entry line is empty after trim');
  if (bytes > MAX_BYTES) fail(`entry line is ${bytes} bytes, over the ${MAX_BYTES}-byte gate`);
  console.log(`DEBUG: ${line.length} chars, ${bytes} bytes (gate 1-${MAX_BYTES})`);
  return line + '\n';
}

function main(): void {
  mkdirSync(OUTPUT_DIR, { recursive: true });
  const entryLine = readEntry();
  const out = join(OUTPUT_DIR, 'entry.txt');
  writeFileSync(out, entryLine, 'utf-8');
  // Self-check: read back and confirm the exact bytes landed.
  const back = readFileSync(out, 'utf-8');
  if (back !== entryLine) fail('self-check failed: output differs from input');
  if (!statSync(out).isFile()) fail('output path is not a regular file');
  console.log('OK: wrote', out);
}

main();
