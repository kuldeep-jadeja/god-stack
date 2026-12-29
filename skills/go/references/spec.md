<!-- Ticket rules adapted from mattpocock/skills (MIT). See THIRD_PARTY_NOTICES.md. -->

# Spec and tickets for a large task

Write one file: `plans/<YYYY-MM-DD>-<slug>.md` inside the project wiki, and link it from the wiki index. If the project has no wiki, ask the user where to save it. Create GitHub issues only if the user asks.

Everything in it comes from the interview. Don't interview again. If something is still open, settle it before you write.

## Template

```markdown
# <Feature>
Date: <YYYY-MM-DD> | Status: draft, approved, done

## Problem
<What the user can't do today, in their words>

## Outcome
<What they can do when this ships>

## Decisions
- <decision>: <reason>

## Out of scope
- <what this does not do>

## Tickets

### 1. <what works when this is done>
Blocked by: none
Test at: <the public boundary the user agreed to>
- [ ] <check that proves it>
```

## Tickets

- Each ticket is a vertical slice: it goes through every layer it needs and works on its own. "All the database work" is not a ticket.
- Each ticket fits in one fresh session.
- Put preparatory cleanup first.
- A change that touches every caller at once, such as a rename, can't be a vertical slice. Add the new form beside the old one, move the callers in batches, then delete the old form. Each step is a ticket and leaves the tests green.
- Name behaviour, not file paths. Paths go stale.

Show the user the tickets and ask whether any should be split, merged or reordered. Mark the file `approved` only when they say so. Tick each check when it passes, so a later session can see what is left.
