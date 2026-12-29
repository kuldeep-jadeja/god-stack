# Install

```
/plugin marketplace add kuldeep-jadeja/god-stack
/plugin install god-stack@god-stack
```

Restart Claude Code, open a project, and run `/god-stack:wiki init`. That is all you need. Planning and building are built in.

## Recommended

```
/plugin marketplace add kuldeep-jadeja/claude-handoff-plugin
/plugin install handoff@kuldeep-jadeja
/plugin install opus-hub-routing --marketplace kuldeep-jadeja/opus-hub-routing
```

For apps with screens, the Review phase needs browser tools in Claude Code, such as the [chrome-devtools MCP server](https://github.com/ChromeDevTools/chrome-devtools-mcp).

You don't need Matt Pocock's plugin or pstack. If you have them turned on, they still work, but their own review and build skills overlap with this flow.

## Optional: gstack

A second review before a pull request.

> [!WARNING]
> **Don't do this step yet if you use [samepage](https://github.com/kuldeep-jadeja/samepage) 1.0.0.** It moves every real folder in `~/.claude/skills` into its synced store. gstack is a git clone, so your other machines would get an empty folder. God Stack works without it.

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
- To remove it, follow gstack's own `docs/uninstall.md`.
