---
name: workflow-branch
description: Create (or resume) the worktree and branch <type>/<n>-<slug> for a claude-runway ticket, and enter it.
argument-hint: "<issue number> <feature|bugfix> <slug>"
---

# workflow: branch

First read `.claude/skills/workflow-common/REFERENCE.md`, as its "Reading these files" says.
Act at once; do not ask to proceed.

A case not covered here: stop and ask.

## Input

`$ARGUMENTS`: the issue number `<n>`, the type (`feature` or `bugfix`), and the slug. If one is
missing or breaks "Naming" in REFERENCE.md, stop and say so. Do not guess.

Start each Bash call
with the `MAIN=` and `WT_ROOT=` lines from REFERENCE.md, and run git as `git -C "$MAIN" ...`.

## Steps

1. **Check the remote.** `git -C "$MAIN" remote get-url origin` must be the remote in REFERENCE.md.
   If not, stop.
2. **Check the hold file and the main checkout.** When `$WT_ROOT/history-hold.md` exists, stop: make no branch
   and no worktree ("The hold file" in `SENSITIVE-TEXT.md`). The main checkout must be on `main`, and
   `git -C "$MAIN" status --porcelain --untracked-files=no` must be empty. If not, stop and report.
3. **Fetch:** `git -C "$MAIN" fetch origin`.
4. **Does the branch exist already?** Check `git -C "$MAIN" branch --list "<branch>"`,
   `git -C "$MAIN" ls-remote --heads origin "<branch>"` and `git -C "$MAIN" worktree list`. If it
   exists, say "Resuming existing branch <branch>." Then:
   - it has a worktree: do "Catch up" (below), then step 7, then go to step 8;
   - it is local and has no worktree, on the remote too or not: `git -C "$MAIN" worktree add "$WT_ROOT/<type>-<n>-<slug>" "<branch>"`, then
     do "Catch up" (below) and go to step 6;
   - it is only on the remote:
     `git -C "$MAIN" worktree add --track -b "<branch>" "$WT_ROOT/<type>-<n>-<slug>" "origin/<branch>"`,
     then go to step 6.
5. **Create the worktree** from the latest `origin/main`.

   ```bash
   mkdir -p "$WT_ROOT"
   git -C "$MAIN" worktree add --no-track -b "<branch>" "$WT_ROOT/<type>-<n>-<slug>" origin/main
   ```

6. **Copy `.env`** if the main checkout has one and the worktree does not.
7. **Move Spec Kit files** (only when this ticket's Spec Kit planning ran in the main checkout and its
   files are still untracked there). Move `.specify/specs/NNN-<name>/` and `.specify/feature.json`, or
   `.specify/bugs/NNN-<slug>/`, from `$MAIN` to the same paths in the worktree. The path is the one in the
   issue body's `Spec:` or `Bug notes:` line. Move only an untracked folder
   (`git -C "$MAIN" ls-files <folder>` prints nothing). Create the parent folder in the worktree first, and
   stop if the destination exists. After a move, check that `git -C "$MAIN" status --porcelain` is clean.
8. **Install the dev dependencies** when the worktree has `package-lock.json`: run the Install
   command from "Commands" in REFERENCE.md with `--prefix "<worktree path>"`, the path that
   `git -C "$MAIN" worktree list --porcelain` prints for the branch. If it fails, stop and report
   its error. The worktree stays, and a retry runs this step again.
9. **Enter the worktree** (see "Worktrees" in REFERENCE.md).
10. **Report** the branch, the worktree path, the base commit
    (`git -C "$MAIN" log -1 --oneline origin/main`), and what was moved, copied and installed.

Do not push. `workflow-pr` pushes.

## Catch up

This brings a branch that is here already up to its branch on `origin`, which can have commits from another
computer or from GitHub. A branch that was just made from `origin/main` or from `origin/<branch>` needs none of
this. Stop and report when a command fails for another reason than the ones below.

1. Run `git -C "$MAIN" fetch origin`, unless step 3 just did it.
2. When `git -C "$MAIN" ls-remote --heads origin "refs/heads/<branch>"` prints nothing, the branch is not on the
   remote: there is nothing to do, also when an old `origin/<branch>` is still here.
3. `git -C "$MAIN" rev-list --left-right --count "<branch>...origin/<branch>"` prints two numbers: the commits that
   are only here, then the commits that are only on the remote:
   - the second is 0: nothing to do. Commits that are only here stay;
   - only the first is 0: `git -C "<worktree path>" merge --ff-only "origin/<branch>"`. When it refuses for any
     reason, such as changes that are not committed or a merge that is not finished, stop, show what git printed,
     and ask;
   - none is 0: stop and ask, because the branch has diverged. Do not merge, rebase or reset it.

## Cleanup

Run this after the PR is merged, or to drop a ticket. Run `ExitWorktree` (`keep`) first if the
session is inside the worktree.

```bash
MAIN="$(cd "$(git rev-parse --path-format=absolute --git-common-dir)/.." && pwd)"
WT_ROOT="$MAIN/.claude/worktrees"
git -C "$MAIN" worktree remove "$WT_ROOT/<type>-<n>-<slug>"
git -C "$MAIN" branch -D "<type>/<n>-<slug>"   # -D, because a squash merge looks unmerged to -d
git -C "$MAIN" fetch --prune
```

- If the ticket has work that was never pushed, ask before you remove anything.
- `git worktree remove` refuses when the worktree has changes. Do not add `--force` unless the user
  says so.
- On Windows the empty folder can stay behind, locked. Go on, and tell the user to delete it later.
