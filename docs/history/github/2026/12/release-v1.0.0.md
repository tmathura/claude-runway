---
kind: "release"
id: 499970397
tag: "v1.0.0"
name: "v1.0.0"
draft: false
prerelease: false
author: "tmathura"
created_at: "2026-12-27T20:21:49Z"
published_at: "2026-12-27T20:23:21Z"
target: "e055ecb2d60c6f1e4e26b949cbee43581afdc62a"
tag_commit: "e055ecb2d60c6f1e4e26b949cbee43581afdc62a"
url: "https://github.com/tmathura/claude-runway/releases/tag/v1.0.0"
---

# Release v1.0.0

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Notes** by `tmathura`, 2026-12-27T20:23:21Z, https://github.com/tmathura/claude-runway/releases/tag/v1.0.0

- The first full version. Nothing that you set stops working.
- With the wisp on, the parts of the band are spread over its 3 rows: the limits, then the context and the cache, then the
  cost and the agents. The wisp now has room in a much smaller window, also while agents run.
- A yellow or red part comes first in its own row, and no part jumps to another row.
- The wisp is now at the very edge of the band.
- In a full-screen terminal with the wisp, the card with the details of a limit or of the cache opens below its part.
- With the wisp off, the band is the same as before.


## What's Changed
* [#224] Export the history of #224 by @tmathura in https://github.com/tmathura/claude-runway/pull/252
* [#253] Spread the parts over three rows with the wisp on by @tmathura in https://github.com/tmathura/claude-runway/pull/254


**Full Changelog**: https://github.com/tmathura/claude-runway/compare/v0.19.0...v1.0.0
