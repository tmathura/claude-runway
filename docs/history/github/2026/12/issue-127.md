---
kind: "issue"
number: 127
title: "Find the forms of secrets that #122 left out of the sensitive-text check"
state: "open"
state_reason: null
labels: ["bug"]
author: "tmathura"
created_at: "2026-12-25T08:13:07Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/127"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
---

# Issue #127: Find the forms of secrets that #122 left out of the sensitive-text check

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-25T08:13:07Z, https://github.com/tmathura/claude-runway/issues/127

## Problem

The sensitive-text check (`scripts/history.mjs`) misses some written forms of a secret. The reviews of #122 found them. The check missed each of them before #122 too, so they were left for this ticket. `<value>` stands for a random value:

- A value with a mark such as `&` or `*` in it, after the key names that #122 added (`token`, `private_key`, `access_key`).
- Another sign between the name and the value: `token := <value>`, `token => <value>`, and a type before the sign, as in `token: string = <value>`.
- A value on the next line in a YAML text block (`token: |`).
- A `Basic` header whose text is in Latin-1 and has a letter such as `ä`.
- A home folder path with a small `users`.
- A link with no quotes after a key name that has the value in its query.
- A value in quotes inside brackets (`token=("<value>")`), and a value in square brackets (`token: [<value>]`).
- Spaces between a key name and a closing mark: a quote, a backtick, a star, the end sign of a tag, or a second bracket.

Such a secret goes into the history with no warning, and git keeps it for good.

## Expected behaviour

The check finds a random value in these forms, or a comment in the code says why a form is left out.

## Solution requirements

- Planning: Claude plan mode. No mod file changes, so this is not a release.
- Decide for each form first if it can be found with no false find. A false find stops each export, so a form that looks like common code or prose is left out, with the reason.
- An id in the query of a link, such as `trace_id=<hash>`, stays no find. #122 tried to read the query and took it back for this reason.
- Find everything that the check finds today, and keep long repeated texts as fast as they are.

## Acceptance criteria

- [ ] Each form in the list has a test that finds it, or a comment with the reason why it is left out.
- [ ] Next to each new form, a test has common code, prose or paths that give no find.
- [ ] A comparison of the old and the new script on this repo and on `node_modules` shows no new find and no lost find.
- [ ] A trial export in a throwaway clone gives no new false find.
- [ ] `npm run build`, `npm test` and `npm run check-version` pass.
