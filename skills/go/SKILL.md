---
name: go
description: Run one task through the God Stack workflow - Recall, Plan, Build, Review, Remember - with one owner per phase.
argument-hint: "<task>"
disable-model-invocation: true
---

# God Stack

Task: $ARGUMENTS

Take the task through five phases in order. Each phase has one owner. If the task is empty, ask for it.

## Size it first

Say which size you picked and why, in one line. The user can overrule it.

- **Small** (one obvious edit, easy to undo): build it, check it, stop. Add to the wiki only if you learned something durable.
- **Normal** (a feature, or a bug with a known area): all five phases, one or a few slices.
- **Large** (many slices, or hard to undo): all five phases, with a spec and tickets. Save a handoff between slices.

Changes to payments, login, permissions or stored data are never small.

If the task starts with "continue", read the handoff and pick up at the phase and slice it names.

## 1. Recall (owner: the wiki)

1. Read `knowledge/wiki/index.md` at the repo root (the session rule gives its full path), then only the pages this task touches. No wiki: offer `/god-stack:wiki init` and go on without it.
2. Read `knowledge/handoffs/CURRENT.md` if it covers this task. It says where work stopped. The wiki says what is true. If they disagree on a project fact, check the code.
3. Tell the user what past decisions or failures affect this task, in a few lines.

## 2. Plan (owner: Matt Pocock's skills)

1. Call the Skill tool with `mattpocock-skills:grilling`. Interview until no decision is open. Look up facts yourself and ask the user only for decisions. Don't ask again about anything the wiki already settles.
2. Normal: write the agreed plan as a short list of vertical slices. Each one works end to end and has a check that proves it. Agree with the user where each slice will be tested, because a builder subagent can't ask later.
3. Large: ask the user to type `/mattpocock-skills:to-spec`, then `/mattpocock-skills:to-tickets`. Only the user can start those two.
4. Write no product code until the user approves the plan.

Use `grilling`, not `grill-with-docs`, which writes decisions to a second place (`docs/adr/` and `GLOSSARY.md`). If the project already keeps ADRs, keep using them and link to them from the wiki.

## 3. Build (owner: pstack)

pstack's skills are closed to the Skill tool, so read the files. Run `python3 -I "${CLAUDE_PLUGIN_ROOT}/scripts/god_stack.py" doctor` (`python` if there is no `python3`) to get pstack's folder, then read these under `skills/`:

- `principle-laziness-protocol/SKILL.md`: smallest change that works
- `principle-fix-root-causes/SKILL.md`: for bugs
- `principle-subtract-before-you-add/SKILL.md`: remove before adding
- `principle-prove-it-works/SKILL.md`: check the real thing

Then, one slice at a time:

- Write the test first when the slice has a clear, cheap place to test (`mattpocock-skills:tdd`).
- If opus-hub-routing is active, its rule decides who builds. A subagent does not see this skill, so its brief must hold the slice, its check, the test locations the user already confirmed, and the full paths of the pstack files above.
- For UI work, follow the UI skill order in the user's `CLAUDE.md`, if there is one.

Don't run `mattpocock-skills:implement`, `mattpocock-skills:implement-spec`, `pstack:poteto-mode`, `pstack:swarm` or `pstack:arena` inside this flow. Each one brings its own subagents, models or review, and works around the owners here.

## 4. Review (owner: gstack)

The thread or agent that wrote the code never approves it.

1. **Each batch:** when its slices are done, run `opus-hub-routing:opus-reviewer` once over all the changes. Without that plugin, use a fresh subagent that did not write the code.
2. **Before a pull request:** run gstack's review skill (`/gstack-review`, or `/review` if installed without the prefix). It can edit code. If it does, have the reviewer from step 1 check those edits only.
3. **Anything with a screen:** have a fresh `general-purpose` subagent with `model: "opus"` and browser tools use the app as a user would, at desktop and phone width. It reports what it saw, with screenshots, and fixes nothing. `opus-reviewer` has no browser tools, so it can't do this. If the session has no browser tools, tell the user the screens were not checked. Reading the code doesn't count.
4. Send findings back to Build, then recheck only what changed. After two rounds that still fail, stop and ask the user.
5. **Pull request:** do Remember first if the wiki is committed, so its pages ship in the same pull request. Then, when the user wants the pull request, ask them to type `/gstack-ship`. Without gstack, open it with the project's usual tool. The description says what was checked, with test output and screenshots, and what was not checked.

If gstack is missing, do steps 1 and 3 and say that its review was skipped.

## 5. Remember (owner: the wiki)

1. Call the Skill tool with `god-stack:wiki` and `update`. Record decisions with their reasons, and what broke and why.
2. If the wiki is committed, its pages belong in the same commit or pull request as the change.
3. If work remains, save a handoff (`handoff:handoff`). Its first next step is: type `/god-stack:go continue <task>`, with the phase and slice to resume. This skill is not in context after `/clear`.

## When two tools disagree

The user decides first. After that:

- Scope and slices: the plan the user approved.
- Style and structure: pstack.
- Whether it ships: the reviewer. A bug with a concrete failing case beats any style rule.
- Project history: the wiki. What the code does now: the code. Fix the wiki if it is wrong.
