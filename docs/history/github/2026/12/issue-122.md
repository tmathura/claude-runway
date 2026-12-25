---
kind: "issue"
number: 122
title: "Find the forms of secrets that the sensitive-text check still misses"
state: "open"
state_reason: null
labels: ["bug"]
author: "tmathura"
created_at: "2026-12-25T02:44:33Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/122"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
---

# Issue #122: Find the forms of secrets that the sensitive-text check still misses

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-25T02:44:33Z, https://github.com/tmathura/claude-runway/issues/122

## Problem

The sensitive-text check in `scripts/history.mjs` still misses some forms of secrets. The reviews of #70 found them. They were left out there, because `main` missed them before #70 too and #70 does not name them. The check gives no find for:

- an unquoted key value that starts with `$`, `(` or `{`;
- a quoted value after a colon that has no word with a digit;
- a key with a hyphen, a key in braces, in angle brackets or in bold, and a key after a colon, when they are inside a quoted sentence;
- the names `token`, `private_key`, `access_key`, `my-token` and `dbPassword`;
- an `Authorization` header with the scheme `Basic` or `token`;
- an `Authorization: Bearer` header in a table, in HTML or in a hash, or with a quote before the token;
- a key in double braces;
- a home folder path in its WSL form.

The repo is public, so a secret that the check misses cannot be taken back.

## Expected behaviour

`npm run history -- scan` finds each of these forms, when the form can be told from ordinary code and prose.

## Solution requirements

- Planning: Claude plan mode. No mod file changes, so this is not a release.
- Confirm each form with a test first.
- Leave a form out when it cannot be told from code, prose or a template, and say why in the PR. A false find of a secret stops each export with exit 4.
- Keep what the check finds today.
- Run a trial export in a throwaway clone before the merge. It must give no false find.
- Write each sample in the tests from parts, so that the check of the repo does not find it.

## Acceptance criteria

- [ ] Each form in the list has a test that finds it, or a line in the PR that says why it is left out.
- [ ] Tests with ordinary code, prose and templates give no find.
- [ ] `npm run history -- check` and a trial export give no false find.
- [ ] `npm run build`, `npm test` and `npm run check-version` pass.
