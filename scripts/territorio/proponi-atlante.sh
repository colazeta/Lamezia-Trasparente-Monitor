#!/usr/bin/env bash
# Eseguire dal checkout pulito di main dopo la validazione degli estratti.
set -euo pipefail
: "${GH_TOKEN:?}" "${GITHUB_REPOSITORY:?}" "${GITHUB_RUN_ID:?}"
[[ "$GITHUB_REF" == "refs/heads/main" ]]
git diff --cached --quiet || { echo "Indice non pulito" >&2; exit 1; }
dir=artifacts/lamezia-trasparente/src/components/atlas/changes
git add -- "$dir"/{rifiuti,scuole,barriere,archeologia}.json
city=artifacts/lamezia-trasparente/public/plastico
if [[ "${PLASTICO_VERIFICATO:-}" == yes ]]; then
  git add -- "$city"/{city.json.gz,audit.json,candidates.json.gz}
fi
if git diff --cached --quiet; then
  echo "Estratti invariati"
  exit 0
fi
# Non eliminare dati, cambiare modalità dei file o aggiungere percorsi imprevisti.
while read -r status path; do
  [[ "$status" == M ]]
  if [[ "$path" != "$city/audit.json" && "$path" != "$city/city.json.gz" && "$path" != "$city/candidates.json.gz" ]]; then
    [[ "$path" =~ ^${dir}/(rifiuti|scuole|barriere|archeologia)\.json$ ]]
  else
    [[ "${PLASTICO_VERIFICATO:-}" == yes ]]
  fi
  [[ "$(git ls-files -s -- "$path" | cut -d' ' -f1)" == 100644 ]]
done < <(git diff --cached --name-status)
prefix=data/refresh-atlante-
base=$(git rev-parse HEAD)
tree=$(git write-tree)
branch="$prefix${base:0:12}-${tree:0:12}"
pending=$(gh pr list --repo "$GITHUB_REPOSITORY" --state open --limit 1000 --json headRefName --jq '.[] | select(.headRefName | startswith("data/refresh-atlante-")) | .headRefName')
if [[ -n "$pending" && "$pending" != "$branch" ]]; then
  echo "Proposta diversa già aperta, nessuna sovrascrittura"
  exit 0
fi
# Riprendere anche dopo un'interruzione tra la creazione della PR e il merge automatico.
number=""
remote=$(git ls-remote --heads origin "refs/heads/$branch")
if [[ -n "$remote" ]]; then
  git fetch --no-tags origin "refs/heads/$branch"
  [[ "$(git show -s --format=%P FETCH_HEAD)" == "$base" && "$(git rev-parse 'FETCH_HEAD^{tree}')" == "$tree" ]]
  head=$(git rev-parse FETCH_HEAD)
  if [[ -n "$pending" ]]; then
    number=$(gh pr view "$branch" --repo "$GITHUB_REPOSITORY" \
      --json number,author,baseRefName,headRefOid,isCrossRepository,isDraft,labels,autoMergeRequest \
      --jq "select(.headRefOid == \"$head\" and .baseRefName == \"main\" and .isCrossRepository == false and .isDraft == false and .autoMergeRequest == null and (.author.login == \"app/github-actions\" or .author.login == \"github-actions[bot]\") and all(.labels[]; .name != \"manual-review\" and .name != \"automerge:off\" and .name != \"needs-human-review\")) | .number")
    if [[ -z "$number" ]]; then
      echo "Proposta in gestione o soggetta a revisione, nessun intervento"
      exit 0
    fi
  else
    count=$(gh pr list --repo "$GITHUB_REPOSITORY" --head "$branch" --state all --json number --jq 'length')
    if [[ "$count" != 0 ]]; then
      echo "Proposta già esaminata"
      exit 0
    fi
  fi
else
  [[ -z "$pending" ]]
  head=$(git -c user.name='github-actions[bot]' -c user.email='41898282+github-actions[bot]@users.noreply.github.com' commit-tree "$tree" -p "$base" -m 'Atlante · aggiorna gli estratti territoriali (#2507)')
  git push origin "$head:refs/heads/$branch"
fi
if [[ -z "$number" ]]; then
  url=$(gh pr create --repo "$GITHUB_REPOSITORY" --base main --head "$branch" \
    --title 'Atlante · aggiorna gli estratti territoriali (#2507)' \
    --body "Refs #2507, #2526, #2606. Aggiornamento dei soli estratti verificati. Limiti di copertura nelle schede delle fonti. Interfaccia e metodo invariati. Verifiche Python nel ciclo https://github.com/$GITHUB_REPOSITORY/actions/runs/$GITHUB_RUN_ID. Le fonti respinte conservano gli estratti precedenti.")
  number=${url##*/}
else
  url="https://github.com/$GITHUB_REPOSITORY/pull/$number"
fi
[[ "$number" =~ ^[0-9]+$ ]]
# La verifica delle PR usa solo il codice di main, mai quello del ramo proposto.
gh workflow run atlante-fonti.yml --repo "$GITHUB_REPOSITORY" --ref main \
  -f "pr_number=$number" -f "pr_head=$head"
echo "$url"
