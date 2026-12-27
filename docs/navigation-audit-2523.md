# Verifica dei percorsi pubblici · #2523

Rilevazione del 26 dicembre 2026 per il secondo intervento sulla navigazione di ’a Lumera. I numeri descrivono questa edizione. Il test ricalcola l’inventario dai percorsi dichiarati in `Router.tsx` a ogni esecuzione.

## Esito

| Controllo | Risultato |
| --- | --- |
| Percorsi nel layout pubblico | 86 regole, di cui 64 pagine statiche, 16 percorsi parametrici e 6 reindirizzamenti |
| Pagine statiche | 61 indicizzabili, 1 personale e 2 raggiungibili dal loro contesto |
| Sitemap | 62 URL, compresa la seduta dimostrativa servita dal percorso dinamico `/convocazioni/:id` |
| Pagine statiche senza accesso individuato | 0 su 64 |
| Raccolte sotto `/esplora/:ramo` | 10 raggiungibili, di cui 5 in Archivio |
| Collegamenti distinti dell’Archivio | 30 su telefono e 30 su desktop aprendo tutte e cinque le raccolte |
| Mappa del sito | 55 voci in elenco e altre 7 reperibili per nome |
| Ricerca delle sezioni | 65 destinazioni, comprese le viste filtrate |
| Destinazioni sconosciute o indirizzi obsoleti nei percorsi esaminati | 0 |
| Doppioni nello stesso elenco, dopo la normalizzazione degli URL | 0 |

Una pagina può comparire in più strumenti. Le viste dell’Atlante con parametri differenti conservano il proprio collegamento. Il controllo ignora la barra finale e l’ordine dei parametri nel confronto tra URL.

## Accessi da preservare

- Oggi, Atlante, Archivio, Osservatorio e Dati sono le cinque destinazioni primarie. Partecipa resta un’azione nella testata.
- Dati apre il catalogo. Da lì si raggiunge la guida ai dati su `/esplora/dati`. L’Archivio conserva i collegamenti alla mappa del sito, al progetto e ai preferiti.
- `/archivio-sedute` si apre da `/convocazioni`. Il modulo `/monitoraggio/nuovo` si apre dal Monitor civico e deve precedere `/monitoraggio/:id` nel router.
- Le sette pagine escluse intenzionalmente dal menu sono registrate in `OFF_MENU`. La ricerca le ritrova per nome. Quando avranno contenuti autonomi, spostarle nel ramo indicato e togliere la relativa eccezione.

## Come ripetere il controllo

Dalla radice del repository eseguire il comando seguente.

```sh
pnpm --filter @workspace/lamezia-trasparente exec vitest run --configLoader runner \
  src/test/public-navigation-audit.test.tsx src/test/public-routes-sitemap.test.ts \
  src/test/branches.test.ts src/test/navbar-contracts.test.tsx \
  src/pages/Esplora.test.tsx src/pages/Guida.test.tsx
```

Il test di navigazione fa parte della suite ordinaria Vitest. Identifica le pagine dichiarate nel layout pubblico, controlla il primo abbinamento con Wouter e confronta i risultati con gli inventari tipizzati. Apre tutte le raccolte in due configurazioni simulate di schermo e controlla i collegamenti della barra delle sezioni in Dati. Usa i registri della Guida e delle raccolte, il cui rendering è verificato dalle rispettive suite. Per le due pagine contestuali verifica la presenza del collegamento nel codice della pagina di origine.

Le verifiche riguardano il frontend locale. Non provano la disponibilità in produzione, la validità dei singoli identificativi dinamici, le ancore, le risposte delle API o i collegamenti esterni.

## Manutenzione

Nell’inventario descrittivo precedente, la lista manuale delle pagine indicizzabili si fermava a 42 URL e ometteva 20 voci già presenti nella sitemap. Per evitare un secondo elenco da tenere sincronizzato, usare [il registro tipizzato](../artifacts/lamezia-trasparente/src/data/publicRoutes.ts) e [la sitemap](../artifacts/lamezia-trasparente/public/sitemap.xml) come riferimenti aggiornati. Se si introduce un nuovo tipo di pagina contestuale, registrare il percorso di origine nel test e verificare che sia raggiungibile.
