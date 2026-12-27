---
kind: "release"
id: 499456708
tag: "v0.18.0"
name: "v0.18.0"
draft: false
prerelease: false
author: "tmathura"
created_at: "2026-12-27T11:02:54Z"
published_at: "2026-12-27T11:04:22Z"
target: "0e40850ee87303f24d5fa8360143491119733d56"
tag_commit: "0e40850ee87303f24d5fa8360143491119733d56"
url: "https://github.com/tmathura/claude-runway/releases/tag/v0.18.0"
---

# Release v0.18.0

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Notes** by `tmathura`, 2026-12-27T11:04:22Z, https://github.com/tmathura/claude-runway/releases/tag/v0.18.0

- The wisp now shows the state of the session, the first one of these that holds: an ember when a limit is reached, asleep
  when the cache is cold and no other part is red, red with a red part, yellow with a yellow part, small flames beside it
  while agents run, a look at the text while Claude works, and calm.
- A costly prompt turns it orange for a moment. When a limit window starts again and its bar empties, it races along the
  band and back.
- It moves for a short time only, and `Less motion` stops every move. The wisp is still off by default: pick `water` for
  `Wisp` in `/config`.


## What's Changed
* [#219] Export the history of #219 by @tmathura in https://github.com/tmathura/claude-runway/pull/248
* [#223] Let the wisp act out the state of the session by @tmathura in https://github.com/tmathura/claude-runway/pull/249


**Full Changelog**: https://github.com/tmathura/claude-runway/compare/v0.17.0...v0.18.0
