import json
import os
import re
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

SCRIPT = Path(__file__).resolve().parent.parent / "scripts/god_stack.py"


class GodStack(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name).resolve()
        self.project = self.root / "outer/project"
        self.config = self.root / "config"
        (self.project / ".git").mkdir(parents=True)
        (self.project / "src/deep").mkdir(parents=True)
        self.config.mkdir()

    def run_script(self, command, cwd=None):
        env = {**os.environ, "CLAUDE_PROJECT_DIR": str(cwd or self.project), "CLAUDE_CONFIG_DIR": str(self.config)}
        result = subprocess.run([sys.executable, "-I", str(SCRIPT), command], env=env, capture_output=True, text=True)
        self.assertEqual(result.returncode, 0, result.stderr)
        return result.stdout

    def add_wiki(self, folder):
        (folder / "knowledge/wiki").mkdir(parents=True)
        (folder / "knowledge/wiki/index.md").write_text("# Wiki\n")

    def write(self, path, text):
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text)

    def plugins(self, installed, enabled):
        (self.config / "plugins").mkdir(exist_ok=True)
        (self.config / "plugins/installed_plugins.json").write_text(
            json.dumps({"plugins": {p: [{"installPath": f"/cache/{p}"}] for p in installed}}))
        (self.config / "settings.json").write_text(json.dumps({"enabledPlugins": enabled}))

    def test_start_is_silent_without_a_wiki(self):
        self.assertEqual(self.run_script("start"), "")

    def test_start_names_the_wiki_from_a_subfolder(self):
        self.add_wiki(self.project)
        output = json.loads(self.run_script("start", self.project / "src/deep"))["hookSpecificOutput"]
        self.assertEqual(output["hookEventName"], "SessionStart")
        self.assertIn(str(self.project / "knowledge/wiki/index.md"), output["additionalContext"])

    def test_start_does_not_use_a_wiki_outside_the_repo(self):
        self.add_wiki(self.root / "outer")
        self.assertEqual(self.run_script("start"), "")

    def test_doctor_tells_disabled_from_not_installed(self):
        self.plugins(["handoff@kuldeep-jadeja"], {"handoff@kuldeep-jadeja": False})
        output = self.run_script("doctor")
        self.assertIn("claude plugin enable handoff@kuldeep-jadeja", output)
        self.assertIn("opus-hub-routing@opus-hub-routing is not installed", output)

    def test_doctor_survives_broken_settings(self):
        (self.config / "settings.json").write_text("{not json")
        self.assertIn("Set up the wiki", self.run_script("doctor"))

    def test_start_finds_a_local_wiki_from_a_worktree(self):
        self.add_wiki(self.project)
        worktree = self.root / "worktree"
        gitdir = self.project / ".git/worktrees/w"
        self.write(gitdir / "commondir", "../..\n")
        self.write(worktree / ".git", f"gitdir: {gitdir}\n")
        output = json.loads(self.run_script("start", worktree))["hookSpecificOutput"]
        self.assertIn(str(self.project / "knowledge/wiki/index.md"), output["additionalContext"])

    def test_doctor_does_not_call_a_bare_gstack_clone_ready(self):
        (self.config / "skills/gstack").mkdir(parents=True)
        self.assertIn("setup has not finished", self.run_script("doctor"))

    def test_doctor_uses_this_projects_install_and_settings(self):
        plugin = "handoff@kuldeep-jadeja"
        self.write(self.config / "plugins/installed_plugins.json", json.dumps({"plugins": {plugin: [
            {"scope": "project", "projectPath": str(self.root / "other"), "installPath": "/wrong"},
            {"scope": "project", "projectPath": str(self.project), "installPath": "/right"}]}}))
        self.write(self.config / "settings.json", '{"enabledPlugins": null}')
        self.write(self.project / ".claude/settings.json", json.dumps({"enabledPlugins": {plugin: True}}))
        self.assertIn(f"{plugin} at /right", self.run_script("doctor", self.project / "src"))

    def test_doctor_needs_only_the_wiki(self):
        self.add_wiki(self.project)
        self.assertIn("Ready to use.", self.run_script("doctor"))

    def test_doctor_names_the_installed_gstack_review_command(self):
        (self.config / "skills/gstack").mkdir(parents=True)
        self.write(self.config / "skills/gstack-review/SKILL.md", "")
        self.assertIn("review command /gstack-review", self.run_script("doctor"))

    def test_every_file_a_skill_points_to_exists(self):
        plugin = SCRIPT.parent.parent
        for page in plugin.glob("skills/**/*.md"):
            text = page.read_text(encoding="utf-8")
            for path in re.findall(r"\$\{CLAUDE_PLUGIN_ROOT\}/([\w./-]+\w)", text):
                self.assertTrue((plugin / path).is_file(), f"{page.name}: {path}")


if __name__ == "__main__":
    unittest.main()
