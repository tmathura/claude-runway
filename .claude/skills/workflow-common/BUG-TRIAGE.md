# workflow: bug triage

## Bug triage

The repo's Spec Kit `bug` extension gives `/speckit-bug-assess`, `/speckit-bug-fix` and
`/speckit-bug-test`. Use them only when `$MAIN/.claude/skills/speckit-bug-assess/` exists, and run
fix and test only for a ticket that used bug triage.

- **Order:** assess in Step 1 (main checkout) or at the start of Step 4 (worktree, for a bug issue
  that already exists), then fix in Step 4, then test in Step 5. Notes go in
  `.specify/bugs/NNN-<slug>/` and are committed with the fix. They do not count toward the 3-file limit.
- **Subagents:** fix runs in an `opus` subagent and test in a `sonnet` subagent ("Subagents" in
  `REFERENCE.md`). The main session reads `fix.md` and `test.md`, and handles the result.
- **Slug:** `NNN-<slug>` when the issue exists; in Step 1, before the issue exists, `<slug>` alone
  (`workflow-ticket` adds the number and the `Bug notes:` line). Apart from that number, keep
  the slug for the whole ticket; do not rename it to the branch slug. Before a Step 1 assess, check
  that no untracked folder in `$MAIN/.specify/bugs/` has it. Pass it as `slug=<slug>`. The `Slug:`
  line in the assess output must equal it; if not, stop.
- **Input:** pull `main` before assess in the main checkout. For an issue, pass the text from
  `gh issue view <n>`, not the URL. Before each commit of the bug folder, check that it holds no
  token, password or signed URL (constitution, "Development workflow"), and remove any you find.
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
- **Constitution Check:** write it by hand as its own section at the end of `assessment.md`, before
  the first fix.
- **A later fix:** when `fix.md` exists, each fix of code (a failed command or check in Step 5, a finding of a
  review round) is a new call in an `opus` subagent, with the failure and `fix.md` in its prompt, never
  `/speckit-bug-fix` again. Then the main session updates `fix.md` as "Edits" says.
- **Edits:** review-loop changes to `assessment.md` are made by hand, before the first fix. Never run
  assess again over an existing `assessment.md`, and never run fix again when `fix.md` exists (also on
  resume). After a later fix (in Step 5 or a review round), add a dated entry under "Deviations from Assessment"
  in `fix.md`, run test again, and confirm the overwrite of `test.md`.
