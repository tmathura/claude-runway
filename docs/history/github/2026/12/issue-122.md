---
kind: "issue"
number: 122
title: "Find the forms of secrets that the sensitive-text check still misses"
state: "closed"
state_reason: "completed"
labels: ["bug"]
author: "tmathura"
created_at: "2026-12-25T02:44:33Z"
closed_at: "2026-12-25T08:12:33Z"
url: "https://github.com/tmathura/claude-runway/issues/122"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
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

## Plan comparison

The blind plans of Codex and Copilot CLI and this plan change the same two files, write a failing test for each form first, pair them with clean samples, and end with a trial export.

- **Where the rules go.** Both extend the present patterns and `allowed`. This plan adds separate strict entries, because a change of the shared pattern can lose a find of today, and wide names need a stricter value.
- **A quoted value with no digit after a colon.** Copilot CLI finds it "in credential contexts". Codex keeps it clean. This plan leaves it out: it looks like a label or a sentence.
- **Double braces.** Codex names them as a template. This plan finds only a value that looks random in them.
- **Taken from Codex:** the test that a WSL path is a private detail.
- **Plan review round 1** (both reviewers) added: 2 groups of digits for a value that can be a name in code; `}` after a name; the exact end of a value; the length limit of a tag; a needed separator in a header; the tests of bad base64, of exit 4 and of the slow repeats.
- **Plan review round 2** added: the test of how often the kind of character changes (in place of the count of digit groups); a text in quotes is read whole; a mark at the end of a word does not count; the slow repeats with many finds. Rejected:
  - Codex: a grown find can need a new acknowledgement: the only secret that is acknowledged now is a cookie, and one more stop is the safe side. The trial export shows it before the merge.
  - Codex: a known name such as `api_key` still takes the next field: this is what `main` does.
  - Codex: the line number of each find reads the text from its start: this is what `main` does, and #123 is the ticket for speed.
  - Copilot CLI: find `"password": "correct horse battery"`: a form label such as `"password": "Enter your password"` looks the same. In 14,203 files of installed code, 9 values of this form have no digit and none is a real secret: 6 templates, a label, a sample and a variable name.
  - Copilot CLI: find a header token of less than 16 characters or with no digit in a table: `main` has the same limit of 16, and words in a table look the same.
- **Plan review round 3** added: a UUID; the header uses the same value test as a key; a dot in a value does not stop the search. Rejected:
  - Codex: `token=path/to/cache` would be a find: it has no capital and no digit, and `/` is not a character that skips the test.
  - Codex: a value more than 3,000 characters after its opening quote is missed: a limit that keeps long lines fast, as in the present patterns.
  - Copilot CLI: a quoted sentence with an email address would be a find: a word needs a small letter, a capital and a digit.

Plan review: 3 rounds, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract
