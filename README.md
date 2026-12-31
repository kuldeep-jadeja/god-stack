<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/banner-dark.svg">
  <img alt="God Stack, a Claude Code workflow plugin. A stone column of five drums: Recall, Plan, Build, Review, Remember. The Review drum stands out in blue." src="assets/banner-light.svg" width="100%">
</picture>

<h1 align="center">God Stack: a Claude Code workflow plugin</h1>

<p align="center">
  Claude Code interviews you before it writes code, has the result checked by a reviewer that didn't write it,<br>
  and keeps a project wiki so the next session knows why.
</p>

<p align="center">
  <a href="https://god-stack.kuldeep-jadeja.workers.dev"><b>god-stack.kuldeep-jadeja.workers.dev</b></a>
</p>

<p align="center">
  <a href="#install"><img alt="Claude Code plugin" src="https://img.shields.io/badge/Claude_Code-plugin-1C4FC4?style=flat-square"></a>
  <a href="LICENSE"><img alt="MIT licence" src="https://img.shields.io/badge/licence-MIT-13201F?style=flat-square"></a>
  <a href="#what-it-runs"><img alt="No network calls" src="https://img.shields.io/badge/network_calls-none-13201F?style=flat-square"></a>
</p>

<p align="center">
  <a href="#install">Install</a> &nbsp;&nbsp; <a href="#see-it-work">See it work</a> &nbsp;&nbsp; <a href="#the-five-phases">The five phases</a> &nbsp;&nbsp; <a href="#commands">Commands</a> &nbsp;&nbsp; <a href="#questions">Questions</a>
</p>

## Why

Claude Code is quick to write code. Left alone, it also tends to:

- **Guess** what you meant, and build the wrong thing well.
- **Approve its own work**, in the same conversation that wrote the bug.
- **Forget.** Next week it suggests the idea you rejected last week.

God Stack gives each of those problems one owner and a fixed place in the work.

## Install

In Claude Code:

```
/plugin marketplace add kuldeep-jadeja/god-stack
/plugin install god-stack@god-stack
```

Restart Claude Code, open a project, and start:

```
/god-stack:wiki init
/god-stack:go Add CSV export for orders
```

It needs Python 3 on your PATH. Everything else is [optional](docs/install.md).

## See it work

Both examples are real output from small test projects, shortened. The bug was planted.

**It remembers.** The wiki held one old lesson: *pages count from 1*. Asked for a new label function, Claude found that the existing code broke that rule:

```
> /god-stack:go Add a function that returns the row range label for a page, like '21-40'

Found bug: src/page.js:1 has page * size. Wiki lesson pages-from-1 (2026-12-01)
says pages start at 1, so offset must be (page - 1) * size.
Now page 1 skips the first page of orders.
```

**It asks before it builds.** Every question comes with a recommended answer, so you can reply "yes to all":

```
> /god-stack:go Add order export for customers

Recall: export is CSV only. PDF rejected 2026-12-01 because customers paste
into Excel. Not reopening.

Q1 - Who runs export: customer downloads only their own orders?
     Yes, own orders only.
Q4 - Rows: one row per order, not one per line item?
     Yes, one per order.

No product code until you approve the plan.
```

## The five phases

| Phase | What happens | The rule |
| :-- | :-- | :-- |
| **Recall** | Reads the project wiki and your last handoff | Don't ask what was already decided |
| **Plan** | Interviews you, then cuts the work into slices that each run on their own | No product code until you approve |
| **Build** | One slice at a time, test first where a test is cheap | Smallest change that works; fix the cause, not the symptom |
| **Review** | A separate agent reviews the code, and another uses the app in a browser if it has screens | The builder never approves its own work |
| **Remember** | Writes decisions and lessons to the wiki | Record why, not what the code already says |

It sizes the task first. A one-line fix skips the ceremony. A large feature gets a written spec with tickets, and you can stop, clear the session, and continue later.

## Commands

| Command | What it does |
| :-- | :-- |
| `/god-stack:go <task>` | Takes a task through the five phases |
| `/god-stack:go continue <task>` | Picks up a task after `/clear` or a restart |
| `/god-stack:wiki init` | Starts the project wiki in `knowledge/wiki/` |
| `/god-stack:wiki update` | Records decisions and lessons |
| `/god-stack:wiki ask <question>` | Answers from the wiki |
| `/god-stack:wiki lint` | Finds stale, contradictory or unlinked pages |
| `/god-stack:doctor` | Shows whether the wiki and the optional tools are ready |

## Works well with

- **[opus-hub-routing](https://github.com/kuldeep-jadeja/opus-hub-routing)** picks the model for each piece of work: Opus thinks, Sonnet builds, Haiku looks things up.
- **[handoff](https://github.com/kuldeep-jadeja/claude-handoff-plugin)** saves where you stopped and loads it in the next session.
- **[gstack](https://github.com/garrytan/gstack)** adds a second review before a pull request.

All are optional. [Who owns what, and what was left out](docs/seats.md).

## Questions

<details>
<summary><b>How do I stop Claude Code from forgetting my project between sessions?</b></summary>

Run `/god-stack:wiki init` once. Claude keeps short Markdown pages on decisions, architecture and lessons in `knowledge/wiki/`, and each new session is told to read the index before planning. The pages are plain files, so you can read, edit and commit them. If the repo belongs to a client or employer, choose "local only" and git ignores them.
</details>

<details>
<summary><b>How is the wiki different from CLAUDE.md?</b></summary>

`CLAUDE.md` loads in full in every session, so it should stay short and hold instructions. The wiki holds history: what was decided, what was rejected, what broke. Claude reads its index, then only the pages the task touches.
</details>

<details>
<summary><b>Does it use a lot of context or tokens?</b></summary>

About 200 tokens per session, plus about 120 in a project with a wiki. A full run loads roughly 5,000 tokens of instructions, a piece at a time. The interview and the separate review do use more tokens than asking Claude to just write the code. These are estimates.
</details>

<details>
<summary><b>Do I have to use all five phases every time?</b></summary>

No. Small, obvious edits are built, checked and done. You can also overrule the size it picks.
</details>

<details>
<summary><b>Does it work outside Claude Code?</b></summary>

It is built and tested for Claude Code only. The skills are Markdown, but the plugin format, hook and commands are Claude Code's.
</details>

<details>
<summary><b>Is it proven to write better code?</b></summary>

Not yet. The examples above are single runs on small projects, not a benchmark. If you compare it with plain Claude Code, please [open an issue](https://github.com/kuldeep-jadeja/god-stack/issues) with what you found, including when it lost.
</details>

## What it runs

One Python script, standard library only. When a session starts, it looks for `knowledge/wiki/index.md` and adds a short rule if it finds one. `doctor` reads your Claude Code plugin list and settings. The script makes no network calls and writes no files.

```bash
python3 -m unittest discover -s tests
claude plugin validate --strict .
```

## Credits

The interview, test-first and ticket rules are adapted from [mattpocock/skills](https://github.com/mattpocock/skills), and the build principles from [pstack](https://github.com/cursor/plugins/tree/main/pstack) by Lauren Tan. Both are MIT licensed; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). The wiki follows Andrej Karpathy's [LLM Wiki](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f) idea. This project is not affiliated with any of them.

[MIT licence](LICENSE). If God Stack catches a bug for you, a star helps other people find it.
