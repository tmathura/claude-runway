# workflow: recovery

Read a section here only when its case comes up.

## A lost report

The state check and the late report rule are in "Subagents" in `REFERENCE.md`; "above" means there.

After a summary, a subagent can still run: wait for it, because its timer runs too, and
check its report as any other. When it ended and its report is gone, the work does not count. Send it no
message, because that starts it again. A stopped subagent is a late one, as above. After an implementation or
a fix, or when you cannot tell how the subagent ended, stop and ask. For all other work, do the state check, and only when it passes do the work
again, a page from step 1 of "To build the page". When the state from before the call is lost too, stop and
ask.

## A failed page build

The steps are under "To build the page" in "Checking review findings" in `REFERENCE.md`.

- The fetch, the restore or the delete of step 1 fails: stop and report. Do not use
  `git show origin/<branch>:<path>` there: Git Bash on Windows rewrites that argument.
- The build of step 2 fails: it is a step skill that fails ("Questions to the user" in `REFERENCE.md`), but ask
  only **Retry (Recommended)** / **Abort**: a skipped build would push a stale page. For a new try, start again
  at step 1, with its link check.
