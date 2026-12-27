---
kind: "release"
id: 499046164
tag: "v0.9.0"
name: "v0.9.0"
draft: false
prerelease: false
author: "tmathura"
created_at: "2026-12-27T01:12:44Z"
published_at: "2026-12-27T01:14:17Z"
target: "7b15fd3aae2a5154b2c186e56186bc5c59421d3c"
tag_commit: "7b15fd3aae2a5154b2c186e56186bc5c59421d3c"
url: "https://github.com/tmathura/claude-runway/releases/tag/v0.9.0"
---

# Release v0.9.0

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Notes** by `tmathura`, 2026-12-27T01:14:17Z, https://github.com/tmathura/claude-runway/releases/tag/v0.9.0

- The countdown of the `cache` part now uses the life that Claude Code reports, from the last answer that
  wrote cache: 5 minutes or 1 hour. Before, the mod guessed it from the kind of your account, and the
  guess could be wrong.
- Until an answer says the life, the guess stays. So with an older Claude Code that does not report it,
  nothing changes.


## What's Changed
* [#213] Export the history of #213 by @tmathura in https://github.com/tmathura/claude-runway/pull/226
* [#220] Write the rules for a wisp in the band by @tmathura in https://github.com/tmathura/claude-runway/pull/227
* [#220] Export the history of #220 by @tmathura in https://github.com/tmathura/claude-runway/pull/228
* [#211] Take the cache life from the reported figures by @tmathura in https://github.com/tmathura/claude-runway/pull/229


**Full Changelog**: https://github.com/tmathura/claude-runway/compare/v0.8.0...v0.9.0
