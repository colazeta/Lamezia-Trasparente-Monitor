"""Verifica solo PR di estratti dell'Atlante. Si esegue dalla versione di main."""

import json
import os
import re
import subprocess
import sys
import time

BOT = "github-actions[bot]"
DIRECTORY = "artifacts/lamezia-trasparente/src/components/atlas/changes/"
ALLOWED = {
    DIRECTORY + f + ".json" for f in ("rifiuti", "scuole", "barriere", "archeologia")
}
EXTRA = {
    ".github/workflows/atlante-fonti.yml",
    ".github/workflows/atlas-validation.yml",
}
WORKFLOWS = EXTRA | {
    ".github/workflows/ci.yml",
    ".github/workflows/hook-guard.yml",
    ".github/workflows/v0-static-fallback-smoke.yml",
}


def api(path, approve=False):
    args = ["gh", "api", "-H", "Cache-Control: no-cache", path]
    if approve:
        subprocess.run(args + ["--method", "POST", "--silent"], check=True)
    else:
        return json.loads(subprocess.check_output(args))


def eligible(pr, repo, sha):
    return (
        pr["state"] == "open"
        and not pr["draft"]
        and pr["base"]["ref"] == "main"
        and pr["base"]["repo"]["full_name"] == repo
        and pr["head"]["repo"]["full_name"] == repo
        and pr["head"]["sha"] == sha
        and re.fullmatch(
            r"data/refresh-atlante-[0-9a-f]{12}-[0-9a-f]{12}", pr["head"]["ref"]
        )
        and pr["user"]["login"] == BOT
        and 0 < pr["changed_files"] <= len(ALLOWED)
        and not any(
            l["name"] in ("automerge:off", "manual-review", "needs-human-review")
            for l in pr["labels"]
        )
    )


def gate(repo, number, sha):
    if not re.fullmatch("[0-9]+", number) or not re.fullmatch("[0-9a-f]{40}", sha):
        raise ValueError("Identificativo PR o commit inatteso")
    prefix = f"repos/{repo}"
    path = f"{prefix}/pulls/{number}"
    pr = api(path)
    if not eligible(pr, repo, sha):
        print("PR non idonea o superata, nessun intervento")
        return
    files = api(path + "/files")
    if len(files) != pr["changed_files"] or any(
        f["status"] != "modified" or f["filename"] not in ALLOWED for f in files
    ):
        raise ValueError("Modifiche estranee agli estratti")
    approved = set()
    for attempt in range(72):
        if attempt:
            time.sleep(10)
        if not eligible(api(path), repo, sha):
            print("PR cambiata durante le verifiche, nessun merge")
            return
        runs = api(
            f"{prefix}/actions/runs?event=pull_request&head_sha={sha}&per_page=100"
        )
        active = {}
        for run in runs["workflow_runs"]:
            workflow = run["path"]
            if not (
                workflow in WORKFLOWS
                and run["event"] == "pull_request"
                and run["head_sha"] == sha
                and run["head_branch"] == pr["head"]["ref"]
                and run["head_repository"]["full_name"] == repo
                and run["actor"]["login"] == run["triggering_actor"]["login"] == BOT
            ):
                continue
            if workflow in active:
                raise ValueError("Esecuzioni duplicate per " + workflow)
            result = run["conclusion"]
            active[workflow] = result
            if result == "action_required":
                if run["id"] not in approved:
                    print("Avvio", workflow, run["id"], flush=True)
                    api(f"{prefix}/actions/runs/{int(run['id'])}/approve", approve=True)
                    approved.add(run["id"])
            elif result not in (None, "success"):
                raise RuntimeError(f"{workflow} · {result}")
        # I due controlli dell'Atlante devono già essere verdi. Gli altri tre
        # sono obbligatori anche per GitHub, che li attende con --auto.
        if (
            set(active) == WORKFLOWS
            and "action_required" not in active.values()
            and all(active[p] == "success" for p in EXTRA)
        ):
            if eligible(api(path), repo, sha):
                subprocess.run(
                    [
                        "gh",
                        "pr",
                        "merge",
                        number,
                        "--repo",
                        repo,
                        "--match-head-commit",
                        sha,
                        "--auto",
                        "--squash",
                    ],
                    check=True,
                )
                print(
                    "Controlli Atlante superati, merge affidato alle protezioni di main"
                )
            return
    raise TimeoutError("Verifiche assenti o ancora in attesa, nessun merge")


if __name__ == "__main__":
    if os.environ["GITHUB_REF"] != "refs/heads/main":
        sys.exit("Eseguire da main")
    gate(
        os.environ["GITHUB_REPOSITORY"], os.environ["PR_NUMBER"], os.environ["PR_HEAD"]
    )
