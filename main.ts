import { readFileSync, writeFileSync, readdirSync } from "node:fs";

// Fastest Bulk IBAN Checksum Validator (assistant candidate).
//
// One pass over the input bytes; no string is built per line. Spaces are
// skipped as they come and a-z folds to A-Z with a single OR, so the first
// two stripped characters give the country code directly. The mod-97
// remainder runs over the body (stripped characters from position 4 on)
// and the first four characters are folded in at the end, which is exactly
// the rearrangement the IBAN rule asks for. A line that is already known
// to be invalid (fewer than two leading ASCII letters, a letter or junk in
// the check digits, a bad character, or a 35th stripped character) is
// skipped with the native memchr-backed indexOf instead of being walked
// byte by byte, and answers are written as bytes into one preallocated
// buffer.

function solve(buf) {
  const len = buf.length;
  let out = Buffer.allocUnsafe(len + 16);
  let o = 0;
  let i = 0;

  while (i < len) {
    if (o + 11 > out.length) {
      const bigger = Buffer.allocUnsafe(out.length * 2 + 16);
      bigger.set(out.subarray(0, o));
      out = bigger;
    }

    // Leading spaces carry no meaning; an empty or spaces-only line has
    // fewer than two leading letters.
    while (i < len && buf[i] === 32) i++;
    if (i >= len) {
      out[o++] = 88; out[o++] = 88; out[o++] = 32; // "XX "
      out[o++] = 73; out[o++] = 78; out[o++] = 86; out[o++] = 65;
      out[o++] = 76; out[o++] = 73; out[o++] = 68; out[o++] = 10;
      break;
    }
    let c = buf[i];
    if (c === 10) {
      i++;
      out[o++] = 88; out[o++] = 88; out[o++] = 32;
      out[o++] = 73; out[o++] = 78; out[o++] = 86; out[o++] = 65;
      out[o++] = 76; out[o++] = 73; out[o++] = 68; out[o++] = 10;
      continue;
    }
    if (((c | 32) - 97) >>> 0 >= 26) {
      // First stripped character is not an ASCII letter.
      const nl = buf.indexOf(10, i);
      i = nl === -1 ? len : nl + 1;
      out[o++] = 88; out[o++] = 88; out[o++] = 32;
      out[o++] = 73; out[o++] = 78; out[o++] = 86; out[o++] = 65;
      out[o++] = 76; out[o++] = 73; out[o++] = 68; out[o++] = 10;
      continue;
    }
    const cc0 = c & ~32;
    i++;
    while (i < len && buf[i] === 32) i++;
    if (i >= len || buf[i] === 10 || (((buf[i] | 32) - 97) >>> 0 >= 26)) {
      // Second stripped character is not an ASCII letter either.
      const nl = buf.indexOf(10, i);
      i = nl === -1 ? len : nl + 1;
      out[o++] = 88; out[o++] = 88; out[o++] = 32;
      out[o++] = 73; out[o++] = 78; out[o++] = 86; out[o++] = 65;
      out[o++] = 76; out[o++] = 73; out[o++] = 68; out[o++] = 10;
      continue;
    }
    const cc1 = buf[i] & ~32;
    i++;

    let pos = 2; // stripped characters seen so far
    let rem = 0; // running remainder over the body
    let d2 = 0; // check digit at position 2
    let d3 = 0; // check digit at position 3
    let bad = false;

    // The two check digits, unrolled: both must be ASCII digits.
    while (i < len && buf[i] === 32) i++;
    if (i < len && buf[i] !== 10) {
      const d = buf[i] - 48;
      if (d >>> 0 < 10) { d2 = d; pos = 3; i++; } else bad = true;
    }
    if (!bad && pos === 3) {
      while (i < len && buf[i] === 32) i++;
      if (i < len && buf[i] !== 10) {
        const d = buf[i] - 48;
        if (d >>> 0 < 10) { d3 = d; pos = 4; i++; } else bad = true;
      }
    }

    if (!bad && pos === 4) {
      while (i < len) {
        c = buf[i++];
        if (c === 32) continue;
        if (c === 10) break;
        const d = c - 48;
        if (d >>> 0 < 10) {
          rem = (rem * 10 + d) % 97;
        } else {
          const letter = (c | 32) - 97;
          if (letter >>> 0 < 26) rem = (rem * 100 + letter + 10) % 97;
          else { bad = true; break; }
        }
        if (++pos > 34) { bad = true; break; }
      }
    } else if (!bad && i < len && buf[i] === 10) {
      i++; // line ended before four stripped characters
    }
    if (bad) {
      // The answer is already CC INVALID; jump to the next line natively.
      const nl = buf.indexOf(10, i);
      i = nl === -1 ? len : nl + 1;
    }

    let valid = false;
    if (!bad && pos >= 15) {
      // Fold in the first four characters last: the rearranged number is
      // the body followed by CC (two 2-digit values) and the check digits.
      rem = (rem * 100 + (cc0 - 55)) % 97;
      rem = (rem * 100 + (cc1 - 55)) % 97;
      rem = (rem * 10 + d2) % 97;
      valid = (rem * 10 + d3) % 97 === 1;
    }

    out[o++] = cc0;
    out[o++] = cc1;
    out[o++] = 32;
    if (valid) {
      out[o++] = 86; out[o++] = 65; out[o++] = 76; out[o++] = 73;
      out[o++] = 68; out[o++] = 10; // "VALID\n"
    } else {
      out[o++] = 73; out[o++] = 78; out[o++] = 86; out[o++] = 65;
      out[o++] = 76; out[o++] = 73; out[o++] = 68; out[o++] = 10;
    }
  }
  return out.subarray(0, o);
}

let inputName = null;
try {
  for (const name of readdirSync("/input")) {
    if (name.endsWith(".in")) { inputName = name; break; }
  }
} catch {
  inputName = null;
}

if (inputName !== null) {
  const result = solve(readFileSync("/input/" + inputName));
  writeFileSync("/output/" + inputName.slice(0, -3) + ".out", result);
} else {
  // Local sample path only: graded runs always provide /input/<id>.in and
  // keep standard input closed.
  writeFileSync(1, solve(readFileSync(0)));
}
