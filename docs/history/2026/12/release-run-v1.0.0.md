---
kind: "release-run"
version: "v1.0.0"
pr: 254
ticket: 253
merge_commit: "e055ecb2d60c6f1e4e26b949cbee43581afdc62a"
date: "2026-12-27T20:23:15Z"
url: "https://github.com/tmathura/claude-runway/pull/254#issuecomment-8129645149"
---

# Release run v1.0.0

The result of the release run for [PR #254](../../github/2026/12/pull-254.md), copied from its table comment on GitHub (https://github.com/tmathura/claude-runway/pull/254#issuecomment-8129645149). Do not edit: `npm run history -- export` rewrites this file.

Merge commit: e055ecb2d60c6f1e4e26b949cbee43581afdc62a

| Step | Result | Note |
| --- | --- | --- |
| 1 `claude plugin validate` | pass | Exit 0, "Validation passed" |
| 2 `claude plugin test` | pass | Exit 0, 344 tests passed, none failed |
| 3 The band in a real session | unsure | Nobody read the band of 1.0.0. The owner compared the band of 0.19.0 with `/usage`, `/context` and `/cost` on 2026-12-27, and the figures were right. The owner decided to publish 1.0.0 without its own reading (decision record 0025) |
| 4 CI run on the merge commit | pass | https://github.com/tmathura/claude-runway/actions/runs/52166187653 |
