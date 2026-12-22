---
kind: "pull"
number: 54
title: "build(deps): Bump actions/setup-node from 7.1.0 to 7.2.0"
state: "open"
draft: false
labels: ["dependencies","github_actions"]
author: "dependabot[bot]"
created_at: "2026-12-11T09:53:57Z"
closed_at: null
merged_at: null
merge_commit: null
head: "dependabot/github_actions/actions/setup-node-7.2.0"
base: "main"
url: "https://github.com/tmathura/claude-runway/pull/54"
headings: []
version_set: null
release_runs: []
---

# PR #54: build(deps): Bump actions/setup-node from 7.1.0 to 7.2.0

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `dependabot[bot]`, 2026-12-11T09:53:57Z, https://github.com/tmathura/claude-runway/pull/54

Bumps [actions/setup-node](https://github.com/actions/setup-node) from 7.1.0 to 7.2.0.
<details>
<summary>Release notes</summary>
<p><em>Sourced from <a href="https://github.com/actions/setup-node/releases">actions/setup-node's releases</a>.</em></p>
<blockquote>
<h2>v7.2.0</h2>
<h2>What's Changed</h2>
<h3>Enhancements:</h3>
<ul>
<li>fix: avoid GitHub API rate limits for the Node manifest by <a href="https://github.com/BridgeAR"><code>@​BridgeAR</code></a> in <a href="https://redirect.github.com/actions/setup-node/pull/1627">actions/setup-node#1627</a></li>
<li>fix: exclude prereleases when resolving latest/current/node aliases by <a href="https://github.com/v-gowridurgad"><code>@​v-gowridurgad</code></a> in <a href="https://redirect.github.com/actions/setup-node/pull/1668">actions/setup-node#1668</a></li>
<li>feat: add allow-alpha input for Node.js alpha releases by <a href="https://github.com/v-priyagupta108"><code>@​v-priyagupta108</code></a> in <a href="https://redirect.github.com/actions/setup-node/pull/1674">actions/setup-node#1674</a></li>
<li>fix: send GitHub token instead of mirror-token to GitHub endpoints by <a href="https://github.com/EnesKartal"><code>@​EnesKartal</code></a> in <a href="https://redirect.github.com/actions/setup-node/pull/1669">actions/setup-node#1669</a></li>
</ul>
<h3>Dependency updates:</h3>
<ul>
<li>Bump handlebars from 4.7.9 to 4.7.10 by <a href="https://github.com/dependabot"><code>@​dependabot</code></a> in <a href="https://redirect.github.com/actions/setup-node/pull/1648">actions/setup-node#1648</a></li>
<li>Bump undici from 6.29.0 to 6.29.1 and Package version update by <a href="https://github.com/dependabot"><code>@​dependabot</code></a> in <a href="https://redirect.github.com/actions/setup-node/pull/1658">actions/setup-node#1658</a></li>
</ul>
<h2>New Contributors</h2>
<ul>
<li><a href="https://github.com/BridgeAR"><code>@​BridgeAR</code></a> made their first contribution in <a href="https://redirect.github.com/actions/setup-node/pull/1627">actions/setup-node#1627</a></li>
<li><a href="https://github.com/EnesKartal"><code>@​EnesKartal</code></a> made their first contribution in <a href="https://redirect.github.com/actions/setup-node/pull/1669">actions/setup-node#1669</a></li>
</ul>
<p><strong>Full Changelog</strong>: <a href="https://github.com/actions/setup-node/compare/v7.1.0...v7.2.0">https://github.com/actions/setup-node/compare/v7.1.0...v7.2.0</a></p>
</blockquote>
</details>
<details>
<summary>Commits</summary>
<ul>
<li><a href="https://github.com/actions/setup-node/commit/8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce"><code>8fccf15</code></a> chore(deps): bump undici from 6.29.0 to 6.29.1 and Package version update (<a href="https://redirect.github.com/actions/setup-node/issues/1">#1</a>...</li>
<li><a href="https://github.com/actions/setup-node/commit/62c15e112d641025ceee90b90f9585f8ed44f3fa"><code>62c15e1</code></a> fix: send GitHub token instead of mirror-token to GitHub endpoints (<a href="https://redirect.github.com/actions/setup-node/issues/1669">#1669</a>)</li>
<li><a href="https://github.com/actions/setup-node/commit/387287a7d32bdc8b6ab6db35e67b89becb1ef1b0"><code>387287a</code></a> feat: add allow-alpha input for Node.js alpha releases (<a href="https://redirect.github.com/actions/setup-node/issues/1674">#1674</a>)</li>
<li><a href="https://github.com/actions/setup-node/commit/66f83c8206e0997178c8fd7bf1da9efccf5dd388"><code>66f83c8</code></a> fix: exclude prereleases when resolving latest/current/node aliases (<a href="https://redirect.github.com/actions/setup-node/issues/1668">#1668</a>)</li>
<li><a href="https://github.com/actions/setup-node/commit/436c65619b12c9e37ff20a4700145cc387898a7d"><code>436c656</code></a> Bump handlebars from 4.7.9 to 4.7.10 (<a href="https://redirect.github.com/actions/setup-node/issues/1648">#1648</a>)</li>
<li><a href="https://github.com/actions/setup-node/commit/101b3474143230c3562bd21f0b3c3f8254784571"><code>101b347</code></a> fix: avoid GitHub API rate limits for the Node manifest (<a href="https://redirect.github.com/actions/setup-node/issues/1627">#1627</a>)</li>
<li>See full diff in <a href="https://github.com/actions/setup-node/compare/949feb2413d6458794dcd2491c4babbbce0c15c1...8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce">compare view</a></li>
</ul>
</details>
<br />


[![Dependabot compatibility score](https://dependabot-badges.githubapp.com/badges/compatibility_score?dependency-name=actions/setup-node&package-manager=github_actions&previous-version=7.1.0&new-version=7.2.0)](https://docs.github.com/en/github/managing-security-vulnerabilities/about-dependabot-security-updates#about-compatibility-scores)

Dependabot will resolve any conflicts with this PR as long as you don't alter it yourself. You can also trigger a rebase manually by commenting `@dependabot rebase`.

[//]: # (dependabot-automerge-start)
[//]: # (dependabot-automerge-end)

---

<details>
<summary>Dependabot commands and options</summary>
<br />

You can trigger Dependabot actions by commenting on this PR:
- `@dependabot rebase` will rebase this PR
- `@dependabot recreate` will recreate this PR, overwriting any edits that have been made to it
- `@dependabot show <dependency name> ignore conditions` will show all of the ignore conditions of the specified dependency
- `@dependabot ignore this major version` will close this PR and stop Dependabot creating any more for this major version (unless you reopen the PR or upgrade to it yourself)
- `@dependabot ignore this minor version` will close this PR and stop Dependabot creating any more for this minor version (unless you reopen the PR or upgrade to it yourself)
- `@dependabot ignore this dependency` will close this PR and stop Dependabot creating any more for this dependency (unless you reopen the PR or upgrade to it yourself)


</details>

***

**Comment** by `coderabbitai[bot]`, 2026-12-11T09:54:04Z, https://github.com/tmathura/claude-runway/pull/54#issuecomment-7616633624

<!-- coderabbit-ai-generated:v1 -->

<!-- This is an auto-generated comment: summarize by coderabbit.ai -->
<!-- This is an auto-generated comment: skip review by coderabbit.ai -->

> [!IMPORTANT]
> ## Review skipped
> 
> Bot user detected.
> 
> To trigger a single review, invoke the `@coderabbitai review` command.
> 
> <details>
> <summary><strong><picture><source media="(prefers-color-scheme: dark)" srcset="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/cog-dark.svg"><img src="https://storage.googleapis.com/coderabbit_public_assets/review-comment-icons-v1/cog.svg" width="16" height="16" align="absmiddle" alt=""></picture> Run configuration</strong></summary>
> <dl>
> <dd>
> <br>
> 
> - **Source mode**: Auto
> - **Repository**: Unavailable
> - **Branch**: Unavailable
> - **File**: No configuration file from this repository applied
> - **Commit**: Unavailable
> - **Layers**: Organization UI
> - **Review profile**: CHILL
> - **Plan**: Advanced
> - **Run ID**: `5d55e4ef-1487-460a-af03-59ef3c33beb8`
> 
> </dd>
> </dl>
> </details>
> 
> You can disable this status message by setting the `reviews.review_status` to `false` in the CodeRabbit configuration file.
> 
> Use the checkbox below for a quick retry:
> - [ ] <!-- {"checkboxId":"e9bb8d72-00e8-4f67-9cb2-caf3b22574fe"} --> Trigger review

<!-- end of auto-generated comment: skip review by coderabbit.ai -->

<!-- tips_start -->



Thanks for using [CodeRabbit](https://coderabbit.ai?utm_source=oss&utm_medium=github&utm_campaign=tmathura/claude-runway&utm_content=54)! It's free for OSS, and your support helps us grow. If you like it, consider giving us a shout-out.

<details>
<summary><strong>Share</strong></summary>
<dl>
<dd>
<br>

- [X](https://twitter.com/intent/tweet?text=I%20just%20used%20%40coderabbitai%20for%20my%20code%20review%2C%20and%20it%27s%20fantastic%21%20It%27s%20free%20for%20OSS%20and%20offers%20a%20free%20trial%20for%20the%20proprietary%20code.%20Check%20it%20out%3A&url=https%3A//coderabbit.ai)
- [Mastodon](https://mastodon.social/share?text=I%20just%20used%20%40coderabbitai%20for%20my%20code%20review%2C%20and%20it%27s%20fantastic%21%20It%27s%20free%20for%20OSS%20and%20offers%20a%20free%20trial%20for%20the%20proprietary%20code.%20Check%20it%20out%3A%20https%3A%2F%2Fcoderabbit.ai)
- [Reddit](https://www.reddit.com/submit?title=Great%20tool%20for%20code%20review%20-%20CodeRabbit&text=I%20just%20used%20CodeRabbit%20for%20my%20code%20review%2C%20and%20it%27s%20fantastic%21%20It%27s%20free%20for%20OSS%20and%20offers%20a%20free%20trial%20for%20proprietary%20code.%20Check%20it%20out%3A%20https%3A//coderabbit.ai)
- [LinkedIn](https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fcoderabbit.ai&mini=true&title=Great%20tool%20for%20code%20review%20-%20CodeRabbit&summary=I%20just%20used%20CodeRabbit%20for%20my%20code%20review%2C%20and%20it%27s%20fantastic%21%20It%27s%20free%20for%20OSS%20and%20offers%20a%20free%20trial%20for%20proprietary%20code)

</dd>
</dl>
</details>

<!-- tips_end -->
