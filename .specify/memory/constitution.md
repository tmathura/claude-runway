# claude-runway Constitution

Runway is a Claude Code mod. It draws one band above the prompt that shows how much is left of each
thing that can run out in a session: the usage limits, the context window and the prompt cache. It
also shows the session cost and the running agents.

The rules below are ranked. If two rules conflict, Principle I wins first, then Principle II. The
detailed conventions are in [docs/conventions.md](../../docs/conventions.md). The workflow steps are
in [docs/development.md](../../docs/development.md).

## Core Principles

### I. Watch only

- Every hook MUST pass its event on unchanged (`return next(e)`). The mod MUST NOT change, delay or
  refuse a prompt, a tool call, a model request or a setting.
- The mod MUST NOT send a message, start an agent, run a process, read or write a file, or use the
  network.
- The mod MUST read only the figures that Claude Code gives it: token counts, limits, cost, the
  model id, and the number and state of agents. It MUST NOT read or keep the text of a prompt, an
  answer or a tool call.
- What the mod keeps in local storage MUST be numbers, times, the model id and window names only.
- A feature that needs more than this MUST change this principle first, in its own ticket.

Why: a person installs the mod to see their session. It must be safe to leave on in every session,
including sessions with private code.

### II. A missing reading never breaks the band

- The mod API is early access. A field can be absent, and an account without a subscription has no
  limits. A part of the band with no reading MUST draw nothing. The other parts MUST still draw.
- A hook MUST NOT throw on an absent, zero, negative or out-of-range figure, or on a window name it
  does not know.
- The mod MUST use only what the type file of the running build declares. `claude plugin validate`
  MUST pass.
- The supported Claude Code versions MUST be documented.

### III. Small, own code, no dependencies

- The mod MUST NOT have runtime npm dependencies.
- A devDependency is allowed only for build or test. Its PR MUST give the reason.
- Code MUST come from one of three sources: code written in this repo, the Spec Kit files already
  in the repo, or repo tooling outside the mod that the owner wrote in another of the owner's own
  repos.
- Code from other mods MUST NOT be copied. Those repos are read for ideas only. An idea taken from
  another mod MUST be credited in `NOTICE`.
- Code that is in the repo already MUST be used before new code is written. It MUST NOT be copied. A copy that is
  on `main` already and that the change does not need is out of its scope.
- A change holds one concern. It MAY hold the refactor that it needs: code that is moved or reshaped for a new
  caller, where each present caller keeps its behaviour. The plan, the spec or the bug notes MUST name it, with
  the callers and the reason. Any other refactor is its own ticket.
- A new part of the band, a new option or a new layer MUST be justified in its spec. The default
  answer is no.
- The owner agreed to the wisp and to an option that turns it on ("The wisp", below). The spec that
  adds them MUST still give the reason.

### IV. Every surface, every system

- The band MUST draw from one tree on every surface that has the band: the terminal, the desktop
  app and VS Code. It MUST use only elements that all of them have.
- The band MUST fit the width that Claude Code gives it. On a narrow width it MUST drop whole parts,
  the least urgent first. It MUST NOT wrap to a second row or cut a part in the middle.
- One exception: while the wisp is shown, the band has three rows. "The wisp", below, says when that
  is. When the wisp goes away, the rule above holds for the one row.
- A second exception: in the terminal, the band MAY have one more `Box`, for the mouse. It MUST take no
  room and show nothing until the pointer is on the wisp. "The wisp", below, says what is in it.
- The mod MUST work the same on macOS, Linux and Windows.
- Repo scripts MUST use Node or bash (Git Bash on Windows). They MUST NOT use PowerShell or fixed
  paths. One exception: the builder of the spec review page is Python. It started as a copy from
  `tmathura/copilot-plugin-cc`, and this repo now keeps its own version.

### V. Tested, including failure paths

- The logic that turns readings into text MUST be pure functions, tested with `node --test`.
- The hooks MUST be tested with `claude plugin test`.
- A change MUST have tests for the failure paths it touches: no reading yet, an account with no
  limits, an unknown window name, a reset time in the past, a figure of zero, and a width too narrow
  for every part.
- Before a GitHub release `vX.Y.Z` is published, a release run MUST load the mod with
  `claude --plugin-dir` in a real session on the owner's system (Windows today) and check each part
  of the band against `/usage`, `/context` and `/cost`. The run comes after the PR that raises the
  version is merged, and uses a checkout of the merge commit that the tag will point to. Claude runs
  the automated steps. The owner reads the band, because Claude cannot see it. CI runs the automated
  tests on Windows and Linux. Its macOS job is paused (#93).
- Accepted risk: users install from `main`, so a user who updates from the marketplace can get a
  version before its release run, or one that failed it, until the fix ships.
- If the release run fails, that version gets no GitHub release, and its number is not used again.
  The fix is a new ticket and a new patch release, with its own release run.
- A release run that is not complete (a step that could not be judged) gives no GitHub release
  until the owner completes it. It does not use up the version number.

## The wisp

The wisp is a small character in the band that shows what the session does. It is a part of the
`runway` mod. Every principle above holds for it, with the exceptions in Principle IV. The
reasons and the dropped options are in decision records
[0021](../../docs/decisions/0021-a-wisp-in-the-band.md),
[0024](../../docs/decisions/0024-spread-the-parts-over-three-rows.md) and
[0026](../../docs/decisions/0026-the-wisp-reacts-to-the-mouse.md).

- **Off by default.** The wisp MUST be off until the person turns it on. Without it, the band is one
  row and follows the rules above with no change.
- **Its place.** The wisp is shown only while it is on, there are three rows or more, and its 10
  columns fit beside each of the three rows of text. The band then has three rows, and each part has
  a fixed one: the usage limits are in the first row, the context and the cache in the second, and the
  cost and the agents in the third. Each row starts at the left, and the wisp has a fixed place of 10
  columns at the right edge. While agents run, the third row MUST also have room for their flames.
- **The band goes first.** In every other case the wisp MUST go away as a whole, before any part of
  the band does. The band is then one row again, and Principle IV holds for it.
- **Motion only on an event.** The wisp MUST move only when something happens, and then stand still
  again. A click on the wisp is such an event. The animation that crosses the band MUST take 4 seconds at most, and every other one 2
  seconds at most. When less motion is asked for, only still pictures are shown.
- **Over the text only at a reset.** The wisp MAY cover text only when a limit window starts again.
  The text that it covered MUST come back at once. At all other times it MUST stay in its place or
  in empty space. A card that the pointer opens is not the wisp, and MAY cover text while it is open.
- **The mouse.** A click MAY change only the drawing of the wisp and which wisp the mod shows and keeps in
  its own storage. It MUST NOT change the session, the prompt or a setting. The mod MUST NOT make the
  person click: the band says the same without the mouse.
- **What it reads.** Of the session, the wisp MUST use only the figures and states that the mod had
  in version 0.7.0, the version of the day of the decision. More than that needs a change of this
  rule. Its own option, the choice for less motion, a click on the wisp and the time of that click are no
  figures of the session, so this limit does not hold for them. Principle I does not change for the wisp. It MUST NOT read the name of a
  tool.
- **How it is drawn.** The wisp MUST be drawn as text, with coloured block characters, in `Box` and
  `Text`. Under the pointer in the terminal, a `Button` MAY hold the drawing. It MUST NOT use `Raster`.
- **Its pictures.** The drawings MUST be made for this repo. They MUST NOT copy the art of another
  mod, a game or a brand. When an AI tool drew them, `NOTICE` MUST say so. A picture of each drawing
  MUST be in the repo, so that the owner can look at it, also after the merge. A change that the
  owner wants in a drawing is a new ticket.

## Distribution, licensing and versioning

- The license is Apache-2.0. The repo ships `LICENSE` and `NOTICE`.
- The repo is its own plugin marketplace. Users install with
  `claude plugin marketplace add tmathura/claude-runway`, then
  `claude plugin install runway@tmathura-runway`.
- Versions use SemVer, measured by what users see. The package, plugin and marketplace versions MUST
  match. A check script MUST enforce this. Every release MUST raise the version.
- The constitution has its own version.
- A new feature MUST start with a spec.

## Development workflow

- Each change has one GitHub issue and one branch, `<type>/<n>-<slug>`, in its own worktree. Commit
  subjects are `[#n] Imperative description`. PRs are squash-merged into `main`, and the squash
  commit holds the PR body.
- One exception, the export PR: after its own PR is merged, a ticket MAY have one more branch,
  `export/<n>-history`, and one more PR. An export PR MUST hold only files that the history
  export command wrote (`docs/development.md`, "History"). A PR that holds a hand-written change
  is not an export PR and follows every rule of this section.
- A plan's Constitution Check MUST mark each principle as met (with the planned proof), not relevant
  (with the reason), or not met. "Not met" needs the owner's approval and a line in Complexity
  Tracking.
- Test proof is checked at merge and at release, not at plan time.
- A PR is merged only when:
  - tests and CI pass;
  - the local review loop and the review loop of every bot reviewer on the PR have
    finished, or the PR says a reviewer was not available;
  - each finding is fixed, or recorded with the reason it was rejected.
- An export PR is merged without the local review loop, because it holds no
  hand-written change. Tests and CI MUST still pass, the review loop of every bot reviewer on the
  PR MUST still finish, and the PR MUST say which loop did not run and why.
- Tokens and other credentials MUST NOT appear in the repo, in a spec or bug folder, in the
  history record, in a commit message, in an issue, or in a PR. The same holds for private details: an email
  address, a phone number, a home folder path that holds a user name, a machine name, and a name or data of
  an employer, a customer or another project. Each of these texts is checked before it is committed, created
  or edited, because it is public at once, and a commit keeps it for good.
- Pushes need the owner's approval. Starting the ticket workflow counts as approval for that
  ticket's own pushes and PR, and for the pushes and the PR of its export PR. A merge needs the
  owner's answer, or a run of `workflow-auto` that the owner started without `--ask-merge`. The
  answer for a ticket's PR also covers its export PR.

## Governance

- This constitution comes before all other project rules and docs.
- To change it, open a ticket and a PR, and raise the version: MAJOR when a principle is removed or
  changes meaning, MINOR when a principle is added or grows, PATCH for wording.
- Every plan and every PR review checks the work against this constitution.

### Implementation-to-Spec Consistency (non-negotiable)

- Every session reads the feature's spec folder (`.specify/specs/NNN-<name>/`) first. While the
  feature is being built, the folder MUST describe the feature as it is being built.
- When the work departs from any file in the spec folder, in scope, approach, a decision, a count or
  the shape of a test, those files MUST be updated in the same commit as the code, before the PR is
  pushed.
- The update MUST give the date and the reason. It MUST keep the earlier decision as the rejected
  alternative.
- Each number, rule, contract shape or decision MUST be stated in one file of the folder. The other files
  link to it. A change is made in that file. A copy that is found in the change MUST be replaced by a link.
- The dated entry in `research.md` and under "Clarifications" in `spec.md` is the record, not a copy. A
  copy that a `speckit-*` skill needs is allowed, such as a field limit in a task or the test commands in
  `quickstart.md`, and MUST change with its source.
- The steps to operate the mod MUST be in `docs/operations.md`, not in a spec.
- A page built from the spec folder MUST match the folder's Markdown at each push of the branch.
- `/speckit-analyze` MUST run on the result.
- A change recorded only in a PR body or a commit message is a silent change. It is not allowed.
- Once the feature has merged, its spec folder is history. Later work does not update it.

Why: the agent trusts the spec folder at the start of each session. Each copy of a fact can go stale, and
reviews then find the copies one at a time.

**Version**: 1.8.0 | **Ratified**: 2026-11-13 | **Last Amended**: 2026-12-29
