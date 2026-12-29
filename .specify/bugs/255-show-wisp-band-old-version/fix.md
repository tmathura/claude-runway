# Bug Fix: With the wisp on, the band does not show on an old Claude Code

- **Slug**: 255-show-wisp-band-old-version
- **Fixed**: 2026-12-29
- **Assessment**: [assessment.md](./assessment.md)
- **Status**: applied

## Summary

The docs name the oldest Claude Code for the wisp and for its mouse, and say what to do on an older one. The owner decided
to change no code.

## Changes

| File | Change |
| --- | --- |
| `README.md`, `plugins/runway/README.md`, `docs/configuration.md` | The versions that the wisp and its mouse need |
| `docs/operations.md` | The case in "The band does not show", and the version for `change` |
| `docs/architecture.md` | Which versions refuse the button and `mono`, and why a `try` does not help for `mono` |
| `plugins/runway/CHANGELOG.md` and the version files | Version 1.1.1 |

## Tests Added or Updated

- None. No code changed, and no test can catch a missing sentence in the docs.

## Deviations from Assessment

- 2026-12-29, PR review round 1: the changelog and `docs/architecture.md` say that the band goes away only while the wisp has room, and the
  assessment says that the versions were measured in the test tool.

## Local Verification

- The version numbers come from the table in the assessment.
- `git diff origin/main -- plugins/runway/hooks plugins/runway/types plugins/runway/tests` prints nothing.
