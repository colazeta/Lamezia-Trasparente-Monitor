# Tracce del Lametino

La pagina `/tracce/` raccoglie ciò che chi è passato di qui ha lasciato: siti, reperti, persone e nomi. Le regole comuni sono in [`memorie.md`](memorie.md).

## Due letture

**Linea del tempo** (`/tracce/`). Le epoche vanno dalla più antica alla più recente. In cima la scala degli anni le mette tutte sulla stessa misura, così si vede quanto è durata ciascuna. Dentro un’epoca le tracce seguono la data, che sta sempre prima del titolo. La ricerca (`?q=`) guarda titoli, testi, date e luoghi. Un’àncora, per esempio `/tracce/#enrico`, apre la scheda.

**Mappa** (`/tracce/?vista=luoghi`). Usa il fondo, i colori e i comandi dell’Atlante: il disegno condiviso sta in `src/lib/atlante/fondo.ts`. Il segno dice che cosa si trova: tondo un sito, rombo un reperto, quadrato una persona o un fatto, vuoto un nome. Dove il punto è solo indicativo si vede anche la zona. I luoghi vicini stanno in un cerchio con il numero finché non si ingrandisce. Epoca, tipo e luogo restano nell’indirizzo: `epoca=normanni`, `tipo=reperto`, `luogo=castello`. CSV e GeoJSON seguono i filtri.

I vecchi indirizzi con `?vista=tempo` e `?percorso=` aprono la linea del tempo.

## Date e tipi

`src/data/tracceTempo.ts` contiene l’estensione di ogni epoca, un riassunto e, per ogni traccia, un numero d’ordine e la data da leggere. Il numero serve solo a mettere in fila. La data scritta è quella della fonte, anche quando è un secolo o un’ipotesi. Una traccia nuova senza data ferma i test.

## Fonti

| Tracce | Fonte | Nota |
| --- | --- | --- |
| Pastelli di Sant’Eufemia Vetere | [Vincenzo Villella](https://www.lameziastorica.it/reliquie.html) | Controllo del 26 dicembre 2026. Si data la pubblicazione di Valensise al 1900. La risposta da Malta è del 12 dicembre 1899. Il racconto documenta il confronto, non l’autenticità delle reliquie. La chiesa è quella di San Giovanni Battista a Vetere. |
| Lapide di Sant’Eufemia Lamezia | [Commemorazione del 2013](https://www.lametino.it/ultimora/lamezia-citta-ricorda-25-aprile-e-dedica-ricordo-a-morti-bombardamento-1943.html) e [resoconto della ricerca di Marialisa Palermo](https://www.lametino.it/ultimora/studentessa-lametina-si-laurea-in-lettere-con-una-tesi-dedicata-ai-bombardamenti-di-sant-eufemia.html) | Controllo del 26 dicembre 2026. La prima fonte riferisce la data e la posizione. Le persone commemorate e le stime delle vittime hanno perimetri diversi. Non si indicano totali. Le interviste e il manoscritto citati nel resoconto non sono stati consultati. Posizione indicativa del centro, non della targa. |
| Santu Miceli | [Coscarelli, 2020](https://www.lametino.it/ultimora/lamezia-quella-via-salvatore-miceli-che-in-realta-non-esiste-ecco-la-vera-storia-della-strada-dedicata-a-una-chiesetta-del-600.html) e [Lamezia Multiservizi](https://www.lameziamultiservizi.it/trasporti/orari-e-linee/) | Controllo del 26 dicembre 2026. L’epoca si riferisce ai catasti onciari citati da De Sensi tramite Coscarelli, non consultati direttamente. I percorsi del trasporto pubblico documentano un uso moderno. Restano da verificare la successione degli atti e l’ubicazione della chiesa. Nessun punto in mappa. |
| Riso da seme e mondine, Trigna | [Vincenzo Villella](https://www.lameziastorica.it/risicoltura.html) e [famiglia La Ferla](https://www.agriturismotrigna.it/la-storia/) | Controllo del 26 dicembre 2026. Le due narrazioni condividono alcuni passaggi. Non sono riscontri indipendenti. Nessun punto assegnato alla stazione. |
| Vasai di Nicastro | [Felicia Villella](https://www.lameziaterme.it/usi-e-costumi-locali-larte-dei-pignatari-di-nicastro/) | Controllo del 26 dicembre 2026. Conteggio riportato dall’autrice, senza verifica diretta del catasto. La voce *vozza* illustra la produzione. Il mercato novecentesco non localizza le botteghe del 1746. |
| Castello, fasi normanna, sveva, angioina e vicereale | [FAI](https://fondoambiente.it/luoghi/castello-svevo-normanno) | La scheda lo dà come non visitabile al momento della consultazione |
| Prigionia di Enrico, nome bizantino di Nicastro, etnico «lamentini» | [Catalogo generale dei beni culturali](https://sigecweb.beniculturali.it/sigec/item/print/ICCD15391860) | |
| Terina, damiurgo, monete, San Sidero, sarcofago, mosaico, Aquae Angae, colonne dell’abbazia | D. Mastroianni, [Layers 4, 2019](https://ojs.unica.it/index.php/layers/article/download/3473/3446), pp. 39–57 | Lo studio riporta per Aquae Angae anche Nicastro e Terravecchia. La mappa apre Caronte |
| Tesoro di Sant’Eufemia | [Ministero della Cultura](https://cultura.gov.it/evento/tutte-le-cose-si-compiono-al-museo-archeologico-lametino) | |
| Terina presa dai Brettii | W. Smith, voce [Terina](https://www.gtp.gr/destinations/terina) | Riporta Diodoro XVI, 15. Opera ottocentesca |
| Villaggio di Sant’Eufemia Lamezia, coloni del Polesine | G. Masi, [Rivista calabrese di storia del ’900, 2016](https://www.icsaicstoria.it/wp-content/uploads/2018/03/Masi_Bonifica_icsaic.pdf), nota 46 e pp. 50–55 | |
| Via Calleri e stazione di Sant’Eufemia | [Ferrovie in Calabria, 2015](https://www.ferrovieincalabria.it/lamezia-terme-ristrutturazione-740-287/), [il Lametino, 2016](https://www.lametino.it/cultura/stazione-centrale-di-lamezia-celebra-i-50-anni-di-servizio-di-zzu-peppi-la-gamba.html) e [ricordo di Benforte, 2022](https://www.lametino.it/ultimora/il-ricordo-di-giuseppe-la-gamba-l-ultimo-portabagagli-della-stazione-di-lamezia.html) | Controllo editoriale del 26 dicembre 2026. Posizione indicativa del centro ferroviario. Il restauro è riferito al 2015. Le vicende del portabagagli sono una memoria del mestiere nel Novecento, raccolta anche in anni successivi. Sintesi originali senza riproduzione delle fotografie. |
| Zuccherificio | [Italia Nostra](https://www.italianostra.org/wp-content/uploads/zuccherificio.pdf) | Date approssimate nella fonte |
| Santa Caterina, Sant’Antonio, Veterana, Santa Maria Maggiore, convento dei Minimi | Schede del Catalogo generale [ICCD14441291](https://sigecweb.beniculturali.it/sigec/item/print/ICCD14441291), [ICCD16594328](https://sigecweb.beniculturali.it/sigec/item/print/ICCD16594328), [ICCD14441360](https://sigecweb.beniculturali.it/sigec/item/print/ICCD14441360), [ICCD14441371](https://sigecweb.beniculturali.it/sigec/item/print/ICCD14441371), [ICCD15977549](https://sigecweb.beniculturali.it/sigec/item/print/ICCD15977549) | La data della Veterana, fine del Duecento, è una tradizione. Il 1400 di Santa Maria Maggiore è riferito da padre Fiore |
| San Domenico | [Ministero della Cultura](https://cultura.gov.it/luogo/museo-archeologico-lametino) | |
| Mulino delle Fate | [Meraviglie di Calabria](https://www.meravigliedicalabria.it/un-posto-da-favola-a-lamezia-terme-allantico-mulino-delle-fate-un-riconoscimento-unesco/) | La datazione al Seicento è ipotetica nella fonte |
| Abbazia dei Quaranta Martiri a Mitoio | [il Lametino, 2015](https://www.lametino.it/Cultura/lamezia-alla-riscoperta-dell-abbazia-dei-quaranta-martiri.html) | |
| Torri dell’Ogliastro e di Mezza Praia, Vena di Maida | [Regione Calabria](https://calabriastraordinaria.it/luoghi/torre-di-capo-suvero-gizzeria), [e-borghi](https://www.e-borghi.com/en/what-to-see/mezza-praias-tower-in-curinga), [I Calabresi](https://www.icalabresi.it/archivio/vena-di-maida-il-paese-delle-porte-arbereshe/) | |
| Nome di Lamezia, gurna, statua di Federico II, Casa del Libro Antico | [Italia.it](https://www.italia.it/it/calabria/lamezia-terme) | |
| Terme di Acconia, Sant’Elia Vecchio | [Italia.it, Curinga](https://www.italia.it/it/calabria/catanzaro/curinga) | La pagina data la villa al «III–IV secolo a.C.» e cita Diocleziano: refuso probabile, data omessa |
| Fondazione di Sant’Elia Vecchio | A. Magnelli, [Fortunatae 33, 2021](https://flore.unifi.it/handle/2158/1238238) | Ipotesi dell’autore |
| Quaranta Martiri | [Beni culturali abbandonati](https://beniabbandonati.cultura.gov.it/beni/chiesa-dei-santi-quaranta-martiri/) e, per il nome Caronte, [Città Nuova](https://www.cittanuova.it/la-scoperta-dellacqua-calda/) | Italia.it lega il nome alla temperatura dell’acqua |
| Nome di Sambiase | [Comune di Lamezia Terme](https://www.comune.lamezia-terme.cz.it/it/vivere/753646) | |
| Sambiase comune | [SIUSA](https://siusa-archivi.cultura.gov.it/cgi-bin/siusa/pagina.pl?TipoPag=prodente&Chiave=33355) | |
| Abbazia, cattedrale, Giudecca | Calabria Straordinaria, sito turistico della Regione | Per la Giudecca consultata la versione inglese |
| Bastione di Malta, Zangarona | Schede FAI collegate nella pagina | |
| Campanella a Nicastro | [V. Zaffino, De Gruyter](https://www.degruyterbrill.com/document/doi/10.1515/9783111560229-011/pdf) | |
| Piante del 1795, 1834 e 1844, Cassa Sacra | [Archivio di Stato di Catanzaro](https://www.movio.beniculturali.it/ascz/cartografiaarchiviodistatocatanzaro/it/67/paesaggio-agrario) | |
| Sbarco e battaglia del 1806, Maida Vale | [British Battles](https://britishbattles.com/battle-of-maida), [Weapons and Warfare](https://weaponsandwarfare.com/?p=3810) | Siti divulgativi, da sostituire con uno studio |
| Contrade, Pitizzanni, Zinnavo | [Termini dialettali del territorio lametino](https://www.sambiase.com/documenti/dialettus.pdf) | Elenco senza firma visibile |

Ogni parola apre la sua voce del Vocabolario, che conserva grafie e citazioni.

## Posizioni

I luoghi sono in `src/data/tracceLuoghi.ts`. Le coordinate vengono dagli oggetti OpenStreetMap indicati in `osm`, letti il 22 dicembre 2026 (© OpenStreetMap contributors, [ODbL 1.0](https://www.openstreetmap.org/copyright)). Bucolia, Carrà, Caria, Bosco Amatello e Zinnavo usano il centro della località ISTAT 2021. Santa Maria Maggiore usa il punto della scheda di catalogo, ricavato da cartografia senza sopralluogo. La Casa del Libro Antico usa il punto di [Palazzo Nicotera](https://comune.lamezia-terme.cz.it/it/vivere/751221), che la [ospita](https://comune.lamezia-terme.cz.it/it/vivere/702719): la posizione precedente era a circa 450 metri.

`approximate: true` colora la zona e dice che il punto è indicativo, non un edificio. Vale per rioni, contrade e paesi. Il Timpone orienta sulla Giudecca, di cui le fonti consultate non danno i confini. Un punto non è un confine e non indica che il luogo sia aperto o raggiungibile.

Restano senza posizione le tracce che non hanno un luogo unico o verificato: i boschi dei conventi, il lago Imbutillo, Pitizzanni, il tesoro al British Museum, Maida Vale, i nomi di Nicastro e di Lamezia.

L’Atlante territoriale riceve una inquadratura per abbazia di Santa Maria, San Domenico con il chiostro, Museo archeologico, Palazzo Nicotera ed ex Zuccherificio, in `lib/civic-atlas/src/geo-frames.ts`.

## Collegamenti con le altre sezioni

`related` porta da una traccia a una leggenda, a una data del Calendario, a una voce del Vocabolario o agli atti del luogo in Temi. Il ritorno è automatico: la pagina collegata cerca le tracce che puntano al suo indirizzo. L’Atlante usa l’identificativo `atlas` del luogo. Gli `id` di periodi, tracce e luoghi sono indirizzi permanenti e non vanno rinominati.

## Limiti

- Le date dei periodi sono indicative e semplificano passaggi graduali. Alcuni periodi si sovrappongono.
- Le etimologie sono proposte da verificare. Una parola greca può essere antica o bizantina, una francese normanna, angioina o moderna. La lingua d’origine non prova da sola una dominazione.
- Nelle fonti consultate non emerge un dominio arabo stabile sul Lametino. La pagina lo dichiara.
- Albanesi di Zangarona ed ebrei della Giudecca sono comunità, non dominatori. Il testo lo rende chiaro.
- Alcune tracce sono state scavate e non risultano visitabili, per esempio San Sidero e il mosaico del Carmine. Verificare prima di proporre una visita.
- Il Novecento non è una dominazione. Chiude la linea del tempo con la bonifica e con chi ci lavorò.
- Il collegamento agli atti elenca i documenti che citano il luogo. Non prova un nesso con la sua storia.

## Come ampliare la raccolta

Testi in `src/data/tracce.ts`, luoghi in `src/data/tracceLuoghi.ts`. Aggiungere una traccia solo con una fonte aperta e consultata, distinguendo ciò che è documentato da ciò che è ipotesi. Usare `heard: true` per i nomi. Per le parole creare prima la voce del Vocabolario: il test controlla lemma, significato, collegamenti e posizioni. Aggiornamento manuale.

## Illustrazioni

`src/assets/tracce/castello.webp` è un ritaglio di `public/lamezia-incisione.webp`. Le tessere SVG degli strati sono disegni decorativi e non riproducono murature reali.

## Atlante storico e censimento del 26 dicembre 2026

Il periodo è un raggruppamento editoriale. La datazione di un reperto non è un intervallo di sovranità, occupazione o esistenza del sito. La presenza di un gruppo linguistico non equivale a dominio politico.

Il campo facoltativo `site` riguarda una testimonianza. L'identificatore coincide con `place` quando il riferimento geografico è documentato. Un sito noto solo per nome ha il proprio ID locale e nessun punto. Lo stato riguarda l'interpretazione, non la precisione delle coordinate. «Attestato» indica un riscontro esplicito nella fonte citata, «ipotizzato» una proposta dell'autore, «discusso» più letture incompatibili o ubicazioni alternative. «Memoria locale» segnala una testimonianza familiare. La revisione scientifica resta aperta.

La classificazione degli insediamenti, nei dati scaricabili, comprende nuclei abitati, rioni, complessi monastici, edifici residenziali e ville, anche ipotetiche se indicate come tali. Esclude i reperti isolati, le necropoli, gli approdi e le strutture di funzione controversa. Il CSV UTF-8 separato da punto e virgola segue i filtri. Ogni riga rappresenta una testimonianza, anche toponomastica. Un valore vuoto per insediamento significa ancora da classificare. Per contare gli insediamenti distinguere gli ID dei luoghi e separare i dintorni, come Acconia e Vena di Maida. Le colonne delle fonti e degli URL mantengono lo stesso ordine.

Il grafo civico conserva le identità locali e i collegamenti inversi. La generazione dell'Atlante civico aggiunge al JSON-LD le testimonianze, i periodi e le voci lessicali di Tracce. Solo `atlas` identifica direttamente un luogo civico. `within` fornisce contesto e non attribuisce al contenitore le testimonianze del sito. L'associazione lessicale a un'epoca rimanda alla lettura di Tracce. Nessun aggiornamento ai conteggi amministrativi.

### Fonti e aggiornamento

Sintesi editoriali di schede e studi pubblicamente consultabili, senza ripubblicare testi integrali, immagini o cartografie. Aggiornamento manuale dopo confronto tra fonte, nome, datazione e località. Conservare il numero di scheda o la pagina e le ipotesi concorrenti. Rieseguire i test di Tracce e del grafo e la generazione dell'Atlante.

- [Mancuso e Taliano Grasso](https://www.sambiase.com/index.php?Itemid=11&catid=70&id=139%3Asiti-archeologici-nellaria-del-lametino&option=com_content&view=article), schede 32, 33, 36–39, 42, 44, 47, 48, 52. Palazzo e Palazzi sono località differenti. La località di San Pietro della scheda 46 non è stata equiparata a San Pietro Lametino.
- [Davide Mastroianni, Layers 4 (2019)](https://www.academia.edu/41009625/Indagini_preliminari_di_aerofotointepretazione_archeologica_nella_piana_settentrionale_di_Lamezia_Terme_CZ_Terina_e_il_suo_territorio_pp_39_57), pp. 44–47, e [Paolo Orsi, trascrizione](https://www.inviaggioincalabria.it/alla-ricerca-di-terina-di-paolo-orsi/). Le strutture di San Sidero hanno interpretazioni diverse. Aquae Angae non è più ancorata alle terme di Caronte. Per Elemosina si conserva il carattere ipotetico della ricostruzione.
- [Gioacchino Strano](https://www.academia.edu/114105992/L_AREA_DELL_ISTMO_LAMETINO_IN_ET%C3%80_BIZANTINA_SECOLI_VII_XI_CROCEVIA_DI_POPOLI_E_DI_CULTURE), pp. 129–133, e [Cristina Torre](https://www.tabedizioni.it/web/content/book/81/preview_file/la-passio-dei-santi-senatore-viatore-cassiodoro-e-dominata-226.pdf#page=11), p. 19. Il Brébion descrive beni ecclesiastici. Il diploma del 1062 menziona due porti, senza stabilirne qui le coordinate.
- [Museo archeologico lametino](https://www.comune.lamezia-terme.cz.it/it/page/museo-archeologico-lametino) per i materiali di San Pietro Lametino e dei Quaranta Martiri. [Famiglia La Ferla](https://www.agriturismotrigna.it/la-storia/) per la scuola di Trigna, da confrontare con registri scolastici.
- San Pietro Lametino, Sant'Ermia e Trigna usano il centro del rettangolo della località ISTAT 2021 nel repertorio geografico comunale di progetto, come orientamento moderno. Nessuna deduzione su sito di scavo, posizione della scuola o proprietà delle terre.

## La piana greca e romana

Il tema `piana` raccoglie le testimonianze dei tre periodi Greci, Brettii e Romani. I periodi si sovrappongono. La collocazione delle fattorie ellenistiche fra le tracce di età greca non attribuisce un’identità ai loro abitanti. Allo stesso modo, il modello della costa copre più secoli. Il percorso riguarda la piana e il territorio circostante, anche oltre i confini comunali odierni.

La classificazione editoriale `Sight.plain` alimenta CSV e GeoJSON (`tema_piana`), grafo delle memorie (`metadata.plain`) e federazione RDF (`dct:subject`). Le singole testimonianze conservano gli identificativi e i riferimenti alle fonti. Per contare gli insediamenti, filtrare `insediamento` e contare una sola volta ogni `id_luogo`. L'indicazione di un'ipotesi rimane anche nei dati scaricabili.

Il GeoJSON segue RFC 7946. Una feature per testimonianza, anche quando più testimonianze condividono il medesimo riferimento moderno. Coordinate WGS84 in ordine longitudine, latitudine. `geometry: null` conserva i casi senza punto. Si applicano le attribuzioni delle coordinate sopra riportate. Il punto di Zinnavo indica la zona moderna. Le ipotesi sulla via Annia, sugli ormeggi, sulla linea di costa e sulle stazioni di sosta non generano geometrie.

### Fonti e manutenzione

Lettura e sintesi redazionale di studi consultabili pubblicamente, con rimando all’opera. Nessuna riproduzione delle tavole, delle fotografie aeree o delle planimetrie. Aggiornamento manuale a ogni nuova pubblicazione o correzione, conservando gli identificativi, verificando cronologie e localizzazioni e rieseguendo i test dell'inventario e della federazione.

- [Comune di Lamezia Terme](https://comune.lamezia-terme.cz.it/it/vivere/area-archeologica-di-terina) e [relazione della Soprintendenza](https://www.beniculturalicalabria.it/echoweb/echofiles/allegati/25_10_relazionedecrittiva_scavo_B.pdf#page=2) per il quartiere di Iardini di Renda. La larghezza delle strade riguarda lo scavo. I sedimenti alluvionali non dimostrano la causa dell'abbandono. Per il frammento del damiurgo si conservano le datazioni di Mastroianni (inizio V secolo a.C.) e del [Museo archeologico lametino](https://www.comune.lamezia-terme.cz.it/it/page/museo-archeologico-lametino) (metà V secolo a.C.).
- [G. De Sensi Sestito, La tessera di Anthropiskos](https://www.editricesapienza.it/sites/default/files/5555_Munus_Laetitiae_Part_1_0.pdf#page=43), pp. 33–36 e 41–43, per iscrizione e interpretazione civica. [Caulonia e Terina](https://www.academia.edu/127852425/Caulonia_e_Terina_problemi_storici_fra_analogie_e_differenze_in_Gli_altri_Achei_Kaulonia_e_Terina_contesti_e_nuovi_apporti), pp. 181–182, nota 276, per la proposta di datare la conquista dopo il 347/346 a.C., a confronto con [W. Smith](https://www.gtp.gr/destinations/terina).
- Mancuso e Taliano Grasso, repertorio citato sopra, schede 22, 27, 38, 47, 51–53. A Cerzeto i reperti funerari e il ripostiglio hanno schede distinte. Mastroianni, pp. 42–47, per i drenaggi, le lastre di Lipari, la viabilità e le ipotesi tratte dal volo IGM del 1975.
- [F. Ansioso e altri](https://mediageo.it/ojs/index.php/GEOmedia/article/download/1435/1308/6138#page=4), p. 17, per Terravecchia e Ad Turres. [Introduzione storica di G. De Sensi Sestito](https://www.costajonicaweb.it/wp-content/uploads/2024/04/allegato-alla-Lettera-a-Tito-n.-532-BENI-CULTURALI-IDENTITARI-CZ-KR-VV.pdf#page=20), p. 29, per gli ormeggi e la lettura delle legende monetali. Il riferimento a Terina identifica la città emittente, senza localizzare un villaggio dei Lametînoi. [E. Russo Ermolli e altri](https://www.researchgate.net/publication/328929254_An_8300-yr_record_of_environmental_and_cultural_changes_in_the_Sant%27Eufemia_Plain_Calabria_Italy), § 5.3, fig. 8, per il confronto con la fase precedente, senza ricavare una distanza dalla costa attuale.
- [C. Raimondo, relazione sulle terme](https://www.beniculturalicalabria.it/echoweb/echofiles/allegati/25_Curinga_relazioneArcheologica.pdf), § 1.2, per Acconia. [ArcheoBand](https://www.archeoband.it/i-luoghi-2/) per il settore produttivo di Pian delle Vigne a Falerna.

## Da Bisanzio ai Normanni

Le schede bizantine e normanne si confrontano fra loro, con le testimonianze di transizione dalla tarda antichità. Le etichette sono indici di lettura. Non attribuiscono al dominio bizantino tutti gli eventi delle schede, né fissano una data per l'origine di Sambiase.

Ogni coppia di schede da confrontare è dichiarata una sola volta in `Sight.compare`. Il grafo civico espone la relazione simmetrica `memory_related_to_memory`, la federazione JSON-LD le due direzioni di `dct:relation`, CSV e GeoJSON gli identificativi in `id_confronti`. Anche quando la scheda di destinazione è fuori filtro, l'identificativo rimanda all'inventario completo. I confronti sono editoriali. Non implicano identità, continuità insediativa o successione istituzionale. Gli identificativi territoriali restano quelli dell'Atlante. La diocesi di Neókastron resta senza punto e non eredita le coordinate del castello.

Fonti pubbliche sintetizzate manualmente. Aggiornare le schede conservando gli identificativi quando cambiano le attribuzioni, verificare i collegamenti con i test dell'inventario e rigenerare il grafo tramite la pipeline ordinaria.

- [Russo Ermolli e altri](https://www.researchgate.net/publication/328929254_An_8300-yr_record_of_environmental_and_cultural_changes_in_the_Sant%27Eufemia_Plain_Calabria_Italy), § 5.4 per i depositi alluvionali. [G. Strano](https://www.academia.edu/114105992/L_AREA_DELL_ISTMO_LAMETINO_IN_ET%C3%80_BIZANTINA_SECOLI_VII_XI_CROCEVIA_DI_POPOLI_E_DI_CULTURE), pp. 130–132 per i beni di San Costantino e il culto dei Quaranta.
- [Diocesi di Lamezia Terme](https://www.diocesidilameziaterme.it/diocesi-storia-e-cronotassi), sezioni 1 e 2 per Torri, Neókastron, Grantmesnil, Enrico ed Eremburga. La dedica medievale è distinta da quella attuale. La diocesi data la conquista al 1056, il filtro usa la metà del secolo.
- [Comune, Sambiase](https://comune.lamezia-terme.cz.it/it/page/sambiase) per la tradizione sul cenobio e la visita del 1769. [Scavi del castello](https://www.comune.lamezia-terme.cz.it/it/page/scavi-castello-normanno) per la rupe e l'accesso in pietra, senza attribuire una cronologia puntuale alla scala.
