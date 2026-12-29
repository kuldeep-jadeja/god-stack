---
name: wiki
description: Create, update, query or check the project wiki in knowledge/wiki/, the durable record of decisions, architecture and lessons. Use after shipping a change, when the user says "update the wiki", "remember this for the project" or "what did we decide about X", or to set up or health-check the wiki.
argument-hint: "init | update | ask <question> | lint"
---

# Project wiki

Based on Andrej Karpathy's LLM Wiki pattern: the agent writes and maintains a small set of linked Markdown pages, and the user reads them. Here the raw sources are the repo itself: code, commits, pull requests and specs.

Request: $ARGUMENTS

If the request is empty, use `update` when `knowledge/wiki/index.md` exists and `init` when it does not.

## Where it lives

Always at the repo root, never in the folder the session happens to start in. If the session rule names a wiki path, use that one. Otherwise:

- Committed wiki: `knowledge/wiki/` under `git rev-parse --show-toplevel`.
- Local-only wiki: `knowledge/wiki/` in the main checkout, which is the parent of `git rev-parse --path-format=absolute --git-common-dir`. In a git worktree this is a different folder, and a local wiki written to the worktree is lost with it.

## Layout

```
knowledge/wiki/
├── index.md          every page, one line each, grouped by type
├── log.md            append-only: ## [YYYY-MM-DD] type | title
├── architecture.md   how the parts fit together, and why
├── decisions/        one page per decision
└── lessons/          one page per thing that broke or surprised us
```

Create a page or folder only when there is something to put in it.

## What belongs here

Write down what the code can't tell the next session: why a choice was made, what was rejected, what broke and its cause, limits set from outside.

Leave out:

- What the code, tests or git history already say. Link to the file or commit instead.
- Work in progress. That is a handoff: it is temporary, and the wiki is not.
- The user's personal preferences. Those go in Claude's own memory.
- Secrets. Name the environment variable, never the value.

Each decision or lesson page is short: what, why, what was rejected or what broke, the date, and a commit, pull request or file that backs it up. If you are inferring, say so.

## init

1. If a wiki already exists, stop and suggest `lint`.
2. Ask one question: should the wiki be **committed**, so it travels with the repo and everyone with access can read it, or **local only**? Recommend local only when the repo belongs to an employer or client who hasn't agreed to it.
3. Local only: add `/knowledge/wiki/` to the file that `git rev-parse --git-path info/exclude` prints. After you write the pages, run `git check-ignore` on `index.md` from the checkout that holds it. If git doesn't ignore it, fix that before you go on. A local wiki won't reach the user's other machines, so say so.
4. Read the README, the manifest files, any ADRs and the recent git log. Write `index.md`, `log.md` and `architecture.md`. Record only decisions you can back up. Link existing ADRs instead of copying them.
5. Show the user the index and ask what is wrong or missing.

## update

1. Look at what changed (`git log`, `git diff`, this conversation) and pick out only what is durable. Often that is nothing or one page. If nothing qualifies, say so and write nothing.
2. Read the index. Edit the page that already covers the topic before you create a new one.
3. When a new decision replaces an old one, mark the old page `Superseded by [title](page.md)` and keep it.
4. Update `index.md` and append one entry to `log.md`.
5. Tell the user which pages changed. Commit only if they ask.

## ask

Read the index, open the pages that matter, and answer with links to them. If the wiki doesn't cover it, say so before you answer from the code.

## lint

Check for contradictions between pages, claims the code no longer supports, pages missing from the index, broken links, and secrets. List what you found, then fix what the user approves.
