---
kind: "issue"
number: 59
title: "Count a CodeRabbit review that is carried forward in the review poll"
state: "open"
state_reason: null
labels: ["bug"]
author: "tmathura"
created_at: "2026-12-22T10:04:22Z"
closed_at: null
url: "https://github.com/tmathura/claude-runway/issues/59"
headings: ["Problem","Expected behaviour","Solution requirements","Acceptance criteria"]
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
