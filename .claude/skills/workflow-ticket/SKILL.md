---
name: workflow-ticket
description: Create a GitHub issue on tmathura/claude-runway from an approved ticket draft, with its one type label, and print its number.
argument-hint: "<drafted ticket, or nothing to use the draft in the conversation>"
---

# workflow: ticket

First read `.claude/skills/workflow-common/REFERENCE.md`, as its "Reading these files" says.
Act at once: the user already approved the draft in `workflow-manual`.

A case not covered here: stop and ask.

## Input

The draft comes from `$ARGUMENTS`, or from the last approved draft in the conversation. It follows
"Tickets" in `docs/development.md`: a title, a body, and its one type label, which is
passed apart from the body. Unless you finish step 4 (below), stop and say so when there is no
approved draft, or when the draft has no type label, more than one, or one that is not `documentation`,
`bug` or `enhancement`.

It can also name a Spec Kit planning folder with no issue number yet: `.specify/specs/<name>/` or
`.specify/bugs/<slug>/`.

**To finish step 4 after it stopped,** pass the existing issue (`#<n>`) and the planning folder by its
name without the number, instead of a draft. Then do only step 4: never create the issue again.

## Steps

Unless you finish step 4, first check the draft against "Tickets": the title rule, the four sections in
order, and `- [ ]` items under `## Acceptance criteria`. If a check fails, stop, say which, and do not
create the issue.

1. Write the body (from `## Problem` to the end, with no title or label line) to
   `<scratchpad>/issue-body.md`, and the title to `<scratchpad>/issue-title.txt`. Check both files
   ("Each outgoing text" in `SENSITIVE-TEXT.md`). A find stops the creation: replace the value, and check again.
2. Create the issue with its type label. Repeat `--label` for any other label from "Tickets":

   ```bash
   gh issue create -R tmathura/claude-runway \
     --title "$(cat '<scratchpad>/issue-title.txt')" \
     --body-file "<scratchpad>/issue-body.md" \
     --assignee "@me" \
     --label "<label>"
   ```

3. Take the number from the URL that comes back. Print the URL and `#<n>`. Check that
   `gh issue view <n> -R tmathura/claude-runway --json labels,assignees` shows exactly one type
   label, the one that was passed in, and you as the assignee. If not, fix it once with
   `gh issue edit <n> -R tmathura/claude-runway --add-label <type> --remove-label <other type>`
   (or `--add-assignee @me`), and check again. If it still does not match, stop and report the mismatch,
   and say that `#<n>` exists, so this skill must not be run again to create it.
4. **If a planning folder was named,** add the issue number to it, as "Folder names" in
   `docs/development.md` says. `NNN` is `<n>` padded to 3 digits (`printf '%03d' <n>`). Start each
   Bash call with the `MAIN=` line from REFERENCE.md, and give every path from `$MAIN`. If this step stops,
   fix the cause, then run this skill again with `#<n>` and the folder ("Input"). Each part is safe to run
   again.
   - If `$MAIN/<parent>/NNN-<name>` exists from an earlier run of this step, and the unnumbered folder is
     gone, check that the numbered folder is untracked (`git -C "$MAIN" ls-files <numbered folder>` prints
     nothing; if not, stop and report), skip the `mv`, and do the rest.
   - Otherwise check that the folder is untracked (`git -C "$MAIN" ls-files <folder>` prints
     nothing) and that `NNN-<name>` (or `NNN-<slug>`) does not exist. If not, stop and report.
   - `mv "$MAIN/.specify/specs/<name>" "$MAIN/.specify/specs/NNN-<name>"` (or the same in `$MAIN/.specify/bugs/`).
   - With the file tools, change each place in its files that names the folder to the numbered
     name: every `.specify/specs/<name>` (or `.specify/bugs/<slug>`) that is not followed by a letter, a
     digit or `-`; the `Slug` line in `assessment.md`; and the `**Feature Branch**` line in `spec.md` and
     the `**Branch**` line in `plan.md`, if they hold the bare name. For a spec, write
     `{"feature_directory": ".specify/specs/NNN-<name>"}` to `$MAIN/.specify/feature.json`.
   - Check the result. If a check fails, fix the files and check again.
     - No old path is left. This prints nothing: `grep -rnE '\.specify/specs/<name>([^A-Za-z0-9-]|$)'
       "$MAIN/.specify/specs/NNN-<name>"` (for a bug: `'\.specify/bugs/<slug>([^A-Za-z0-9-]|$)'` in
       `"$MAIN/.specify/bugs/NNN-<slug>"`).
     - The new names are set. For a bug: the line `- **Slug**: NNN-<slug>` in `assessment.md`. For a spec:
       the `**Feature Branch**` and `**Branch**` lines that held the bare name hold `NNN-<name>`, and
       `feature_directory` in `$MAIN/.specify/feature.json` is `.specify/specs/NNN-<name>`.
   - Set the folder line in the issue. Read the current body
     (`gh issue view <n> -R tmathura/claude-runway --json body --jq .body`) into
     `<scratchpad>/issue-body.md`. If the command fails or the body is empty, stop and report: never
     edit the issue from a body you could not read. The expected line is `Spec: .specify/specs/NNN-<name>/`
     or `Bug notes: .specify/bugs/NNN-<slug>/`. A folder line is a line that starts with `Spec:`
     or `Bug notes:` and holds a `.specify/specs/` or `.specify/bugs/` path; compare lines without a trailing
     `\r` or spaces. Leave every other line alone. With more than one folder line, stop and report. Remove
     one that is not the expected line or not the last non-blank line, with any blank lines it leaves at the
     end. Then, if the body has no folder line, append the expected one after a blank line.

     Only when you changed the body, check it ("Each outgoing text" in `SENSITIVE-TEXT.md`), then run
     `gh issue edit <n> -R tmathura/claude-runway --body-file "<scratchpad>/issue-body.md"`. On every run, read
     the body again and check that it has exactly one folder line, the expected one, as its last non-blank
     line, and no old unnumbered path (the same `grep -E` pattern as for the files). If the old path is
     still in other text of the body, stop and report it; do not edit that text.
   - Print the new folder path.
5. Change nothing else on the issue: no milestone or project.
