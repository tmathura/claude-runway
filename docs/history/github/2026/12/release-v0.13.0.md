---
kind: "release"
id: 499155772
tag: "v0.13.0"
name: "v0.13.0"
draft: false
prerelease: false
author: "tmathura"
created_at: "2026-12-27T03:59:07Z"
published_at: "2026-12-27T04:00:46Z"
target: "b25a3768bf352ee92ed350e61185450aa0a7d4e8"
tag_commit: "b25a3768bf352ee92ed350e61185450aa0a7d4e8"
url: "https://github.com/tmathura/claude-runway/releases/tag/v0.13.0"
---

# Release v0.13.0

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Notes** by `tmathura`, 2026-12-27T04:00:46Z, https://github.com/tmathura/claude-runway/releases/tag/v0.13.0

- When the `5h`, `7d` or `ctx` part turns red, the mod shows one short message for 8 seconds, such as `5-hour limit: 92%
  used, ends in 12m`. A limit window gives one message at most, across all your open sessions. The context
  gives one at most until the next compaction, `/clear`, resume or new start. When two parts turn red at the same time,
  only the most urgent one gives a message.
- The messages are on by default. Turn them off with `Limit messages` in `/config`. This is the first option of the mod.


## What's Changed
* [#217] Export the history of #217 by @tmathura in https://github.com/tmathura/claude-runway/pull/236
* [#216] Show a short message when a limit is about to run out by @tmathura in https://github.com/tmathura/claude-runway/pull/237


**Full Changelog**: https://github.com/tmathura/claude-runway/compare/v0.12.0...v0.13.0
