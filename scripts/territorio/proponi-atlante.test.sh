#!/usr/bin/env bash
set -euo pipefail
script="$(realpath "$(dirname "$0")/proponi-atlante.sh")"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cd "$tmp"
export PATH="$tmp:$PATH" GH_TOKEN=fixture GITHUB_REPOSITORY=test/atlas GITHUB_RUN_ID=32 GITHUB_REF=refs/heads/main
cat > gh <<'MOCK'
#!/usr/bin/env bash
echo "$*" >> "$LOG"
case "$1 $2" in
  'pr list') if [[ "$*" == *"--state all"* ]]; then echo 0; else echo "${PENDING:-}"; fi ;;
  'pr view') echo "${ELIGIBLE:-}" ;;
  'pr create') [[ "${OFFLINE:-no}" == no ]] || exit 1; echo https://github.com/test/atlas/pull/42 ;;
esac
MOCK
export LOG=$tmp/log
chmod +x gh
git init -q --bare remote.git
git init -q -b main clone
cd clone
git remote add origin "$tmp/remote.git"
dir=artifacts/lamezia-trasparente/src/components/atlas/changes
mkdir -p "$dir"
for file in rifiuti scuole barriere archeologia; do echo '{}' > "$dir/$file.json"; done
git add .
git -c user.name=test -c user.email=test@example.com commit -qm base
git push -q origin main
base=$(git rev-parse HEAD)
bash "$script"
[[ ! -e "$LOG" ]]
echo '{"ok":true}' > "$dir/scuole.json"
echo 'estraneo' > altro
git add altro
if bash "$script"; then exit 1; fi
git reset -q HEAD
PENDING=1 bash "$script"
[[ -z "$(git ls-remote --heads origin 'refs/heads/data/*')" ]]
git reset -q HEAD
if OFFLINE=yes bash "$script"; then exit 1; fi
git reset -q HEAD
bash "$script"
[[ $(git ls-remote --heads origin 'refs/heads/data/*' | wc -l) == 1 ]]
[[ "$(git ls-remote --heads origin main | cut -f1)" == "$base" ]]
[[ "$(git diff --name-only HEAD FETCH_HEAD)" == "$dir/scuole.json" ]]
[[ $(grep -c '^workflow run ' "$LOG") == 1 ]]
grep -q 'workflow run atlante-fonti.yml .*--ref main -f pr_number=42 -f pr_head=' "$LOG"

# Recupero di una PR del bot, senza duplicare la proposta né forzare il merge.
branch=$(git ls-remote --heads origin 'refs/heads/data/*' | cut -f2 | sed 's|^refs/heads/||')
git reset -q HEAD
: > "$LOG"
PENDING="$branch" bash "$script"
! grep -q '^workflow run ' "$LOG"
git reset -q HEAD
: > "$LOG"
PENDING="$branch" ELIGIBLE=42 bash "$script"
! grep -q '^pr create ' "$LOG"
[[ $(grep -c '^workflow run ' "$LOG") == 1 ]]
grep -q 'workflow run atlante-fonti.yml .*--ref main -f pr_number=42 -f pr_head=' "$LOG"
