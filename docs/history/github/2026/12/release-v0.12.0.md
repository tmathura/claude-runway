---
kind: "release"
id: 499103135
tag: "v0.12.0"
name: "v0.12.0"
draft: false
prerelease: false
author: "tmathura"
created_at: "2026-12-27T02:38:01Z"
published_at: "2026-12-27T02:39:51Z"
target: "4864ccebdc9c6b91d9e248161f96f5d8d111365f"
tag_commit: "4864ccebdc9c6b91d9e248161f96f5d8d111365f"
url: "https://github.com/tmathura/claude-runway/releases/tag/v0.12.0"
---

# Release v0.12.0

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Notes** by `tmathura`, 2026-12-27T02:39:51Z, https://github.com/tmathura/claude-runway/releases/tag/v0.12.0

- When the prompt cache is cold and the context has 100,000 tokens or more, the `cache` part adds a hint in dim text:
  `new task? /clear`. It says how to avoid the cost of a new cache when your next message is for a new task.
- The text takes only room that is left in the band. It never pushes out another part.


## What's Changed
* [#214] Export the history of #214 by @tmathura in https://github.com/tmathura/claude-runway/pull/234
* [#217] Say what to do when the cache is cold and the context is large by @tmathura in https://github.com/tmathura/claude-runway/pull/235


**Full Changelog**: https://github.com/tmathura/claude-runway/compare/v0.11.0...v0.12.0
