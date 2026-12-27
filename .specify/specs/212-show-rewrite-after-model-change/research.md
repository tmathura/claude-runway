# Research: Show the size of the rewrite after a model change

Decisions for #212. The plan comparison is in the issue.

## §1 A changed model and a cache past its life (2026-12-27)

**Decision**: the model change shows, as before. It is the reason for the rewrite that the person just made, and it holds
with a warm cache and with a cold one. The size is the same in both states, so no figure is lost.

**Rejected**: the cold state first. It says better that going back does not help any more. But it turns the part red for
the same cost, and it changes behaviour that the issue does not name as wrong. A person who goes back to the model before
sees `cache cold` at once, before a message costs anything.

**Accepted**: the longer text can cost the part its place in a narrow row where other parts warn too, or in a band
with less room than the text. The text of the cold state has the same limit. A fall back to the short text would need a
new rule in the layout, and the other parts have none.

## §2 One text for both states (2026-12-27)

**Decision**: the size text is built once, above the two states, and both use it. The check for a count above zero is the
one of the cold state.

**Rejected**: a function of its own. Both states are in the same function, so a constant is shorter.
