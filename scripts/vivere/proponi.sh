#!/usr/bin/env bash
# Deposita l'esito del controllo e, se ci sono appuntamenti nuovi, apre una PR.
# La pubblicazione resta una scelta di chi legge la PR: niente merge automatico.
set -euo pipefail
out="$1"
mode="${2:-deposita}"
: "${GH_TOKEN:?}" "${GITHUB_REPOSITORY:?}" "${GITHUB_RUN_ID:?}"
bot=(-c user.name="github-actions[bot]" -c user.email="41898282+github-actions[bot]@users.noreply.github.com")
data="artifacts/lamezia-trasparente/src/data/vivere.json"

if [[ "$mode" == deposita ]]; then
  # Un solo commit sul ramo di servizio, letto anche dal controllo redazionale.
  box="$(mktemp -d)"
  trap 'rm -rf "$box"' EXIT
  cp "$out/riepilogo.md" "$box/README.md"
  cp "$out/controlli.json" "$out/proposta.json" "$box/"
  git -C "$box" init -q -b vivere-controlli
  git -C "$box" add -A
  git -C "$box" "${bot[@]}" commit -q -m "Vivere Lamezia · esito del controllo $GITHUB_RUN_ID"
  auth="$(printf 'x-access-token:%s' "$GH_TOKEN" | base64 -w0)"
  echo "::add-mask::$auth"
  git -C "$box" -c "http.extraheader=AUTHORIZATION: basic $auth" \
    push -q --force "https://github.com/$GITHUB_REPOSITORY.git" vivere-controlli
  exit 0
fi

[[ "$mode" == proponi ]] || { echo "Modo sconosciuto: $mode" >&2; exit 1; }
added="$(jq '.additions | length' "$out/controlli.json")"
if [[ "$added" == 0 ]]; then
  echo "Nessun appuntamento nuovo dalle fonti strutturate."
  exit 0
fi
pending="$(gh pr list --repo "$GITHUB_REPOSITORY" --state open --limit 1000 --json headRefName,url \
  --jq '[.[] | select(.headRefName | startswith("vivere/"))][0].url // empty')"
if [[ -n "$pending" ]]; then
  echo "::notice::Una proposta è già in attesa: $pending. Gli appuntamenti torneranno al prossimo controllo."
  exit 0
fi
cp "$out/proposta.json" "$data"
python scripts/vivere/agenda.py
branch="vivere/aggiornamento-$GITHUB_RUN_ID-${GITHUB_RUN_ATTEMPT:-1}"
git switch -c "$branch"
git add -- "$data"
git "${bot[@]}" commit -m "Vivere Lamezia · appuntamenti nuovi ($added)"
git push origin "HEAD:refs/heads/$branch"
body="$(mktemp)"
{
  printf 'Refs #2329\n\nAppuntamenti trovati dal controllo periodico sulle fonti strutturate. '
  printf 'Prima del merge confrontare data, orario e sede con la fonte. '
  printf 'Nessuna scheda già pubblicata è stata modificata.\n\n'
  printf 'Run: https://github.com/%s/actions/runs/%s\n\n' "$GITHUB_REPOSITORY" "$GITHUB_RUN_ID"
  head -c 50000 "$out/riepilogo.md"
} > "$body"
url="$(gh pr create --repo "$GITHUB_REPOSITORY" --base main --head "$branch" \
  --title "Vivere Lamezia · appuntamenti nuovi ($added)" --body-file "$body")"
# I rami scritti con GITHUB_TOKEN non avviano da soli i controlli.
gh workflow run ci.yml --repo "$GITHUB_REPOSITORY" --ref "$branch"
gh workflow run hook-guard.yml --repo "$GITHUB_REPOSITORY" --ref "$branch" -f "pr_number=${url##*/}"
gh workflow run v0-static-fallback-smoke.yml --repo "$GITHUB_REPOSITORY" --ref "$branch"
echo "$url"
