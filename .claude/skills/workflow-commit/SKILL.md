---
name: workflow-commit
description: Commit staged changes on a claude-runway ticket branch with the "[#n] Imperative description" subject. Never commits on main.
argument-hint: "[imperative description] [-- commit body]"
---

# workflow: commit

First read `.claude/skills/workflow-common/REFERENCE.md`, as its "Reading these files" says.
Follow its "Commit and push rules".

A case not covered here: stop and ask.

## Input

`$ARGUMENTS`: an optional one-line description. It can be followed by `--` and a commit body.

`--allow-empty` as the first word, before the description, marks a review round commit with no
change (`REVIEW-LOOP.md` "Code review round"), or the commit that starts a missing CodeQL scan ("A missing
CodeQL scan" in `REFERENCE.md`). Then nothing may be staged: if a file is, stop and
report it. Another changed or new file does not stop the commit: list it in the report, because check 4 of
`workflow-pr` looks at it before the push. Skip step 3, and commit with `--allow-empty` in step 6.

## Steps

1. **Check the branch.** If `git branch --show-current` is `main` or empty, stop. Take `<n>` from the
   branch name `<type>/<n>-<slug>`, or from an export branch `export/<n>-history` (`EXPORT.md`
   "History export"). If the name does not match, stop and report.
2. **Look at the changes** with `git status` and `git diff --staged`.
3. **If nothing is staged:**
   - When `workflow-manual` passed a file list, stage those files by name (`git add -- <files>`). Leave any other
     changed or untracked files alone, and ask whether they belong to this ticket. For the page commit (the list is
     only the generated `review.md` of the page step, and an old `review.html` that it replaces), do not ask about
     untracked files: check 4 of `workflow-pr` looks at them before the push.
   - Otherwise ask: **Stage tracked changes with `git add -u` (Recommended)** / **Pick files** /
     **Stop**.
   - If there is nothing to commit at all, say so and stop.

   **If files are staged already** and `workflow-manual` passed a file list, stage the listed files
   too. If a staged file is not in the list, stop and ask whether it belongs to this ticket.

   **Check what is staged for sensitive text.** Do the two sensitive-text checks now, after the staging,
   on each staged text file (`SENSITIVE-TEXT.md` "Sensitive text"). The checks read the files on disk,
   and the commit takes the staged content, so the two must be the same for each file of this commit.
   List the staged files with `git -c core.quotePath=false diff --staged --name-only --diff-filter=d`;
   these are the files to check. Then `git -c core.quotePath=false diff --name-only` names each file with
   a change that is not staged. For a file that both commands name ask: **Stage the whole file
   (Recommended)** / **Stop**. After the file is staged as a whole (`git add -- <file>`), list again.
   Leave other changed files alone, as above.

   Go on only when the pattern check ends with exit 0. Exit 1 is a find, and exit 2 means
   that the check did not run to its end (a file or the word list could not be read): both
   stop the commit. After a find is removed, stage the file again (`git add -- <file>`) and run both checks
   again, because the commit takes the staged content. For a find in test data that is no real value, build
   the text from parts, as `tests/history.test.mjs` does, then check again.
4. **Write the message.**
   - Subject: `[#<n>] <Imperative description>` (see "Naming" in REFERENCE.md). If no description was
     passed, write one from the staged diff.
   - Body: the text after `--`, wrapped at 72 characters. It is optional. Do not wrap the lines
     of a round record ("The record" in `REVIEW-LOOP.md`).
   - Trailer: from "Naming" in REFERENCE.md.
5. **Ask only if you wrote the description yourself.** Show the message and ask: **Commit
   (Recommended)** / **Edit the subject** / **Stop**. A description that was passed in needs no
   question.
6. **Commit.** Write the message to `<scratchpad>/commit-msg.txt` with the file tool:

   ```text
   [#<n>] <Imperative description>

   <optional body>

   <trailer from "Naming" in REFERENCE.md, if there is one>
   ```

   Check this file ("Each outgoing text" in `SENSITIVE-TEXT.md`), with `--merge-message`.
   A find stops the commit: change the message and check again.

   Then run `git commit -F "<scratchpad>/commit-msg.txt"`, or with `--allow-empty`, run
   `git commit --allow-empty -F "<scratchpad>/commit-msg.txt"`.

7. **Check** with `git status` and `git log -1 --oneline`. Report the hash and the subject.

Do not push. `workflow-pr` pushes.
