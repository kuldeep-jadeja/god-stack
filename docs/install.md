# Install

Add one seat at a time and use it for a day or so before the next. Then you can tell which one helped. Third-party skills run with your agent's permissions, so read them first.

After each step, run `/god-stack:doctor`.

## 1. God Stack and the wiki (Recall, Remember)

```
/plugin marketplace add kuldeep-jadeja/god-stack
/plugin install god-stack@god-stack
```

Restart Claude Code, open a project, and run `/god-stack:wiki init`.

Recommended with it:

```
/plugin marketplace add kuldeep-jadeja/claude-handoff-plugin
/plugin install handoff@kuldeep-jadeja
/plugin install opus-hub-routing --marketplace kuldeep-jadeja/opus-hub-routing
```

## 2. Plan and Build

```
/plugin install mattpocock-skills@claude-plugins-official
```

If you already have it but turned it off, run `claude plugin enable mattpocock-skills@claude-plugins-official`. For large tasks, run `/mattpocock-skills:setup-matt-pocock-skills` once per project so it knows where tickets go.

```
/plugin marketplace add cursor/plugins
/plugin install pstack@cursor-plugins
```

You can skip `/pstack:setup-pstack`. It sets models for pstack's own agents, which this workflow doesn't use.

## 3. gstack (Review)

> [!WARNING]
> **Don't do this step yet if you use [samepage](https://github.com/kuldeep-jadeja/samepage) 1.0.0.** It moves every real folder in `~/.claude/skills` into its synced store. gstack is a git clone, so your other machines would get an empty folder. The other phases work without gstack.

gstack needs [Bun](https://bun.sh/) 1.4.2 or later.

```bash
git clone --branch stable --single-branch --depth 1 https://github.com/garrytan/gstack.git ~/.claude/skills/gstack
cd ~/.claude/skills/gstack
GSTACK_UPDATE_CHANNEL=stable ./setup --prefix
~/.claude/skills/gstack/bin/gstack-config set telemetry off
```

- `--branch stable` follows tested releases instead of every commit.
- `--prefix` installs `/gstack-review` instead of `/review`, which is easy to mix up with other review commands.
- Setup adds two hooks to `~/.claude/settings.json`: a check on destructive shell commands and one that closes gstack's session log. `--no-destructive-guard` and `--no-timeline-stop-hook` leave them out.
- gstack counts usage by default. The last line turns that off.
- For apps with screens, the Review phase also needs browser tools in Claude Code, such as the [chrome-devtools MCP server](https://github.com/ChromeDevTools/chrome-devtools-mcp).
- To remove it, follow gstack's own `docs/uninstall.md`.
