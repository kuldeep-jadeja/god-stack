#!/usr/bin/env python3
"""god-stack helper. Standard library only, no network, writes nothing.

start   SessionStart hook: print the seat rules if the project has a wiki.
doctor  Report which seats are installed and enabled, and how to fix the rest.
"""
import json
import os
import shutil
import sys
from pathlib import Path

WIKI_INDEX = Path("knowledge/wiki/index.md")

RULES = """# God Stack (project wiki: {index})
Order for non-trivial work: Recall, Plan, Build, Review, Remember. The user starts the full flow with /god-stack:go.
- Recall: before planning, read the wiki index, then only the pages the task touches.
- Remember: after shipping, record durable decisions and lessons in the wiki (god-stack:wiki skill). Work in progress belongs in the handoff, not the wiki.
- Whoever wrote the code never approves it.
- Small, obvious edits skip the flow."""

# id, seat, required, how to install
PLUGINS = [
    ("mattpocock-skills@claude-plugins-official", "Plan", True,
     "claude plugin install mattpocock-skills@claude-plugins-official"),
    ("pstack@cursor-plugins", "Build", True,
     "claude plugin marketplace add cursor/plugins && claude plugin install pstack@cursor-plugins"),
    ("opus-hub-routing@opus-hub-routing", "Models", False,
     "claude plugin install opus-hub-routing --marketplace kuldeep-jadeja/opus-hub-routing"),
    ("handoff@kuldeep-jadeja", "Session state", False,
     "claude plugin marketplace add kuldeep-jadeja/claude-handoff-plugin && claude plugin install handoff@kuldeep-jadeja"),
]


def find_root(start):
    """The git checkout that contains `start`, or `start` itself outside git."""
    start = Path(start).resolve()
    return next((f for f in [start, *start.parents] if (f / ".git").exists()), start)


def main_checkout(root):
    """For a linked git worktree, the main checkout. Otherwise None."""
    try:
        gitdir = root / (root / ".git").read_text(encoding="utf-8").split("gitdir:", 1)[1].strip()
        return (gitdir / (gitdir / "commondir").read_text(encoding="utf-8").strip()).resolve().parent
    except (OSError, IndexError):
        return None


def find_index(start):
    """The project's wiki index, or None. A git-excluded wiki exists only in the main checkout."""
    root = find_root(start)
    for folder in (root, main_checkout(root)):
        if folder and (folder / WIKI_INDEX).is_file():
            return folder / WIKI_INDEX
    return None


def read_json(path):
    try:
        data = json.loads(Path(path).read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}
    return data if isinstance(data, dict) else {}


def pick_entry(entries, root):
    """The install that applies to this project: its own first, then the user-wide one."""
    for entry in entries:
        if entry.get("projectPath") and Path(entry["projectPath"]).resolve() == root:
            return entry
    return next((e for e in entries if not e.get("projectPath")), None)


def start(cwd):
    index = find_index(cwd)
    if index is None:
        return ""
    return json.dumps({"hookSpecificOutput": {
        "hookEventName": "SessionStart",
        "additionalContext": RULES.format(index=index),
    }})


def doctor(cwd, config):
    root = find_root(cwd)
    installed = read_json(config / "plugins/installed_plugins.json").get("plugins") or {}
    enabled = {}
    for settings in (config / "settings.json", root / ".claude/settings.json", root / ".claude/settings.local.json"):
        enabled.update(read_json(settings).get("enabledPlugins") or {})
    lines, missing = [], 0

    def report(ok, required, seat, text, fix=""):
        nonlocal missing
        missing += required and not ok
        mark = "ok     " if ok else ("MISSING" if required else "optional")
        lines.append(f"{mark:9}{seat}: {text}")
        if fix and not ok:
            lines.append(f"{'':9}fix: {fix}")

    for plugin, seat, required, install in PLUGINS:
        entry = pick_entry(installed.get(plugin) or [], root)
        if entry is None:
            report(False, required, seat, f"{plugin} is not installed", install)
        elif enabled.get(plugin) is not True:
            report(False, required, seat, f"{plugin} is installed but not enabled, at {entry.get('installPath', '')}",
                   f"claude plugin enable {plugin}")
        else:
            report(True, required, seat, f"{plugin} at {entry.get('installPath', '')}")

    skills = config / "skills"
    review = next((n for n in ("gstack-review", "review") if (skills / n / "SKILL.md").is_file()), None)
    cloned = (skills / "gstack").is_dir()
    ready = cloned and review is not None
    report(ready, True, "Review",
           f"gstack, review command /{review}" if ready
           else "gstack is cloned but its setup has not finished" if cloned
           else "gstack is not installed",
           "see docs/install.md, step 3")
    if not ready:
        report(shutil.which("bun") is not None, False, "Review", "bun, which gstack's setup needs",
               "see https://bun.sh")

    index = find_index(cwd)
    report(index is not None, True, "Memory", f"wiki at {index}" if index else "this project has no wiki",
           "/god-stack:wiki init")
    lines.append(f"\n{missing} required seat(s) need attention." if missing else "\nAll seats are ready.")
    return "\n".join(lines)


def main():
    command = sys.argv[1] if len(sys.argv) > 1 else ""
    cwd = os.environ.get("CLAUDE_PROJECT_DIR") or os.getcwd()
    if command == "start":
        output = start(cwd)
        if output:
            print(output)
    elif command == "doctor":
        config = Path(os.environ.get("CLAUDE_CONFIG_DIR") or Path.home() / ".claude")
        print(doctor(cwd, config))
    else:
        sys.exit("usage: god_stack.py start|doctor")


if __name__ == "__main__":
    main()
