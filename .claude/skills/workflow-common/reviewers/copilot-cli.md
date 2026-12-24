# reviewer: Copilot CLI

A local reviewer ("Reviewers" in `REFERENCE.md`). The shared rules are in `REVIEW-LOOP.md`.

## Readiness check and fix

Find the newest installed folder once per run:

```bash
ls -d ~/.claude/plugins/cache/tmathura-copilot/copilot/*/ | sort -V | tail -1
```

If the command prints nothing, Copilot CLI is not installed. Leave it out, and tell the user
how to install it: `claude plugin marketplace add tmathura/copilot-plugin-cc`, then
`claude plugin install copilot@tmathura-copilot`.

Then call the script with the literal folder path that was printed. Inside a ticket worktree, the
worktree guard refuses `node "$VAR"` with a computed path. Below, `$COPILOT` stands for
`<printed folder>scripts/copilot-companion.mjs`:

```bash
node "$COPILOT" setup --json   # must say "ready": true; if not, tell the user to run /copilot:setup and leave Copilot CLI out
```

## Calls

| Review | Call |
| --- | --- |
| Blind plan | `node "$COPILOT" task --prompt-file "<scratchpad>/blind-plan-<n>.md"` |
| A plan-mode plan, or a bug triage plan | `node "$COPILOT" task --prompt-file "<the prompt file>"` |
| Uncommitted work, Spec Kit plans (the working-tree call) | `node "$COPILOT" adversarial-review --wait --scope working-tree '<focus text>'` |
| Committed code (the branch call) | `node "$COPILOT" adversarial-review --wait --scope branch --base origin/main '<focus text>'` |

`task` without `--write` is read-only, and it starts a fresh thread, so it cannot see this session.

## Background call

`exec` and then the call from the table, as "Background calls" in `REVIEW-LOOP.md` says. Start a foreground
call with `exec` too, because it can become a background call ("Wait and recover", below):

```bash
exec node "<printed folder>scripts/copilot-companion.mjs" task --prompt-file "<file>"
```

## Wait and recover

A foreground call that reaches the Bash limit (600000 ms) does not end. The Bash tool moves it to the
background, and its job goes on. **Do not start the review again.** From then on it is a background
call, and the rules of "Background calls" in `REVIEW-LOOP.md` hold for it. Its timer is `exec sleep 1200`,
not 1800, because 10 of its 30 minutes are over. Its answer is in the output of that background call.
The message of the Bash tool gives the id of the call, which `TaskStop` needs.

When that output is lost, for example after a summary, read the job. Run these from the same checkout:

1. `node "$COPILOT" status --json` lists the jobs of this session. The job of the call has its `kind`
   (`task` or `adversarial-review`) and a `startedAt` just after the call began. An earlier round, or
   the other scope of this round, can have a job of the same kind. The scope is `storedJob.result.target` in
   `node "$COPILOT" result <id> --json`. A job that still runs, or that failed with no stored result, has it
   in the `summary`. When no single job fits, handle the call as one that was stopped: it does not run
   again.
2. `node "$COPILOT" status <id> --wait` waits 4 minutes at most. Repeat it while the job is `queued` or
   `running`, until 30 minutes after its `startedAt`. A job that is still active then is a call that was
   stopped: "Background calls" in `REVIEW-LOOP.md` says what follows.
3. `node "$COPILOT" result <id>` prints the whole answer. A job with the status `failed` is a call that ended
   with an error.

## Verdict words

`approve` and `needs-attention`, on the `Verdict:` line of a review. A `task` call has no such line:
it gives only the words that its prompt asks for.

## Skip records

- Not installed or not ready: the PR body names `Copilot CLI` as not available, in the `Review round` line of
  **Review rounds**.
- No blind plan: the plan comparison says that the plan of `Copilot CLI` is missing, and why.

## Outside this file

- `tests/reviewers.test.mjs`: the record names, and the words that the name search looks for.
- `tests/collect-rejected.test.mjs`: sample records with an older name. They stay when the reviewer is
  removed.
- `docs/decisions/0007-export-in-its-own-pr-as-the-last-step.md`: a record of what was decided then. It
  stays when the reviewer is removed.
- No script and no CI job names Copilot CLI as a reviewer.
