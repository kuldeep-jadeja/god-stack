# Seats and overlaps

Two questions, two answers. **God Stack** decides which phase you are in and who owns it. **opus-hub-routing** decides which model does the work inside that phase.

| Phase | Owner | Who does the work |
| :-- | :-- | :-- |
| Recall | Wiki, plus the handoff | Main thread; `research-scout` for wide lookups |
| Plan | Matt Pocock's interview method | Main thread; `research-scout` finds facts |
| Build | pstack principles | Main thread for hard work, `sonnet-builder` for big, clear slices |
| Review | Whoever did not build it | `opus-reviewer` per batch, a fresh agent in the browser, gstack before a PR if installed |
| Remember | Wiki, plus the handoff | Main thread |

## Three kinds of memory

| | Holds | Lives in | Lasts |
| :-- | :-- | :-- | :-- |
| Handoff | Where this work stopped | `knowledge/handoffs/`, outside git | Loaded for 14 days |
| Wiki | Why the project is the way it is | `knowledge/wiki/`, committed or local | Until superseded |
| Claude's memory | How you like to work | Claude Code's memory folder | Until changed |

[samepage](https://github.com/kuldeep-jadeja/samepage) syncs handoffs and Claude's memory between machines. It does not sync the wiki, which travels with the repo when you commit it.

## What is built in, and what was left out

Checked against each project's source on 2026-12-29.

| Source | Built in | Left out, and why |
| :-- | :-- | :-- |
| [mattpocock/skills](https://github.com/mattpocock/skills) | The interview, the test-first rules, and a shorter version of the ticket rules | `implement` and `implement-spec` start their own review. `grill-with-docs` keeps decisions in a second place. `handoff` overlaps with the handoff plugin. |
| [pstack](https://github.com/cursor/plugins/tree/main/pstack) | Four principles | `poteto-mode`, `swarm` and `arena` start their own agents with their own models. |
| [LLM Wiki](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f) | The idea, as `/god-stack:wiki` | A store of raw sources. The repo is the source. |
| [gstack](https://github.com/garrytan/gstack) | Nothing | Its skills depend on its own scripts. Optional. |

The built-in files are copies. They don't update when their sources do. [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md) lists the exact versions and changes.

## Is gstack worth adding?

gstack removed its browser QA (`/qa`, `/qa-only`) and `/design-review` after [its own tests](https://github.com/garrytan/gstack/blob/main/docs/cut-skills.md): `/qa` tied with a plain request at about twice the cost, and `/design-review` lost to one. It also reports no clear benefit yet from `/review` over plainly asking the same model for a review. Try a few pull requests with and without it, and drop it if it doesn't find more. If its review edits code, `opus-reviewer` checks those edits.
