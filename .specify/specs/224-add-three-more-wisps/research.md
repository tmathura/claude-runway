# Research: Add three more wisps and let the person pick one

Decisions for #224. The plan comparison is in the issue.

## §1 What is different in each element (2026-12-27)

**Decision**: one function makes the calm poses of an element from its two colours and its tip. The rows below the tip
are shared, so the size and the eyes cannot differ. The scenes in `acts.ts` take the poses of the element where they
show the calm wisp, its small flames or its dots.

The drawings with a colour of a state (yellow, red, costly prompt, asleep, ember) stay as they are, for all four. Their
top is the sign of the state: a tip that leans, three flames or a flat head. An own tip for each element would hide it.

**Rejected**: all drawings four times. They could then differ by mistake.

## §2 The three tips (2026-12-27)

These are the two top rows. `A` is the body and `B` the light part. The middle, then the two poses in
which the tip moves:

```text
fire    ...AA....AA...   ..AA....AA....   ....AA....AA..
        ...AAA..AAA...   ...AAA..AAA...   ...AAA..AAA...

earth   ......A.BBBB..   ..BBBB.A......   ......ABBBB...
        ......AAAA....   ....AAAA......   ......AAAA....

air     ...AAAAA......   ..AAAAA.......   ....AAAAA.....
        ...A..AAAA....   ...A..AAAA....   ...A..AAAA....
```

- The tips of fire stand apart, so that they do not look like the three flames of the red wisp and of a costly prompt.
- The leaf of earth is on a stalk and has the light colour. One dot to either side would need two colours and an empty
  dot in one cell. So the leaf turns to the left in the first of the two poses, and comes close to the stalk in the
  second. The leaf close to the stalk is not the middle pose, because the stalk is hard to see there.
- The curl of air goes to the left. The tip of the yellow wisp leans to the right.

**Rejected**: a leaf of three dots with no stalk (first draft). Without colour, it differs from the water wisp by two
dots only.

## §3 The value of the option (2026-12-27)

**Decision**: a function in `wisp.ts` gives the poses for a value, and nothing for a value that is not in the table. It
asks only for the own names of the table, so a word such as `constructor` gives nothing.

**Rejected**: a warning for a wrong value. `/config` offers only the list, and #222 has no warning either.
