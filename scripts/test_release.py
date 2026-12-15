import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import release


class ReleaseTests(unittest.TestCase):
    def test_stable_versions(self):
        for message, expected in [
            ("docs: guide", "1.6.0"),
            ("fix(ui): layout", "1.6.1"),
            ("perf: load", "1.6.1"),
            ("feat: directory", "1.7.0"),
            ("fix!: remove API", "1.7.0"),
            ("chore: update\n\nBREAKING CHANGE: remove API", "1.7.0"),
        ]:
            with self.subTest(message=message):
                level = max((x[0] for x in release.changes([("abc", message)])), default=0)
                self.assertEqual(release.bump("1.6.0", level), expected)
        self.assertEqual(release.bump("1.6.0", 3, True), "2.0.0")

    def test_reverted_feature(self):
        commits = [("1234567", "revert: undo\n\nThis reverts commit abcdef0."),
                   ("abcdef0", "feat: add directory")]
        self.assertEqual(list(release.changes(commits)), [])

    def test_prepare_and_repeat(self):
        with tempfile.TemporaryDirectory() as directory, patch.object(release, "ROOT", Path(directory)):
            def git(*args):
                subprocess.run(["git", "-c", "user.name=Test", "-c", "user.email=test@example.org",
                                "-c", "commit.gpgsign=false", "-c", "tag.gpgsign=false", *args],
                               cwd=directory, check=True, capture_output=True)

            git("init", "-b", "main")
            files = {".version": "1.6.0\n", "package.json": '{"version":"1.6.0"}', "CHANGELOG.md": "Older"}
            for name, value in files.items():
                (release.ROOT / name).write_text(value)
            git("add", ".")
            git("commit", "-m", "chore: start")
            git("tag", "v1.6.0")
            for title in ["feat: new app", "fix: typo"]:
                git("commit", "--allow-empty", "-m", title)
            with patch.object(sys, "argv", ["release.py", "--write"]):
                release.main()
                git("commit", "-am", "chore(release): 1.7.0")
                git("tag", "v1.7.0")
                release.main()
            self.assertEqual(json.loads((release.ROOT / "package.json").read_text())["version"], "1.7.0")
            self.assertEqual((release.ROOT / ".version").read_text(), "1.7.0\n")
            notes = (release.ROOT / "CHANGELOG.md").read_text()
            self.assertEqual(notes.count("new app"), 1)
            self.assertIn("fix: typo", notes)
            self.assertTrue(notes.endswith("Older"))
