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

Below, `$COPILOT` stands for `<printed folder>scripts/copilot-companion.mjs`, written as the literal path:

```bash
node "$COPILOT" setup --json   # must say "ready": true; if not, tell the user to run /copilot:setup and leave Copilot CLI out
```

## Calls

"Calls" in `REVIEW-LOOP.md`, with `$COPILOT` as the script.

## Background call

"Background calls" in `REVIEW-LOOP.md`: `exec` and then the call.

## Wait and recover

"Wait and recover" in `REVIEW-LOOP.md`, with `$COPILOT` as the script.

## Verdict words

`approve` and `needs-attention`, on the `Verdict:` line of a review. A `task` call gives only the words
that its prompt asks for.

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
