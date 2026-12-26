import unittest
from unittest.mock import patch

import atlante_fonti_gate as checks


class Gate(unittest.TestCase):
    def setUp(self):
        self.sha = "a" * 40
        self.repo = "owner/atlas"
        self.ref = "data/refresh-atlante-abcdef012345-111111111111"
        origin = {"full_name": self.repo}
        bot = {"login": checks.BOT}
        self.pr = {
            "head": {"sha": self.sha, "ref": self.ref, "repo": origin},
            "base": {"ref": "main", "repo": origin},
            "user": bot,
            "state": "open",
            "draft": False,
            "labels": [],
            "changed_files": 1,
        }
        self.files = [
            {"filename": checks.DIRECTORY + "barriere.json", "status": "modified"}
        ]
        self.runs = [
            dict(
                id=i,
                head_branch=self.ref,
                head_sha=self.sha,
                head_repository=origin,
                event="pull_request",
                actor=bot,
                triggering_actor=bot,
                path=p,
                conclusion="action_required",
            )
            for i, p in enumerate(sorted(checks.WORKFLOWS))
        ]
        self.approved = []

    def fixture(self, path, approve=False):
        if approve:
            i = int(path.split("/")[-2])
            self.approved.append(i)
            run = self.runs[i]
            run["conclusion"] = "success" if run["path"] in checks.EXTRA else None
        elif path.endswith("/files"):
            return self.files
        elif "/actions/" in path:
            return {"workflow_runs": self.runs}
        else:
            return self.pr

    def execute(self):
        with (
            patch.object(checks, "api", self.fixture),
            patch.object(checks.time, "sleep"),
            patch.object(checks.subprocess, "run") as merge,
        ):
            checks.gate(self.repo, "20", self.sha)
            return merge

    def test_exact_five_and_match_head(self):
        self.runs.append(dict(path=".github/workflows/other.yml"))
        merge = self.execute()
        self.assertEqual(self.approved, list(range(5)))
        merge.assert_called_once_with(
            [
                "gh",
                "pr",
                "merge",
                "20",
                "--repo",
                self.repo,
                "--match-head-commit",
                self.sha,
                "--auto",
                "--squash",
            ],
            check=True,
        )

    def test_do_not_approve_arbitrary_edits(self):
        self.files[0]["filename"] = ".github/workflows/ci.yml"
        with self.assertRaises(ValueError):
            self.execute()
        self.assertEqual(self.approved, [])

    def test_changed_head_manual_review_and_draft(self):
        for changed in [
            dict(head={**self.pr["head"], "sha": "1" * 40}),
            dict(labels=[{"name": "manual-review"}]),
            dict(draft=True),
            dict(user={"login": "other"}),
        ]:
            with patch.dict(self.pr, changed):
                self.execute().assert_not_called()
        self.assertEqual(self.approved, [])

    def test_missing_check_or_different_actor_does_not_arm_merge(self):
        self.runs[0]["actor"] = {"login": "other"}
        with self.assertRaises(TimeoutError):
            self.execute()
        self.assertNotIn(0, self.approved)

    def test_failed_checks_block(self):
        self.runs[0]["conclusion"] = "failure"
        with self.assertRaises(RuntimeError):
            self.execute()
