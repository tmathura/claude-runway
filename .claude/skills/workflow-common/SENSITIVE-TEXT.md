# workflow: sensitive text

**Sensitive text.** The repo is public and git keeps each commit for good. So no secret and no
private detail may reach a commit or GitHub: not in a raw copy, an entry, a decision record, a built
page, a commit message, an issue, a comment or a PR. What counts as a secret and as a private detail is in the
constitution and in "History" in `docs/development.md`.

- **Two checks, before each commit and each outgoing text** (below). The pattern check:
  `npm run history -- scan <file>...` (exit 1 on a find; it prints the kind, the file and the
  line, never the value). Add `--terms "$WT_ROOT/history-terms.txt"` when that file exists. And a
  read of the text, because a plain password matches no pattern. `npm run history -- check` runs
  the pattern check on all of `docs/history/` and `docs/decisions/`, and `npm test` runs `check`.
- **Never print a found value:** not in chat, a commit message, a PR, an issue or a log. Say
  only its kind and where it is.
- **In an export,** the command checks the text before it writes. A private detail is replaced
  by `[removed: <kind>]` and the export goes on. A secret that is not acknowledged stops the
  export with exit 4, before any history file is written, because it is already public on
  GitHub: removing the text does not make it safe. A find in a kept copy (an item that GitHub
  no longer has) is handled the same way; its place is the file, and its secret is public in
  the history of `main`. A draft release is not public. Its text is checked but never copied: a
  secret in it is a new find like any other, but it does not stop the export. Tell the owner to take
  it out before the release is published.
- **`--finds`** names a file outside the repo. The command writes there each find that is new:
  its kind, its place on GitHub and the SHA-256 of its value, never the value.
- **Tell the owner about every new find,** with its kind and exact place, in chat. The PR and
  the issue get only the count by kind and the words "reported to the owner", because the place
  would point to a value that may still work. Do not edit or delete the issue, PR or comment that
  holds a find; the owner decides that.
- **`$WT_ROOT/history-acknowledged.json`** is the list of the finds that the owner was told
  about (the same form as the `--finds` file; git ignores the folder). After you told the owner,
  add the new finds of a private detail to it. Add a secret only after the owner answered that
  it is revoked. A find is acknowledged only when its kind, its place and its SHA-256 are all in
  the list, so a new value in the same place is a new find.
- **On exit 4:** copy the `--finds` file to `$WT_ROOT/history-finds-<n>.json`, add a `public secret (exit 4)`
  entry that names this copy to the hold file (below), stop, and tell the owner at once, in chat and with a
  notification if the session can send one. Post nothing about it on GitHub. For the export step of a merged
  ticket: remove the export worktree and branch ("A failed export" in `EXPORT-RECOVERY.md`), the ticket stays
  done, and `workflow-auto` stops the run early. Go on only after the owner answers.
- **`$WT_ROOT/history-terms.txt`** is a list of private words on this machine, one on each line:
  a user name, a machine name, an employer, a customer, another project. The repo cannot hold
  this list. The export replaces each word with `[removed: private term]`, and `scan` and `check`
  find it. Add a word that only a read found, so that a later export cannot bring it back. A
  machine without the list copies the word again, so say in the report that the lasting fix is
  an edit of the text on GitHub, which is the owner's step.

**Each outgoing text.** Do the two checks on each text that goes to GitHub or into a commit message, just
before the command that writes it, and again before each later edit. Check the exact text, in a file (write a
title to a file too):

| Text | Pattern check |
| --- | --- |
| The message of a commit; the title and the body of a PR | `npm run history -- scan --merge-message <file>...` |
| The title and the body of an issue; a comment; a reply in a review thread; the run table and the notes of a release | `npm run history -- scan <file>...` |

`--merge-message` also finds the words that make GitHub skip the CI run of a commit. The title and the body
of a PR become the squash commit on `main`. Take such a word out, or write it in another way.

Write the text only after the scan ended with exit 0 and the read found nothing. Exit 1 is a find. Exit 2
means that the check did not run to its end. Both stop the write. After each change of the text, do both
checks again. A secret in a text that is on GitHub already is public: add it to the hold file, stop, and tell
the owner at once. Do not do this for a secret that the owner answered is revoked. A text that a skill gives
word for word, such as `workflow-auto: made draft`, needs no check.

**The hold file.** While `$WT_ROOT/history-hold.md` exists, a secret is public on GitHub, or push
protection refused a push. Start no ticket, go on with none, make no ticket branch, and push
or merge no export. Report the hold and stop.
Each entry of the file gives the case (`public secret`, `public secret (exit 4)` or `refused push`), the date
and the kind of the secret, and for a refused push the branch. It never gives the value or the place. Tell the
owner the case, also where another file calls it a public secret. Add a new entry below the ones that are
there, and never replace the file. The owner deletes it when each entry is solved: a public secret is revoked
and its text is gone from GitHub; with `exit 4`, it is revoked, and a session that got this answer has added
the finds of the copy to `history-acknowledged.json`; a refused push has no secret in its commits any more, or
its branch is deleted, and one of an export branch also meets the rule for a public secret.

**Push protection.** When GitHub refuses a push because it found a secret in it, first add an entry to
`$WT_ROOT/history-hold.md` (above), so that no later session pushes the same commits. Then stop. Never push
again, also not after a fix, and never bypass the block. Tell the owner the kind and the place, never the
value. The owner decides how the secret leaves the commits. In an export, the secret is in text that was
copied from GitHub, so it is public already: say that too.

**The prompt of a reviewer.** Never put a session transcript or a memory file in it.
