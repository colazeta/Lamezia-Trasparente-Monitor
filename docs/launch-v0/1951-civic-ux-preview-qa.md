# #1951 — Civic UX: protocollo di QA su preview e artefatti CI

Riferimenti: #1951 (P0/P2), #296, #343, #342; integra, senza sostituirlo, il [post-merge smoke handoff #363](363-post-merge-smoke-handoff.md) e il [production smoke plan](../production-smoke-tests.md).

## 1. Separare i livelli di verifica

- **CI:** typecheck, build, suite test, static smoke e hook guard sullo head corrente; code review ordinaria. Non bastano a provare interazioni reali, layout o URL.
- **Preflight artefatto:** scaricare lo ZIP `v0-static-fallback-public` dal run pull_request; verificare integrità, provenienza e asset. È il bundle del merge di test di GitHub, non una copia certificata del deployment Cloudflare.
- **QA browser:** su preview immutabile corrispondente allo head, oppure su artefatto CI in un ambiente locale autorizzato (annotando la differenza). La QA locale non verifica redirect, Worker, API o configurazione del provider in esercizio. Non aggirare restrizioni di rete/browser. Se la preview è raggiungibile, verificarla direttamente.
- **Promozione:** solo dopo i gate e la QA richiesta, review e decisione di merge secondo #394. Controllare che head/base non siano cambiati. Un eventuale merge va verificato su main; produzione e post-merge smoke sono un esito separato. Non riutilizzare una QA di un bundle obsoleto.

## 2. Candidati verificati il 1 dicembre 2026

Base comune: `ac38d31164dc9ce79f5fe904c3e170703ec33b58`. I tre run hanno conclusion success e il relativo head; il commit nel file `deploy-provenance.json` è il merge di test di GitHub (due genitori verificati tramite API GitHub: base e head indicati).

| PR | Head | Run static smoke / artifact ID | Merge di test nel bundle | Preview segnalata dal provider |
| --- | --- | --- | --- | --- |
| #1952 | `c3eb0162f01b6b34a22e7c3a6489077db82d26b4` | [46466387830](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/46466387830) / 15400927252 | `732cdb61c95cb0c1e09b547009487da25ce26d84` | [7024125f](https://7024125f.lamezia-trasparente.pages.dev) |
| #1953 | `11789066a07bb47e38f5947ce6e574db700ea040` | [46466526384](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/46466526384) / 15401771135 | `d9ce7ac9efd26f9017e3b469c00e1d809119bc7b` | [daab5854](https://daab5854.lamezia-trasparente.pages.dev) |
| #1958 | `40b636f23a9ae2ecd13e01856ea330812c460989` | [46531494916](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/46531494916) / 15432646486 | `08d1c905a708d1da51bb7608d4ae13072294a4ff` | [be5d4720](https://be5d4720.lamezia-trasparente.pages.dev) |

Preflight effettivamente svolto sulle tre copie ZIP scaricate: tutti i CRC validi, nessun percorso assoluto o con segmento `..`, file index e shell delle route `/convocazioni`, `/proposte-civiche`, `/promessometro`, `/organi` presenti; riferimenti locali JS/CSS sotto `/assets/` nelle cinque shell presenti. I redirect dichiarano canonicalizzazione delle route e fallback SPA per i percorsi interni; non si è verificata la loro esecuzione sul provider.

SHA-256 delle copie scaricate (non promessa di riproducibilità byte-per-byte dello ZIP su un nuovo download):

- #1952: `1db2ee4b5ef4d1a1eeb7518871b10772d89318c58e3a2f610c59e7da914950ee`
- #1953: `d571d5e2b33331b2e43264a7ead58b7ee7e914d89e2b4db1535288ac6ac7e747`
- #1958: `865740870b612987ca3d6f8362b47744c02bf35a4c51683f5511b3ad12afcf6b`

**QA browser: non eseguita**. DNS non risolve la preview nel runtime; tentativo di navigare con Chromium/Playwright su artefatto servito in locale ha restituito `net::ERR_BLOCKED_BY_ADMINISTRATOR` prima del rendering. Nessuna schermata o esito di interazione acquisito. Nessun bypass o modifica di policy. I run CI restano verdi; nessuna promozione di produzione certificata. La durata di conservazione degli artefatti nel workflow è sette giorni: usare un run nuovo se scaduti e ricontrollare head/base.

### Aggiornamento operativo — 3 dicembre 2026 (non è una QA)

La tabella del 1 dicembre è **storica**: non usare quei bundle per autorizzare merge o attestare produzione. Main osservato: `570cfd6a2aefe36e40edc39ea3caf1d0daf00f02`; CI push [47039070882](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/47039070882) success dopo l'integrazione documentale #1963.

| PR | Head osservato | Preview segnalata | Esito e prossima verifica |
| --- | --- | --- | --- |
| #1952 | `b15042d5d3cd3531de4d6d58e0a9b1ee52492ada` | [8f73afdb](https://8f73afdb.lamezia-trasparente.pages.dev) | Integrata separatamente nel commit `30637e57b910489750b51811aaa1d7e05a3061b9`; H1–H3 e A1 da verificare retrospettivamente su build identificata. Nessuna attestazione di produzione. |
| #1953 | `799346a48f03599d9c3f4af428dce4bdff033f4b` | [b0c9a4ae](https://b0c9a4ae.lamezia-trasparente.pages.dev) | [CI](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/46989397529), [smoke](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/46989397555), [hook](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/46989397539) success sullo head; base arretrata. R1–R4 e A1 in HOLD: riallineare prima della QA sul nuovo head. |
| #1958 | `40b636f23a9ae2ecd13e01856ea330812c460989` | [be5d4720](https://be5d4720.lamezia-trasparente.pages.dev) | Gate storici success; base arretrata. S1–S2 e A1 in HOLD fino a riallineamento e QA. |

Il controllo HTTPS del 3 dicembre ha restituito curl exit 6 / HTTP 000 per tutti e tre i domini. Il connettore browser non dispone del contesto del browser originario. Nessun rendering o misura di journey effettuati; le preview sono soltanto segnalazioni del provider. Non modificare policy, protezioni o DNS per aggirare il blocco.

Per l'handoff: registrare H1–H3 come QA retrospettiva, non come gate pre-merge eseguito; per R1–R4 e S1–S2 acquisire un head riallineato e i nuovi run, poi documentare separatamente i due viewport. Un'eventuale regressione va riprodotta con URL, viewport e SHA prima di aprire un fix. Mantenere distinti `blocked` (tentativo impedito) e `not_run` (journey non percorso); nessun esito PASS di browser in questa revisione.


### Controllo della build corrente e separazione della produzione

Prima di riprendere la QA retrospettiva della homepage, controllare anche la revisione corrente del dataset delle convocazioni: main `e1d9f13ffffa98f010ae69358b8979c5a8a416a1` (3 dicembre) include #1973 e modifiche ai test delle sedute in homepage. Il risultato H2 dipende sia dalla data/ora di prova sia dalla revisione dei dati. Non riutilizzare come atteso il numero o l'identità delle convocazioni di una preview storica. Annotare insieme allo SHA l'ora di prova e le schede canoniche attese dal dataset della medesima build; per ogni scheda raggiunta distinguere convocazione da prova di svolgimento. Se il candidato non include gli aggiornamenti di main, non attestare H2 per main sulla base della sola preview storica.

Per attestare la pubblicazione, controllare i **job e step effettivi** e non solo la conclusion del workflow. Sul main sopra indicato [CI 47168593213](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/47168593213) e [smoke 47168593124](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/47168593124) risultano success; [Cloudflare 47168593208](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/47168593208) ha lo step Deploy to Cloudflare Pages skipped, [Pages 47168593044](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/47168593044) il job Deploy static fallback skipped. Non attestano produzione. Registrare separatamente il deployment effettivo (provider, URL pubblico, SHA/provenienza e risultato smoke sul pubblico) e gli esiti H1–H3. In assenza di prova di versione sul pubblico, registrare produzione non verificata anche se il sito è raggiungibile.

### Verifica della freschezza e della consegna dei dati — 4 dicembre 2026

Il publish Cloudflare può essere delegato all'integrazione Git nativa: lo step Wrangler saltato, da solo, **non** prova mancata pubblicazione. Nel [job 145382154220](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/47430486304/job/145382154220) il controllo remoto con `--expected-commit` ha inizialmente riscontrato una versione precedente, poi ha stampato "Public contracts smoke passed" alle 22:40:44 CET per `f3fe3f35b4b8f77a478149a4e15a57a74864be92`. Questo prova la versione pubblica al momento del controllo, non il rendering delle singole schede né la pubblicazione di un commit successivo.

Prima di qualsiasi nuova modifica UX, eseguire il confronto di freschezza richiesto dal titolare usando gli aggiornatori esistenti, senza acquisizioni concorrenti. Per ciascuna serie tenere distinti: periodo ufficiale disponibile, ultimo controllo riuscito (anche invariato), acquisizione/materializzazione effettiva, commit contenente i dati, ultima pubblicazione verificata e prova puntuale sul sito. Una data ignota resta ignota; non dedurre la data di acquisizione dalla data di merge, né il periodo dei dati dalla data del controllo. Registrare URL, ora e SHA della verifica; non memorizzare documenti personali dell'Albo.

| Controllo | Evidenza necessaria | Esito da registrare se manca |
| --- | --- | --- |
| Albo JCityGov | Griglia ufficiale e riepilogo aggregato concordanti; timestamp dell'osservazione; versione pubblica e visualizzazione del conteggio con fonte e limite; storico Tinnvision immutato | Fonte non verificabile oppure versione/rendering non verificati, senza cancellare dati storici |
| Schedulazione Albo | Run naturale in fascia Europe/Rome con lettore e controllo fonte realmente eseguiti, non soltanto guard verde | Non eseguito se il guard salta checkout/lettore. Esempio: [47433791988](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/47433791988), ore 22:59 CET, skip previsto; non è prova di ripristino |
| Open Data | Confronto di ciascuna scheda con il manifest, la fonte e la cadenza; mese/anno di riferimento e controllo invariato separati; rilevare errori senza sovrascrivere l'ultimo estratto valido | Fonte non raggiungibile, parziale, più vecchia, licenza non verificata o periodo ignoto, secondo l'evidenza; non classificare un estratto come nuova osservazione |
| Demografia ISTAT | Distinguere estratto statico con data e stato di stima dalla serie versionata; in caso di HTTP 503 non nascondere il fallback o indicarlo come risposta API riuscita | API canonica non verificata; riferimento statico distinto |
| Aeroporto | Verifica manuale del mese disponibile e dell'equivalenza delle definizioni (totali vs commerciali); rispetto dei limiti del consenso | Integrità della copia non equivale a verifica fonte; niente prelievo automatizzato senza autorizzazione |
| Pubblicazione | Smoke remoto della versione attesa o discendente verificato; poi aprire /albo e /opendata su desktop/mobile e confrontare fonte, periodo e conteggi; registrare esito separato | Versione non verificata o rendering non verificato, senza dedurre indisponibilità al pubblico da un blocco locale |

**Caso di controllo — 5 dicembre 2026.** Le PR #2004 (250 avvisi attivi, griglia e CSV riconciliati alle 09:00 CET) e #2005 (giorno climatico 04/12, Open-Meteo Forecast, non ERA5 né misurazione di stazione) sono aggiornamenti manuali verificati separatamente. Una diminuzione del conteggio corrente dell'Albo non è di per sé regressione, revoca o cancellazione dello storico: non attribuire cause senza evidenza. Per il clima distinguere la finestra recente Forecast dall'archivio storico senza riscrivere le osservazioni precedenti. Il [job pubblico 145642532164](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/47509895425/job/145642532164) ha superato il controllo di versione alle 11:33:48 CET per `0ca3cf0e20eb5a1dd3c7e04ca4b07ca33405f9b4` o discendente verificato; non prova il rendering delle schede né che i cron Albo/clima siano ripartiti. Registrare separatamente il ripristino della cadenza solo quando un run naturale ha eseguito davvero il lettore e acquisito/validato la fonte.


Esempio di distinzione fra regressione e fonte: [47430486326](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/47430486326) falliva nei test per fixture mancante; #2001 l'ha corretta. Il successivo [47435321036](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/47435321036) ha superato i test e controllato le tre risorse comunali, ma l'interrogazione indipendente SDMX è terminata con curl 28; i dati precedenti sono stati conservati. Non indebolire i controlli per ottenere un workflow verde. Questi sono esempi storici, non esiti della QA browser.

## 3. Ripetere il preflight senza nuovo workflow o dipendenze

In un ambiente autorizzato, aprire il run GitHub e scaricare l'artefatto per lo SHA attuale. Controllare dalla scheda run la conclusion e lo head; confrontare i due genitori di `deploy-provenance.json.commitSha` tramite pagina commit/API. Non confondere SHA del merge di test con lo head. Per lo ZIP già scaricato, usare questo controllo locale in Python 3 (sola libreria standard; nessuna estrazione o chiamata esterna):

```bash
python3 - "<percorso ZIP>" "<SHA merge di test verificato>" <<'PY'
import hashlib, json, pathlib, re, sys, zipfile

archive, merge_sha = sys.argv[1:]
with open(archive, "rb") as stream:
    print("ZIP sha256:", hashlib.sha256(stream.read()).hexdigest())
with zipfile.ZipFile(archive) as z:
    names = z.namelist()
    assert len(names) == len(set(names)), "duplicate archive entry"
    assert all(not n.startswith("/") and ".." not in pathlib.PurePosixPath(n).parts
               for n in names), "unsafe archive path"
    assert z.testzip() is None, "corrupt ZIP"
    provenance = json.loads(z.read("deploy-provenance.json"))
    assert provenance["repository"] == "colazeta/Lamezia-Trasparente-Monitor"
    assert provenance["commitSha"] == merge_sha, "wrong build provenance"
    for page in ("index.html", "convocazioni/index.html", "proposte-civiche/index.html",
                 "promessometro/index.html", "organi/index.html"):
        html = z.read(page).decode()
        assets = re.findall(r"""(?:src|href)=["'](/assets/[^"'?#]+)""", html)
        assert any(p.endswith(".js") for p in assets), f"missing JS: {page}"
        assert any(p.endswith(".css") for p in assets), f"missing CSS: {page}"
        assert all(p.lstrip("/") in names for p in assets), f"missing asset: {page}"
    print("PASS — preflight statico soltanto, QA browser non attestata")
PY
```

Per una build estratta da archivio fidato, il controllo statico esteso già disponibile nel repository è `node scripts/check-v0-static-fallback.mjs --dist <directory>` (usare il checkout corrispondente). Per un'anteprima locale utilizzare un server statico autorizzato con fallback SPA e conservazione della query string; non trattare un semplice server di file come implementazione del Worker Cloudflare. Non effettuare autenticazione, operazioni di scrittura o accesso a servizi a pagamento.

## 4. Journey browser: matrice ripetibile

Usare un profilo pulito, desktop 1440×900 e mobile 390×844, lingua italiana, fuso Europe/Rome. Annotare timestamp e viewport effettivi. Per ogni riga registrare pass/fail/not_run/blocked, URL finale, step effettuati, eventuale evidenza visiva e difetto riproducibile. Tutte le righe sotto sono **not_run** al 1 dicembre 2026; non estrapolare i test DOM a risultati browser.

| ID | PR | Percorso e azione | Risultato atteso |
| --- | --- | --- | --- |
| H1 | #1952 | / → sezione “Segui le questioni della città” → Proposte civiche; ritorno browser; Impegni programmatici | Due link visibili senza aprire disclosure; route /proposte-civiche e /promessometro corrette; ritorno utilizzabile |
| H2 | #1952 | / → “Prossime convocazioni documentate” → prima scheda disponibile → archivio e ritorno | Al massimo tre convocazioni future rispetto all'orario di prova, ordine cronologico, link e limite visibili; nessun record demo/editoriale/trascorso o già svolto; stato vuoto prudente se nessun record |
| H3 | #1952 | / → sedute, contratti, organi; ispezione “Dall’archivio delle sedute” | I tre percorsi precedenti restano raggiungibili, esempi distinti dal calendario |
| R1 | #1953 | Aprire direttamente /proposte-civiche?proposta=microforesta-urbana-lamezia-respira-vescio-scaramuzzino-2026; ricaricare; seguire “Sedute collegate” | Dossier corretto e query preservata anche con redirect; destinazione /convocazioni/albo-2026-287714-commissione-iii-2026-11-30; protocollo e fonte/limiti leggibili, non prova di discussione/esito |
| R2 | #1953 | Dalla stessa seduta seguire “Proposte civiche collegate” → microforesta; usare back/forward e “Torna all’archivio delle proposte” | Navigazione inversa e URL univoco funzionanti; ritorno all'archivio senza query residua; fonte primaria distinta dal link interno |
| R3 | #1953 | /convocazioni/editorial-consiglio-aperto-scordovillo-2026-11 → due dossier distinti; ricarica e ritorno | Entrambi i dossier apribili senza confondere i promotori; fonte editoriale e limiti espliciti, nessuna attribuzione aggiuntiva |
| R4 | #1953 | /proposte-civiche?proposta=qa-id-inesistente | “Proposta non trovata” e accesso all'archivio; nessun dossier sintetizzato |
| S1 | #1958 | Aprire ricerca globale; query “Paolo Mascaro” e “Scordovillo” | Profilo pubblico e Seduta etichettati; stato non verificato per la seduta editoriale; titolo, descrizione e stato leggibili, nessun troncamento/overflow |
| S2 | #1958 | Sostituire query con “zzzzinesistente”; selezionare “Consulta l’archivio delle proposte civiche” | Risultati precedenti rimossi; fallback apre /proposte-civiche senza query; nessuna proposta inventata |
| A1 | tutte | Tab/Shift+Tab, attivazione link con Enter, apertura/chiusura ricerca con Escape; scorrimento e ritorno su mobile | Focus percepibile, nessun focus trap imprevisto, nessun elemento essenziale fuori viewport, azioni leggibili senza scorrimento orizzontale indesiderato |

Non è un audit WCAG. Per H2 non usare come atteso un calendario congelato a novembre: il componente dipende dall'orologio. Per R1–R3 contare i passaggi interni e quelli verso la fonte separatamente; obiettivo #1951 ≤3, non risultato misurato. Verificare che un collegamento esterno sia effettivamente distinguibile e puntuale; se la fonte esterna non si apre, distinguere problema di accesso da assenza di evidenza. Non attribuire nuovi fatti civici a partire da QA.

## 5. Registro minimo e decisione

```text
PR / head / base / run / artifact-merge-SHA / preview:
Ambiente (preview | static local) / browser e versione / timestamp:
Journey ID / viewport / esito / URL finale / passaggi / difetto o evidenza:
Gate CI e review sullo head attuale:
Limiti (rete, fonti, API, worker, redirect, responsive):
Decisione (hold | eligible for ordinary review) e motivazione:
Merge SHA / production deployment (non verificati se assenti):
```

Non segnare pass se il browser non ha renderizzato e percorso il sito. Tenere separati #1952, #1953, #1958 e rieseguire la verifica sull'head/base successivi a ciascun eventuale merge; non accumulare nuove feature UI finché questo batch non è revisionabile. Il presente protocollo non autorizza automaticamente merge, deploy, spesa o modifica dei controlli protetti.

### Controlli senza nuova materializzazione e handoff (5 dicembre 2026)

- **Albo:** [run programmato 47541349241](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/47541349241/job/145740098166), fascia Roma 17, fonte interrogata alle 17:19:58 CET, 250 avvisi, `candidateChanged:false` e `localWrite:false`. Registrare l'ultimo controllo riuscito separatamente dalla materializzazione delle 09:00 e dalla pubblicazione; non aggiornare artificialmente l'osservazione pubblicata se il contenuto è invariato. Nessuna deduzione di revoca dallo snapshot corrente.
- **Open Data:** [run 47536503251](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/47536503251/job/145725050059), risorse comunali invariate e controllo ISTAT indipendente riuscito; aeroporto: sola integrità della copia (322 mesi fino a ottobre), non consultazione della fonte. Nessun aggiornamento da pubblicare. Non attribuire al catalogo una nuova data di acquisizione per un semplice controllo.
- **Clima:** [run 47530013216](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/47530013216/job/145704860902), già coperto il 4 dicembre; proposta di soli metadati respinta al passaggio PR. [#2009](https://github.com/colazeta/Lamezia-Trasparente-Monitor/pull/2009) conserva ora i file se intervallo e metadati coincidono, rifiuta incongruenze e distingue assenza di richiesta alla fonte da acquisizione riuscita. Test sintetici e replay riferiti nella PR; esecuzione naturale successiva non ancora verificata. Non promuovere il ramo del run precedente.
- **PNRR:** [#2008](https://github.com/colazeta/Lamezia-Trasparente-Monitor/pull/2008) protegge il candidato appena validato da un riuso di ramo non equivalente; non risolve il divieto Actions di creare PR. Prima di ogni handoff confrontare albero e base esatti, non presentare una copia precedente come risultato dell'ultimo run. Nessuna modifica di permessi.

Questi controlli sono evidenze operative, non risultati dei journey browser. Verificare sempre separatamente versione pubblica e rendering; [smoke remoto del commit 086582d4](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/47519973648/job/145673891906) riuscito alle 13:31:08 CET, non certifica il rendering della nuova scheda ferroviaria #2007 né il deploy degli aggiornamenti solo script successivi.


### Evidenze aggiornate — 7 dicembre 2026: browser mobile nel runner esistente

I precedenti HOLD di integrazione sono storici: #1952, #1953 e #1958 risultano ora integrate separatamente. La verifica browser è stata resa ripetibile nel job CI esistente tramite ChromeDriver e `scripts/check-proposal-mobile.mjs`, su un server statico della build del candidato, con emulazione touch (390 × 844, DPR 2). Non è una prova della preview remota né un audit visuale desktop. Non sono stati aggiunti costi, workflow o dipendenze in questo batch documentale.

| PR / head esatto | Merge su main | Evidenza verificata |
| --- | --- | --- |
| #1952 / `b15042d5d3cd3531de4d6d58e0a9b1ee52492ada` | `30637e57b910489750b51811aaa1d7e05a3061b9` | [CI](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/46979406119), [smoke](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/46979406237), [hook](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/46979405807) success; nessuno step Chrome in quel job. H1–H3 restano da documentare retrospettivamente. |
| #1953 / `4cedbd40dc95d81420550faa193ec60575e60fbe` | `b54dbdeb39e5f619d578fbc1934ec78cdabefaf2` | [CI/browser](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/47826692174/job/146654754412), [smoke](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/47826692367), [hook](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/47826724657), [review](https://github.com/colazeta/Lamezia-Trasparente-Monitor/pull/1953#issuecomment-7483145969) success/senza rilievi. Il log ChromeDriver 158.0.8127.88 attesta URL condivisibile e navigazione touch inversa, fonte/limite e overflow nei controlli selezionati. |
| #1958 / `a0558f4cf924b5a5df109c397ab78265b87961e4` | `eb344e850ef57a234d6501d285ff6ea90ea617b5` | [CI/browser](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/47832017550/job/146673084947), [smoke](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/47832017360), [hook](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/47832077810), [review](https://github.com/colazeta/Lamezia-Trasparente-Monitor/pull/1958#issuecomment-7483928202) success/senza rilievi. Il log attesta anche ricerca mobile, tipo e cautela della seduta Scordovillo e fallback all'archivio. |

**Copertura effettiva:** R1/R2 parziale (URL diretto e link bidirezionali, non ricarica, history back/forward o apertura esterna della fonte); S1 parziale (Scordovillo, non Paolo Mascaro); S2 verificato per il fallback touch senza dossier; A1 parziale (viewport 390, touch target selezionati ≥44 px e overflow ≤1 px, non tutta la tastiera/focus/contrasto). R3/R4 e tutti i controlli desktop della matrice non attestati da questi log. Non dichiarare 5/5 journey o conformità WCAG.

Il [job #2038](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/47855799794/job/146756294589) sullo head `f6e8cf1febe0529c746b332ca5eaa84dff7cf0cf` attesta quattro sequenze mobile: dossier bidirezionale, ricerca, accessi diretti home → Albo → back → Open Data introdotti da #2036, avviso condiviso di più date → IV Commissione. Quest'ultima prova congela l'orologio al 7 dicembre 2026 ore 12 per riproducibilità: non attesta il calendario al momento della lettura. Non attribuisce le voci dell'agenda comune a una singola data né prova lo svolgimento. Il link comunale presente nel markup non equivale alla verifica della sua destinazione esterna.

**Produzione separata:** [job 146760876382](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/47857092025/job/146760876382) ha superato alle 16:42:47 CET il controllo remoto di provenienza per `2fe39811a16619d76f660e70826fc2827be501dc` o discendente verificato (24 contratti, 40 route sitemap, 4 asset JS). I primi cinque tentativi trovavano ancora `a8b80064`; lo step Wrangler era skipped perché il publish è delegato all'integrazione Git. Prova di versione, non attestazione del rendering puntuale del sito pubblico.

**Freschezza:** il manifest al medesimo main indica clima fino al 6 dicembre, materializzazione 7 dicembre 15:38:42 CET, distinta dalla data della nuova osservazione. #2037 documenta la riconciliazione verificata di quattro giornate provvisorie (28 novembre–1 dicembre) con ERA5-Seamless, senza nuovo giorno; non usare un divieto assoluto di correzione delle osservazioni storiche quando una rianalisi della stessa fonte è verificata e tracciabile. Snapshot JCityGov: 222 avvisi osservati il 7 dicembre alle 10:02:59 CET; non è lo storico Tinnvision. Il manifest mantiene aeroporto ottobre 2026 (integrità copia), ISTAT 1 gennaio 2026 (stima), famiglie per componenti 2023, stranieri 2025, famiglie per figli senza anno. Questa lettura del repository non è una nuova acquisizione delle fonti o una verifica delle schede pubbliche.

**Human Decision Ledger:** nessun nuovo blocco da sottoporre al titolare; non retrodatare le verifiche di #1952, non considerare chiusa l'intera matrice P0/P2. Usare il runner browser esistente per le prove mancanti, evitando nuovi servizi e mantenendo separate le verifiche di preview e produzione. La presente PR resta documentale; richiede i gate ordinari sul nuovo head.


### Evidenze aggiornate — 9 dicembre 2026: copertura browser e consegna

Main osservato: `49738c597b7e0f59527832dddac351e302eadf46`. La [CI post-merge 48271548234, job 148190394234](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/48271548234/job/148190394234) è success; il log ChromeDriver del 9 dicembre 10:35 CET attesta 12 sequenze mobile a 390 px e 2 desktop su build statica. Non si tratta di 14 journey completi della matrice né di una certificazione WCAG.

| Controllo della matrice | Evidenza attuale | Limite residuo |
| --- | --- | --- |
| H1/H2/H3 | Accessi diretti home → Albo/Open Data (mobile); due avvisi VI Commissione raggiungono le rispettive schede | Non tutti gli ingressi della homepage o la selezione cronologica reale al momento della lettura |
| R1/R2 | Dossier con URL diretto, link inversi, ricarica su entrambe le route e back/forward desktop; fonte e limite presenti | Non apertura effettiva di tutte le fonti esterne |
| R3/R4 | Nessuna attestazione completa in questo job | Non promuovere a PASS |
| S1/S2 | Ricerca Scordovillo e fallback all'archivio; ricerca sedute visibile, dettaglio e due ritorni; ricerca Consiglio 21 luglio con quattro link alle decisioni | Non tutti i temi, persone o filtri |
| A1 | Tab, Shift+Tab, Enter e focus-visible sui due link civici desktop; touch e overflow in sequenze selezionate | Non contrasto misurato, audit completo dell'ordine del focus o verifica manuale della preview |

Nuovi percorsi documentati: scheda di freschezza → dettaglio aeroporto → stesso controllo al ritorno; tema Turismo → totali, tabella mensile, CSV e assenza di overflow. #2058 risulta integrata il 9 dicembre alle 07:02 CET: la guardia sui metadati preserva le tre relazioni esistenti, senza promuovere i loro stati o inferire altre connessioni. Il nuovo dataset #2068 riporta 48.069 arrivi e 78.320 pernottamenti nel 2025, dodici mesi e workbook ISTAT del 15 luglio 2026 verificato dalla PR il 9 dicembre; flag (f) e discontinuità di perimetro da conservare. [Fonte primaria](https://esploradati.istat.it/databrowser/DWL/Servizi/DCSC_Occupancy_in_collective_accommodation.zip). Non è un nuovo aggiornamento automatico e non misura i passeggeri aeroportuali o l'imposta di soggiorno.

**Freschezza (lettura 9 dicembre):** manifest sul main: clima fino al 7 dicembre, materializzato 8 dicembre 02:03 CET, cadenza giornaliera; ultimo run pianificato reperito [48109183391](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/48109183391) dell'8 dicembre. Manca attestazione del giorno 8 dicembre: non attribuire il ritardo alla fonte o al codice prima del log del nuovo run. Aeroporto ottobre 2026 confermato sulla [pagina Assaeroporti](https://assaeroporti.com/dati-di-traffico/); ISTAT [popolazione residente](https://demo.istat.it/app/?i=POS) 1 gennaio 2026. Stranieri 2025 e famiglie per figli (periodo non dichiarato), materializzati 6 dicembre, ultimo controllo delle risorse comunali documentato l'8 dicembre; composizione famiglie 2023, materializzata 1 settembre. Il [Comune](https://www.comune.lamezia-terme.cz.it/it/documenti_pubblici/atti-di-albo-pretorio) distingue esplicitamente JCityGov dal 12 ottobre e Tinnvision fino all'11 ottobre; ultimo run pianificato reperito [48142562406](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/48142562406) dell'8 dicembre, 232 avvisi secondo il checkpoint precedente. Nessun nuovo riconteggio indipendente; non riscrivere lo storico. Non avviare refresh concorrenti.

**Produzione:** [job 148190394972](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/48271548377/job/148190394972) ha stampato Public contracts smoke passed alle 10:32:39 CET, con expected commit `49738c597b7e0f59527832dddac351e302eadf46` e allow-newer-main. Step Wrangler skipped, controllo remoto eseguito; versione attesa o discendente verificato. Il tentativo di accesso diretto a /albo, /opendata e /deploy-provenance.json dal verificatore web non ha restituito contenuto accessibile. Nessuna attestazione di rendering puntuale in produzione o su preview remota.

**Human Decision Ledger:** nessun nuovo permesso, costo o decisione umana necessaria per questo aggiornamento documentale. Non duplicare #1971 o il censimento #1963. Restano aperti la verifica del nuovo run di acquisizione, i journey incompleti e la verifica manuale della preview.


### Evidenze aggiornate — 9 dicembre 2026, sera: ricerca diretta e recupero URL

Main `3aadd2cfad3c8deee4f72da63b29cadd5892074b`. #2074 (ricerca di proposte civiche), #2075 (recupero di un modulo di route temporaneamente indisponibile) e #2076 (accesso alla ricerca dalla testata mobile) risultano integrati separatamente. La [CI push 48409885220, job 148682256928](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/48409885220/job/148682256928) è success: il log ChromeDriver alle 22:33–22:34 CET riporta 17 sequenze mobile e 2 desktop su build statica; la suite frontend riporta 1.700 test superati. Non sono 19 journey completi della matrice.

- S1: un tap sulla ricerca in testata, senza aprire il menu, quindi apertura del risultato Proposta civica etichettato con bersaglio di 44 px. Non attesta tutte le query o la ricerca persone.
- R1/A1: recupero di un modulo di route temporaneamente mancante mantenendo l'URL esatto del dossier; resta distinta dalla verifica degli errori della fonte o dell'API. R3/R4, contrasto e verifica manuale della preview non attestati.
- Albo: accesso rapido che salta gli avvisi di servizio e porta il focus alla ricerca dell'archivio. Non prova freschezza dei dati.

**Freschezza:** snapshot JCityGov 221 avvisi, osservati il 9 dicembre alle 14:30:37 CET. Il [run programmato 48419617794](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/48419617794/job/148716998707) è verde ma avviato alle 23:23 CET; il guard ha saltato checkout, lettore e pubblicazione. Non è un nuovo controllo della fonte e non attesta ripristino della cadenza. Nessun aggiornamento dello storico Tinnvision. Il [run clima 48379955740](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/48379955740/job/148574930793), alle 19:57 CET, ha constatato che l'8 dicembre era già coperto, preservando i file: nessuna nuova interrogazione meteorologica attestata; materializzazione precedente alle 13:33 CET. Il [run Open Data 48400188876](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/48400188876/job/148647446872), alle 21:40 CET, ha effettivamente controllato le tre risorse demografiche comunali (metadati invariati) e l'estratto indipendente ISTAT (otto anni, ultimo 2026); aeroporto: sola integrità della copia. Non confondere ultimo controllo, nuova acquisizione e pubblicazione. Nessuna modifica alle finestre di acquisizione o ai permessi.

**Produzione:** [job 148682256876](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/48409885371/job/148682256876) ha eseguito lo smoke remoto con expected commit e allow-newer-main e ha stampato Public contracts smoke passed alle 22:31:44 CET. Attesta la versione attesa o un discendente verificato, non il rendering puntuale in produzione.

**Human Decision Ledger:** nessun nuovo fatto civico o decisione umana introdotti. Il limite dello scheduler Albo era già noto; preservare il guard finché una modifica della finestra non è valutata esplicitamente. Priorità residua: verificare un run naturale che interroghi JCityGov e completare i journey mancanti (in particolare persone/atti, fonti esterne e contrasto), senza duplicare i test già integrati.

### 10 dicembre 2026 — controllo sul main e prosecuzione QA

- Main `204d727ce124583d791d7fefc6561fdf4b8316da`, [CI push 48474338592/job 148906087188](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/48474338592/job/148906087188): 22 sequenze mobile e 2 desktop nei log; 1705 test frontend e 80 API superati. Nuove evidenze rispetto alla precedente rilevazione: filtro Turismo nella prima schermata, copia e riapertura dell'URL esatto del dataset, ritorno dalla scheda aeroporto con ripristino del controllo, dotazione comunale datata distinta dalle assunzioni pianificate, due dossier asili con fonti. I test su build statica non sostituiscono QA manuale o controllo visivo della produzione.
- [Smoke Cloudflare 48474338611/job 148906087372](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/48474338611/job/148906087372): pubblicazione diretta Wrangler saltata (integrazione Git); tre tentativi iniziali con SHA precedente, poi `Public contracts smoke passed` alle 05:46:46 CET con SHA atteso o discendente verificato. Non è verifica puntuale di tutte le schede.
- Freschezza: clima al 9 dicembre, 13127 osservazioni, copia generata il 10 dicembre alle 00:03:14 CET. Albo snapshot ancora 221 avvisi, osservati il 9 dicembre alle 14:30:37 CET; il run naturale serale ha saltato il lettore fuori finestra. Non confondere snapshot invariato con nuova osservazione. Assaeroporti conferma ottobre 2026; ISTAT POS 1 gennaio 2026. Non riconfermati griglia JCityGov e CSV comunali in modo indipendente. Nessun aggiornamento concorrente o variazione delle finestre.
- Residui: percorsi amministratori e atti, contrasto e resa visiva del focus, apertura effettiva delle fonti esterne, QA manuale della preview. Nessuna certificazione WCAG. Mantenere separati esiti browser, fonte, acquisizione e attestazione di pubblicazione.


### 12 dicembre 2026 — matrice QA del redesign #2212 (P2)

Base osservata: main `8c3647b2ba7473d6e84e0e29c2c56266fd45c0eb`, merge della [#2212](https://github.com/colazeta/Lamezia-Trasparente-Monitor/pull/2212). Head della PR verificato nei check GitHub: `1e5039e5b3d351b9020533b6eb6a557a807f1a94`. I tre gate obbligatori sono verdi; [log CI](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/49022425829/job/150787029706): 371 suite, 2233 test frontend, 91 API; interazione Chrome desktop con Tab, Shift+Tab, Enter e focus visibile sui due collegamenti civici. Il controllo accessorio [Atlas validation 49022425814](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/49022425814) risulta failure, ma l'API jobs restituisce zero job: causa non diagnosticata, non classificare l'atlante come validato da quel workflow.

La descrizione della #2212 documenta 32 configurazioni Chromium da 320 a 2560 px, 10 viste Axe, 215 test mirati, quattro percorsi degli atlanti a 390 e 1366 px, rientro dagli affitti alle vendite tramite Indietro, focus sul titolo aprendo il link diretto e test con caricamento ritardato dei contratti. La posizione iniziale delle convocazioni a 390 × 844 passa da 762 a 661 px secondo questa prova. Sono evidenze della PR, non misure riprodotte in questo ciclo né certificazione WCAG.

| Percorso da ripetere sul prossimo candidato | URL / azione e criterio di accettazione | Stato evidenza |
| --- | --- | --- |
| Accesso agli atlanti | `/#atlanti` aperto da nuova scheda, anche con contratti in caricamento: titolo focalizzato, nessuno spostamento tardivo dopo scorrimento manuale; quattro destinazioni nel menu Esplora | QA descritta in #2212, rendering indipendente non eseguito |
| Ricerca per sezione | Cercare “affitti”, aprire `/atlante-territoriale?tema=casa&mercato=rent`, cambiare mercato, Indietro e ricarica; cercare “appalti” e “fornitori” distinguendo contratti e incarichi | QA descritta in #2212, non estendere il risultato a query diverse |
| Convocazioni | Home a 390 × 844 e desktop: apertura della prima convocazione, fonte, ritorno e ricarica; mantenere distinta calendarizzazione da seduta svolta | Posizione iniziale documentata; journey fonte/ritorno completo da ripetere |
| Proposta e amministratore | Ricerca esatta, scheda, relazione esplicita, organo e fonte documentale distinta, ritorno con contesto | Tastiera verificata nel log CI, catena completa e URL della fonte da verificare |
| Contratti e fonte | `/contratti?categoria=scuola&fase=proroghe`, dettaglio CIG, riferimento Albo e ritorno con filtri; non equiparare liquidazione a pagamento | Smoke remoto precedente, nessun rendering indipendente di indice, scheda e fonte in questo ciclo |

Per tutte le righe registrare viewport, SHA/URL della preview, query iniziale/finale, passaggi interni effettivi, focus e scroll, esito della fonte esterna e limite. Se una delle fasi manca, registrare PARTIAL o HOLD; non derivare percentuali di successo dai singoli controlli. Ripetere con tastiera e touch, senza duplicare le suite già presenti.

**Separazione dei gate:** il [check Cloudflare](https://github.com/colazeta/Lamezia-Trasparente-Monitor/runs/150789629238) sul main sopra indicato è success; l'ultimo smoke remoto letto direttamente in log è quello [49022410117/job 150786944790](https://github.com/colazeta/Lamezia-Trasparente-Monitor/actions/runs/49022410117/job/150786944790) per `8ee02c28` alle 21:29:25 CET (286 contratti, 42 route, 3 asset). Non attribuirlo al merge successivo senza prova. Il dominio personalizzato, Pages e la griglia ufficiale non restituiscono contenuto al verificatore di questo ciclo. Nessuna nuova QA visuale o dichiarazione di deploy indipendente del redesign.

**Human Decision Ledger:** nessun nuovo fatto civico, spesa, workflow o permesso modificato da questo aggiornamento documentale. P1 #2098/#2123 restano candidati distinti, da integrare solo su base corrente con gate/review. Il runbook non sostituisce la revisione delle relazioni o l'acquisizione dei dati.
