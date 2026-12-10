---
kind: "issue"
number: 43
title: "Hold the run while a release waits for a fix ticket or a publish answer"
state: "open"
state_reason: null
labels: ["enhancement"]
author: "tmathura"
created_at: "2026-12-10T07:42:59Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/43"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
---

# Issue #43: Hold the run while a release waits for a fix ticket or a publish answer

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-10T07:42:59Z, https://github.com/tmathura/claude-runway/issues/43

## Problem

The release run rules in `.claude/skills/workflow-common/REFERENCE.md` and the "Publish the release" row of `.claude/skills/workflow-auto/SKILL.md` leave three cases with no rule. The `code-review` rounds of #36 reported them; they were outside the scope of #36.

- **A fix ticket that cannot be created.** When a release run step fails, "Result" creates the fix ticket with `workflow-ticket`. When that fails, or a record still says `fix ticket: creating` with no number, the `workflow-auto` row neither lists the release under "For you" nor stops the backlog run. A later release can fail on the same defect.
- **"Not now" with `--ask-merge`.** The answer "Not now" to the publish question lists the release under "For you", but the backlog run goes on. A newer version can be published first. When the owner later publishes the older one with the "Publishing" command, it has no `--latest=false` (that rule is only in the `unsure` item of "Result"), so GitHub marks the older release as the latest.
- **A record while the publish answer is open.** When every step passed and the tag check allows publishing, "Result" can write only `failed`, `waits` or `published`. A session that resumes after a summary, before the owner answered, finds its own record with the result set, and the record cannot show that the run allowed publishing.

## Expected behaviour

Each of these cases has a rule: a release that waits for a fix ticket or for the owner's publish answer stops a backlog run, a later publish of an older version keeps the newer release as the latest, and the record shows when a run allows publishing so that a resumed session can go on.

## Solution requirements

- The `workflow-auto` row names a fix ticket that could not be created, and the answer "Not now", as cases where the release waits and the run stops early.
- "Publishing" adds `--latest=false` whenever a newer version already has a release, not only for an `unsure` run.
- The record can show that the run allows publishing, and "Before a run, read every record" says how a session reads it.
- Do not change the steps of the release run or what counts as a published release.

## Acceptance criteria

- [ ] The `workflow-auto` row stops the run for a fix ticket that could not be created and for "Not now".
- [ ] "Publishing" says when to add `--latest=false`.
- [ ] A record shows when a run allows publishing, and a resumed session knows what to do with it.
- [ ] `npm test` passes.
