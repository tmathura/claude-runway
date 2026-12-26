---
kind: "issue"
number: 70
title: "Find more kinds of secrets in the sensitive-text check"
state: "closed"
state_reason: "completed"
labels: ["bug"]
author: "tmathura"
created_at: "2026-12-23T20:18:01Z"
closed_at: "2026-12-25T02:37:03Z"
url: "https://github.com/tmathura/claude-runway/issues/70"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
---

# Issue #70: Find more kinds of secrets in the sensitive-text check

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-23T20:18:01Z, https://github.com/tmathura/claude-runway/issues/70

## Problem

`npm run history -- scan` misses common secrets. A file with the invented line `MY_PROVIDER_API_KEY=` and a long value ends with exit 0 (tried on 2026-12-23). The script in copilot-plugin-cc finds it. The patterns are in `scripts/history.mjs:53-110`. In a trial with invented text, these were missed too:
- `NPM_TOKEN=` and `aws_secret_access_key =`;
- an `Authorization: Bearer` header;
- a quoted value with spaces, and a connection string value with `$` or `{`;
- a home folder path with doubled separators, as in JSON;
- any text in a UTF-16 file, which is common on Windows.

The repo is public, and each export and PR body relies on this check. copilot-plugin-cc fixed these when it ported the script (its #162).

## Expected behaviour

The check finds each of these kinds. A file that it cannot read as text does not count as clean.

## Solution requirements

- Planning: Claude plan mode. No mod file changes, so this is not a release.
- Line numbers here are at commit `434fa2a`. Earlier tickets can move the text, so find it by its section.
- Extend the patterns, and read UTF-16 text. Build the test samples from parts, as `tests/history.test.mjs` does.
- Also: a private word such as `home` must not match the script's own `[removed: ...]` marker, and an address at `github.com` is allowed only for the known no-reply forms.
- Do not copy the whole script. This repo's version has its own parts, such as the counts of #39.
- Run `npm run history -- check` with the new patterns first. A new find in the history on `main` stops later exports, so tell the owner its kind and place, never its value, and settle it before the merge.

## Acceptance criteria

- [ ] A test covers each kind in the list, and a UTF-16 file.
- [ ] A test covers ordinary text that must not match.
- [ ] `npm run history -- check` passes on `main`'s history, or each new find was reported to the owner and settled.
- [ ] `npm run build`, `npm test` and `npm run check-version` pass.

## Plan comparison

- **All plans agree:** a targeted patch of the patterns in `scripts/history.mjs`, one strict decoder (UTF-8, or UTF-16 with its byte order mark) for the files that the check reads, no private-term find inside the script's own marker, and an address at `github.com` allowed only for the known no-reply and service forms. The matching parts of copilot-plugin-cc are the base, not the whole script. The counts of #39 stay.
- **History on `main`:** the patterns of copilot-plugin-cc were tried on it first. They give no new find.
- **Changed from the copilot-plugin-cc patterns** (Claude):
  - a connection string value that starts with `$` or `{` is a find too, unless all of it is a template such as `${DB_PASSWORD}` or `{password}`;
  - a quoted value that is only a template or a placeholder (`"${NPM_TOKEN}"`, `"<your password>"`) is no find;
  - a bearer token counts only after the `Authorization` name, as the issue asks, so that prose does not match (narrowed by the plan review).
- **Files that are no text:** `scan` ends with exit 2. `check` names the file as a problem. The export checks what it can read of a kept copy, then stops with exit 2.
- **Dropped:** a patch of the patterns only (the simpler option of Copilot CLI), because the issue asks for the marker and the encodings too.
- **Added by the plan review:** the search looks inside each quoted value again, so that a wider value hides no inner key; a value with no closing quote stays a find; only a token such as `YOUR_ACCESS_TOKEN` counts as a placeholder; a kept copy that is no text is searched in a lenient form before the export stops.
- **Rejected in the plan review:** a UTF-16 raw copy that GitHub no longer has makes `--export-base` stop with exit 5 (Codex). The script never writes UTF-16, and the export still stops safely.

Plan review: 2 rounds, Codex needs-attention, Copilot CLI needs-attention; exit: no finding changed a requirement or a contract
