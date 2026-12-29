# God Stack

One workflow for Claude Code over four good tools, with one owner per phase so they don't all plan, review and remember at once.

```mermaid
flowchart LR
    A[Recall<br/>project wiki] --> B[Plan<br/>Matt Pocock's skills]
    B --> C[Build<br/>pstack principles]
    C --> D[Review<br/>gstack + fresh eyes]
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

Restart Claude Code, then run `/god-stack:doctor` to see which tools you still need. God Stack doesn't copy or install them for you. [docs/install.md](docs/install.md) adds them one at a time.

Needs Python 3 on your PATH.

## Use

| Command | What it does |
| :-- | :-- |
| `/god-stack:go <task>` | Takes a task through all five phases. Small edits skip most of them. |
| `/god-stack:wiki init` | Starts the project wiki in `knowledge/wiki/` |
| `/god-stack:wiki update` | Records decisions and lessons after shipping |
| `/god-stack:wiki ask <question>` | Answers from the wiki |
| `/god-stack:wiki lint` | Finds stale, contradictory or unlinked pages |
| `/god-stack:doctor` | Shows what is installed, what is not, and how to fix it |

In a project with a wiki, a short rule is added when a session starts. In every other project that hook prints nothing.

## Works with

- [opus-hub-routing](https://github.com/kuldeep-jadeja/opus-hub-routing) picks the model for each piece of work. God Stack picks the phase.
- [handoff](https://github.com/kuldeep-jadeja/claude-handoff-plugin) keeps where you stopped. The wiki keeps what you learned.

Both are optional. [docs/seats.md](docs/seats.md) lists every overlap between the tools and which one wins.

## What it runs

One Python script, standard library only. The session hook looks for `knowledge/wiki/index.md`; `doctor` reads your Claude Code plugin list and settings. The script makes no network calls and writes no files.

```bash
python3 -m unittest discover -s tests
claude plugin validate --strict .
```

## Credits

The tools do the hard part: [mattpocock/skills](https://github.com/mattpocock/skills), [pstack](https://github.com/cursor/plugins/tree/main/pstack) by Lauren Tan, [gstack](https://github.com/garrytan/gstack) by Garry Tan, and the [LLM Wiki](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f) pattern by Andrej Karpathy. None of their code is included here, and this project is not affiliated with them.

MIT licensed.
