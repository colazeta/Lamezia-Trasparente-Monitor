# Cloudflare Pages production target

The public production target for the civic app is:

- https://lamezia-trasparente.pages.dev

Replit is not part of the production path for this repository.

## Expected Cloudflare Pages settings

Use these settings when the Cloudflare Pages project is connected to the GitHub repository:

- Production branch: `main`
- Build command: `pnpm install --frozen-lockfile && pnpm --filter @workspace/lamezia-trasparente run build`
- Build output directory: `artifacts/lamezia-trasparente/dist/public`
- Root directory: repository root, unless the dashboard separately supports the package directory without changing the output directory above
- Environment variable: `BASE_PATH=/`
- Optional environment variable: `VITE_API_BASE_URL=https://api.example.org` when the public API is deployed on a separate reviewed origin
- `VITE_ATLAS_GEOLIBRE_ENABLED=true` is already committed in the frontend production configuration; override it only for an intentional rollback of the experimental viewer

The root `wrangler.toml` also declares `pages_build_output_dir = "artifacts/lamezia-trasparente/dist/public"` for Cloudflare Pages and Wrangler-based deployments. The dashboard settings must remain aligned with that path.

The Vite app also copies `_redirects`, `_headers`, `_worker.js` and `deploy-provenance.json` into the build output. Every directory route in the sitemap is canonicalized to its trailing-slash form and then served by its generated SPA fallback, without collapsing the URL to `/`.

The edge worker reserves same-origin `/api/*` and XML feed paths. The contracts list, detail, storyline, analytics, feed status, ANAC connection status and feed are served from the generated current-Albo dataset; API families that are not connected still return an explicit `503` JSON or XML response rather than the SPA HTML. This keeps unavailable data distinguishable from a genuine zero. When the frontend and API are split, set the repository variable `VITE_API_BASE_URL` to the public API origin without `/api`, credentials, query or fragment.

## Deployment workflow

The `Cloudflare Pages deploy` GitHub Actions workflow builds the static frontend,
checks the generated fallback and provenance artifact, then selects one of two
reviewed publish modes:

- when both Wrangler credentials are present, it publishes
  `artifacts/lamezia-trasparente/dist/public` directly;
- on a `push`, when neither credential is present, it relies on the existing
  Cloudflare Pages Git integration triggered by that same event.

In both modes the final public smoke waits for
`https://lamezia-trasparente.pages.dev` and requires
`deploy-provenance.json` to contain the exact `github.sha` handled by the
workflow. A green result therefore proves that the tested commit, rather than a
previous deployment, is live.

Configure these repository settings only when direct Wrangler publishing is
desired:

- Secret: `CLOUDFLARE_API_TOKEN`
- Secret or variable: `CLOUDFLARE_ACCOUNT_ID`
- Production origin: [production.json](../../artifacts/lamezia-trasparente/src/config/production.json). Both manual runs and pushes validate this value against the project in `wrangler.toml`. Repository variables and dispatch inputs cannot override either value.
- Optional variable: `VITE_API_BASE_URL` (public API origin; if omitted, the static edge fallback remains intentionally active)

Create both values in GitHub at `Settings -> Secrets and variables -> Actions`.
Keep the API token as a secret. The account ID may be a secret or a repository
variable because the workflow accepts both.

Partial credential configuration fails closed. With neither value configured,
the direct Wrangler step is skipped only for `push` events and the exact-commit
smoke validates the native Git deployment instead. A manual `workflow_dispatch`
has no push capable of triggering that integration, so it requires both Wrangler
credentials and otherwise fails immediately with an explicit error.

The other workflows have different jobs:

- `CI` verifies install, typecheck, build and tests.
- `deploy smoke` checks the static fallback locally. Cloudflare Pages deploy verifies the public site.
- `GitHub Pages static fallback` verifies the static fallback artifact.

Those workflows can be green without proving which commit is public. The deploy
signal for `https://lamezia-trasparente.pages.dev` is the Cloudflare Pages deploy
workflow because its final smoke is pinned to the triggering commit.

After adding, removing or fixing the credential pair, rerun the `Cloudflare Pages
deploy` workflow from GitHub Actions, or dispatch it manually on branch `main`.

## Deploy provenance marker

The public build includes `/deploy-provenance.json` with `deploymentContract = "contracts-anac-bdncp-resilient-v4"`, the exact 40-character Git commit SHA and an ISO build timestamp. The public smoke requires those fields before checking bundle strings and the current-Albo contracts API. If `pages.dev` serves a new JavaScript asset but not this JSON marker, Cloudflare is publishing a source or output that is not the current `artifacts/lamezia-trasparente/dist/public` build.

## Contracts route smoke

After a deployment, the live URL must satisfy all checks:

- `https://lamezia-trasparente.pages.dev/deploy-provenance.json` exposes `contracts-anac-bdncp-resilient-v4`.
- `https://lamezia-trasparente.pages.dev/contratti` remains on `/contratti` when loaded directly.
- Every route published in `/sitemap.xml` remains on its own pathname when loaded directly.
- `/api/contracts`, `/api/contracts/feed-status`, `/api/contracts/anac-status`, contract detail and storyline return the current-Albo dataset with HTTP `200`; `/api/feeds/contratti.xml` returns XML with HTTP `200`.
- Unconnected API and feed families keep the explicit `503` fallback.
- The generated JavaScript bundle contains the active-layer and contract-state markers `Attiva · perimetro corrente`, `Albo Pretorio corrente`, `Contratti protagonisti`, `Stato dei fascicoli contrattuali`, `Copertura fasi`, and `Copertura stato fasi dei fascicoli`.

The shared script `scripts/check-public-contracts-page.mjs` enforces this public
smoke. Pass `--expected-commit <full-sha>` when the check must prove a specific
deployment. The `deploy smoke` workflow and the Cloudflare deploy workflow both
use the shared contract checks.

## Confronto manuale tra Git e pubblicazione · #2590

Dal repository con Node 24.2 o successivo, eseguire `node --test scripts/check-public-parity.test.mjs` senza rete e poi `node scripts/check-public-parity.mjs` in lettura sul dominio configurato. Non richiede chiavi, scritture, installazione di dipendenze o un nuovo scheduler. Affianca lo smoke di rilascio. Per verificare che sia uscita la versione attesa confrontare separatamente lo SHA del rapporto con quello del deploy e della PR integrata.

Il comando legge `deploy-provenance.json` prima e dopo otto risorse. Se il commit cambia scarta le misure. Se manca localmente, recuperare la cronologia di main da origin e riprovare dopo la fine del deploy. Per ogni file usa il contenuto Git del commit pubblicato anche con modifiche locali. Confronta robots e sitemap ignorando CRLF e un solo a capo finale, i dati di mappe, orari e manifesto elettorale, lo snapshot civico e le sue due proiezioni PNRR definite in `vite.config.ts`. Nei JSON contano tipi, valori e ordine delle liste, non l'ordine delle chiavi.

Solo `match` complessivo termina con codice zero. Per `different` verificare trasformazioni di build e cache. Per `unverified` controllare risposta, formato, disponibilità del file e rete. Un fallback HTML con HTTP 200 non è un JSON valido. Non pubblicare righe dei dataset nel tracker. Registrare su #2590 solo variazioni sostanziali con data UTC, SHA, PR, run, percorso, esito e prossima azione. Non avviare riacquisizioni durante la diagnosi. Il confronto non certifica tempestività delle fonti, API, contenuto visualizzato o percorsi fuori campione.

## Verifica delle rotte e ripresa dopo un deploy · #2590

Per distinguere la disponibilità del documento da quella dell'applicazione usare questi test offline dalla radice. Il primo usa soltanto la libreria standard Python, il secondo Node 24 e un worker senza servizi configurati.

```sh
python3 -B -m unittest scripts.test_public_routes
node scripts/public-service-availability.test.mjs
```

Per la verifica facoltativa online usare un ambiente di test con Python 3.11+, Playwright Python e Chromium già disponibili. Il comando usa Chromium di sistema se presente, altrimenti quello di Playwright. Non richiede chiavi e non viene eseguito dalla CI. Scegliere una verifica mirata oppure la scansione di tutta la sitemap.

```sh
python3 -B scripts/public_routes.py --rehearse /avvisi /feeds /atlante-mobilita
python3 -B scripts/public_routes.py
```

Il JSON è destinato alla diagnosi. Prima e dopo la scansione il browser legge la ricevuta di produzione. Se cambia, non attribuire le anomalie a una singola versione. Un errore di lettura, una visita incompleta o una versione cambiata comportano un codice di uscita diverso da zero. Per ogni pagina leggere anche flags, scripts e http. Un controllo informativo non blocca un rilascio.

- Il campione usa al massimo tre schede concorrenti e ridimensiona ogni pagina a 320, 360, 390, 768, 1024, 1280, 1440 e 1920 px. Non sono otto caricamenti indipendenti. Il trasferimento dei sottoelementi è sensibile alla cache. L'attesa del titolo e la verifica dello stato di errore completano il controllo del canonical.
- I collegamenti interni visibili al DOM sono raggruppati per percorso, senza query e frammenti. Il confronto con le dichiarazioni letterali del router segnala candidati alla revisione. Non segue destinazioni dinamiche, non prova l'esistenza di ogni record e non attraversa gli shadow root. Verificare anche API e risorse, separatamente. Una risposta 503 del worker statico non dimostra l'indisponibilità della fonte originaria.
- In una scheda isolata, --rehearse sostituisce localmente le risposte al modulo Avvisi con HTML di stato 200. Nessuna modifica al server. Verifica la schermata di errore, toglie la sostituzione e aziona una volta il pulsante di ricarica. Deve ritrovare pagina, query e frammento senza ulteriori navigazioni. Se cambiano nome del chunk, percorso o testo del pulsante, ricontrollare la prova. Non certifica la conservazione di moduli compilati né di stato non presente nell'URL.
- Per una verifica reale tenere aperta una scheda tra due build diverse e visitare una sezione non ancora caricata. Confrontare lo stesso URL in sessione pulita. Annotare revisione, nome del modulo, stato e MIME. Un HTTP 200 con HTML al posto di JavaScript impedisce l'importazione. Evitare ricariche automatiche ripetute. Prima del recupero preservare eventuali dati non salvati e coordinarsi con chi mantiene PublicErrorBoundary.
