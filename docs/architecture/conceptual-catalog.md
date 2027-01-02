# Catalogo concettuale, logico e di copertura

> Generato da `architecture/data-domain-registry.v1.json`. Modificare il registro e rieseguire `node scripts/architecture/renderConceptualCatalog.mjs --write`.

Versione 1.3.0; revisione del 2026-12-26. La classificazione non certifica popolamento o completezza.

Leggere prima [il disegno concettuale e le regole di identità](conceptual-schema.md). Per i conteggi effettivi e i limiti: [assessment](conceptual-assessment-2026-09-07.md).

## Concetti e identità

| Concetto | Definizione | Identità | Profilo semantico |
| --- | --- | --- | --- |
| Identità canonica | Un riferimento stabile a un soggetto, senza duplicarne gli attributi di dominio. | UUID e tipo di dominio; non si fonde per somiglianza del nome. | local · lt:CanonicalSubject |
| Fonte | Il soggetto o sistema che pubblica informazioni. | Codice della fonte; non coincide con il documento acquisito. | local · lt:InformationSource, prov:Agent |
| Artefatto | Una sequenza di byte identificata da hash e formato. | Identità qualificata da endpoint e hash dei byte nel registro; lo stesso hash può essere acquisito da più fonti e localizzatori. | local · lt:SourceArtifact, prov:Entity |
| Versione informativa | Un insieme di dati acquisito a un determinato stato. | Fonte, versione e hash; una nuova versione non sovrascrive la precedente. | local · lt:SourceRelease, dcat:Dataset |
| Record di fonte | Un'unità informativa di una versione di fonte. | Chiave originaria dentro la release; non coincide automaticamente con l'entità descritta. | local · lt:SourceRecord |
| Acquisizione | Un tentativo di acquisire o verificare una fonte. | ID del tentativo ed esito, anche quando non produce nuovi record. | local · lt:AcquisitionRun, prov:Activity |
| Pubblicazione | La comparsa di un contenuto in un registro pubblico. | Fonte e identificativo di pubblicazione, distinti dall'identità dell'atto. | local · lt:PublicationEvent |
| Documento | Una risorsa informativa o allegato che descrive un atto o altro soggetto. | Identità documentale distinta da formato, estrazione testuale e pubblicazione. | local · lt:DocumentResource |
| Atto amministrativo | Una decisione o parere formalizzato da un'autorità. | Autorità, ufficio, tipo, numero e data verificati; il titolo da solo non è una chiave. | local · lt:AdministrativeDecision |
| Persona | Un individuo la cui identità rimane stabile al cambiare della carica. | Identificatori qualificati e risoluzione documentata; mai soltanto il nome. | local · lt:PersonIdentity, CPV-AP_IT |
| Organizzazione o organo | Un ente o organo istituzionale, con natura e contesto espliciti. | Ente, unità e periodo; un organo non è la persona che lo presiede. | local · lt:InstitutionalOrganisation, COV-AP_IT |
| Incarico o partecipazione | La definizione di una funzione svolta in un contesto istituzionale, distinta dalla sua attribuzione a una persona. | Codice del ruolo e contesto; persona, mandato e appartenenza mantengono identità e intervalli separati. | local · lt:InstitutionalRole, RO-AP_IT |
| Seduta | Una riunione di un organo con documenti, interventi e voti. | Organo, data e identificativo della fonte; non il singolo verbale. | local · lt:InstitutionalSession |
| Punto o richiamo di seduta | Una voce di convocazione, di ordine del giorno o di resoconto, con la natura della fonte esplicita. | ID della voce nella seduta e tipo di fonte. Un resoconto non prova da solo la discussione o il voto. | local · lt:SessionItem |
| Procedura di affidamento | Procedimento con cui un’amministrazione seleziona un contraente. Può produrre uno o più contratti. | Identificativo qualificato della procedura o del lotto, compreso il CIG dove applicabile; non coincide con il contratto stipulato. | local · lt:ProcurementProcedure |
| Progetto pubblico | Un investimento che può essere descritto da più amministrazioni e fonti. | UUIDv7 indipendente dalla fonte. CUP qualificato con fonte, emittente e controllo di formato; record senza identità sufficiente conservano un esito esplicito. | local · lt:PublicProject |
| Indicatore | Definizione di ciò che si misura, con unità, metodo e significato. Le serie fissano le dimensioni della misura. | Definizione, unità e metodo; non il valore di un anno o una serie territoriale. | local · lt:IndicatorDefinition |
| Osservazione | Il valore di una misura in un luogo, periodo e versione di fonte. | Serie, release, periodo e dimensioni; zero e dato mancante sono distinti. | local · lt:StatisticalObservation, qb:Observation |
| Luogo | Territorio o luogo identificabile, distinto dalle geometrie che ne rappresentano forma e posizione. | Codice o identificatore geografico qualificato; una coordinata approssimata non è una chiave di identità. | local · lt:PlaceIdentity, CLV-AP_IT |
| Bene | Un bene distinto dai provvedimenti che lo riguardano. | Identificatore del bene; confisca, assegnazione e riuso sono eventi separati. | local · lt:AssetIdentity |
| Evento documentato | Un evento con tempo, luogo, fonti e stato probatorio. | Identità LTCEDS; le fonti possono divergere senza produrre automaticamente nuovi eventi. | local · lt:DocumentedCrimeEvent |
| Evidenza di evento | Una fonte, qualificazione o localizzazione a sostegno di un evento. | Evento, fonte, tipo di attestazione e versione; una menzione non prova responsabilità. | local · lt:EvidenceRecord, prov:Entity |
| Raggruppamento documentato | Un collegamento esplicito tra eventi sostenuto da fonti. | ID del cluster e criterio documentato; non inferire una rete criminale dalla prossimità. | local · lt:DocumentedEventCluster |
| Segnalazione civica | Una comunicazione ricevuta e sottoposta a verifica. | ID della segnalazione e storia; non è un fatto accertato. | local · lt:CivicReport |
| Scheda di monitoraggio | Una valutazione curata su un oggetto civico e sulle sue evidenze. | Oggetto, autore, versione e stato di revisione; distinta dalla segnalazione ricevuta. | local · lt:MonitoringCase |
| Richiesta di accesso | Un procedimento di accesso civico con istanza, riscontri ed esito. | Identificativo della richiesta e storia del procedimento. | local · lt:CivicAccessRequest |
| Bando o avviso | Un avviso che stabilisce requisiti, scadenze e risorse disponibili. | Ente emittente e identificativo del bando; distinto dalla domanda di partecipazione. | local · lt:PublicCall |
| Proposta civica | Una proposta attribuita, con oggetto e stato istituzionale. | ID della proposta, fonti e revisioni; categoria tematica distinta dall'entità proposta. | local · lt:CivicProposal, CPSV-AP_IT, SKOS (classificazione) |
| Filone di proposte | Un insieme editoriale di proposte collegate nel tempo da un identificativo esplicito. | ID del filone nell’archivio delle proposte. Variazioni del titolo non creano un nuovo filone. | local · lt:ProposalThread |
| Valutazione di intervento | Valutazione documentata di un intervento, con studio, risultati, limiti e contesto di applicabilità. | Studio e versione della valutazione; più valutazioni possono riguardare lo stesso intervento. | local · lt:InterventionEvaluation |
| Contenuto redazionale | Testi, sintesi, pagine e contributi curati per la presentazione. | ID editoriale e revisione; non crea da solo un soggetto canonico. | outside |
| Classificazione | Una categoria o tema usato per organizzare i contenuti. | Schema e codice stabile; temi civici e categorie di performance sono faccette diverse. | local · lt:TaxonomyConcept |
| Stato applicativo | Dati necessari al funzionamento del servizio. | ID applicativo; fuori dall'ontologia dei fatti civici. | outside |
| Contratto pubblico | Accordo stipulato tra un’amministrazione e un contraente nell’ambito di una procedura. Distinto da lotto, aggiudicazione e pagamento. | Identificativo del contratto qualificato dalla fonte, collegato alla procedura; il CIG non basta a distinguere tutti gli oggetti. | local · lt:ProcurementContract |
| Serie di osservazioni | Insieme di misure dello stesso indicatore a dimensioni definite, per esempio territorio e popolazione di riferimento. | Indicatore e dimensioni della serie; periodi e release distinguono le osservazioni. | local · lt:ObservationSeries |
| Rappresentazione geografica | Geometria o posizione di un luogo, con sistema di riferimento, fonte, versione e precisione. | Luogo, fonte e versione della geometria; due geometrie diverse non implicano due luoghi. | local · lt:GeographicRepresentation |
| Intervento di politica pubblica | Azione o strumento di politica pubblica definito per obiettivi e destinatari, che può essere studiato e proposto localmente. | Identificativo dell’intervento e della sua versione; distinto da proposta locale e valutazione scientifica. | local · lt:PolicyIntervention |
| Asserzione di fonte | Un contenuto riportato o derivato da una fonte, conservato con valore, posizione e metodo di estrazione. | Record di fonte, puntatore al campo e versione dell’estrattore; non richiede un progetto già riconciliato. | local · lt:SourceAssertion |
| Decisione di riconciliazione | Un esito motivato di collegamento di un candidato a un soggetto oppure di mancata risoluzione esplicita. | Record, chiave del candidato e versione del risolutore; l’esito non risolto non richiede soggetti sintetici. | local · lt:ResolutionOutcome |
| Identificatore qualificato | Un codice attribuito da un sistema o ente emittente a un soggetto. | Schema, emittente e valore; un identificatore non coincide con l’oggetto descritto. | local · lt:QualifiedIdentifier |
| Lotto di procedura | Un lotto di una procedura, distinto dal contratto e dal codice CIG. | Procedura e numero del lotto; il CIG è un identificatore eventuale. | local · lt:ProcurementLot |
| Menzione di appalto | Un riferimento a un possibile oggetto procurement estratto da una fonte. | Record di fonte e puntatore; la menzione non certifica procedura, firma o pagamento. | local · lt:ProcurementMention |
| Evento finanziario | Un evento di importo, valuta, tipo e data riferito a un contratto e sostenuto da evidenza. | UUIDv7 e contratto documentato; pagamento, impegno e storno rimangono distinti. | local · lt:ProcurementFinancialEvent |
| Versione di pubblicazione | La descrizione immutabile di una pubblicazione in uno specifico record acquisito. | Record di fonte e release; titolo e visibilità non sono identità della pubblicazione. | local · lt:PublicationVersion |
| Schema tassonomico | Una versione immutabile di un vocabolario classificatorio. | Chiave dello schema, versione e hash della definizione. | local · lt:TaxonomyScheme |
| Assegnazione di classificazione | Un concetto assegnato a un record, oppure un esito esplicito di mancata classificazione. | Record, faccetta e versione del metodo, con schema e versione quando applicabili. | local · lt:ClassificationAssignment |
| Appartenenza istituzionale | La partecipazione di una persona a un organo per un intervallo documentato. | Persona, organo, ruolo e intervallo; non coincide con la persona o la definizione del ruolo. | local · lt:InstitutionalMembership |
| Mandato istituzionale | Un incarico attribuito a una persona nel tempo da un contesto istituzionale. | Persona, autorità conferente, tipo di mandato e intervallo documentato. | local · lt:InstitutionalMandate |
| Relazione documentata | Un collegamento tipizzato tra oggetti con provenienza e criterio espliciti. | Estremi, tipo, fonte e versione; non sostituisce gli attributi dei domini. | local · lt:EvidenceBackedRelation |
| Proiezione pubblica | Una rappresentazione minimizzata e governata da una policy di pubblicazione. | Soggetto o record, versione della policy e della proiezione; la classe non concede autorizzazione. | local · lt:PublicProjection |
| Endpoint di fonte | Un punto o canale di acquisizione appartenente a una fonte. | Fonte, URL qualificato e versione del canale; non coincide con il publisher o con i byte. | local · lt:SourceEndpoint |
| Dataset del catalogo | Una raccolta informativa identificata dal publisher e dal catalogo. | Catalogo, publisher e identificativo originario; distribuzioni e snapshot sono distinti. | local · lt:DatasetDefinition |
| Distribuzione di dataset | Una risorsa di accesso a un dataset, che può cambiare contenuto nel tempo. | Dataset e identificativo della distribuzione; URL e artefatto acquisito non sono la stessa identità. | local · lt:DatasetDistribution |
| Stato operativo di fonte | Uno stato sintetico del monitoraggio di una fonte o feed. | Feed e stato osservato; non equivale a un tentativo di acquisizione o a copertura completa. | local · lt:SourceOperationalStatus |
| Cambiamento rilevato | Una notifica di cambiamento di fonte da elaborare. | Fonte, versione o hash del cambiamento e rilevazione; non coincide con un fatto civico. | local · lt:SourceChangeNotification |
| Attività istituzionale | Una attività documentata attribuita a una persona in un contesto istituzionale. | Persona, fonte, tipo e data dell’attività; non coincide con il ruolo o il mandato. | local · lt:InstitutionalActivity |
| Voto istituzionale | Una espressione di voto attribuita da una fonte a una persona nel contesto di un atto o seduta. | Persona, oggetto del voto, fonte e occasione; l’assenza di un voto non indica opposizione. | local · lt:InstitutionalVote |
| Intervento in seduta | Un intervento documentato di un partecipante nel contesto di una seduta o del suo resoconto. | Resoconto, partecipante, posizione e versione della fonte; distinto dalla carica. | local · lt:SessionIntervention |
| Corrispondenza di identità | Una decisione storicizzata che collega una identità precedente a un soggetto canonico. | Namespace, tipo e chiave precedente, periodo di validità e decisione; distinto dal soggetto. | local · lt:LegacyIdentityMapping |
| Scelta di valore di campo | Una scelta documentata di asserzione per un campo, che conserva le alternative e la storia. | Soggetto, campo, asserzione scelta, regola e intervallo; distinta dalla risoluzione dell’identità. | local · lt:FieldValueResolution |
| Attestazione di localizzazione | Una localizzazione sostenuta da fonte, con ruolo, precisione, confidenza e limite di pubblicazione. | Evento o soggetto, fonte, ruolo e versione; non crea automaticamente un luogo canonico. | local · lt:LocationEvidence |
| Opera in programma | Un’opera o un lavoro iscritto nella programmazione comunale, prima e indipendentemente dalla sua realizzazione. | CUP e programma che la iscrive; non prova l’avvio dei lavori e non coincide con il progetto finanziato, la gara o il contratto. | local · lt:PlannedPublicWork |
| Operatore economico | Un’impresa o un altro soggetto che partecipa a una procedura o esegue un contratto, nel ruolo riportato dalla fonte. | Identificativo qualificato, trattato secondo le regole di pubblicazione; il solo nome del fornitore non basta a unire due record. | local · lt:EconomicOperator |
| Requisito di controllo | La definizione di un punto da osservare nell’attività comunale, con natura e riferimento normativo. | Codice del requisito; non è un esito, un rilievo o un’attestazione di conformità. | local · lt:ControlRequirement |
| Regolamento | Un testo normativo comunale che resta lo stesso mentre le sue versioni cambiano. | Codice stabile del regolamento; distinto dagli atti che lo approvano o modificano e dai singoli testi. | local · lt:Regulation |
| Versione di regolamento | Il testo di un regolamento introdotto da un atto, diviso in articoli. | Regolamento, atto che introduce il testo e hash del documento di origine; le differenze si calcolano fra versioni. | local · lt:RegulationVersion |
| Memoria civica | La scheda documentata di un episodio o di una tradizione legata a un giorno e a un luogo. | ID della scheda; correggere la data non crea una nuova memoria. Distinta dagli atti e dagli eventi LTCEDS. | local · lt:CivicMemory |
| Tradizione locale | Una festa, un rito, un cibo o un canto d’uso raccontato da una fonte sul Lametino. | ID della tradizione; una fonte ne attesta il racconto, non l’origine, l’antichità o la diffusione. | local · lt:LocalTradition |
| Testo letterario o di tradizione | Una poesia, un canto, un proverbio, un detto o una leggenda, con area e fonte che li riporta. | ID del testo e fonte; un titolo redazionale non è una chiave e la testata che pubblica non è l’autore. | local · lt:CulturalText |
| Voce del vocabolario | Una parola del dialetto lametino con significato, forme attestate e fonti. | ID della voce; grafie e varianti locali sono attestazioni della stessa voce, non voci diverse. | local · lt:LexicalEntry |
| Argomento di grammatica | Una regola o un tratto del dialetto spiegato con esempi attribuiti a una fonte. | ID dell’argomento; l’esempio documenta un uso e non delimita un’area linguistica. | local · lt:GrammarTopic |
| Appuntamento pubblico | Un evento culturale o cittadino con data, luogo, categoria e fonti controllate. | ID dell’appuntamento; distinto dagli eventi documentati di cronaca e dalle sedute istituzionali. | local · lt:PublicEvent |
| Periodo storico | Una fase della storia del Lametino, per esempio una dominazione, usata per leggere luoghi e parole. | ID del periodo; gli estremi cronologici sono indicativi e i periodi possono sovrapporsi. | local · lt:HistoricalPeriod |
| Prodotto del territorio | Un prodotto agricolo o alimentare legato al Lametino, con disciplinare o fonte. | ID del prodotto e denominazione registrata quando esiste; distinto dal piatto o dalla ricetta. | local · lt:LocalProduct |

## Relazioni e cardinalità

`implemented`: struttura presente per il dominio indicato; `partial`: solo una parte è rappresentata; `target`: collegamento da realizzare. Le cardinalità sono massime, non vincoli di obbligatorietà. Non attestano record popolati. Le FK effettive sono consultabili nell’archivio e nello schema Drizzle.

| Origine | Relazione | Destinazione | Cardinalità | Stato | Evidenza |
| --- | --- | --- | --- | --- | --- |
| Fonte | Pubblica versioni informative | Versione informativa | 1:N | partial | [sourceRegistry.ts](../../lib/db/src/schema/sourceRegistry.ts) |
| Versione informativa | Contiene record originari | Record di fonte | 1:N | implemented | [sourceRegistry.ts](../../lib/db/src/schema/sourceRegistry.ts) |
| Versione informativa | Conserva i byte acquisiti | Artefatto | N:1 | implemented | [sourceRegistry.ts](../../lib/db/src/schema/sourceRegistry.ts) |
| Fonte | È verificata da tentativi di acquisizione | Acquisizione | 1:N | implemented | [sourceRegistry.ts](../../lib/db/src/schema/sourceRegistry.ts) |
| Record di fonte | È riconciliato tramite esiti espliciti; primo perimetro PNRR | Progetto pubblico | N:M | partial | [assertions.ts](../../lib/db/src/schema/assertions.ts) |
| Pubblicazione | Pubblica o richiama atti | Atto amministrativo | N:M | partial | [civicDocuments.ts](../../lib/db/src/schema/civicDocuments.ts) |
| Atto amministrativo | È documentato da risorse e allegati | Documento | N:M | partial | [oversightOpinions.ts](../../lib/db/src/schema/oversightOpinions.ts) |
| Persona | Assume incarichi nel tempo | Incarico o partecipazione | 1:N | partial | [officials.ts](../../lib/db/src/schema/officials.ts) |
| Organizzazione o organo | È il contesto dell'incarico | Incarico o partecipazione | 1:N | partial | [organi.ts](../../lib/db/src/schema/organi.ts) |
| Organizzazione o organo | Tiene sedute | Seduta | 1:N | implemented | [sedute.ts](../../lib/db/src/schema/sedute.ts) |
| Seduta | Ha resoconti e documenti | Documento | N:M | partial | [connections.ts](../../lib/civic-atlas/src/connections.ts) |
| Procedura di affidamento | Contribuisce alla realizzazione di progetti | Progetto pubblico | N:M | target | — |
| Opera in programma | Ha lo stesso CUP di un progetto | Progetto pubblico | N:1 | partial | [civic-acts.ts](../../artifacts/lamezia-trasparente/scripts/civic-acts.ts) |
| Opera in programma | È iscritta in uno schema di programma | Documento | N:1 | partial | [civic-acts.ts](../../artifacts/lamezia-trasparente/scripts/civic-acts.ts) |
| Indicatore | Definisce valori osservati | Osservazione | 1:N | partial | [performanceIndicatorValues.ts](../../lib/db/src/schema/performanceIndicatorValues.ts) |
| Versione informativa | Documenta la versione dell'osservazione | Osservazione | 1:N | partial | [demographics.ts](../../lib/db/src/schema/demographics.ts) |
| Evento documentato | È sostenuto da attestazioni | Evidenza di evento | 1:N | implemented | [crimeEvents.ts](../../lib/db/src/schema/crimeEvents.ts) |
| Evento documentato | è localizzato in | Attestazione di localizzazione | N:M | partial | [crimeEvents.ts](../../lib/db/src/schema/crimeEvents.ts) |
| Segnalazione civica | Può alimentare una analisi verificata | Scheda di monitoraggio | N:M | target | — |
| Proposta civica | Può richiamare interventi valutati | Valutazione di intervento | N:M | target | — |
| Procedura di affidamento | può produrre | Contratto pubblico | 1:N | partial | [contracts.ts](../../lib/db/src/schema/contracts.ts) |
| Indicatore | è misurato da | Serie di osservazioni | 1:N | target | — |
| Serie di osservazioni | raccoglie | Osservazione | 1:N | implemented | [demographics.ts](../../lib/db/src/schema/demographics.ts) |
| Luogo | ha rappresentazioni | Rappresentazione geografica | 1:N | partial | [geo-frames.ts](../../lib/civic-atlas/src/geo-frames.ts) |
| Intervento di politica pubblica | è oggetto di | Valutazione di intervento | 1:N | partial | [evidenceInterventionsArchive.ts](../../artifacts/lamezia-trasparente/src/data/evidenceInterventionsArchive.ts) |
| Valutazione di intervento | È ordinata per area tematica | Classificazione | N:M | implemented | [evidenceInterventions.ts](../../artifacts/lamezia-trasparente/src/data/evidenceInterventions.ts) |
| Record di fonte | Conserva le asserzioni estratte | Asserzione di fonte | 1:N | implemented | [assertions.ts](../../lib/db/src/schema/assertions.ts) |
| Asserzione di fonte | Documenta le decisioni | Decisione di riconciliazione | 1:N | implemented | [assertions.ts](../../lib/db/src/schema/assertions.ts) |
| Progetto pubblico | È riconosciuto da codici qualificati | Identificatore qualificato | 1:N | implemented | [projects.ts](../../lib/db/src/schema/projects.ts) |
| Progetto pubblico | Mantiene scelte e varianti dei campi | Scelta di valore di campo | 1:N | implemented | [projects.ts](../../lib/db/src/schema/projects.ts) |
| Procedura di affidamento | Contiene lotti documentati | Lotto di procedura | 1:N | implemented | [procurementCanonical.ts](../../lib/db/src/schema/procurementCanonical.ts) |
| Lotto di procedura | Può avere contratti documentati | Contratto pubblico | 1:N | implemented | [procurementCanonical.ts](../../lib/db/src/schema/procurementCanonical.ts) |
| Contratto pubblico | Ha eventi finanziari sostenuti da evidenza | Evento finanziario | 1:N | implemented | [procurementCanonical.ts](../../lib/db/src/schema/procurementCanonical.ts) |
| Pubblicazione | È di un tipo previsto dal registro | Classificazione | N:1 | implemented | [albo-registro-grafo.mjs](../../scripts/albo-registro-grafo.mjs) |
| Pubblicazione | Conserva versioni acquisite | Versione di pubblicazione | 1:N | implemented | [civicDocuments.ts](../../lib/db/src/schema/civicDocuments.ts) |
| Versione di pubblicazione | Collega atti tramite evidenza della versione | Atto amministrativo | N:M | implemented | [civicDocuments.ts](../../lib/db/src/schema/civicDocuments.ts) |
| Versione di pubblicazione | Collega documenti tramite evidenza della versione | Documento | N:M | implemented | [civicDocuments.ts](../../lib/db/src/schema/civicDocuments.ts) |
| Schema tassonomico | Definisce concetti nella versione dello schema | Classificazione | 1:N | implemented | [taxonomy.ts](../../lib/db/src/schema/taxonomy.ts) |
| Record di fonte | Riceve classificazioni o esiti espliciti | Assegnazione di classificazione | 1:N | implemented | [taxonomy.ts](../../lib/db/src/schema/taxonomy.ts) |
| Persona | Partecipa a organi per intervalli documentati | Appartenenza istituzionale | 1:N | partial | [organi.ts](../../lib/db/src/schema/organi.ts) |
| Organizzazione o organo | Ha partecipazioni storicizzate | Appartenenza istituzionale | 1:N | partial | [organi.ts](../../lib/db/src/schema/organi.ts) |
| Fonte | Ha punti di acquisizione qualificati | Endpoint di fonte | 1:N | implemented | [sourceRegistry.ts](../../lib/db/src/schema/sourceRegistry.ts) |
| Dataset del catalogo | Si scarica in file | Distribuzione di dataset | 1:N | implemented | [opendataResources.ts](../../lib/db/src/schema/opendataResources.ts) |
| Seduta | Ha interventi documentati nei resoconti | Intervento in seduta | 1:N | partial | [sessionReports.ts](../../lib/db/src/schema/sessionReports.ts) |
| Persona | Ha espressioni di voto documentate | Voto istituzionale | 1:N | partial | [officials.ts](../../lib/db/src/schema/officials.ts) |
| Endpoint di fonte | Restituisce artefatti identificati dai byte | Artefatto | 1:N | implemented | [sourceRegistry.ts](../../lib/db/src/schema/sourceRegistry.ts) |
| Acquisizione | Può registrare una versione informativa | Versione informativa | N:1 | implemented | [sourceRegistry.ts](../../lib/db/src/schema/sourceRegistry.ts) |
| Fonte | Ha uno stato operativo osservato | Stato operativo di fonte | 1:N | partial | [feedStatus.ts](../../lib/db/src/schema/feedStatus.ts) |
| Fonte | Può segnalare cambiamenti da elaborare | Cambiamento rilevato | 1:N | partial | [changeSentinelEvents.ts](../../lib/db/src/schema/changeSentinelEvents.ts) |
| Fonte | Pubblica dataset | Dataset del catalogo | 1:N | partial | [knowledge-links.ts](../../lib/civic-atlas/src/knowledge-links.ts) |
| Distribuzione di dataset | Conserva le versioni acquisite | Versione informativa | 1:N | implemented | [opendataSnapshots.ts](../../lib/db/src/schema/opendataSnapshots.ts) |
| Serie di osservazioni | È aggiornata da versioni di fonte | Versione informativa | 1:N | implemented | [demographics.ts](../../lib/db/src/schema/demographics.ts) |
| Decisione di riconciliazione | Indica il soggetto riconosciuto, quando esiste | Identità canonica | N:1 | implemented | [assertions.ts](../../lib/db/src/schema/assertions.ts) |
| Identità canonica | Conserva i riferimenti ai modelli precedenti | Corrispondenza di identità | 1:N | implemented | [canonicalIdentity.ts](../../lib/db/src/schema/canonicalIdentity.ts) |
| Identità canonica | Può avere proiezioni pubbliche autorizzate | Proiezione pubblica | 1:N | partial | [civic-snapshot.json](../../data/public/canonical/civic-snapshot.json) |
| Identificatore qualificato | È attestato da un’asserzione di fonte | Asserzione di fonte | N:1 | implemented | [projects.ts](../../lib/db/src/schema/projects.ts) |
| Scelta di valore di campo | Sceglie un’asserzione e conserva le alternative | Asserzione di fonte | N:1 | implemented | [projects.ts](../../lib/db/src/schema/projects.ts) |
| Relazione documentata | Unisce soggetti riconosciuti | Identità canonica | N:M | partial | [civicDocuments.ts](../../lib/db/src/schema/civicDocuments.ts) |
| Relazione documentata | È sostenuta da un’asserzione di fonte | Asserzione di fonte | N:1 | partial | [civicDocuments.ts](../../lib/db/src/schema/civicDocuments.ts) |
| Assegnazione di classificazione | Assegna un concetto, quando la classificazione riesce | Classificazione | N:1 | implemented | [taxonomy.ts](../../lib/db/src/schema/taxonomy.ts) |
| Persona | Riceve mandati nel tempo | Mandato istituzionale | 1:N | partial | [officials.ts](../../lib/db/src/schema/officials.ts) |
| Organizzazione o organo | È il contesto che conferisce il mandato | Mandato istituzionale | 1:N | target | — |
| Mandato istituzionale | Riguarda un incarico definito | Incarico o partecipazione | N:1 | partial | [officials.ts](../../lib/db/src/schema/officials.ts) |
| Mandato istituzionale | È attestato da documenti istituzionali | Documento | N:M | partial | [periodi.ts](../../artifacts/lamezia-trasparente/src/lib/presidi/periodi.ts) |
| Mandato istituzionale | Porta proposte di programma | Proposta civica | 1:N | partial | [programmaMandato.ts](../../artifacts/lamezia-trasparente/src/data/programmaMandato.ts) |
| Appartenenza istituzionale | È svolta in un ruolo | Incarico o partecipazione | N:1 | partial | [organi.ts](../../lib/db/src/schema/organi.ts) |
| Persona | Ha attività istituzionali documentate | Attività istituzionale | 1:N | implemented | [officials.ts](../../lib/db/src/schema/officials.ts) |
| Seduta | È l’occasione di voti documentati | Voto istituzionale | 1:N | partial | [officials.ts](../../lib/db/src/schema/officials.ts) |
| Voto istituzionale | Si riferisce a un atto pubblicato | Pubblicazione | N:1 | implemented | [officials.ts](../../lib/db/src/schema/officials.ts) |
| Seduta | È resa nota da una pubblicazione | Pubblicazione | N:1 | partial | [connections.ts](../../lib/civic-atlas/src/connections.ts) |
| Seduta | Ha atti collegati | Atto amministrativo | N:M | partial | [civic-sessions.ts](../../artifacts/lamezia-trasparente/scripts/civic-sessions.ts) |
| Intervento in seduta | È riportato in un resoconto | Documento | N:1 | implemented | [sessionReports.ts](../../lib/db/src/schema/sessionReports.ts) |
| Organizzazione o organo | Adotta atti | Atto amministrativo | 1:N | partial | [civicDocuments.ts](../../lib/db/src/schema/civicDocuments.ts) |
| Atto amministrativo | È ordinato per tema civico | Classificazione | N:1 | partial | [acts.ts](../../lib/db/src/schema/acts.ts) |
| Atto amministrativo | Riguarda progetti identificati dal CUP | Progetto pubblico | N:M | partial | [civic-acts.ts](../../artifacts/lamezia-trasparente/scripts/civic-acts.ts) |
| Atto amministrativo | Riguarda contratti identificati dal CIG | Contratto pubblico | N:M | partial | [civic-acts.ts](../../artifacts/lamezia-trasparente/scripts/civic-acts.ts) |
| Regolamento | Cambia attraverso versioni | Versione di regolamento | 1:N | partial | [registro.json](../../data/public/norme/registro.json) |
| Atto amministrativo | Introduce il testo di una versione | Versione di regolamento | 1:N | partial | [registro.json](../../data/public/norme/registro.json) |
| Versione di regolamento | Si legge in un documento ufficiale | Documento | N:1 | partial | [registro.json](../../data/public/norme/registro.json) |
| Organizzazione o organo | Conduce procedure di affidamento | Procedura di affidamento | 1:N | partial | [procurementCanonical.ts](../../lib/db/src/schema/procurementCanonical.ts) |
| Contratto pubblico | È eseguito da un operatore economico | Operatore economico | N:M | partial | [contracts.ts](../../lib/db/src/schema/contracts.ts) |
| Contratto pubblico | Riguarda progetti identificati dal CUP | Progetto pubblico | N:M | partial | [civic-acts.ts](../../artifacts/lamezia-trasparente/scripts/civic-acts.ts) |
| Contratto pubblico | È ordinato per tema civico | Classificazione | N:1 | partial | [contracts.ts](../../lib/db/src/schema/contracts.ts) |
| Record di fonte | Può contenere menzioni di appalto da verificare | Menzione di appalto | 1:N | implemented | [procurementCanonical.ts](../../lib/db/src/schema/procurementCanonical.ts) |
| Organizzazione o organo | Pubblica bandi e avvisi | Bando o avviso | 1:N | partial | [bandi.ts](../../lib/db/src/schema/bandi.ts) |
| Bando o avviso | Ha riscontri di partecipazione in progetti | Progetto pubblico | N:M | partial | [bandoMatches.ts](../../lib/db/src/schema/bandoMatches.ts) |
| Bando o avviso | Ha riscontri di partecipazione in pubblicazioni | Pubblicazione | N:M | partial | [bandoMatches.ts](../../lib/db/src/schema/bandoMatches.ts) |
| Atto amministrativo | Richiama luoghi, senza provarne l’attuazione | Luogo | N:M | partial | [jsonld.ts](../../lib/civic-atlas/src/jsonld.ts) |
| Progetto pubblico | Si riferisce a luoghi | Luogo | N:M | partial | [jsonld.ts](../../lib/civic-atlas/src/jsonld.ts) |
| Opera in programma | Si riferisce a luoghi | Luogo | N:M | partial | [jsonld.ts](../../lib/civic-atlas/src/jsonld.ts) |
| Contratto pubblico | Si riferisce a luoghi | Luogo | N:M | partial | [jsonld.ts](../../lib/civic-atlas/src/jsonld.ts) |
| Seduta | Richiama luoghi nei punti all’ordine del giorno | Luogo | N:M | partial | [civic-sessions.ts](../../artifacts/lamezia-trasparente/scripts/civic-sessions.ts) |
| Proposta civica | Riguarda luoghi o aree | Luogo | N:M | partial | [proposalGeographyCore.ts](../../artifacts/lamezia-trasparente/src/data/proposalGeographyCore.ts) |
| Proposta civica | Ha riscontri in atti, senza provarne l’attuazione | Atto amministrativo | N:M | partial | [civic-acts.ts](../../artifacts/lamezia-trasparente/scripts/civic-acts.ts) |
| Segnalazione civica | Si riferisce a luoghi | Luogo | N:M | partial | [jsonld.ts](../../lib/civic-atlas/src/jsonld.ts) |
| Osservazione | È misurata in un territorio | Luogo | N:1 | partial | [population.ts](../../lib/civic-atlas/src/population.ts) |
| Attestazione di localizzazione | Indica un luogo con precisione dichiarata | Luogo | N:1 | partial | [jsonld.ts](../../lib/civic-atlas/src/jsonld.ts) |
| Bene | Si trova in un luogo, pubblicato solo se autorizzato | Luogo | N:1 | partial | [confiscatedAssets.ts](../../lib/db/src/schema/confiscatedAssets.ts) |
| Bene | È oggetto di provvedimenti | Atto amministrativo | N:M | partial | [beni_confiscati_lamezia_pilot.json](../../data/curated/territorio/beni_confiscati_lamezia_pilot.json) |
| Bene | Ha un progetto con lo stesso CUP | Progetto pubblico | N:M | partial | [beni_confiscati_lamezia_pilot.json](../../data/curated/territorio/beni_confiscati_lamezia_pilot.json) |
| Raggruppamento documentato | Raggruppa eventi con criterio documentato | Evento documentato | N:M | implemented | [crimeEvents.ts](../../lib/db/src/schema/crimeEvents.ts) |
| Raggruppamento documentato | È sostenuto da fonti | Evidenza di evento | N:M | implemented | [crimeEvents.ts](../../lib/db/src/schema/crimeEvents.ts) |
| Evento documentato | È pubblicato solo come proiezione minimizzata | Proiezione pubblica | 1:1 | implemented | [crimeEvents.ts](../../lib/db/src/schema/crimeEvents.ts) |
| Attestazione di localizzazione | È sostenuta da una fonte | Evidenza di evento | N:1 | implemented | [crimeEvents.ts](../../lib/db/src/schema/crimeEvents.ts) |
| Evidenza di evento | Proviene da una fonte del registro comune | Fonte | N:1 | target | — |
| Indicatore | Appartiene a una categoria | Classificazione | N:1 | implemented | [performanceIndicators.ts](../../lib/db/src/schema/performanceIndicators.ts) |
| Richiesta di accesso | Può riguardare un progetto | Progetto pubblico | N:1 | implemented | [accessoCivico.ts](../../lib/db/src/schema/accessoCivico.ts) |
| Richiesta di accesso | È ordinata per tema civico | Classificazione | N:1 | implemented | [accessoCivico.ts](../../lib/db/src/schema/accessoCivico.ts) |
| Richiesta di accesso | È rivolta a un ente | Organizzazione o organo | N:1 | partial | [accessoCivico.ts](../../lib/db/src/schema/accessoCivico.ts) |
| Scheda di monitoraggio | Può analizzare un contratto | Contratto pubblico | N:1 | implemented | [monitoringReports.ts](../../lib/db/src/schema/monitoringReports.ts) |
| Scheda di monitoraggio | Può analizzare un progetto | Progetto pubblico | N:1 | implemented | [monitoringReports.ts](../../lib/db/src/schema/monitoringReports.ts) |
| Scheda di monitoraggio | Si colloca in un mandato solo se la data è certa | Mandato istituzionale | N:1 | partial | [attribuzione.ts](../../artifacts/lamezia-trasparente/src/lib/presidi/attribuzione.ts) |
| Requisito di controllo | È verificato in schede di monitoraggio | Scheda di monitoraggio | 1:N | partial | [verifiche.ts](../../artifacts/lamezia-trasparente/src/lib/presidi/verifiche.ts) |
| Requisito di controllo | Appartiene a una funzione comunale | Classificazione | N:1 | implemented | [tipi.ts](../../artifacts/lamezia-trasparente/src/lib/presidi/tipi.ts) |
| Memoria civica | Ricorda luoghi | Luogo | N:M | partial | [civic-archives.ts](../../artifacts/lamezia-trasparente/scripts/civic-archives.ts) |
| Memoria civica | È ordinata per tema del calendario | Classificazione | N:1 | implemented | [calendario.json](../../artifacts/lamezia-trasparente/src/data/calendario.json) |
| Tradizione locale | È ricordata nel calendario civico | Memoria civica | N:M | implemented | [natale.ts](../../artifacts/lamezia-trasparente/src/data/natale.ts) |
| Tradizione locale | Ha parole nel vocabolario | Voce del vocabolario | N:M | implemented | [natale.ts](../../artifacts/lamezia-trasparente/src/data/natale.ts) |
| Tradizione locale | È raccontata in versi e canti | Testo letterario o di tradizione | N:M | implemented | [natale.ts](../../artifacts/lamezia-trasparente/src/data/natale.ts) |
| Tradizione locale | Si ritrova in appuntamenti pubblici | Appuntamento pubblico | N:M | implemented | [natale.ts](../../artifacts/lamezia-trasparente/src/data/natale.ts) |
| Testo letterario o di tradizione | Usa voci del vocabolario | Voce del vocabolario | N:M | implemented | [vocabolario.ts](../../artifacts/lamezia-trasparente/src/data/vocabolario.ts) |
| Testo letterario o di tradizione | È attestato in un’area | Luogo | N:1 | partial | [leggende.ts](../../artifacts/lamezia-trasparente/src/data/leggende.ts) |
| Testo letterario o di tradizione | Può avere una firma da riconciliare | Persona | N:M | target | — |
| Voce del vocabolario | Ha forme attestate in un’area | Luogo | N:M | partial | [vocabolario.ts](../../artifacts/lamezia-trasparente/src/data/vocabolario.ts) |
| Voce del vocabolario | Può conservare la traccia di un periodo | Periodo storico | N:M | partial | [tracce.ts](../../artifacts/lamezia-trasparente/src/data/tracce.ts) |
| Argomento di grammatica | È illustrato da voci del vocabolario | Voce del vocabolario | N:M | partial | [knowledge-links.ts](../../lib/civic-atlas/src/knowledge-links.ts) |
| Argomento di grammatica | Ha esempi attribuiti a un’area | Luogo | N:M | partial | [grammatica.json](../../artifacts/lamezia-trasparente/src/data/grammatica.json) |
| Appuntamento pubblico | Si svolge in un luogo | Luogo | N:1 | partial | [civic-archives.ts](../../artifacts/lamezia-trasparente/scripts/civic-archives.ts) |
| Appuntamento pubblico | È ordinato per categoria | Classificazione | N:1 | partial | [vivere.json](../../artifacts/lamezia-trasparente/src/data/vivere.json) |
| Luogo | Conserva tracce di un periodo | Periodo storico | N:M | partial | [tracce.ts](../../artifacts/lamezia-trasparente/src/data/tracce.ts) |
| Prodotto del territorio | È prodotto in un territorio | Luogo | N:M | partial | [knowledge-links.ts](../../lib/civic-atlas/src/knowledge-links.ts) |
| Prodotto del territorio | È descritto da un disciplinare | Documento | N:M | partial | [sapori.ts](../../artifacts/lamezia-trasparente/src/data/sapori.ts) |
| Seduta | Include un punto documentato all’ordine del giorno | Punto o richiamo di seduta | 1:N | implemented | [connections.ts](../../lib/civic-atlas/src/connections.ts) |
| Filone di proposte | Raccoglie una proposta del filone | Proposta civica | 1:N | implemented | [connections.ts](../../lib/civic-atlas/src/connections.ts) |

## Moduli collegati

Un modulo conserva le proprie definizioni. Il registro indica a quale concetto appartiene ogni classe.

### Luoghi di Lamezia

Fonte unica dei tipi di luogo e dei legami fra luoghi. Il registro li collega ai concetti generali senza ridefinirli. Definizioni: [territory.ttl](../../artifacts/lamezia-trasparente/public/semantic/territory.ttl). Metodo e fonti: [street-neighbourhood-ontology.md](../../docs/geo/street-neighbourhood-ontology.md).

| Classe | Concetto |
| --- | --- |
| `lt:Municipality` | Luogo |
| `lt:Neighbourhood` | Luogo |
| `lt:StatisticalLocality` | Luogo |
| `lt:CensusSection` | Luogo |
| `lt:AnalysisZone` | Luogo |
| `lt:CadastralSection` | Luogo |
| `lt:CadastralSheet` | Luogo |
| `lt:RegisteredOdonym` | Luogo |
| `lt:Street` | Luogo |
| `lt:Building` | Luogo |
| `lt:NamedArea` | Luogo |
| `lt:PlaceRelation` | Relazione documentata |
| `lt:StreetAreaAssociation` | Relazione documentata |
| `lt:ArchiveReference` | Relazione documentata |

## Modello logico: tabelle per dominio

I domini sono raggruppamenti concettuali; le tabelle restano nello schema PostgreSQL `public`. `entity`: entità/osservazione; `event`: evento; `source`: struttura o record di fonte; `relation`: associazione; `projection`: proiezione; `legacy`: rappresentazione da armonizzare; `editorial`: contenuto redazionale; `operation`: esecuzione; `application`: stato del servizio.

### Identità comuni

Identificatori stabili e collegamenti alle identità dei sistemi precedenti.

| Tabella | Nome leggibile | Concetto | Ruolo | Una riga rappresenta |
| --- | --- | --- | --- | --- |
| `canonical_subjects` | Identità canoniche | Identità canonica | entity | Un soggetto globale e il suo tipo di dominio |
| `legacy_subject_map` | Corrispondenze con il modello precedente | Corrispondenza di identità | relation | Una decisione storicizzata di collegamento di identità |
| `core_assertions` | Asserzioni e valori di fonte | Asserzione di fonte | source | Un campo o contenuto di un record, con puntatore, fonte e versione dell’estrattore |
| `core_resolution_outcomes` | Esiti di riconciliazione | Decisione di riconciliazione | relation | Un candidato di un record e un esito motivato, anche senza soggetto canonico |

### Fonti e acquisizioni

Origini, versioni, record osservati e operazioni di acquisizione.

| Tabella | Nome leggibile | Concetto | Ruolo | Una riga rappresenta |
| --- | --- | --- | --- | --- |
| `taxonomy_classifications` | Classificazioni ed esiti per record di fonte | Assegnazione di classificazione | relation | One source record/facet/method classification or explicit non-classification outcome |
| `taxonomy_concepts` | Concetti delle tassonomie | Classificazione | entity | One concept within a scheme version |
| `taxonomy_schemes` | Schemi di classificazione versionati | Schema tassonomico | entity | One immutable versioned classification scheme |
| `source_sources` | Fonti registrate | Fonte | source | Una fonte con il proprio codice |
| `source_endpoints` | Punti di acquisizione | Endpoint di fonte | source | Un endpoint appartenente a una fonte |
| `source_artifacts` | Artefatti acquisiti | Artefatto | source | Un artefatto identificato da endpoint e hash dei byte |
| `source_releases` | Versioni delle fonti | Versione informativa | source | Una release registrata |
| `source_records` | Record acquisiti | Record di fonte | source | Una chiave originaria dentro una release |
| `source_acquisition_runs` | Tentativi di acquisizione | Acquisizione | operation | Un tentativo con esito e conteggi |
| `opendata_datasets` | Dataset del catalogo open data | Dataset del catalogo | source | Un dataset censito nel catalogo precedente |
| `opendata_resources` | Distribuzioni open data | Distribuzione di dataset | source | Una risorsa scaricabile di un dataset |
| `opendata_snapshots` | Snapshot open data | Versione informativa | source | Una versione acquisita di una risorsa |
| `feed_status` | Stato dei feed | Stato operativo di fonte | operation | Lo stato operativo di un feed |
| `change_sentinel_events` | Segnalazioni di cambiamento delle fonti | Cambiamento rilevato | operation | Un cambiamento rilevato da processare |

### Atti e documenti

Decisioni amministrative, pubblicazioni, allegati e pareri.

| Tabella | Nome leggibile | Concetto | Ruolo | Una riga rappresenta |
| --- | --- | --- | --- | --- |
| `document_publication_documents` | Documenti delle versioni di pubblicazione | Relazione documentata | relation | One evidence-backed publication-version to document link |
| `document_publication_acts` | Collegamenti documentati fra pubblicazioni e atti | Relazione documentata | relation | One evidence-backed publication-version to act link |
| `document_documents` | Risorse documentali ufficiali | Documento | entity | One source document resource URL, distinct from bytes and acts |
| `document_acts` | Identità degli atti amministrativi | Atto amministrativo | entity | One act with qualified issuer/office/type/number/date |
| `document_publication_versions` | Versioni acquisite delle pubblicazioni | Versione di pubblicazione | relation | One immutable source record/version; privacy-preserving fields |
| `document_publications` | Identità delle pubblicazioni | Pubblicazione | event | One publication identity in a qualified register |
| `publications` | Pubblicazioni dell'Albo | Pubblicazione | source | Una pubblicazione identificata dal progressivo |
| `acts` | Schede di atti del modello precedente | Atto amministrativo | legacy | Una scheda sintetica di atto senza identità documentale comune |
| `fundamental_acts` | Atti fondamentali selezionati | Atto amministrativo | editorial | Una scheda curata di atto fondamentale |
| `oversight_opinions` | Pareri e vigilanza | Atto amministrativo | entity | Un parere con autore istituzionale e data |
| `oversight_opinion_documents` | Allegati ai pareri | Documento | relation | Un documento collegato a un parere |

### Persone e istituzioni

Persone, organi, incarichi nel tempo e sedute.

| Tabella | Nome leggibile | Concetto | Ruolo | Una riga rappresenta |
| --- | --- | --- | --- | --- |
| `officials` | Persone e carica corrente | Persona | legacy | Una persona con attributi della carica ancora incorporati |
| `organi` | Organi istituzionali | Organizzazione o organo | entity | Un organo identificato da slug |
| `organi_members` | Appartenenze e mandati | Appartenenza istituzionale | relation | Una persona in un organo per un periodo |
| `sedute` | Sedute degli organi | Seduta | event | Una convocazione o seduta |
| `session_reports` | Resoconti delle sedute | Documento | relation | Un resoconto associato a una seduta |
| `session_interventions` | Interventi nei resoconti | Intervento in seduta | event | Un intervento nel contesto di un resoconto |
| `official_activities` | Attività degli amministratori | Attività istituzionale | event | Una attività documentata attribuita a una persona |
| `official_remunerations` | Compensi degli amministratori | Osservazione | relation | Un importo per persona, tipo e periodo |
| `official_declarations` | Dichiarazioni degli amministratori | Documento | relation | Una dichiarazione collegata a una persona |
| `official_votes` | Voti documentati | Voto istituzionale | event | Un voto della persona nel contesto di un atto o seduta |

### Appalti

Procedure, affidamenti e contratti con i loro identificatori.

| Tabella | Nome leggibile | Concetto | Ruolo | Una riga rappresenta |
| --- | --- | --- | --- | --- |
| `procurement_mentions` | Riferimenti agli appalti da riconciliare | Menzione di appalto | relation | One source-scoped procurement candidate, not a contract |
| `procurement_financial_events` | Eventi finanziari dei contratti | Evento finanziario | event | One financial lifecycle event, with evidence and explicit currency |
| `procurement_contracts` | Contratti documentati | Contratto pubblico | entity | One contract in a lot, not a CIG mention |
| `procurement_lots` | Lotti delle procedure | Lotto di procedura | entity | One lot in a procedure |
| `procurement_procedures` | Procedure di affidamento | Procedura di affidamento | entity | One evidence-backed qualified procedure |
| `contracts` | Schede di contratti e affidamenti | Contratto pubblico | legacy | Una riga che combina campi di procedura, contratto e fornitore |

### Progetti pubblici

Progetti identificati dal CUP e descritti da più fonti.

| Tabella | Nome leggibile | Concetto | Ruolo | Una riga rappresenta |
| --- | --- | --- | --- | --- |
| `attuazione_pnrr_projects` | Progetti dalla fonte comunale | Progetto pubblico | source | Un record della fonte Attuazione PNRR |
| `italiadomani_projects` | Progetti da ItaliaDomani | Progetto pubblico | source | Un record ItaliaDomani identificato dal CUP |
| `project_projects` | Progetti canonici | Progetto pubblico | entity | Un investimento identificato da UUIDv7, con attributi tipizzati e provenienza dei valori |
| `project_identifiers` | Identificatori dei progetti | Identificatore qualificato | relation | Un codice CUP qualificato per schema ed emittente, collegato al progetto |
| `project_field_resolutions` | Scelte dei valori di progetto | Scelta di valore di campo | relation | Una scelta di campo, la sua evidenza e il periodo di validità; le varianti non sono eliminate |

### Indicatori e osservazioni

Definizioni, serie, periodi e valori osservati.

| Tabella | Nome leggibile | Concetto | Ruolo | Una riga rappresenta |
| --- | --- | --- | --- | --- |
| `performance_categories` | Categorie di performance | Classificazione | editorial | Una categoria per raggruppare indicatori |
| `performance_indicators` | Definizioni degli indicatori | Indicatore | entity | Una definizione di indicatore amministrativo |
| `performance_indicator_values` | Valori degli indicatori | Osservazione | entity | Un valore dell'indicatore nel periodo |
| `demographic_series` | Serie demografiche | Serie di osservazioni | entity | Una definizione di serie statistica |
| `demographic_releases` | Release demografiche | Versione informativa | source | Una versione di fonte della serie |
| `demographic_observations` | Osservazioni demografiche | Osservazione | entity | Una osservazione per serie, release, periodo e dimensioni |

### Territorio e beni

Luoghi, geometrie, beni e loro stato documentato.

| Tabella | Nome leggibile | Concetto | Ruolo | Una riga rappresenta |
| --- | --- | --- | --- | --- |
| `confiscated_assets` | Beni confiscati | Bene | legacy | Un bene con stato e localizzazione ancora incorporati |

### Eventi documentati

Eventi criminali, fonti, qualificazioni, localizzazioni e proiezioni pubbliche.

| Tabella | Nome leggibile | Concetto | Ruolo | Una riga rappresenta |
| --- | --- | --- | --- | --- |
| `crime_events` | Eventi criminali documentati | Evento documentato | event | Un evento LTCEDS con stato probatorio |
| `crime_sources` | Fonti degli eventi | Evidenza di evento | source | Una fonte del dominio LTCEDS |
| `crime_event_sources` | Eventi e fonti collegate | Evidenza di evento | relation | Una associazione tra evento e fonte |
| `crime_event_offences` | Qualificazioni degli eventi | Evidenza di evento | relation | Una qualificazione dell'evento sostenuta da fonte |
| `crime_event_locations` | Localizzazioni degli eventi | Attestazione di localizzazione | relation | Una attestazione di luogo, precisione e ruolo |
| `crime_event_clusters` | Raggruppamenti di eventi | Raggruppamento documentato | entity | Un raggruppamento documentato |
| `crime_event_cluster_sources` | Fonti dei raggruppamenti | Evidenza di evento | relation | Una fonte a sostegno del raggruppamento |
| `crime_event_cluster_members` | Eventi nei raggruppamenti | Relazione documentata | relation | Una appartenenza evento-raggruppamento |
| `crime_public_events` | Proiezioni pubbliche degli eventi | Proiezione pubblica | projection | Una proiezione approvata e minimizzata di un evento |

### Monitoraggio e partecipazione

Segnalazioni, richieste, proposte e valutazioni documentate.

| Tabella | Nome leggibile | Concetto | Ruolo | Una riga rappresenta |
| --- | --- | --- | --- | --- |
| `reports` | Segnalazioni ricevute | Segnalazione civica | editorial | Una segnalazione civica con stato di verifica |
| `monitoring_reports` | Analisi di monitoraggio | Scheda di monitoraggio | editorial | Una valutazione curata su un contratto o progetto |
| `accesso_civico_requests` | Richieste di accesso civico | Richiesta di accesso | entity | Una richiesta con iter e riscontri |
| `bandi` | Bandi e avvisi | Bando o avviso | entity | Un avviso con requisiti e scadenza |
| `bando_matches` | Collegamenti dei bandi | Bando o avviso | relation | Un collegamento proposto tra bando e oggetto civico |
| `legality_areas` | Aree del monitoraggio legalità | Classificazione | editorial | Una area del quadro di monitoraggio |
| `legality_requirements` | Requisiti da verificare | Scheda di monitoraggio | editorial | Un requisito con evidenze e stato |
| `legality_overview` | Sintesi del monitoraggio legalità | Scheda di monitoraggio | projection | Una sintesi del quadro di monitoraggio |

### Redazione e classificazioni

Temi, testi curati e configurazione della presentazione.

| Tabella | Nome leggibile | Concetto | Ruolo | Una riga rappresenta |
| --- | --- | --- | --- | --- |
| `themes` | Temi civici | Classificazione | editorial | Un tema di navigazione civica |
| `categories` | Categorie editoriali | Classificazione | editorial | Una categoria per organizzare i temi |
| `theme_documents` | Documenti nei temi | Documento | editorial | Una scheda documentale collegata a un tema |
| `theme_posts` | Contributi nei temi | Contenuto redazionale | editorial | Un contributo redazionale nel tema |
| `theme_metrics` | Metriche dei temi | Osservazione | legacy | Una metrica editoriale senza modello universale di serie |
| `questions` | Domande civiche | Contenuto redazionale | editorial | Una domanda usata come percorso di consultazione |
| `page_blocks` | Blocchi delle pagine | Contenuto redazionale | editorial | Un blocco di presentazione con revisione |
| `site_strings` | Testi dell'interfaccia | Contenuto redazionale | editorial | Una stringa modificabile del sito |
| `helper_overrides` | Testi di aiuto personalizzati | Contenuto redazionale | editorial | Una personalizzazione dell'aiuto contestuale |

### Servizi applicativi

Conversazioni, iscrizioni e utilizzo del servizio.

| Tabella | Nome leggibile | Concetto | Ruolo | Una riga rappresenta |
| --- | --- | --- | --- | --- |
| `conversations` | Conversazioni | Stato applicativo | application | Una conversazione applicativa |
| `messages` | Messaggi | Stato applicativo | application | Un messaggio dentro una conversazione |
| `theme_emails` | Messaggi associati ai temi | Stato applicativo | application | Una comunicazione applicativa relativa a un tema |
| `theme_followers` | Iscrizioni ai temi | Stato applicativo | application | Una iscrizione di un utente a un tema |
| `shares` | Condivisioni | Stato applicativo | application | Una azione di condivisione nel servizio |
| `theme_relevance_events` | Interazioni con i temi | Stato applicativo | application | Un evento di utilizzo del sito, non un evento civico |

## Sovrapposizioni e decisioni

| Dominio | Tabelle | Problema | Decisione | Fase |
| --- | --- | --- | --- | --- |
| Progetti pubblici | `attuazione_pnrr_projects`, `italiadomani_projects` | Rappresentazioni per fonte | Mantenere i record fonte e collegarli a una sola identità progetto per CUP validato. I 30 record attuali hanno CUP distinti; nessuna fusione necessaria nel campione osservato. | 9 |
| Atti e documenti | `publications`, `acts`, `fundamental_acts`, `oversight_opinions`, `theme_documents` | Sovrapposizione di responsabilità | Separare pubblicazione, atto, documento e selezione editoriale; riconciliare su autorità, tipo, numero, data e fonte prima di ritirare le schede precedenti. | 7 |
| Persone e istituzioni | `officials`, `organi_members` | Identità e ruolo mescolati | Conservare la persona; trasferire le cariche in appartenenze temporali solo dopo verifica della storia e delle fonti. | 10 |
| Fonti e acquisizioni | `source_sources`, `opendata_datasets`, `crime_sources` | Registri con responsabilità diverse | Collegare catalogo dataset e fonti LTCEDS al registro comune; una fonte editoriale e un endpoint non si fondono per URL simile. | 3 |
| Indicatori e osservazioni | `performance_indicators`, `performance_indicator_values`, `demographic_series`, `demographic_observations`, `theme_metrics` | Pattern statistici paralleli | Usare definizione, release, osservazione e dimensioni comuni; mantenere unità e metodi distinti e non sommare indicatori eterogenei. | 14 |
| Monitoraggio e partecipazione | `reports`, `monitoring_reports` | Entità diverse con nomi simili | Mantenere distinte segnalazione ricevuta e analisi curata; introdurre collegamenti espliciti tra le due. | 15 |
| Redazione e classificazioni | `categories`, `themes`, `performance_categories`, `legality_areas` | Classificazioni di contesti diversi | Mantenere schemi di classificazione distinti con codici stabili e mapping documentati; non fonderli solo perché sono categorie. | 6 |

## Contenuti del sito e copertura

Copertura dei percorsi espliciti in `Router.tsx`, compresi alias e accessi riservati, più le pagine HTML autonome in `public`. Non è una riconciliazione di ogni campo di ogni file. `files` indica file senza tabella dedicata; `files_with_snapshot_ledger` conserva uno snapshot nel registro fonti senza materializzare tutte le entità; `files_with_domain_projection` indica una proiezione specifica della fonte; `api_and_files` combina API e fallback/file; `api` indica un percorso API, non la sua completezza; `editorial` indica testo redazionale; `redirect` indica un alias. Gli endpoint interni di autenticazione non rappresentano contenuti civici.

Semantica: `local` = classe locale dichiarata; `partial` = copertura parziale; `reference` = riferimento o classificazione; `gap` = mapping da definire; `outside` = fuori dai fatti civici. Una classe dichiarata non dimostra che ogni record sia esportato in RDF.

| Sezione | Concetti | Percorsi | Persistenza | Tabelle | Semantica | Limite |
| --- | --- | --- | --- | --- | --- | --- |
| Albo e delibere | Pubblicazione, Atto amministrativo, Documento | `/albo`, `/albo/:id`, `/delibere`, `/delibere/:id` | files_with_snapshot_ledger | publications, acts, source_records | local | Ogni pubblicazione vista ha un nodo nel grafo dell’Albo, con tipo, argomento e atto. Le tabelle degli atti restano un percorso da riconciliare. |
| Avvisi | Contenuto redazionale, Fonte | `/avvisi` | editorial | — | local | Avvisi di servizio scelti dalla redazione, con date e fonti. Escono da soli quando scadono. Copertura parziale. |
| Atti fondamentali e pareri | Atto amministrativo, Documento | `/atti-fondamentali`, `/pareri`, `/pareri/:id` | api_and_files | fundamental_acts, oversight_opinions, oversight_opinion_documents | local | La selezione editoriale non costituisce una nuova identità dell'atto. |
| Regolamenti | Atto amministrativo, Documento, Regolamento, Versione di regolamento | `/regolamenti`, `/regolamenti/:id` | files | — | local | Testi estratti dai PDF ufficiali; il legame fra atto e articoli deriva dal confronto fra versioni consecutive. |
| Contratti e incarichi | Procedura di affidamento, Contratto pubblico, Operatore economico | `/contratti`, `/contratti/:id`, `/incarichimetro` | api_and_files | contracts, source_records | local | La proiezione pubblica da atti non equivale a un contratto canonico o alla copertura completa ANAC. |
| Che cosa prevede il Comune | Opera in programma, Procedura di affidamento, Contratto pubblico, Classificazione, Documento, Fonte | `/programmazione` | files | — | partial | Previsioni 2026-2028 e affidamenti del 2026 senza una voce nel programma. L’assenza dal programma non prova un’irregolarità; gli importi non sono spesa pagata. |
| Atti con importo | Documento, Fonte, Contratto pubblico | `/atti-con-importo` | files | — | partial | Elenco parziale di atti letti sul PDF dell’Albo. Un importo autorizzato, impegnato o liquidato non è una spesa pagata. |
| Progetti PNRR | Progetto pubblico, Opera in programma | `/pnrr`, `/pnrr/:cup` | files_with_domain_projection | attuazione_pnrr_projects, italiadomani_projects, source_records, project_projects, project_identifiers, project_field_resolutions, core_assertions, core_resolution_outcomes | local | Persistono i record della fonte comunale; manca l'identità progetto condivisa tra tutte le fonti. |
| Persone e organi | Persona, Organizzazione o organo, Incarico o partecipazione, Mandato istituzionale | `/organi`, `/organi/:slug`, `/amministratori`, `/amministratori/:id` | api_and_files | officials, organi, organi_members | local | I profili statici alimentano il sito anche quando le tabelle sono vuote; cariche e persone vanno riconciliate. |
| Sedute | Punto o richiamo di seduta, Seduta, Documento, Incarico o partecipazione | `/convocazioni`, `/convocazioni/:id`, `/archivio-sedute` | api_and_files | sedute, session_reports, session_interventions, official_votes | local | La convocazione è distinta dallo svolgimento. Le tabelle storiche di resoconti, interventi e voti restano escluse dalla lettura pubblica. L’archivio riceve solo estratti firmati e a scadenza. Originali e decisioni restano locali. La dimostrazione è sintetica. |
| Performance | Indicatore, Osservazione, Serie di osservazioni | `/performance`, `/performance/:id`, `/performance/confronta` | api_and_files | performance_categories, performance_indicators, performance_indicator_values | local | Gli obiettivi curati nei file non sono automaticamente valori importati negli indicatori. |
| Capacità e programma comunale | Scheda di monitoraggio, Proposta civica | `/macchina-comunale`, `/promessometro` | files | — | local | Dati e dimostrazioni richiedono un modello per obiettivi, impegni, evidenze ed esiti; non diventano giudizi individuali. |
| Catalogo e serie open data | Fonte, Indicatore, Osservazione, Serie di osservazioni | `/opendata`, `/opendata/:id` | api_and_files | opendata_datasets, opendata_resources, opendata_snapshots, demographic_series, demographic_releases, demographic_observations | local | Traffico aereo, clima, demografia, famiglie e residenti stranieri sono distribuiti da file; lo schema DB non prova l'importazione dei valori. |
| Atlante territoriale | Luogo, Osservazione, Rappresentazione geografica, Relazione documentata, Attestazione di localizzazione | `/atlante-territoriale`, `/plastico/`, `/plastico/vista.html` | files | — | local | Geometrie e indicatori territoriali restano artefatti esterni: occorrono registro, release e precisione geografica. |
| Atlante elettorale | Luogo, Osservazione, Rappresentazione geografica | `/atlante-elettorale` | files | — | local | Scrutinio ufficioso per sezione. I 77 ambiti stimati sono distinti dai confini ufficiali e dalle sedi. La sezione ospedaliera 78 ha solo dati di voto. |
| Vivere Lamezia | Contenuto redazionale, Luogo, Classificazione, Documento, Fonte, Appuntamento pubblico | `/vivere-lamezia` | files | — | local | Agenda degli eventi locali per giorno, luogo e categoria. Rinvii alle fonti e data di controllo per appuntamento. Copertura parziale. |
| Terzo settore | Organizzazione o organo, Luogo, Osservazione, Fonte, Record di fonte, Identificatore qualificato | `/terzo-settore` | files | — | partial | Enti iscritti al RUNTS con sede a Lamezia e quote del 5 per mille, uniti per codice fiscale. Copertura parziale. |
| Natale lametino | Contenuto redazionale, Classificazione, Documento, Fonte, Tradizione locale, Voce del vocabolario, Testo letterario o di tradizione | `/natale` | files | — | partial | Feste, cibi e canti di Natale con rinvii alla stampa locale. Raccolta parziale, controllata il 23 dicembre 2026. |
| Che tempo fa di solito | Fonte, Indicatore, Osservazione, Serie di osservazioni | `/stagioni` | files | — | local | Medie settimanali 1996-2025 ricavate dalla serie climatica del sito e giorni di neve della stazione aeroportuale. Valori di modello, senza previsioni. |
| Vocabolario lametino | Contenuto redazionale, Luogo, Classificazione, Documento, Fonte, Voce del vocabolario, Testo letterario o di tradizione | `/vocabolario` | files | — | partial | Parole e testi con attestazioni per area e rinvii alle fonti. Copertura parziale. Le varianti documentate non delimitano aree linguistiche. |
| Leggende del Lametino | Contenuto redazionale, Luogo, Classificazione, Documento, Fonte, Testo letterario o di tradizione | `/leggende` | files | — | partial | Miti e leggende con fonti e riferimenti territoriali indicativi. |
| Sapori del Lametino | Contenuto redazionale, Luogo, Classificazione, Documento, Fonte, Prodotto del territorio, Tradizione locale, Voce del vocabolario | `/sapori` | files | — | partial | Prodotti e piatti di festa con disciplinari, fonti e voci del Vocabolario. Copertura parziale. |
| Grammatica del lametino | Contenuto redazionale, Luogo, Classificazione, Documento, Fonte, Argomento di grammatica | `/grammatica` | files | — | partial | Corso parziale con esempi dialettali attribuiti alle fonti, esercizi e varianti locali. |
| Le poesie del Lametino | Contenuto redazionale, Luogo, Classificazione, Documento, Fonte, Testo letterario o di tradizione, Voce del vocabolario | `/poesie` | files | — | partial | Antologia dialettale parziale. Le schede distinguono firme, titoli redazionali e fonti dei versi. |
| Tracce del Lametino | Contenuto redazionale, Luogo, Classificazione, Documento, Fonte, Periodo storico, Voce del vocabolario | `/tracce` | files | — | partial | Luoghi, toponimi e parole legati alle dominazioni storiche, con fonti, posizioni e collegamenti a leggende, calendario, vocabolario e atti. Copertura parziale. |
| Calendario civico lametino | Contenuto redazionale, Luogo, Classificazione, Documento, Fonte, Memoria civica | `/calendario-civico` | files | — | local | Memorie datate e tradizioni documentate, con rinvii a fonti, fotografie, temi e località. Copertura storica parziale. |
| Zone | Luogo, Osservazione, Rappresentazione geografica, Relazione documentata | `/zone`, `/zone/:id` | files | — | local | Unità di analisi che uniscono sezioni di censimento intere. Definite dal progetto: non sono confini amministrativi. |
| Lamezia di notte | Luogo, Osservazione, Rappresentazione geografica | `/atlante-notturno` | files | — | local | Confronto sperimentale fra radianza VIIRS e traffico stimato. I 30 tratti sono priorità di sopralluogo. Servono conteggi serali e misure sulla carreggiata. |
| Atlante della mobilità | Luogo, Osservazione, Rappresentazione geografica | `/atlante-mobilita` | files | — | partial | Schema delle 18 linee e isocrone sperimentali a piedi e in autobus. Le posizioni delle fermate sono parziali. La stima riguarda i residenti nelle zone raggiungibili. |
| Lamezia ciclabile | Luogo, Osservazione, Rappresentazione geografica | `/lamezia-ciclabile` | files | — | local | Piste OSM, proposte e pendenze. Accessibilità stimata su rete verso i servizi e confronto con i chilometri stradali ACI. |
| Beni confiscati | Bene, Luogo, Rappresentazione geografica | `/beni-confiscati`, `/beni-confiscati/:slug` | api_and_files | confiscated_assets | local | Il bene, il provvedimento e lo stato di riuso vanno separati mantenendo fonti e limiti di localizzazione. |
| Legalità ed eventi documentati | Evento documentato, Evidenza di evento, Raggruppamento documentato | `/legalita`, `/legalita/timeline` | api_and_files | crime_events, crime_sources, crime_event_sources, crime_public_events, legality_areas, legality_requirements | local | LTCEDS esiste nel backend; il profilo RDF pubblico non ne copre ancora il modello. Eventi registrati non significa eventi approvati per la pubblicazione. |
| Cronaca di Lamezia | Contenuto redazionale, Evento documentato, Classificazione, Documento, Fonte | `/cronaca` | files | — | partial | Rassegna per episodio con classificazione di ricerca. Fonti giornalistiche, copertura parziale e nessuna geometria pubblica. |
| Trame Festival | Proposta civica, Persona, Documento, Appuntamento pubblico | `/legalita/trame-festival` | files | — | local | Programmi, persone, video, trascrizioni e schede curate restano fuori dalle tabelle applicative. |
| Proposte civiche | Filone di proposte, Proposta civica | `/proposte-civiche`, `/archivio-proposte` | files | — | local | Esiste una classificazione PA nelle proposte; non va confusa con un'entità proposta persistita o un export RDF di tutte le schede. |
| Interventi locali valutati | Valutazione di intervento, Intervento di politica pubblica | `/interventi-locali`, `/interventi-locali/:id` | files | — | local | Interventi, studi, risultati e limiti sono nei file TypeScript; modello e importazione DB ancora assenti. |
| Presìdi comunali | Scheda di monitoraggio, Indicatore, Osservazione, Evidenza di evento, Valutazione di intervento, Requisito di controllo | `/presidi` | files | — | local | La raccolta distingue gli indicatori, le fonti pubbliche e le verifiche di singoli requisiti con riesame redazionale. |
| PIAO e presìdi | Indicatore, Evidenza di evento, Valutazione di intervento | `/piao` | files | — | partial | La lettura editoriale distingue le misure previste dal piano, i riscontri storici e le verifiche di attuazione ancora aperte. |
| Segnalazioni e monitoraggio | Segnalazione civica, Scheda di monitoraggio | `/monitoraggio`, `/monitoraggio/nuovo`, `/monitoraggio/:id`, `/criticita-pubbliche`, `/segnalazioni` | api_and_files | reports, monitoring_reports | local | Segnalazione e analisi curata hanno responsabilità distinte; le due route di segnalazione non rappresentano due entità. |
| Accesso civico | Richiesta di accesso | `/accesso-civico` | api | accesso_civico_requests | local | La richiesta è un procedimento con esiti, non un documento generico o un fatto verificato. |
| Bandi (percorsi precedenti) | Bando o avviso | `/bandi`, `/bandi/:slug` | redirect | bandi, bando_matches | local | Le route reindirizzano; le tabelle restano nello schema. La presenza della route non prova una raccolta attiva. |
| Temi e domande | Classificazione, Contenuto redazionale, Luogo, Relazione documentata | `/temi`, `/temi/:id`, `/domande` | api_and_files | themes, categories, questions, theme_documents, theme_posts | local | Temi e categorie sono faccette editoriali, non nuove entità per ogni documento classificato. |
| Fonti e stato operativo | Fonte, Acquisizione | `/fonti-dati`, `/stato-monitoraggio`, `/feeds`, `/aggiornamenti` | api_and_files | feed_status, source_acquisition_runs | local | Metadati di stato e acquisizioni hanno significati diversi; un workflow riuscito non certifica la copertura della fonte. |
| Statistiche del servizio | Stato applicativo | `/statistiche` | api | shares, themes, publications | outside | Conteggi e attività del sito appartengono all'uso del servizio, non alle serie statistiche sulla città. |
| Iscrizioni | Stato applicativo | `/iscrizioni` | api | theme_followers | outside | Preferenze e iscrizioni sono stato applicativo riservato. |
| Orientamento, metodo e progetto | Contenuto redazionale | `/`, `/metodologia`, `/guida`, `/esplora`, `/esplora/:ramo`, `/preferiti`, `/note-legali`, `/chi-siamo`, `/contatti`, `/novita`, `/roadmap` | editorial | — | outside | Pagine di orientamento e regole di lettura; non richiedono un'entità civica per ogni blocco di testo. |
| Sviluppatori e profilo semantico | Fonte, Classificazione | `/sviluppatori`, `/semantic/` | editorial | — | local | Profilo RDF 1.5.0: tutti i concetti civici del registro hanno una classe locale e almeno un legame che li unisce al resto del modello. La copertura concettuale non certifica popolamento, export RDF completo o autorizzazione alla pubblicazione. |
| Archivio e redazione | Stato applicativo, Contenuto redazionale | `/admin`, `/admin/*`, `/admin/database`, `/redazione`, `/redazione/*` | api | page_blocks, site_strings, helper_overrides | outside | Interfacce riservate; la classificazione del catalogo non amplia i permessi di lettura. |

## Evidenze di implementazione

- **Albo e delibere**: [data/public/albo/registro.json](../../data/public/albo/registro.json), [data/public/albo/latest.json](../../data/public/albo/latest.json), [data/public/albo/delibere-archive.json](../../data/public/albo/delibere-archive.json)

- **Avvisi**: [artifacts/lamezia-trasparente/src/components/CivicServiceNotices.tsx](../../artifacts/lamezia-trasparente/src/components/CivicServiceNotices.tsx), [artifacts/lamezia-trasparente/src/pages/Avvisi.tsx](../../artifacts/lamezia-trasparente/src/pages/Avvisi.tsx), [docs/scadenze.md](../../docs/scadenze.md)

- **Atti fondamentali e pareri**: [artifacts/lamezia-trasparente/src/pages/AttiFondamentali.tsx](../../artifacts/lamezia-trasparente/src/pages/AttiFondamentali.tsx), [artifacts/lamezia-trasparente/src/pages/PareriVigilanza.tsx](../../artifacts/lamezia-trasparente/src/pages/PareriVigilanza.tsx)

- **Regolamenti**: [data/public/norme/registro.json](../../data/public/norme/registro.json), [data/public/norme/indice.json](../../data/public/norme/indice.json)

- **Contratti e incarichi**: [artifacts/lamezia-trasparente/src/lib/staticContractsDataset.ts](../../artifacts/lamezia-trasparente/src/lib/staticContractsDataset.ts), [data/public/contracts/anac-bdncp/latest.json](../../data/public/contracts/anac-bdncp/latest.json)

- **Che cosa prevede il Comune**: [data/curated/programmazione/programmazione-2026-2028.json](../../data/curated/programmazione/programmazione-2026-2028.json), [data/curated/programmazione/affidamenti-2026.json](../../data/curated/programmazione/affidamenti-2026.json), [artifacts/lamezia-trasparente/src/lib/programmazione.ts](../../artifacts/lamezia-trasparente/src/lib/programmazione.ts), [artifacts/lamezia-trasparente/src/pages/Programmazione.tsx](../../artifacts/lamezia-trasparente/src/pages/Programmazione.tsx), [docs/data-sources/programmazione-triennale.md](../../docs/data-sources/programmazione-triennale.md)

- **Atti con importo**: [data/curated/atti-con-importo/atti-con-importo.json](../../data/curated/atti-con-importo/atti-con-importo.json), [artifacts/lamezia-trasparente/src/data/attiConImporto.ts](../../artifacts/lamezia-trasparente/src/data/attiConImporto.ts), [artifacts/lamezia-trasparente/src/pages/AttiConImporto.tsx](../../artifacts/lamezia-trasparente/src/pages/AttiConImporto.tsx), [docs/data-sources/atti-con-importo.md](../../docs/data-sources/atti-con-importo.md)

- **Progetti PNRR**: [artifacts/lamezia-trasparente/src/data/generated/lameziaPnrrProjects.json](../../artifacts/lamezia-trasparente/src/data/generated/lameziaPnrrProjects.json), [artifacts/lamezia-trasparente/src/pages/Pnrr.tsx](../../artifacts/lamezia-trasparente/src/pages/Pnrr.tsx), [lib/db/src/canonicalPnrr.ts](../../lib/db/src/canonicalPnrr.ts)

- **Persone e organi**: [lib/db/src/institutional-officials-data.ts](../../lib/db/src/institutional-officials-data.ts), [artifacts/lamezia-trasparente/src/lib/institutionalStaticData.ts](../../artifacts/lamezia-trasparente/src/lib/institutionalStaticData.ts)

- **Sedute**: [artifacts/lamezia-trasparente/src/pages/Convocazioni.tsx](../../artifacts/lamezia-trasparente/src/pages/Convocazioni.tsx), [artifacts/lamezia-trasparente/src/data/councilSessionV0.ts](../../artifacts/lamezia-trasparente/src/data/councilSessionV0.ts), [artifacts/lamezia-trasparente/src/pages/ArchivioSedute.tsx](../../artifacts/lamezia-trasparente/src/pages/ArchivioSedute.tsx), [lib/api-spec/archivio-sedute.openapi.yaml](../../lib/api-spec/archivio-sedute.openapi.yaml), [scripts/archivio_sedute/schema.sql](../../scripts/archivio_sedute/schema.sql)

- **Performance**: [artifacts/lamezia-trasparente/src/data/performanceObjectiveRegistry.ts](../../artifacts/lamezia-trasparente/src/data/performanceObjectiveRegistry.ts), [artifacts/lamezia-trasparente/src/pages/Performance.tsx](../../artifacts/lamezia-trasparente/src/pages/Performance.tsx)

- **Capacità e programma comunale**: [artifacts/lamezia-trasparente/src/data/macchinaComunale.ts](../../artifacts/lamezia-trasparente/src/data/macchinaComunale.ts), [artifacts/lamezia-trasparente/src/data/promessometro.ts](../../artifacts/lamezia-trasparente/src/data/promessometro.ts)

- **Catalogo e serie open data**: [artifacts/lamezia-trasparente/src/data/openDataDatasetRegistry.ts](../../artifacts/lamezia-trasparente/src/data/openDataDatasetRegistry.ts), [artifacts/lamezia-trasparente/src/data/generated](../../artifacts/lamezia-trasparente/src/data/generated)

- **Atlante territoriale**: [data/processed/territorio](../../data/processed/territorio), [artifacts/lamezia-trasparente/src/pages/AtlanteTerritoriale.tsx](../../artifacts/lamezia-trasparente/src/pages/AtlanteTerritoriale.tsx), [artifacts/lamezia-trasparente/src/components/atlas/environment](../../artifacts/lamezia-trasparente/src/components/atlas/environment), [docs/geo/osservatorio-ambientale.md](../../docs/geo/osservatorio-ambientale.md)

- **Atlante elettorale**: [artifacts/lamezia-trasparente/public/data/elezioni/2025/v01](../../artifacts/lamezia-trasparente/public/data/elezioni/2025/v01), [artifacts/lamezia-trasparente/src/pages/AtlanteElettorale.tsx](../../artifacts/lamezia-trasparente/src/pages/AtlanteElettorale.tsx)

- **Vivere Lamezia**: [artifacts/lamezia-trasparente/src/data/vivere.json](../../artifacts/lamezia-trasparente/src/data/vivere.json), [artifacts/lamezia-trasparente/src/pages/VivereLamezia.tsx](../../artifacts/lamezia-trasparente/src/pages/VivereLamezia.tsx), [docs/vivere-lamezia.md](../../docs/vivere-lamezia.md)

- **Terzo settore**: [artifacts/lamezia-trasparente/src/data/terzoSettore.json](../../artifacts/lamezia-trasparente/src/data/terzoSettore.json), [artifacts/lamezia-trasparente/src/pages/TerzoSettore.tsx](../../artifacts/lamezia-trasparente/src/pages/TerzoSettore.tsx), [docs/terzo-settore.md](../../docs/terzo-settore.md)

- **Natale lametino**: [artifacts/lamezia-trasparente/src/data/natale.ts](../../artifacts/lamezia-trasparente/src/data/natale.ts), [artifacts/lamezia-trasparente/src/pages/Natale.tsx](../../artifacts/lamezia-trasparente/src/pages/Natale.tsx), [docs/natale-lametino.md](../../docs/natale-lametino.md)

- **Che tempo fa di solito**: [artifacts/lamezia-trasparente/src/data/generated/lameziaStagioni.json](../../artifacts/lamezia-trasparente/src/data/generated/lameziaStagioni.json), [artifacts/lamezia-trasparente/src/data/stagioni.ts](../../artifacts/lamezia-trasparente/src/data/stagioni.ts), [artifacts/lamezia-trasparente/src/pages/Stagioni.tsx](../../artifacts/lamezia-trasparente/src/pages/Stagioni.tsx), [docs/stagioni.md](../../docs/stagioni.md)

- **Vocabolario lametino**: [artifacts/lamezia-trasparente/src/data/vocabolario.ts](../../artifacts/lamezia-trasparente/src/data/vocabolario.ts), [artifacts/lamezia-trasparente/src/pages/Vocabolario.tsx](../../artifacts/lamezia-trasparente/src/pages/Vocabolario.tsx), [docs/vocabolario-lametino.md](../../docs/vocabolario-lametino.md)

- **Leggende del Lametino**: [artifacts/lamezia-trasparente/src/data/leggende.ts](../../artifacts/lamezia-trasparente/src/data/leggende.ts), [artifacts/lamezia-trasparente/src/pages/Leggende.tsx](../../artifacts/lamezia-trasparente/src/pages/Leggende.tsx), [docs/leggende-del-lametino.md](../../docs/leggende-del-lametino.md)

- **Sapori del Lametino**: [artifacts/lamezia-trasparente/src/data/sapori.ts](../../artifacts/lamezia-trasparente/src/data/sapori.ts), [artifacts/lamezia-trasparente/src/pages/Sapori.tsx](../../artifacts/lamezia-trasparente/src/pages/Sapori.tsx), [docs/sapori-del-lametino.md](../../docs/sapori-del-lametino.md)

- **Grammatica del lametino**: [artifacts/lamezia-trasparente/src/data/grammatica.json](../../artifacts/lamezia-trasparente/src/data/grammatica.json), [artifacts/lamezia-trasparente/src/pages/Grammatica.tsx](../../artifacts/lamezia-trasparente/src/pages/Grammatica.tsx), [docs/grammatica.md](../../docs/grammatica.md)

- **Le poesie del Lametino**: [artifacts/lamezia-trasparente/src/data/poesie.ts](../../artifacts/lamezia-trasparente/src/data/poesie.ts), [artifacts/lamezia-trasparente/src/data/vocabolario.ts](../../artifacts/lamezia-trasparente/src/data/vocabolario.ts), [artifacts/lamezia-trasparente/src/pages/Poesie.tsx](../../artifacts/lamezia-trasparente/src/pages/Poesie.tsx), [docs/poesie-del-lametino.md](../../docs/poesie-del-lametino.md)

- **Tracce del Lametino**: [artifacts/lamezia-trasparente/src/data/tracce.ts](../../artifacts/lamezia-trasparente/src/data/tracce.ts), [artifacts/lamezia-trasparente/src/data/tracceLuoghi.ts](../../artifacts/lamezia-trasparente/src/data/tracceLuoghi.ts), [artifacts/lamezia-trasparente/src/pages/Tracce.tsx](../../artifacts/lamezia-trasparente/src/pages/Tracce.tsx), [docs/tracce-del-lametino.md](../../docs/tracce-del-lametino.md)

- **Calendario civico lametino**: [artifacts/lamezia-trasparente/src/data/calendario.json](../../artifacts/lamezia-trasparente/src/data/calendario.json), [artifacts/lamezia-trasparente/src/pages/CalendarioCivico.tsx](../../artifacts/lamezia-trasparente/src/pages/CalendarioCivico.tsx), [docs/calendario-civico.md](../../docs/calendario-civico.md)

- **Zone**: [data/processed/territorio/zone_analisi_lamezia.json](../../data/processed/territorio/zone_analisi_lamezia.json), [scripts/build-atlante.mjs](../../scripts/build-atlante.mjs), [artifacts/lamezia-trasparente/src/pages/zone](../../artifacts/lamezia-trasparente/src/pages/zone), [docs/geo/zone-di-analisi.md](../../docs/geo/zone-di-analisi.md)

- **Lamezia di notte**: [artifacts/lamezia-trasparente/public/notte](../../artifacts/lamezia-trasparente/public/notte), [artifacts/lamezia-trasparente/src/pages/AtlanteNotturno.tsx](../../artifacts/lamezia-trasparente/src/pages/AtlanteNotturno.tsx)

- **Atlante della mobilità**: [artifacts/lamezia-trasparente/public/data/mobilita](../../artifacts/lamezia-trasparente/public/data/mobilita), [artifacts/lamezia-trasparente/src/pages/AtlanteMobilita.tsx](../../artifacts/lamezia-trasparente/src/pages/AtlanteMobilita.tsx), [artifacts/lamezia-trasparente/src/pages/mobilita/Views.tsx](../../artifacts/lamezia-trasparente/src/pages/mobilita/Views.tsx), [docs/data-sources/mobilita-isocrone.md](../../docs/data-sources/mobilita-isocrone.md)

- **Lamezia ciclabile**: [artifacts/lamezia-trasparente/public/ciclabilita](../../artifacts/lamezia-trasparente/public/ciclabilita), [artifacts/lamezia-trasparente/src/pages/LameziaCiclabile.tsx](../../artifacts/lamezia-trasparente/src/pages/LameziaCiclabile.tsx)

- **Beni confiscati**: [data/curated/territorio/beni_confiscati_lamezia_pilot.json](../../data/curated/territorio/beni_confiscati_lamezia_pilot.json), [artifacts/lamezia-trasparente/src/pages/BeniConfiscati.tsx](../../artifacts/lamezia-trasparente/src/pages/BeniConfiscati.tsx)

- **Legalità ed eventi documentati**: [lib/db/src/schema/crimeEvents.ts](../../lib/db/src/schema/crimeEvents.ts), [artifacts/lamezia-trasparente/src/pages/Legalita.tsx](../../artifacts/lamezia-trasparente/src/pages/Legalita.tsx)

- **Cronaca di Lamezia**: [artifacts/lamezia-trasparente/src/data/cronaca.json](../../artifacts/lamezia-trasparente/src/data/cronaca.json), [artifacts/lamezia-trasparente/src/data/cronacaCatalogo.json](../../artifacts/lamezia-trasparente/src/data/cronacaCatalogo.json), [artifacts/lamezia-trasparente/src/pages/Cronaca.tsx](../../artifacts/lamezia-trasparente/src/pages/Cronaca.tsx), [docs/cronaca.md](../../docs/cronaca.md)

- **Trame Festival**: [data/legalita/trame/trame_events.csv](../../data/legalita/trame/trame_events.csv), [data/legalita/trame/trame_people.csv](../../data/legalita/trame/trame_people.csv), [data/legalita/trame/public_cards/trame_public_cards.public.json](../../data/legalita/trame/public_cards/trame_public_cards.public.json)

- **Proposte civiche**: [artifacts/lamezia-trasparente/src/data/propostePubblicheCore.ts](../../artifacts/lamezia-trasparente/src/data/propostePubblicheCore.ts), [artifacts/lamezia-trasparente/src/data/proposalPaSemanticProfile.ts](../../artifacts/lamezia-trasparente/src/data/proposalPaSemanticProfile.ts)

- **Interventi locali valutati**: [artifacts/lamezia-trasparente/src/data/evidenceInterventionsArchive.ts](../../artifacts/lamezia-trasparente/src/data/evidenceInterventionsArchive.ts)

- **Presìdi comunali**: [artifacts/lamezia-trasparente/src/lib/presidi/edizione.ts](../../artifacts/lamezia-trasparente/src/lib/presidi/edizione.ts), [scripts/presidi/rileva.py](../../scripts/presidi/rileva.py)

- **PIAO e presìdi**: [artifacts/lamezia-trasparente/src/lib/piao/registro.ts](../../artifacts/lamezia-trasparente/src/lib/piao/registro.ts), [artifacts/lamezia-trasparente/src/lib/piao/fonti.ts](../../artifacts/lamezia-trasparente/src/lib/piao/fonti.ts), [artifacts/lamezia-trasparente/src/pages/Piao.tsx](../../artifacts/lamezia-trasparente/src/pages/Piao.tsx)

- **Segnalazioni e monitoraggio**: [artifacts/lamezia-trasparente/src/pages/Reports.tsx](../../artifacts/lamezia-trasparente/src/pages/Reports.tsx), [artifacts/lamezia-trasparente/src/pages/Monitoraggio.tsx](../../artifacts/lamezia-trasparente/src/pages/Monitoraggio.tsx)

- **Accesso civico**: [artifacts/lamezia-trasparente/src/pages/AccessoCivico.tsx](../../artifacts/lamezia-trasparente/src/pages/AccessoCivico.tsx)

- **Bandi (percorsi precedenti)**: [artifacts/lamezia-trasparente/src/Router.tsx](../../artifacts/lamezia-trasparente/src/Router.tsx)

- **Temi e domande**: [artifacts/lamezia-trasparente/src/pages/Themes.tsx](../../artifacts/lamezia-trasparente/src/pages/Themes.tsx), [artifacts/lamezia-trasparente/src/pages/Domande.tsx](../../artifacts/lamezia-trasparente/src/pages/Domande.tsx)

- **Fonti e stato operativo**: [artifacts/lamezia-trasparente/src/data/sourceHealth.ts](../../artifacts/lamezia-trasparente/src/data/sourceHealth.ts), [artifacts/lamezia-trasparente/src/pages/FontiDati.tsx](../../artifacts/lamezia-trasparente/src/pages/FontiDati.tsx)

- **Statistiche del servizio**: [artifacts/lamezia-trasparente/src/pages/Statistics.tsx](../../artifacts/lamezia-trasparente/src/pages/Statistics.tsx)

- **Iscrizioni**: [artifacts/lamezia-trasparente/src/pages/Subscriptions.tsx](../../artifacts/lamezia-trasparente/src/pages/Subscriptions.tsx)

- **Orientamento, metodo e progetto**: [artifacts/lamezia-trasparente/src/Router.tsx](../../artifacts/lamezia-trasparente/src/Router.tsx)

- **Sviluppatori e profilo semantico**: [artifacts/lamezia-trasparente/public/semantic/ontology.ttl](../../artifacts/lamezia-trasparente/public/semantic/ontology.ttl), [artifacts/api-server/src/lib/semanticProfile.ts](../../artifacts/api-server/src/lib/semanticProfile.ts), [artifacts/lamezia-trasparente/public/semantic/index.html](../../artifacts/lamezia-trasparente/public/semantic/index.html), [artifacts/lamezia-trasparente/public/semantic/ontology.ttl](../../artifacts/lamezia-trasparente/public/semantic/ontology.ttl)

- **Archivio e redazione**: [artifacts/lamezia-trasparente/src/pages/AdminDatabase.tsx](../../artifacts/lamezia-trasparente/src/pages/AdminDatabase.tsx)
