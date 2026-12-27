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
CITY = {"artifacts/lamezia-trasparente/public/plastico/" + f for f in ("audit.json", "city.json.gz", "candidates.json.gz")}
ALLOWED.update(CITY)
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


def resync(repo, number, sha):
    """main può avanzare senza un evento push quando il merge è del bot."""
    path = f"repos/{repo}/pulls/{number}"
    if api(f"repos/{repo}/compare/main...{sha}")["behind_by"] == 0:
        return False
    current = api(path)
    if not eligible(current, repo, sha):
        return True
    if current.get("auto_merge"):
        subprocess.run(
            ["gh", "pr", "merge", number, "--repo", repo, "--disable-auto"], check=True
        )
    subprocess.run(
        [
            "gh",
            "api",
            "--method",
            "PUT",
            path + "/update-branch",
            "-f",
            "expected_head_sha=" + sha,
        ],
        check=True,
    )
    for _ in range(20):
        time.sleep(2)
        pr = api(path)
        new = pr["head"]["sha"]
        if not eligible(pr, repo, new):
            return True
        if new != sha:
            subprocess.run(
                [
                    "gh",
                    "workflow",
                    "run",
                    "atlante-fonti.yml",
                    "--repo",
                    repo,
                    "--ref",
                    "main",
                    "-f",
                    "pr_number=" + number,
                    "-f",
                    "pr_head=" + new,
                ],
                check=True,
            )
            print("Riallineamento richiesto, nuove verifiche su", new)
            return True
    raise TimeoutError("Commit aggiornato non disponibile")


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
    city_files = CITY.intersection(f["filename"] for f in files)
    if city_files and city_files != CITY:
        raise ValueError("Estratto 3D e inventario devono essere aggiornati insieme")
    approved = set()
    for attempt in range(100):
        if attempt:
            time.sleep(12)
        if not eligible(api(path), repo, sha):
            print("PR cambiata durante le verifiche, nessun merge")
            return
        if attempt % 5 == 0 and resync(repo, number, sha):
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
        # Resta in osservazione fino al completamento anche dei tre controlli obbligatori.
        if set(active) == WORKFLOWS and all(
            result == "success" for result in active.values()
        ):
            if resync(repo, number, sha):
                return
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
                    "Cinque controlli superati, merge richiesto con le protezioni di main"
                )
            return
    raise TimeoutError("Verifiche assenti o ancora in attesa, nessun merge")


if __name__ == "__main__":
    if os.environ["GITHUB_REF"] != "refs/heads/main":
        sys.exit("Eseguire da main")
    gate(
        os.environ["GITHUB_REPOSITORY"], os.environ["PR_NUMBER"], os.environ["PR_HEAD"]
    )
