# Verifica e attivazione del canale pubblico

**Versione 1.0 · 13 dicembre 2026 · [Manuale](README.md) · [Decisioni G01–G10](governance.md)**

Il controllo è utilizzabile subito sulla postazione connessa, con Node 24, dalla radice del progetto. Il deposito riservato resta offline. Non occorrono credenziali Cloudflare.

```sh
node scripts/check-session-edition.mjs
```

Il risultato atteso prima dell’attivazione è `closed` con codice HTTP 503 e corpo vuoto. Il comando esegue HEAD sulla [pagina](https://lamezia-trasparente.pages.dev/archivio-sedute) e GET sulla [sola API di lettura](https://lamezia-trasparente.pages.dev/api/archivio-sedute), senza query, cookie o reindirizzamenti. Controlla HTTP 200 della pagina, tipi di risposta, divieto di memorizzazione, direttive per i motori di ricerca, `no-referrer` e `nosniff`. Un errore del fornitore o una pagina generica 503 priva delle protezioni previste falliscono la prova. Una risposta chiusa non dimostra l’assenza di dati nel deposito remoto.

## Prima di autorizzare la distribuzione

Registrare in sede riservata data, responsabile, versione, prova ed esito per ogni riga. I riferimenti descrivono condizioni generali del fornitore. Il contratto e le impostazioni del singolo account restano da verificare.

| Controllo | Evidenza necessaria |
| --- | --- |
| Ruoli e contratto | Verificare chi controlla l’account e a quale [contratto](https://www.cloudflare.com/terms/) aderisce. Conservare prova dell’accordo sul [DPA v6.4, 3 aprile 2026](https://www.cloudflare.com/cloudflare-customer-dpa/) applicabile ai servizi effettivi. Verificare art. 28 GDPR, istruzioni, incidenti, assistenza, cancellazione e allegati. Distinguere i trattamenti svolti per il cliente dalle finalità proprie del fornitore. |
| Flussi e trasferimenti | Mappare separatamente estratti approvati, IP e log dei visitatori, amministratori e assistenza. Il DPA indica Cloudflare, Inc. negli USA. Verificare [subresponsabili](https://www.cloudflare.com/gdpr/subprocessors/), paesi, accessi e notifiche di modifica. Per ciascun flusso fuori SEE documentare il presupposto del capo V GDPR. Verificare [adeguatezza](https://commission.europa.eu/law/law-topic/data-protection/international-dimension-data-protection/adequacy-decisions_en) ed eventuale [certificazione DPF attiva](https://www.dataprivacyframework.gov/list) dell’effettivo destinatario nel perimetro pertinente. Se si ricorre alle clausole contrattuali standard del §6 del DPA, valutare trasferimento e [misure supplementari](https://www.edpb.europa.eu/documents/recommendation/recommendations-012020-on-measures-that-supplement-transfer-tools-to_en). Sospendere in assenza di garanzie adeguate. |
| Minimizzazione | Per i contenuti dell’archivio il solo oggetto ammesso in KV è l’edizione firmata e pubblicabile. Verificare durata dei log tecnici e delle copie residue, disattivare esportazioni e registrazione di contenuti, escludere cache aggiuntive, aggiornare informativa e registro. La [rete KV globale](https://developers.cloudflare.com/kv/concepts/how-kv-works/) usa cache interne anche con HTTP `no-store`. Non presumere residenza esclusiva nell’UE o cancellazione istantanea. |
| Piano gratuito | Confermare Workers Free e le quote residue condivise con gli altri servizi. [Pages Functions](https://developers.cloudflare.com/pages/functions/pricing/) e [Workers](https://developers.cloudflare.com/workers/platform/limits/) insieme hanno 100.000 richieste al giorno e il limite CPU di Workers Free è 10 ms per richiesta. [KV](https://developers.cloudflare.com/kv/platform/pricing/) prevede 100.000 letture e 1.000 scritture al giorno, al massimo [una scrittura al secondo sulla stessa chiave](https://developers.cloudflare.com/kv/platform/limits/). Prevedere anche le riletture ogni minuto dalle schede attive. Iniziare con pochi estratti. Il massimo applicativo di 4 MiB non garantisce il rispetto del tempo CPU. Se la quota è insufficiente, tenere chiuso il canale. |

## Attivazione controllata

1. Solo dopo l’autorizzazione creare uno spazio KV dedicato e vuoto. Verificare accessi nominativi, secondo fattore e privilegi minimi. Separare il token di scrittura KV dal deploy del sito. Nessun token, documento o chiave privata nella configurazione o nella CI dell’archivio.
2. Il [file Wrangler](../../wrangler.toml) contiene `pages_build_output_dir` ed è [fonte di configurazione del deploy](https://developers.cloudflare.com/pages/functions/wrangler-configuration/). Predisporre una modifica revisionata per la sola produzione. In `[[env.production.kv_namespaces]]` impostare `binding = "SEDUTE"` e `id` dello spazio dedicato. In `[env.production.vars]` impostare `SEDUTE_VERIFY_KEY` con la **sola chiave pubblica** Ed25519 base64 verificata. Non aggiungere associazioni globali, locali o di anteprima. Ripetere il deploy per applicare i [binding](https://developers.cloudflare.com/pages/functions/bindings/). Controllare che gli [URL di anteprima](https://developers.cloudflare.com/pages/configuration/preview-deployments/) restino senza accesso al deposito.
3. Confermare `closed` a deposito vuoto. Provare il ciclo con un’edizione firmata di produzione **senza elementi**, seguendo [distribuzione e ritiro](README.md#distribuzione-e-ritiro). La firma resta offline. Nessun dato di collaudo va online. Usare un solo incaricato alla volta e confrontare con l’ultima impronta autorizzata nel registro. Una firma valida entro la scadenza, da sola, non esclude il ripristino di un’edizione superata.
4. Dopo ogni pubblicazione o ritiro, sulla postazione connessa, conservare nell’ambiente del controllo solo i due parametri di verifica `SEDUTE_VERIFY_KEY` e `SEDUTE_EXPECTED_SHA256` confermati per canali indipendenti. Eseguire prima di eliminare la copia di passaggio.

```sh
node scripts/check-session-edition.mjs /percorso/current.ltrelease
```

Esito atteso `matched`, HTTP 200, anche dopo un ritiro totale con edizione vuota. Il [controllo](../../scripts/check-session-edition.mjs) verifica localmente impronta, firma, scadenza e schema con lo stesso codice del Worker. Confronta la risposta pubblica byte per byte con la proiezione autorizzata. Stampa solo stato, codice HTTP e ora UTC. Non invia il file. Qualsiasi difformità determina uscita 1. Allo scadere dell’edizione, in assenza di rinnovo, ripetere senza argomenti e attendersi `closed`.

Annotare gli esiti in G07 e ripetere da più reti sotto controllo. Verificare anche la scomparsa degli estratti ritirati nelle schede aperte e nella ricerca. La propagazione KV può superare 60 secondi. Se un dato da ritirare rimane visibile, seguire subito G09–G10, bloccare la diffusione, rimuovere il valore corrente e verificare anche gli altri domini e i precedenti deploy raggiungibili. Il controllo riguarda un unico indirizzo e istante. Non certifica la cancellazione di copie esterne.

Prova automatica senza rete o credenziali con `node --test tests/check-session-edition.test.mjs`.
