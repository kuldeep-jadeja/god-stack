---
name: doctor
description: Check which God Stack seats are installed and enabled on this machine and what to run to fix the rest.
disable-model-invocation: true
---

# Doctor

Run this and show the user the result:

```bash
python3 -I "${CLAUDE_PLUGIN_ROOT}/scripts/god_stack.py" doctor
```

Use `python` if there is no `python3`. It reads the plugin list and the user and project settings, and changes nothing.

It can't see browser tools. Check whether this session has any (chrome-devtools, Playwright or Claude in Chrome) and say so, because the Review phase needs them for screens.

Only the wiki is required. If several optional tools are missing, recommend one to add next: handoff, then opus-hub-routing, then gstack. Install nothing unless the user asks.
