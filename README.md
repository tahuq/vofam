# vofam

A tiny TypeScript checker: uuid trace for UUIDs and IDs, readable in one sitting.

Uuid trace checks for UUIDs and IDs (typescript, single file, no dependencies)


## Documentation

- [Usage guide](./USAGE.md): commands, flags and exit codes
- [Design notes](./DESIGN.md): scope and the decisions behind the output format
- [FAQ](./FAQ.md): common questions about uuid trace
- [Changelog](./CHANGELOG.md): what changed in each release
- [Examples](./EXAMPLES.md): sample inputs and the reports they produce
- [Releases](https://github.com/tahuq/vofam/releases) and [wiki](https://github.com/tahuq/vofam/wiki)

## Quick start

```sh
npx vofam sample.uuid
```

From code:

```ts
import { run } from "./index";

process.exitCode = run(["--stop", "sample.uuid"]);
```

Returns 0 if nothing was found, 1 if any check failed, 2 if the input could not be read.

## The problem

UUID version 7 is time-ordered, version 4 is random. That alone justifies a check. Add the fact that ULIDs use Crockford base32 and sort lexically by time.

## Setup

```sh
npm install github:tahuq/vofam
```

Zero dependencies; requires Node 20 or newer.

## Checks

- Byte order of UUIDs differs in some Microsoft formats.
- Some systems store UUIDs with braces or without hyphens.
- The nil UUID (all zeros) often slips through validation.
- Uppercase and lowercase hex forms denote the same UUID.

## Command-line options

| Option | Effect |
|---|---|
| `--first N` | check only the first N identifiers |
| `--json` | emit a JSON array of findings |
| `--stop` | halt after the first failing check |

## Not supported

Regional variants are recognised but not normalised.

## Common questions

**Does it touch the original UUIDs and IDs?**
Never. Fixes, if requested, go to a new file.

**Why not a full framework?**
This is meant to be dropped into a script without adding a dependency tree.


## Reporting issues

Open an issue with the smallest identifier that shows the problem.

## Reference

UUID version 7 is time-ordered, version 4 is random. ULIDs use Crockford base32 and sort lexically by time. Byte order of UUIDs differs in some Microsoft formats. Some systems store UUIDs with braces or without hyphens. The nil UUID (all zeros) often slips through validation. Uppercase and lowercase hex forms denote the same UUID.

## Example run

```
[WARN] vofam identifier=1 UUID version 7 is time-ordered, version 4 is random
[OK] vofam identifier=2 ULIDs use Crockford base32 and sort lexically by time
[OK] vofam identifier=3 byte order of UUIDs differs in some Microsoft formats
[OK] vofam identifier=4 some systems store UUIDs with braces or without hyphens
[WARN] vofam identifier=5 the nil UUID (all zeros) often slips through validation
[OK] vofam identifier=6 uppercase and lowercase hex forms denote the same UUID
[OK] vofam identifier=7 UUID version 7 is time-ordered, version 4 is random
[WARN] vofam identifier=8 ULIDs use Crockford base32 and sort lexically by time
[WARN] vofam identifier=9 byte order of UUIDs differs in some Microsoft formats
```

## How it is tested

Tests run every check against small inputs and compare the result with a golden file. Regressions get a new golden file.

## Principles

Unclear input is flagged rather than interpreted. Results on stdout, errors on stderr. Everything is a command-line option.

## Releases

- 0.1.0 published as a GitHub release.
