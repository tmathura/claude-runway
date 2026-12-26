# workflow: bug triage

## Bug triage

Use `/speckit-bug-assess`, `/speckit-bug-fix` and `/speckit-bug-test` only when `$MAIN/.claude/skills/speckit-bug-assess/` exists, and run
fix and test only for a ticket that used bug triage.

- **Order:** assess in Step 1 (main checkout) or at the start of Step 4 (worktree, for a bug issue
  that already exists), then fix in Step 4, then test in Step 5. Notes go in
  `.specify/bugs/NNN-<slug>/` and are committed with the fix. They do not count toward the 3-file limit.
- **Subagents:** fix runs in an `opus` subagent and test in a `sonnet` subagent. The main session handles
  the result.
- **Slug:** `NNN-<slug>` when the issue exists; in Step 1, before the issue exists, `<slug>` alone
  (`workflow-ticket` adds the number and the `Bug notes:` line). Apart from that number, keep
  the slug for the whole ticket; do not rename it to the branch slug. Before a Step 1 assess, check
  that no untracked folder in `$MAIN/.specify/bugs/` has it. Pass it as `slug=<slug>`. The `Slug:`
  line in the assess output must equal it; if not, stop.
- **Input:** pull `main` before assess in the main checkout. For an issue, pass the text from
  `gh issue view <n>`, not the URL. The check of the staged files in `workflow-commit` step 3
  covers the bug folder too.
- **Results:**
  - assess verdict `invalid`, or no `assessment.md` written: stop and ask;
  - assess verdict `likely valid, needs reproduction` with open `[NEEDS CLARIFICATION]` items: stop
    and ask before the fix;
  - fix status `partial` or `not-applied`, or `fix.md` recommends a new assessment: stop and ask, and
    do not run test. One exception: when the status is `partial` only because a test fails, first do the
    3 tries of `workflow-manual` Step 5 ("A later fix", below). When a try passes, the main session sets the
    status in `fix.md` to `applied` and goes on to test. Stop and ask when the tries do not help;
  - test result `failed`, or `partial` with any failed check: a Step 5 failure;
  - test result `partial` only because a check was skipped or not run: say why in the PR body.
- **Constitution Check:** write it by hand as its own section at the end of `assessment.md`, before the first fix. Its
  last line is `Mode: bug triage` or `Mode: spec flow`. It is the spec flow when the fix changes a contract ("A
  requirement or a contract" in `REFERENCE.md`), or when the owner must choose between approaches. A fix that only
  brings the code back to a requirement or a contract is bug triage.
- **Mode: spec flow.** Ask: **Plan it in the spec flow (Recommended)** / **Stop**. After the first answer, plan the
  ticket again in the spec flow. Put the cause and its evidence in `research.md`, remove the bug folder
  (`git rm -rf --ignore-unmatch -- <folder>`, then `git clean -fdx -- <folder>`), and change the folder line of the
  issue to `Spec:`. Take the old `Plan review:` line out, because the new plan gets its own review, and post the
  comment for a ticket that is planned again ("The record of a plan review round" in `REVIEW-LOOP.md`). With no issue
  yet, the ticket draft gets both changes. The `bug` label and the branch stay. When this need shows only after the
  fix has started, stop and ask: **New ticket in the spec flow, and close this one (Recommended)** / **Stop**. The
  branch and its fix stay as they are.
- **Failing test first.** The prompt of each fix of a logic bug says: write the test, run it, see it fail for the
  cause in `assessment.md` (for a later fix: for the failure or the finding in the prompt), and only then change the
  code. This failure is expected, so it does not stop the subagent. A test that passes, or fails for another cause,
  does stop it before the code changes. `fix.md` gives the command and the failure under "Local Verification". When
  that record is not there, the fix does not count until the test was run without the fix and failed. A bug that no
  test can catch, such as one in CI, needs no such test: `fix.md` and the PR say so.
- **Review of the assessment:** the local reviewers get the assessment text ("The text of a spec or assessment
  review" in `REVIEW-LOOP.md`) in the prompt file.
- **A later fix:** when `fix.md` exists, each fix of code (a failed command or check in Step 5, a finding of a review
  round, also in the PR review loop) is a new call in an `opus` subagent, with the failure and `fix.md` in its prompt,
  never `/speckit-bug-fix` again. Delete `test.md` before the code changes. Then the main session updates `fix.md` as
  "Edits" says.
- **Edits:** review-loop changes to `assessment.md` are made by hand, before the first fix. Never run
  assess again over an existing `assessment.md`, and never run fix again when `fix.md` exists (also on
  resume). After a later fix (in Step 5 or a review round), add a dated entry under "Deviations from Assessment"
  in `fix.md`, then run test again. Before each new run of test, delete a `test.md` that is still there. So a
  `test.md` always describes the present fix, and a `fix.md` with no `test.md` means that the test is due.
