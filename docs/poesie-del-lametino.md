# Le poesie del Lametino

Prima selezione del 20 dicembre 2026. La pagina pubblica `/poesie/` raccoglie versi in dialetto di autori legati al territorio e testimonianze poetiche della stampa locale. La copertura è parziale. Nessuna scheda della prima selezione documenta in modo specifico la parlata di Sant’Eufemia.

## Percorsi nel sito

La home e la ricerca generale aprono l’antologia e le singole schede. L’indice di ricerca usa titoli, firme, estratti e parole collegate. Il profilo di Nicastro o Sambiase nell’Atlante apre il relativo filtro. Il collegamento inverso riguarda l’ambito linguistico documentato e non localizza la scena o il domicilio del poeta. Le schede di ambito generico restano prive di un punto sulla mappa.

Il Vocabolario distingue i versi in cui la parola è attestata dai confronti suggeriti dalla redazione. Il filtro per firma riunisce le poesie pubblicate con la stessa firma.

## Fonti e attribuzioni

Il registro è in [poesie.ts](../artifacts/lamezia-trasparente/src/data/poesie.ts). Ogni scheda rimanda al testo consultato. I frammenti di testo negli URL aiutano a raggiungere un componimento in pagine lunghe. Se il browser non li supporta, cercare il titolo nella pagina. Per i PDF sono indicati i numeri di pagina.

- Dal [Vocabolario](vocabolario-lametino.md) provengono inizialmente 12 letture di genere `Poesia`. Restano esclusi i confronti in italiano, la narrativa, le filastrocche e i canti. Il Vocabolario rimane la fonte delle forme attestate, con i relativi localizzatori.
- Su Sambiase.com sono state consultate le pagine dedicate a [Francesco Gaspare La Scala](https://www.sambiase.com/index.php?Itemid=24&catid=57%3Al-angolo-della-poesia&id=273%3Afrancesco-la-scala&option=com_content&view=article), [Antonio Agatone](https://www.sambiase.com/index.php?Itemid=24&catid=57%3Al-angolo-della-poesia&id=98%3Aantonio-agatone&option=com_content&view=article) e [Aurelio d’Ippolito](https://www.sambiase.com/index.php?Itemid=24&catid=57&id=99%3Adippolito-aurelio&option=com_content&view=article). Sono entrati rispettivamente due, tre e due componimenti. La grafia dei titoli segue la fonte, anche per «Sambiasii». Per «A ninna a Ligea» si mantiene l’ambito più ampio.
- [L’intervista di Marco Foti](https://www.corrieredilamezia.it/ilpunto/2025_08_29/il-punto-di-marco-foti-la-poesia-incontra-il-territorio-il-dialettofono-e-lingegnere-lamezia-termi-bbona-pinzata-mala-ndirizzata_55196/) documenta il legame di Cesare Teodoro Mercuri con Sambiase e la sua scelta del vernacolo sambiasino. La data dell’intervista riguarda la pubblicazione, non la composizione.
- [Gaia Materazzo, pp. 65–76](https://www.ilsileno.it/edizioni/wp-content/uploads/2022/09/Materazzo_Il-Sileno.pdf#page=65) trascrive i testi nicastresi. Alle tre letture del Vocabolario si aggiunge la preghiera del 1950 firmata «L’Africano». Due schede indicano la testata e lasciano la firma aperta. La preghiera sulle tasse ha un titolo redazionale.
- [Catini](https://dialettoconflentese.blogspot.com/2010/03/dario-galli-dialetto-nicastrese.html) riprende il titolo della trascrizione online attribuita a Dario Galli. Cercare anche «Il ricordo di una partenza», titolo redazionale del Vocabolario. Occorre un confronto con la stampa. Le firme Antonella e Antonietta Muraca sono conservate come pubblicate, senza inferire quante persone identifichino.

## Aggiornamenti

1. Verificare legame territoriale, lingua, firma e titolo nella pubblicazione. Conservare separatamente il luogo narrato e l’ambito linguistico quando non coincidono. Usare l’area generica in caso di dubbio.
2. Scegliere un ID stabile per il collegamento `/poesie/?testo=ID`. Se il testo è già tra le poesie del Vocabolario, completare solo i dettagli editoriali e verificare la firma. I nuovi testi del Vocabolario entrano al successivo build. Per una poesia esterna usare `additional`. Se passa al Vocabolario, mantenere l’ID ed eliminare la scheda duplicata.
3. Scrivere una nota originale e verificare che la citazione breve sia pertinente al commento. Mantenere grafia e a capo leggibili della fonte. La disponibilità in rete non documenta una licenza aperta. Prima di ospitare opere integrali, immagini di pagine, traduzioni o registrazioni, verificare e documentare separatamente diritti e condizioni di riuso.
4. Per le schede esterne, i rimandi lessicali sono confronti. Per trasformarli in attestazioni, registrare ogni forma con fonte, ambito e localizzatore nel Vocabolario. Controllare periodicamente i collegamenti e rivederli a ogni modifica delle fonti. Nessun recupero automatico di testi da terzi.
5. Eseguire i test di poesie, vocabolario, navigazione, architettura e sitemap. Provare la ricerca senza accenti, la lettura da telefono, i collegamenti fra schede e il ritorno con la cronologia.
