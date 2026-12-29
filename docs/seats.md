# Seats and overlaps

Two questions, two answers. **God Stack** decides which phase you are in and who owns it. **opus-hub-routing** decides which model does the work inside that phase.

| Phase | Owner | Who does the work |
| :-- | :-- | :-- |
| Recall | Wiki, plus the handoff | Main thread; `research-scout` for wide lookups |
| Plan | Matt Pocock's skills | Main thread; `research-scout` finds facts |
| Build | pstack principles | Main thread for hard work, `sonnet-builder` for big, clear slices |
| Review | gstack | `opus-reviewer` per batch, gstack before a PR, a fresh agent in the browser |
| Remember | Wiki, plus the handoff | Main thread |

## Three kinds of memory

| | Holds | Lives in | Lasts |
| :-- | :-- | :-- | :-- |
| Handoff | Where this work stopped | `knowledge/handoffs/`, outside git | Loaded for 14 days |
| Wiki | Why the project is the way it is | `knowledge/wiki/`, committed or local | Until superseded |
| Claude's memory | How you like to work | Claude Code's memory folder | Until changed |

[samepage](https://github.com/kuldeep-jadeja/samepage) syncs handoffs and Claude's memory between machines. It does not sync the wiki, which travels with the repo when you commit it.

## Overlaps, and who wins

Read from each project's source on 2026-12-29. These tools change often, so check again after an update.

| Overlap | Rule |
| :-- | :-- |
| Pocock's `implement` and `implement-spec` commit code and start their own review | Not used. Build and Review stay separate. |
| pstack's `poteto-mode`, `swarm` and `arena` start their own agents with their own models | Not used inside the flow. Only the principles are. |
| Pocock's `grill-with-docs` writes ADRs and a glossary | Use `grilling`. Decisions go in the wiki. |
| `handoff` exists in Pocock's skills too | Use the handoff plugin. It loads itself. |
| `tdd` exists in both Pocock's skills and pstack | Use Pocock's. pstack's covers only bug fixes. |
| `unslop` in pstack edits prose | It is not a UI audit. |
| gstack's review fixes bugs it can prove | `opus-reviewer` checks those edits. |

## What the original plan expected and is no longer there

- **gstack's browser QA.** `/qa`, `/qa-only` and `/design-review` were removed. [gstack's own tests](https://github.com/garrytan/gstack/blob/main/docs/cut-skills.md) found `/qa` tied with a plain request at about twice the cost, and `/design-review` lost to one. God Stack uses a fresh agent with browser tools instead.
- **"PRD" and "issues".** Pocock's skills now call these `to-spec` and `to-tickets`.
- **Automatic pstack rules.** Every pstack skill except its setup is closed to automatic use, so installing it changes nothing until a skill is opened. `/god-stack:go` opens the ones it needs.

gstack also reports that its `/review` has shown no clear benefit over plainly asking the same model for a review. Try a few pull requests with and without it, and drop it if it doesn't find more.
