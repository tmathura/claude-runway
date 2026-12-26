---
kind: "release-run"
version: "v0.7.0"
pr: 205
ticket: 20
merge_commit: "72050449e418319538e59b66867e6937d9690442"
date: "2026-12-26T12:16:44Z"
url: "https://github.com/tmathura/claude-runway/pull/205#issuecomment-8092728957"
---

# Release run v0.7.0

The result of the release run for [PR #205](../../github/2026/12/pull-205.md), copied from its table comment on GitHub (https://github.com/tmathura/claude-runway/pull/205#issuecomment-8092728957). Do not edit: `npm run history -- export` rewrites this file.

Merge commit: 72050449e418319538e59b66867e6937d9690442

| Step | Result | Note |
| --- | --- | --- |
| 1 `claude plugin validate` | pass | Exit 0, "Validation passed". One warning: the plugin has no icon. |
| 2 `claude plugin test` | pass | Exit 0. 175 tests passed, 0 failed. |
| 3 The band in a real session | pass | Read after the release. On 2026-12-26 the owner looked at the band in a new session and said that it is right. The session used the installed mod, version 0.7.0, whose files are the same as in the merge commit. The burn, the pulse and the emptying bar show only at certain moments, and were not reported as seen. |
| 4 The CI run on the merge commit | pass | `success`: https://github.com/tmathura/claude-runway/actions/runs/51946311205 |

The owner decided to publish v0.7.0 without step 3 (decision record 0019). Step 3 was done later on the same day, and this table was corrected then. Every step passed.
