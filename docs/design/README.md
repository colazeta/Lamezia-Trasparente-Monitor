# Registro delle scelte grafiche

Lo stato di avanzamento delle pagine è in [stato-frontend](stato-frontend.md). Una scheda per versione in [versions](versions/). Per trovare la decisione relativa a una pagina cercare la rotta nel campo `path`. Una scelta approvata può essere ancora in verifica. La verifica online riguarda sempre una revisione identificabile e un percorso utente.

## Come leggere una scheda

| Campo | Significato |
|---|---|
| `id` | Identificativo stabile, uguale al nome del file senza estensione |
| `path` | Rotta pubblica interessata |
| `source` | Decisione, PR o documento di riferimento |
| `approval` | Stato della scelta grafica, distinto dal rilascio |
| `mode` | Margine di adattamento autorizzato |
| `implementation` | Stato tecnico documentato |
| `dependencies` | Percorsi del repository da controllare prima di intervenire |
| `rules` | Vincoli propri di questa versione |
| `steps` | Passaggi per la verifica e la consegna |

Le modalità hanno effetti diversi sulla revisione.

- **FEDELE**. Riprodurre la scelta approvata per gerarchia, composizione, stati e interazioni. Motivare gli scostamenti necessari per accessibilità, adattamento ai dispositivi o uso di dati reali. Tornare alla decisione per le divergenze sostanziali.
- **EVOLUTIVA**. Conservare gli elementi esplicitamente approvati e documentare le modifiche con un confronto prima e dopo.
- **ISPIRAZIONE**. Usare il riferimento per orientare la proposta e sottoporre la soluzione risultante a valutazione autonoma.
- **non assegnata**. Le fonti non indicano una modalità. Una verifica tecnica positiva da sola non attribuisce una modalità né autorizza un nuovo disegno.

## Passaggio fra progettazione, sviluppo e verifica

1. Prima di scrivere leggere [AGENTS.md](../../AGENTS.md), la decisione e l'issue del modulo. Controllare [#2590](https://github.com/colazeta/Lamezia-Trasparente-Monitor/issues/2590), main, PR e dipendenze condivise. Registrare la presa in carico nell'issue assegnata.
2. Conservare il riferimento con revisione o URL stabile e indicare chi progetta e chi implementa quando noto. Una nuova scelta sostanziale ha una nuova scheda, collegata alla precedente. La storia delle verifiche rimane in Git e nella PR del modulo.
3. Partire da main su un ramo dedicato. Usare il prototipo come riferimento visivo. Collegare i dati alle fonti della piattaforma e verificare copertura, provenienza, stati vuoti ed errori. Rispettare [interfaccia](../interfaccia.md), [leggerezza](../leggerezza.md) e le regole del modulo.
4. Allegare alla PR i test e il confronto nelle dimensioni e nei temi concordati. Documentare tastiera, ritorno, leggibilità dei dati e differenze residue. Aggiornare solo la scheda pertinente.
5. Dopo l'integrazione registrare commit, build e distribuzione. Verificare separatamente il percorso pubblico e i dati visibili secondo la [procedura di rilascio](../deploy/cloudflare-pages.md). In caso di regressione identificare l'ultima versione verificata e proporre un ripristino tramite PR.

## Riferimenti iniziali

- [Legalità C8](versions/legalita-c8.json) per la raccolta Cronaca e Presìdi comunali.
- [Osservatorio D2](versions/osservatorio-d2.json) per ricerca e grafici.
- [Home Civic Service](versions/home-civic-service.json) per il confronto storico della pagina iniziale.
- [Vivere Lamezia A](versions/vivere-lamezia-a.json) per la raccolta con agenda.

## Catture ripetibili

Eseguire dalla radice con Python 3.11 o successivo, Playwright per Python e Chromium disponibili. Pillow serve solo al confronto. I test unitari non richiedono rete o browser.

```sh
python -m unittest discover -s scripts -p test_visual_review.py
python scripts/visual_review.py legalita-c8 --base http://127.0.0.1:4173 --output /tmp/c8-locale
python scripts/visual_review.py legalita-c8 --output /tmp/c8-online --compare /tmp/c8-locale
```

Sostituire `legalita-c8` con `vivere-lamezia-a`, `osservatorio-d2` o `home-civic-service`. La rotta è letta dalla scheda. Prima di aggiungere una nuova versione associare in `READY` i selettori che ne dimostrano il rendering. Una pagina precedente alla versione richiesta può fallire questa verifica.

Il server locale deve essere già avviato su `http://127.0.0.1:PORTA`. Omettendo `--base` si usa l'origine di produzione configurata nel progetto. Usare una cartella di destinazione vuota. Ogni sessione genera 16 PNG della finestra visibile in Chromium, ad esempio `legalita-c8-dark-390x844.png`. Le larghezze sono 320, 360, 390, 768, 1024, 1280, 1440 e 1920 px. L'altezza è 740 px a 320, 844 a 390 e 900 negli altri casi. I temi chiaro e scuro sono impostati tramite `rlt-theme`, con scala 1, movimento ridotto e fuso Europe/Rome.

In produzione lo script legge `deploy-provenance.json` prima e dopo tramite `public_routes.revision`. Se la revisione cambia, il comando fallisce e `manifest.json` riporta `stable: false`. In locale i campi di provenienza sono nulli. Un errore di acquisizione può lasciare PNG parziali senza manifest. Ripetere in una nuova cartella.

Con `--compare` fornire PNG omonimi delle stesse dimensioni. Il manifest misura per ogni immagine lo scorrimento orizzontale eccedente in pixel, l'impronta SHA-256 e, se richiesto, il numero di pixel RGBA diversi sul totale. Differenze e overflow vanno esaminati. Il comando non applica soglie di approvazione automatica. Confrontare anche dati, data di osservazione e caratteri disponibili. Verificare a parte comportamento interattivo, accessibilità e parti sotto la finestra visibile.
