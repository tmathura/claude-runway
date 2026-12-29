# Bug Assessment: With the wisp on, the band does not show on an old Claude Code

- **Slug**: 255-show-wisp-band-old-version
- **Created**: 2026-12-29
- **Source**: pasted text (GitHub issue #255, "Show the band with the wisp on Claude Code 2.1.323")
- **Verdict**: valid
- **Severity**: medium

## Report (verbatim or summarized)

The docs say that the mod works with Claude Code 2.1.323 or later. With the option `Wisp` on, the band does not show at
all on 2.1.323 while the wisp has room. That version refuses the prop `mono` on a `Box`: `Box prop "mono" is not
allowed`. With the wisp off, the band works.

A comment on the issue adds: that version also refuses a button that holds a `Box`. The code of the button has its own
`try`, so the wisp then stays without the mouse. The docs must say so, and the hooks tests of the mouse need a way to be
left out there.

## Symptom

With the wisp on and room for it, Claude Code 2.1.323 to 2.1.330 draws nothing for the band. Expected: the band shows
its text and the wisp on each version that the docs name, or the docs say which version the wisp needs.

## Reproduction

1. Get Claude Code 2.1.323.
2. Run `claude plugin test plugins/runway` with it on version 1.1.0 of the mod.
3. Each test that draws the band with the wisp fails with `Box prop "mono" is not allowed`.

Measured on 2026-12-29 with a small mod that draws one thing at a time, in `claude plugin test` on Windows:

| Claude Code | `Box` with `mono` | `Button` that holds a `Box` |
| --- | --- | --- |
| 2.1.323, 2.1.325, 2.1.329, 2.1.330 | refused | refused |
| 2.1.331 to 2.1.336 | drawn | refused |
| 2.1.337, 2.1.341 | drawn | drawn |

So `mono` works from **2.1.331**, and the button from **2.1.337**. Each version gave the same answer for the
surfaces `terminal`, `desktop` and `vscode` of the test tool. No real session on these surfaces was tried.

The two are refused at different moments:

- `Button(...)` throws at the call. The `try` around it catches this.
- `Box({ mono: true })` does not throw. Claude Code refuses the whole tree after the hook has returned it. So no `try` in
  the mod can catch it.

A copy of 1.1.0 without `mono` gives 351 pass and 66 fail on 2.1.323 and on 2.1.336. The failures are the tests that need the
button, one race test that counts the hidden boxes of the button, and the line `the file ran to its end`, which reports
presses of the missing button.

## Suspected Code Paths

- `plugins/runway/hooks/runway.ts:488`: the root `Box` of the band with the wisp always has `mono: true`.
- `plugins/runway/hooks/runway.ts:479` to `:487`: the `try` around the button. It works as it should.
- `plugins/runway/tests/runway.test.ts:2785`: `linesOf` knows the band with the wisp by its prop `mono`.
- `plugins/runway/tests/runway.test.ts:3403`: the race test counts the hidden boxes of the button.

## Root Cause Hypothesis

The band asks for `mono` without a look at the version of Claude Code. The prop on a `Box` came with 2.1.331. An older
version refuses the tree and draws nothing. Confidence: high. The table above shows it, and the type files of 2.1.325 and
2.1.341 agree with it.

## Proposed Remediation

**Preferred** (the owner decided this in chat on 2026-12-29): the code stays as it is, and the docs say which version the
wisp needs.

- The mod without the wisp: 2.1.323 or later, as before.
- The wisp: 2.1.331 or later. On an older version `Wisp` stays off.
- The mouse of the wisp: 2.1.337 or later.
- `docs/operations.md`, "The band does not show", gets this case.

**Alternatives**, not chosen by the owner:

- Read the version of Claude Code with `$.session.version()`, and use `mono` only from 2.1.331 on, never in the terminal. It is
  exact. But Principle I of the constitution lists what the mod may read, and the version is not on that list. A ticket of
  its own would have to change the principle first (found by Codex in plan review round 1).
- Take the button as the sign: use `mono` only where a button with a drawing is accepted. It reads nothing new. But on
  2.1.331 to 2.1.336 the wisp could be out of shape in the desktop app and in VS Code.
- Catch the refusal and draw again without `mono`. It cannot work, because the refusal comes after the hook has ended.
- Take `mono` out everywhere. The wisp would lose its shape in the desktop app and in VS Code.

**Files to change**:

- `README.md`, `docs/configuration.md`, `docs/operations.md`, `docs/architecture.md`, `plugins/runway/README.md`
- `plugins/runway/CHANGELOG.md`, and the version files through `npm run bump-version -- 1.1.1`

**Tests to add or update**:

- None. The seven checks run on Claude Code 2.1.358. No code changes, so no test can fail before the change. The table under "Reproduction" is the proof of the version
  numbers in the docs.

## Risks & Considerations

- A person on 2.1.323 to 2.1.330 who turns the wisp on still gets no band. They find the reason only in the docs.
- The hooks tests that draw the wisp still fail on those versions, and the tests of the mouse on 2.1.331 to 2.1.336.
- Release: patch, 1.1.1, because the README and the changelog of the mod change. The code of the mod does not change.

## Open Questions

- None.

## Constitution Check

| Principle | State | Proof |
| --- | --- | --- |
| I. Watch only | met | No code changes. The mod reads nothing new. |
| II. A missing reading never breaks the band | met | "The supported Claude Code versions MUST be documented": the docs now name them for the wisp and the mouse too. |
| III. Small, own code, no dependencies | not relevant | No code. |
| IV. Every surface, every system | not relevant | The band does not change. |
| V. Tested, including failure paths | met | All tests must still pass on the present Claude Code (2.1.358). On 2.1.323 to 2.1.336 some hooks tests fail, before and after this change. The version numbers were measured. |
| Versioning | met | Patch release 1.1.1 with its `CHANGELOG.md` entry; `npm run check-version` must pass. |

Mode: bug triage
