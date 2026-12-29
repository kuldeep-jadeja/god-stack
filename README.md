# God Stack

One workflow for Claude Code, built from the best parts of three good sources. Each phase has one owner, so nothing plans, reviews or remembers twice.

```mermaid
flowchart LR
    A[Recall<br/>project wiki] --> B[Plan<br/>interview, then slices]
    B --> C[Build<br/>smallest change that works]
    C --> D[Review<br/>fresh eyes]
    D -- findings --> C
    D --> E[Remember<br/>project wiki]
    E -. next task .-> A
```

Whoever writes the code never approves it.

## Install

```
/plugin marketplace add kuldeep-jadeja/god-stack
/plugin install god-stack@god-stack
```

Restart Claude Code, open a project, and run `/god-stack:wiki init`. [docs/install.md](docs/install.md) lists optional extras.

Needs Python 3 on your PATH.

## Use

| Command | What it does |
| :-- | :-- |
| `/god-stack:go <task>` | Takes a task through all five phases. Small edits skip most of them. |
| `/god-stack:wiki init` | Starts the project wiki in `knowledge/wiki/` |
| `/god-stack:wiki update` | Records decisions and lessons after shipping |
| `/god-stack:wiki ask <question>` | Answers from the wiki |
| `/god-stack:wiki lint` | Finds stale, contradictory or unlinked pages |
| `/god-stack:doctor` | Shows whether the wiki and the optional tools are ready |

In a project with a wiki, a short rule is added when a session starts. In every other project that hook prints nothing.

## Works with

- [opus-hub-routing](https://github.com/kuldeep-jadeja/opus-hub-routing) picks the model for each piece of work. God Stack picks the phase.
- [handoff](https://github.com/kuldeep-jadeja/claude-handoff-plugin) keeps where you stopped. The wiki keeps what you learned.

- [gstack](https://github.com/garrytan/gstack) adds a second review before a pull request.

All are optional. [docs/seats.md](docs/seats.md) explains who owns what, and what was left out.

## What it runs

One Python script, standard library only. The session hook looks for `knowledge/wiki/index.md`; `doctor` reads your Claude Code plugin list and settings. The script makes no network calls and writes no files.

```bash
python3 -m unittest discover -s tests
claude plugin validate --strict .
```

## Credits

The interview, test-first and ticket rules are adapted from [mattpocock/skills](https://github.com/mattpocock/skills), and the build principles from [pstack](https://github.com/cursor/plugins/tree/main/pstack) by Lauren Tan. Both are MIT licensed; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). The wiki follows Andrej Karpathy's [LLM Wiki](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f) idea. This project is not affiliated with any of them.

MIT licensed.
