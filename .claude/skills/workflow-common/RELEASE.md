# workflow: release

## Release run

The run that Principle V asks for before a release is published. It is done after the merge, on the
owner's system, on the merge commit. Claude does steps 1, 2 and 4. Step 3 needs a person who sees the
band, so the owner does it.

**Where.** Only on the owner's system, which is Windows today. If `node -p process.platform` does
not print `win32`, the run is `unsure`: claim the version and write the record ("Setup step 1" in
`RELEASE-RECORD.md` and Setup step 2, but create no path), with the result `waits`, so the release
waits for the owner and later runs see it. That record also gives the owner the command to paste for
step 3, under "What the owner does", for a checkout of the merge commit on their own system. The settings
file comes from the owner's main checkout:
`claude --settings '<main checkout>/.claude/skills/workflow-common/band-session-settings.json' --plugin-dir '<checkout of the merge commit>/plugins/runway' 'Say OK.'`. Such a record (no path, result `waits`) is the one record the owner may delete, so that a
run on the owner's system can claim the version.

**Safety.** Use the real `claude` CLI and the login already there. Never print or store a token.
Never print the environment (`env` or `printenv` with no command, `set -x`). The table notes are
short summaries in your own words, with figures only: never the text of a prompt or an answer.

**Setup.**

1. Do "Setup step 1" in `RELEASE-RECORD.md`.
2. Write the record. The path is the release worktree `$WT_ROOT/release-X.Y.Z`. Check that it does
   not exist; a folder that exists, also an empty one, did not come from this run. If it exists,
   create nothing and run no cleanup: the run is `unsure`, mark the path `existed before`, set the
   record's state to `manual`, and post the table.
3. `git -C "$MAIN" worktree add --detach "$WT_ROOT/release-X.Y.Z" <merge commit>`, then mark the
   path `created` in the record. The main checkout is not touched.

**Steps.** Run steps 1 and 2 from the main checkout, with the path of the release worktree, so no
shell stays in a folder that cleanup deletes.

The order: do steps 1 and 2 first. Then find the CI run of step 4 and start its watch in the
background. Then do step 3. The owner is asked for step 3 only when steps 1 and 2 passed and step
4 has passed or still runs. When step 1 or 2 failed or is `unsure`, or step 4 already ended with
another result than `pass`, do not open the test session and do not ask: step 3 is `unsure`, with
that reason as its note. A CI run that is not listed yet, or whose one rerun has not ended, counts
as still running. After the owner's answer, wait for step 4 if it still runs.

| Step | Pass when |
| --- | --- |
| 1 `claude plugin validate "$WT_ROOT/release-X.Y.Z/plugins/runway"` | It exits 0 and prints `Validation passed` |
| 2 `claude plugin test "$WT_ROOT/release-X.Y.Z/plugins/runway"` | It exits 0 and no test failed |
| 3 The band in a real session. `workflow-manual` asks the owner, and so does `workflow-auto` with `--ask-band` or `--ask-merge`; with neither flag the step is `unsure`, and nothing is opened. Before the question, write `Test session: asked for` to the record ("Record" in `RELEASE-RECORD.md`), then run `node .claude/skills/workflow-common/open-band-session.mjs "$WT_ROOT/release-X.Y.Z/plugins/runway"` from the main checkout. The script and its settings file come from the main checkout; only the mod comes from the merge commit. On Windows it asks for a new terminal window (`cmd.exe /c start`) with a session of the owner's own that loads the mod from that folder, turns an installed mod of the same name off for that session (`--settings` with the file `band-session-settings.json` next to the script), and sends the fixed first prompt `Say OK.`, so the band has values. It does not wait for that session. It prints the command to paste, which starts the same session: `claude --settings '<that settings file>' --plugin-dir '<release worktree>/plugins/runway' 'Say OK.'`. Exit 0: say in the question that a window was asked for, and give the printed command for the case that no window stayed open. Exit 3 (no window, or no sign of one in time): give the printed command, for the owner to run in their own terminal. If it printed no command (the settings file is wrong), step 3 is `unsure`, with what it printed as the note, and the owner is not asked. A window that does not open is not a failed step. Open the session once for a release run: when the record already has `Test session: asked for` (a run that goes on from its record), run the script with `--print` before the folder, which opens nothing and prints only the command. Give the owner that command, and say in the question that a window may already be open from before, and that the command is for the case that none is. The question says what the owner does: type `/usage`, `/context` and `/cost` in that session, compare them with the band, close the session, then answer. Never read that session and never type in it | With the option `wisp` off, which is the default, the band is one row. With a wisp picked, and in a window with room for it, the band has 3 rows: `5h` and `7d` in the first, `ctx` and `cache` in the second, the cost and the agents in the third, and the wisp at the right edge. It is calm, in the colour of the picked wisp (`docs/wisps.svg`), while Claude waits and no part is yellow or red. The `5h` and `7d` shares equal `/usage`. The `ctx` tokens and share equal `/context`. The cost equals `/cost`. The owner closes that session before cleanup. Claude cannot see the band, so it never judges this step itself. The question is: **The band matches** / **It does not match** / **Not now**. "The band matches" is `pass`. "It does not match" is `fail`, with what the owner saw as the note. "Not now" is `unsure` |
| 4 The CI run on the merge commit | "Step 4, the CI run" in `RELEASE-RECORD.md` |

Judge each step by facts (the exit code, the run's conclusion, the owner's answer). A step is `unsure` when
the run cannot start (a missing CLI, no login), when a permission is denied, or when Claude cannot read the
fact.

**Cleanup.** On every exit, also after a failure, before the table is posted. The one exception is
a Setup that found the path there before: that run created nothing, so it runs no cleanup.

1. For a path the record marks `created` only: `git -C "$MAIN" worktree remove --force
   "$WT_ROOT/release-X.Y.Z"` (no `worktree prune`: it acts on every worktree of the repo). A
   worktree still in `git worktree list`, or a folder that is not empty, makes the run `unsure`:
   write what is left to the record, which stays `open`, and the owner removes it. An empty folder
   that the OS locks is only reported.
2. When nothing is left but such an empty folder, set the record to `closed`.

The owner can do an `unsure` step 3 later from any checkout of the merge commit.

**Table.** The table (step, `pass` / `fail` / `unsure`, a short note) is a comment on the merged PR
whose first line is `Release run vX.Y.Z`. After a blank line, the comment gives the line
`Merge commit: <full SHA>` with the commit that the run tested, before the table ("Table as proof"
in `RELEASE-RECORD.md` needs it). Before posting, do "The comment query" in `RELEASE-RECORD.md`. If
there is one, edit it (`gh api -X PATCH repos/tmathura/claude-runway/issues/comments/<id> -F body=@<file>`);
otherwise post it with `gh pr comment <pr> --body-file <file>`. Check the text before a post and before an
edit ("Each outgoing text" in `SENSITIVE-TEXT.md`). Replace a find before the table goes to
GitHub or into the record. Then mark it posted in the record.
If the post fails, or the comment cannot be found, keep the whole comment in the record, with its
first line and its `Merge commit:` line, so that a post by hand keeps them ("Result" says what
follows).

The history export copies the newest comment of the owner whose first line is `Release run vX.Y.Z`, and only
from the merged PR that set version X.Y.Z. So keep that first line exact, and write nothing by hand in
`docs/history/`.

**Result.** Write the result to the record: `failed` for a failed step (step 4 failing is a red CI
run on the merge commit), `ready` when the run allows publishing, until the publish ends
("Publishing"), `published` once the release counts as published, and `waits` for every other
outcome.

- The table is not on the PR (the post failed): do not publish. The release waits for the owner,
  who finds the table in the record and posts it.
- Every step passed, the cleanup state is `closed`, and the table is on the PR: do the tag check
  ("Tag check" in `RELEASE-RECORD.md`). (Cleanup that is not `closed` makes the run `unsure`.) No
  tag, or a tag on the merge commit: the run allows publishing; set the result `ready`, and the
  workflow that runs it decides whether to publish now. The answer **Not now** changes `ready` to
  `waits` at once, before anything else; the owner publishes by "Publishing" later. A failed check:
  do not publish, and the release waits for the owner. A tag that is not on the merge commit: do not
  publish, never move the tag, and the release waits for the owner.
- A step failed: do not publish. The fix is a new ticket and a new patch release (Principle V).
  Write `fix ticket: creating` to the record, then create that ticket with `workflow-ticket`. The
  draft is approved by this rule, so pass it as approved: the `bug` type label (plus `question` in
  the case at the end of this item); the title
  `Fix release run step <n> of vX.Y.Z`; the four sections of "Tickets" in `docs/development.md`,
  filled from the run table (Problem: the failed step and what it showed); the line
  `Release fix: vX.Y.Z, step <n>` (`step 4` for a red CI run); and a note that its `CHANGELOG.md`
  entry must also say what vX.Y.Z changed ("Release" in `docs/development.md`). Write its number
  to the record. If it cannot be created, or a record
  still says `creating` with no number (a crash), the record is not finished: the owner looks for
  the ticket with
  `gh issue list --state all --author @me --search '"Release fix: vX.Y.Z" in:body'`, creates it if
  there is none, and writes its number to the record. When the PR's own ticket already has a
  `Release fix:` line (a fix that failed again, maybe because of the environment), still create the
  ticket, but add the `question` label to it: no run takes it until the owner has looked, and the
  record also needs `checked by owner` ("Record" in `RELEASE-RECORD.md`).
  This rule wins over the one for a table that is not on the PR: a failed post alone does not
  retire the version, but it does not save a version whose step failed.
- A step is `unsure`: do not publish. The release waits for the owner, who does the open steps by
  hand on the merge commit, updates the table on the PR, and publishes only when every step passed.
  The owner publishes by "Publishing", which holds the `--latest=false` rule, the tag check and
  the checks after the command.
- After `gh release create`: "After publishing" in "Publishing" decides whether the release
  counts as published. The owner who publishes by hand sets `published` (also over `waits`) when
  those checks show it.

## Publishing

A merged PR that raised the mod version (`npm run check-version` on `main` prints a new `X.Y.Z`)
is a release. Publish it with the version's summary from `CHANGELOG.md` on top:

| Part | Value |
| --- | --- |
| Tag | `vX.Y.Z` on the merge commit on `main` |
| Title | `vX.Y.Z` |
| Notes | The `### X.Y.Z` entry from `plugins/runway/CHANGELOG.md`, then GitHub's generated notes ("What's Changed", "New Contributors", "Full Changelog") |

The PR that raises the version also adds its entry to `plugins/runway/CHANGELOG.md`: a `### X.Y.Z`
heading at the top of the "Runway mod" section, with a few plain bullets that say what changed
for users.

```bash
# The CHANGELOG entry for X.Y.Z, without its heading:
awk -v h='### X.Y.Z' '$0==h{f=1;next} /^##/{if(f)exit} f' plugins/runway/CHANGELOG.md | sed '/^$/d' > "<scratchpad>/release-summary-X.Y.Z.md"
# Preview the generated part:
gh api repos/tmathura/claude-runway/releases/generate-notes -f tag_name=vX.Y.Z -f target_commitish=<merge commit> --jq .body
```

Save the preview to a file. When its command fails, try once more. After a second failure, or with an empty
file, do not publish: the release waits for the owner. Check the summary file and the preview before you
publish ("Each outgoing text" in `SENSITIVE-TEXT.md`). With a find in one of them, do not publish: the
release waits for the owner.

**Release list.** Before the tag check below, list the published releases (all pages, no drafts,
no prereleases):

```bash
gh api --paginate repos/tmathura/claude-runway/releases --jq '.[] | select(.draft | not) | select(.prerelease | not) | .tag_name'
```

Keep only tags of the form `vMAJOR.MINOR.PATCH` (numbers). When one is higher than X.Y.Z (compare
the major, then the minor, then the patch number, as numbers), add `--latest=false` to
`gh release create`, so the newer release stays the latest. Use only the output of a read that
worked: when the command fails, also after it printed some pages, try once more. When it fails again, do not publish: the release waits for the owner.

Then, just before each `gh release create`, do the tag check ("Tag check" in `RELEASE-RECORD.md`)
again. Do it in every mode: after any preview and any answer of the owner, also when no question is
asked (`workflow-auto` with `--ask-band` alone), and when the owner publishes by hand. Time can pass
between the run and the publish, and a tag that exists already wins over `--target`.

- A tag on the merge commit: run the command.
- No tag: push it first, never with force. Git then refuses the push when somebody has made the tag on
  another commit in the meantime, and moves no tag:

  ```bash
  git -C "$MAIN" push --no-follow-tags origin "<merge commit>:refs/tags/vX.Y.Z"
  ```

  When the push fails, do not push again and do not publish. The release waits for the owner. When it
  worked, do the tag check again, and run the command only when the tag is on the merge commit.
- A failed check: do not publish. The release waits for the owner.
- A tag that is not on the merge commit: do not publish, never move the tag. The release waits
  for the owner.

An owner who publishes by hand follows the same points just before the command, with the push only when there
is no tag. When the check or the push fails, or the check finds a tag on another commit, the owner does not
publish.

`--verify-tag` stops the command when the tag is gone. It does not check the commit of the tag: the tag check
does.

```bash
# Publish; GitHub puts the summary above the generated notes (add --latest=false when the release list asks for it):
gh release create vX.Y.Z --verify-tag --target <merge commit> --title "vX.Y.Z" --notes-file "<scratchpad>/release-summary-X.Y.Z.md" --generate-notes
```

**After publishing.** After `gh release create`, whether it worked or failed, read the releases
with this tag, drafts too, by the command in "Before a run, read every record" ("Record" in
`RELEASE-RECORD.md`; `gh release view` can return a draft that shares the tag), and do the tag
check. Use only the output of a read that worked: a read that fails, also after it printed some
pages, is tried once more. These checks decide, whatever the exit code of `gh release create` was.
The release counts as published only when a release with this tag is not a draft (a `false` line)
and the tag check shows its tag on the merge commit: then set the result to `published`. If not (the
read fails twice, the tag check fails, only drafts, no release, no tag, or a tag that is not on the
merge commit), it waits for the owner, with what you found. A resumed record ("Record" in
`RELEASE-RECORD.md`) uses the same checks.

**Waits.** Each wait in "Publishing" (a find in the summary file or the notes preview, a preview that fails
twice or is empty, the release list that fails twice, a tag push that fails, a tag check that does not
allow publishing, and "After publishing" that does not show the release published): the session that does this
release run sets the result of its own record to `waits`, with what it found. Only the record of its run,
which names this PR and this merge commit, and only when its result is not set yet or is `ready` (never over
`failed` or `published`). Nobody else sets `waits` here.

Known issues go in tickets and the README, not in the release notes.
