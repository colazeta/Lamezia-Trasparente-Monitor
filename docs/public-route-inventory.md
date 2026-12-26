# Inventario route pubbliche indicizzabili

Issue di riferimento: #93.

Questo documento accompagna la sorgente tipizzata `PUBLIC_INDEXABLE_ROUTES` in `artifacts/lamezia-trasparente/src/data/publicRoutes.ts` e la sitemap statica `artifacts/lamezia-trasparente/public/sitemap.xml`.

## Criteri di inclusione

Una route può essere inclusa nella sitemap quando:

- è una route statica esplicitamente registrata in `artifacts/lamezia-trasparente/src/Router.tsx`;
- è una pagina pubblica del sito civico, servita nel layout principale e adatta all'indicizzazione;
- l'URL non dipende da dati runtime, parametri dinamici, input utente, autenticazione o redirect legacy.

## Criteri di esclusione

Restano escluse:

- le route dinamiche di dettaglio, per esempio `/contratti/:id`, `/monitoraggio/:id`, `/performance/:id` e pattern analoghi;
- le superfici redazionali o di amministrazione, incluse `/redazione`, `/redazione/*`, `/admin` e `/admin/*`;
- i percorsi legacy reindirizzati, inclusi `/bandi`, `/archivio-proposte`, `/roadmap`, `/legalita/timeline` e `/performance/confronta`;
- route di fallback, pagine 404 e pattern non enumerabili;
- qualunque route che richieda un lavoro di generazione dinamica della sitemap, fuori dallo scope di #93.

## Route incluse nella sitemap statica

L’elenco aggiornato è in [PUBLIC_INDEXABLE_ROUTES](../artifacts/lamezia-trasparente/src/data/publicRoutes.ts) e nella [sitemap](../artifacts/lamezia-trasparente/public/sitemap.xml). Il test `public-routes-sitemap.test.ts` ne verifica ordine e corrispondenza. Il [controllo della navigazione pubblica](navigation-audit-2523.md) include anche le pagine personali e contestuali e distingue le raccolte dalle singole schede dinamiche.

La route `/convocazioni/demo-consiglio-comunale-v0` resta una fixture dimostrativa per QA e lancio v0: non rappresenta una convocazione reale e non va presentata come dato civico verificato.

## Controllo minimo

Il controllo minimo confronta l'ordine e il contenuto degli URL in `public/sitemap.xml` con `PUBLIC_INDEXABLE_ROUTES`, escludendo pattern dinamici, route protette/redazionali e redirect legacy. Il controllo non genera la sitemap e non enumera detail page dinamiche.
