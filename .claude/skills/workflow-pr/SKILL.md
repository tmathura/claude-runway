---
name: workflow-pr
description: Push a claude-runway ticket branch and open its PR against main, or, if the PR is open, push and rewrite its body to the current state.
argument-hint: "[draft]"
---

# workflow: pr

First read `.claude/skills/workflow-common/REFERENCE.md`, as its "Reading these files" says.
Follow its "Commit and push rules".

A case not covered here: stop and ask.

## Checks

Stop and report if one of these fails:

1. `git remote get-url origin` is the remote in REFERENCE.md.
2. `git branch --show-current` is not `main` and matches `<type>/<n>-<slug>`, or is an export
   branch `export/<n>-history` (`EXPORT.md` "History export"). Take `<n>` from it.
3. `gh auth status` shows a login, and `gh api repos/tmathura/claude-runway --jq .permissions.push`
   prints `true`.
4. No change of this ticket is left out of the commits. This skill never commits: no test and no review
   would see that commit. Read `git status --porcelain --untracked-files=all`:
   - A tracked change, staged or not, or an untracked file that this ticket made: stop, and name each file. The caller
     commits it and runs a review round first. Under `workflow-auto`, the ticket is Not done. When the only such files
     are the `review.md` of the ticket's planning folder and the old `review.html` that it replaces, and they were not
     written by hand ("Spec review page" in REFERENCE.md says how to tell), a page step was cut off: check 6 fails.
   - An untracked file in the ticket's planning folder, or one that you cannot place, counts as the ticket's.
   - Any other untracked file: go on, and list it in the report ("Output"). A push sends only commits.
5. After `git fetch origin`, `git log origin/main..HEAD` shows at least one commit.
6. Not on an export branch: the page step ("Spec review page" in REFERENCE.md "Checking review
   findings") has nothing left to do on this `HEAD`. Only check it, and build no page here. If this
   fails, say that the page step must run first.

## Push

First look for the hold file ("The hold file" in `SENSITIVE-TEXT.md`), on each branch: when it exists, stop
and report.

Run `git push -u origin HEAD`. If the push is rejected, stop and report. Do not rebase or force. When push
protection refused it, never push again, also not after a fix: do what "Push protection" in
`SENSITIVE-TEXT.md` says.

## Find the PR

Run `gh pr list --head "<branch>" --base main --state all --limit 100 --json number,state,url,isDraft,isCrossRepository`.

- A command that fails is tried once more. After a second failure, or when the list has 100 PRs and can be
  cut off, stop and report. Never take this as "No PR yet".
- Leave out each PR from a fork (`isCrossRepository` true).
- One is `OPEN`: this is the case "PR already open" below. Use its number in each later command.
- None is `OPEN`: this is the case "No PR yet", also when there are closed or merged ones. Never edit or
  reopen a closed or merged PR.

## Body

1. Read `git log origin/main..HEAD` (subjects and bodies), `git diff origin/main...HEAD --stat`, the
   diff, and the issue (`gh issue view <n>`). If the PR is open already, also read its present
   body (`gh pr view <number> --json body --jq .body`). With no open PR and a closed one, read the body of
   the newest closed one in the same way: it can be the only place of a rejected finding.
2. Write the body to `<scratchpad>/pr-body-<n>.md` in the "PR body" shape from REFERENCE.md. On an
   export branch, use the shape of "The export PR body" in `EXPORT.md` instead.
3. **Review rounds** must hold each rejected finding of both loops with its reason, from the three sources that "PR
   body" names: `node .claude/skills/workflow-common/collect-rejected.mjs <n>` (exit 3 is no failure: it still printed
   the whole list), the bodies of the PR review loop commits, and the PR body that point 1 read. Compare the new body
   with those three before you go on. A rejected finding that is in a source and not in the new body is a mistake.
4. **Check the body and the title for sensitive text**, as "PR body" in REFERENCE.md and "Each outgoing
   text" in `SENSITIVE-TEXT.md` say. Write the title to `<scratchpad>/pr-title-<n>.txt` (for an open PR
   whose title stays, the present one), then run
   `npm run history -- scan --merge-message "<scratchpad>/pr-body-<n>.md" "<scratchpad>/pr-title-<n>.txt"`
   (with `--terms` when the list exists), and read both. On a find, stop: do not create or edit the PR.
   Replace the value with `[removed: <kind>]`, check again, and tell the owner the kind and the place, never
   the value. A secret that is in the PR on GitHub already is public: stop, as "Each outgoing text" says.

## Create or update

Do "Find the PR" again just before you create or edit. When the PR that was open is closed or merged now,
stop and report: somebody did that while the body was written. When another PR is open now, do "Body" and
this check again.

**No PR yet:**

```bash
gh pr create --base main --head "<branch>" \
  --title "$(cat '<scratchpad>/pr-title-<n>.txt')" \
  --body-file "<scratchpad>/pr-body-<n>.md"
```

The title is `[#<n>] <Imperative description of the whole change>`, from the file that "Body" point 4 checked.
Add `--draft` only when `$ARGUMENTS` says `draft` or the user asked for it. The review loop then starts when
the PR is marked ready.

**PR already open:** `gh pr edit <number> --body-file "<scratchpad>/pr-body-<n>.md"`. Change the title
only if the scope changed or the check corrected it: `--title "$(cat '<scratchpad>/pr-title-<n>.txt')"`.

On an export branch the title is `[#<n>] Export the history of #<n>`, exactly.

## Output

Name each closed or merged PR that "Find the PR" gave, with its state, and each untracked file that check 4
let pass. End the reply with two lines, the URL and then the number of the PR that was created or edited:

```
https://github.com/tmathura/claude-runway/pull/<number>
<number>
```
