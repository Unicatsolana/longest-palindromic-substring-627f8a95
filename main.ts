// Longest palindromic substring length, one answer per input line.
// Reads the single .in file the grader mounts and writes the matching
// .out file. Characters are compared exactly as bytes: case, spaces and
// punctuation all count, nothing is trimmed or folded.
//
// Algorithm: Manacher's algorithm in its odd/even radii form, which is
// linear in the line length and needs no sentinel characters (input
// lines may themselves contain ^, # and $, so marker-based variants
// would give wrong answers here).

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LF = 10;

// Longest palindromic substring length of buf[start..end).
function longestPalindrome(buf: Buffer, start: number, end: number): number {
  const n = end - start;
  if (n < 2) return n;

  let best = 1;

  // Odd lengths: d1[i] = radius count of the palindrome centred at i,
  // so its length is 2 * d1[i] - 1.
  const d1 = new Int32Array(n);
  let left = 0;
  let right = -1;
  for (let i = 0; i < n; i++) {
    let k = i > right ? 1 : Math.min(d1[left + right - i], right - i + 1);
    while (
      i - k >= 0 &&
      i + k < n &&
      buf[start + i - k] === buf[start + i + k]
    ) {
      k++;
    }
    d1[i] = k;
    const len = 2 * k - 1;
    if (len > best) best = len;
    if (best === n) return best;
    if (i + k - 1 > right) {
      left = i - k + 1;
      right = i + k - 1;
    }
  }

  // Even lengths: d2[i] = radius of the palindrome centred between
  // i - 1 and i, so its length is 2 * d2[i].
  const d2 = new Int32Array(n);
  left = 0;
  right = -1;
  for (let i = 0; i < n; i++) {
    let k = i > right ? 0 : Math.min(d2[left + right - i + 1], right - i + 1);
    while (
      i - k - 1 >= 0 &&
      i + k < n &&
      buf[start + i - k - 1] === buf[start + i + k]
    ) {
      k++;
    }
    d2[i] = k;
    const len = 2 * k;
    if (len > best) best = len;
    if (best === n) return best;
    if (i + k - 1 > right) {
      left = i - k;
      right = i + k - 1;
    }
  }

  return best;
}

function solve(data: Buffer): string {
  if (data.length === 0) return "";
  const answers: string[] = [];
  let lineStart = 0;
  for (let i = 0; i < data.length; i++) {
    if (data[i] === LF) {
      answers.push(String(longestPalindrome(data, lineStart, i)));
      lineStart = i + 1;
    }
  }
  // Every line ends with LF, so anything after the last LF is not a
  // line. Only if a final line somehow lacks its LF do we answer it.
  if (lineStart < data.length) {
    answers.push(String(longestPalindrome(data, lineStart, data.length)));
  }
  return answers.join("\n") + "\n";
}

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const inputName = readdirSync(inputDir).find((name) => name.endsWith(".in"));
if (!inputName) {
  throw new Error(`no .in file in ${inputDir}`);
}
const outputName = inputName.slice(0, -".in".length) + ".out";

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, outputName), solve(readFileSync(join(inputDir, inputName))));
