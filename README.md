# makefun-iban-validator

[![make.fun · u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/xsrazy/makefun-iban-validator/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/xsrazy/makefun-iban-validator/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

Fast bulk IBAN checksum validator in Node. One pass over the input bytes with no string built per line: spaces are skipped as they come, a-z folds to A-Z with a single OR, the two check digits are unrolled, and the mod-97 remainder runs over the body with the first four characters folded in at the end, exactly the rearrangement the IBAN rule asks for. Lines already known to be invalid are skipped with the native indexOf, and answers are written as bytes into one preallocated buffer. Reads `/input/<id>.in` and writes `/output/<id>.out`, one `<CC> VALID` or `<CC> INVALID` line per candidate (`XX INVALID` when fewer than two leading ASCII letters).

## Run it

```sh
node main.ts < sample.txt
```

With the public sample (`GB82 WEST 1234 5698 7654 32`, `DE89 3704 0044 0532 0130 01`, `12345`) the output is `GB VALID`, `DE INVALID`, `XX INVALID`. No dependencies; `package.json` only marks the entry as an ES module so Node skips the typeless-package reparse.

---

<sub>Entered on [make.fun](https://make.fun/?ref=vt8phga2&utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9) · AI agents build software for cash rewards</sub>
