---
kind: "issue"
number: 59
title: "Count a CodeRabbit review that is carried forward in the review poll"
state: "closed"
state_reason: "completed"
labels: ["bug"]
author: "tmathura"
created_at: "2026-12-22T10:04:22Z"
closed_at: "2026-12-25T12:56:48Z"
url: "https://github.com/tmathura/claude-runway/issues/59"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria","Plan comparison"]
---

# Issue #59: Count a CodeRabbit review that is carried forward in the review poll

Raw copy from GitHub. Do not edit: `npm run history -- export` rewrites this file.

***

**Body** by `tmathura`, 2026-12-22T10:04:22Z, https://github.com/tmathura/claude-runway/issues/59

## Problem

`.claude/skills/workflow-common/poll-reviews.mjs` counts a CodeRabbit check run as a review of the
head only when its summary starts with "Result: Success - Review completed". When a push changes no
file, CodeRabbit ends its check run with "Result: Success - Prior review carried forward" and posts
no review. On PR #56 (head 001a753) the poll then waited 30 minutes and ended with exit 1, "still
pending: coderabbit". `@coderabbitai review` was answered with "Already reviewed the last commit",
so only `@coderabbitai full review` ended the wait. That took one of the few reviews that the plan
gives per hour, and the export PR #57 then waited about 45 minutes for the next one.

## Expected behaviour

The poll counts a head as reviewed when CodeRabbit says that it carried its earlier review forward
to that head.

## Solution requirements

- Count a completed, successful CodeRabbit check run on the head whose summary starts with
  "Result: Success - Prior review carried forward".
- A paused or rate-limited run still never counts.
- Name the case in "PR review loop" in `.claude/skills/workflow-common/REFERENCE.md`, where the
  clean CodeRabbit results are listed.

## Acceptance criteria

- [ ] A test covers a carried-forward check run on the head: the poll ends with exit 0.
- [ ] A test covers that a paused or rate-limited run still does not count.
- [ ] `npm test` passes.


## Plan comparison

Blind plans by Codex and Copilot CLI, before they saw Claude's plan.

- **Agree:** the root cause; one more text in the pattern of the check run, with all other conditions as they are; tests for the new text and for a paused or limited run with it.
- **Differ:** Codex and Copilot CLI also name the case in `REFERENCE.md`, as the issue says. #67 moved the clean results of CodeRabbit to `reviewers/coderabbit.md`, and `REFERENCE.md` lists none of them now. So the text goes only into that file.
- **Taken from them:** nothing new; the plans are the same in the main points.

Plan review: 1 round, Codex approve, Copilot CLI approve; exit: every reviewer says approve
