# Bug Test: With the wisp on, the band does not show on an old Claude Code

- **Slug**: 255-show-wisp-band-old-version
- **Tested**: 2026-12-29
- **Result**: passed

| Check | Result |
| --- | --- |
| `npm run build`, `npm run check-version`, `npm run history -- check` | exit 0 |
| `npm run test:short` | exit 0, 995 tests pass |
| `claude plugin validate plugins/runway` with 2.1.358 | exit 0, `Validation passed` |
| `claude plugin test plugins/runway` with 2.1.358 | exit 0, 416 tests pass |
| The code of the mod against `main` | no line changed |
| The versions in the docs against the table in [assessment.md](./assessment.md) | the same |

Not checked: the band in a real session of an old Claude Code. The versions come from `claude plugin test` on Windows.
