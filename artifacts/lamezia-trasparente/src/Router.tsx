import { lazy, Suspense, type ComponentType } from "react";
import { Switch, Route, useLocation, useSearch } from "wouter";
import { MainLayout } from "./components/layout/MainLayout";
import { PageSkeleton } from "./components/layout/LoadingSkeleton";

function lazyNamed<
  TName extends string,
  TModule extends Record<TName, ComponentType>,
>(loader: () => Promise<TModule>, exportName: TName) {
  return lazy(async () => ({ default: (await loader())[exportName] }));
}

const Aggiornamenti = lazyNamed(
  () => import("./pages/Aggiornamenti"),
  "Aggiornamenti",
);
const Home = lazyNamed(() => import("./pages/Home"), "Home");
const Domande = lazyNamed(() => import("./pages/Domande"), "Domande");
const Themes = lazyNamed(() => import("./pages/Themes"), "Themes");
const ThemeDetail = lazyNamed(() => import("./pages/ThemeDetail"), "ThemeDetail");
const Contracts = lazyNamed(() => import("./pages/Contracts"), "Contracts");
const Incarichimetro = lazyNamed(() => import("./pages/Incarichimetro"), "Incarichimetro");
const ContractStoryline = lazyNamed(() => import("./pages/ContractStoryline"), "ContractStoryline");
const Avvisi = lazyNamed(() => import("./pages/Avvisi"), "Avvisi");
const Albo = lazyNamed(() => import("./pages/Albo"), "Albo");
const AlboDetail = lazyNamed(() => import("./pages/AlboDetail"), "AlboDetail");
const Delibere = lazyNamed(() => import("./pages/Delibere"), "Delibere");
const DeliberaDetail = lazyNamed(
  () => import("./pages/DeliberaDetail"),
  "DeliberaDetail",
);
const Convocazioni = lazyNamed(() => import("./pages/Convocazioni"), "Convocazioni");
const ArchivioSedute = lazyNamed(() => import("./pages/ArchivioSedute"), "ArchivioSedute");
const SedutaDetail = lazyNamed(() => import("./pages/SedutaDetail"), "SedutaDetail");
const Organi = lazyNamed(() => import("./pages/Organi"), "Organi");
const OrganoDetail = lazyNamed(() => import("./pages/OrganoDetail"), "OrganoDetail");
const Amministratori = lazyNamed(() => import("./pages/Amministratori"), "Amministratori");
const AmministratoreDetail = lazyNamed(() => import("./pages/AmministratoreDetail"), "AmministratoreDetail");
const Pnrr = lazyNamed(() => import("./pages/Pnrr"), "Pnrr");
const PareriVigilanza = lazyNamed(() => import("./pages/PareriVigilanza"), "PareriVigilanza");
const PareriVigilanzaDetail = lazyNamed(() => import("./pages/PareriVigilanzaDetail"), "PareriVigilanzaDetail");
const Opendata = lazyNamed(() => import("./pages/Opendata"), "Opendata");
const OpendataDetail = lazyNamed(() => import("./pages/OpendataDetail"), "OpendataDetail");
const Feeds = lazyNamed(() => import("./pages/Feeds"), "Feeds");
const Sviluppatori = lazyNamed(() => import("./pages/Sviluppatori"), "Sviluppatori");
const AttiFondamentali = lazyNamed(() => import("./pages/AttiFondamentali"), "AttiFondamentali");
const Regolamenti = lazyNamed(() => import("./pages/Regolamenti"), "Regolamenti");
const Regolamento = lazyNamed(() => import("./pages/Regolamento"), "Regolamento");
const BeniConfiscati = lazyNamed(() => import("./pages/BeniConfiscati"), "BeniConfiscati");
const BeneConfiscatoDetail = lazyNamed(() => import("./pages/BeneConfiscatoDetail"), "BeneConfiscatoDetail");
const AccessoCivico = lazyNamed(() => import("./pages/AccessoCivico"), "AccessoCivico");
const Piao = lazyNamed(() => import("./pages/Piao"), "Piao");
const Presidi = lazyNamed(() => import("./pages/Presidi"), "Presidi");
const Monitoraggio = lazyNamed(() => import("./pages/Monitoraggio"), "Monitoraggio");
const MonitoraggioDetail = lazyNamed(() => import("./pages/MonitoraggioDetail"), "MonitoraggioDetail");
const MonitoraggioNuovo = lazyNamed(() => import("./pages/MonitoraggioNuovo"), "MonitoraggioNuovo");
const Promessometro = lazyNamed(() => import("./pages/Promessometro"), "Promessometro");
const PropostePubbliche = lazyNamed(() => import("./pages/PropostePubbliche"), "PropostePubbliche");
const InterventiEvidence = lazyNamed(
  () => import("./pages/InterventiEvidence"),
  "InterventiEvidence",
);
const InterventoEvidenceDetail = lazyNamed(
  () => import("./pages/InterventoEvidenceDetail"),
  "InterventoEvidenceDetail",
);
const MacchinaComunale = lazyNamed(() => import("./pages/MacchinaComunale"), "MacchinaComunale");
const Cronaca = lazyNamed(() => import("./pages/Cronaca"), "Cronaca");
const Legalita = lazyNamed(() => import("./pages/Legalita"), "Legalita");
const TrameFestival = lazyNamed(() => import("./pages/TrameFestival"), "TrameFestival");
const Performance = lazyNamed(() => import("./pages/Performance"), "Performance");
const PerformanceDetail = lazyNamed(() => import("./pages/PerformanceDetail"), "PerformanceDetail");
const Reports = lazyNamed(() => import("./pages/Reports"), "Reports");
const FontiDati = lazyNamed(() => import("./pages/FontiDati"), "FontiDati");
const VivereLamezia = lazyNamed(() => import("./pages/VivereLamezia"), "VivereLamezia");
const TerzoSettore = lazyNamed(() => import("./pages/TerzoSettore"), "TerzoSettore");
const Programmazione = lazyNamed(() => import("./pages/Programmazione"), "Programmazione");
const AttiConImporto = lazyNamed(() => import("./pages/AttiConImporto"), "AttiConImporto");
const Natale = lazyNamed(() => import("./pages/Natale"), "Natale");
const Stagioni = lazyNamed(() => import("./pages/Stagioni"), "Stagioni");
const Vocabolario = lazyNamed(() => import("./pages/Vocabolario"), "Vocabolario");
const Leggende = lazyNamed(() => import("./pages/Leggende"), "Leggende");
const Sapori = lazyNamed(() => import("./pages/Sapori"), "Sapori");
const Grammatica = lazyNamed(() => import("./pages/Grammatica"), "Grammatica");
const Poesie = lazyNamed(() => import("./pages/Poesie"), "Poesie");
const Tracce = lazyNamed(() => import("./pages/Tracce"), "Tracce");
const CalendarioCivico = lazyNamed(() => import("./pages/CalendarioCivico"), "CalendarioCivico");
const LameziaCiclabile = lazyNamed(() => import("./pages/LameziaCiclabile"), "LameziaCiclabile");
const AtlanteNotturno = lazyNamed(() => import("./pages/AtlanteNotturno"), "AtlanteNotturno");
const AtlanteElettorale = lazyNamed(() => import("./pages/AtlanteElettorale"), "AtlanteElettorale");
const AtlanteTerritoriale = lazyNamed(() => import("./pages/AtlanteTerritoriale"), "AtlanteTerritoriale");
const AtlanteMobilita = lazyNamed(() => import("./pages/mobilita/Views"), "AtlanteMobilita");
const StatoMonitoraggio = lazyNamed(() => import("./pages/StatoMonitoraggio"), "StatoMonitoraggio");
const Metodologia = lazyNamed(() => import("./pages/Metodologia"), "Metodologia");
const Roadmap = lazyNamed(() => import("./pages/Roadmap"), "Roadmap");
const Novita = lazyNamed(() => import("./pages/Novita"), "Novita");
const NoteLegali = lazyNamed(() => import("./pages/NoteLegali"), "NoteLegali");
const ChiSiamo = lazyNamed(() => import("./pages/ChiSiamo"), "ChiSiamo");
const Contatti = lazyNamed(() => import("./pages/Contatti"), "Contatti");
const Zone = lazyNamed(() => import("./pages/zone/Zone"), "Zone");
const Zona = lazyNamed(() => import("./pages/zone/Zona"), "Zona");
const Statistics = lazyNamed(() => import("./pages/Statistics"), "Statistics");
const Subscriptions = lazyNamed(() => import("./pages/Subscriptions"), "Subscriptions");
const Guida = lazyNamed(() => import("./pages/Guida"), "Guida");
const Preferiti = lazyNamed(() => import("./pages/Preferiti"), "Preferiti");
const Esplora = lazyNamed(() => import("./pages/Esplora"), "Esplora");
const Raccolta = lazyNamed(() => import("./pages/Esplora"), "Raccolta");
const Redazione = lazyNamed(() => import("./pages/Redazione"), "Redazione");
const AdminDatabase = lazyNamed(() => import("./pages/AdminDatabase"), "AdminDatabase");
const NotFound = lazy(() => import("./pages/not-found"));
import { PageMeta } from "./components/seo/PageMeta";
import { PageErrorBoundary, PublicErrorBoundary } from "./components/PublicErrorBoundary";

function RouteLoading() {
  const [location] = useLocation();
  return <PageSkeleton path={location} />;
}

function RedazioneRoute() {
  return (
    <Suspense fallback={<RouteLoading />}>
      <Redazione />
    </Suspense>
  );
}

// Legacy /admin/* → redirect to /redazione
import { Redirect } from "wouter";

function AdminRedirect() {
  return <Redirect to="/redazione" />;
}

// Keep the raw query (including repeated keys) and fragment on old bookmarks.
function RetiredPage({ target }: { target: string }) {
  const suffix = typeof window === "undefined"
    ? ""
    : window.location.search + window.location.hash;
  return <Redirect replace to={target + suffix} />;
}

function BandiRedirect() {
  return <RetiredPage target="/contratti" />;
}

function ProposteLegacyRedirect() {
  return <RetiredPage target="/proposte-civiche" />;
}

function RoadmapLegacyRedirect() {
  return <RetiredPage target="/novita" />;
}

function NewsRoute() {
  const params = new URLSearchParams(useSearch());
  return params.get("vista") === "sezioni" || params.has("stato") ? <Roadmap /> : <Novita />;
}

function LegalitaTimelineRedirect() {
  return <RetiredPage target="/legalita" />;
}

function PerformanceCompareRedirect() {
  return <RetiredPage target="/performance" />;
}

type PublicRouteWithMetaProps = {
  path: string;
  component: ComponentType;
  title: string;
  description: string;
};

function PublicRouteWithMeta({
  path,
  component: Component,
  title,
  description,
}: PublicRouteWithMetaProps) {
  return (
    <Route path={path}>
      <PageMeta title={title} description={description} path={path} />
      <Component />
    </Route>
  );
}

export function Router() {
  return (
    <Switch>
      {/* /redazione — no MainLayout (has its own full layout) */}
      <Route path="/redazione" component={RedazioneRoute} />
      <Route path="/redazione/*" component={RedazioneRoute} />

      <Route path="/admin/database"><Suspense fallback={<RouteLoading />}><AdminDatabase /></Suspense></Route>
      {/* Legacy /admin/* redirects to /redazione */}
      <Route path="/admin" component={AdminRedirect} />
      <Route path="/admin/*" component={AdminRedirect} />

      {/* Public pages — wrapped in MainLayout */}
      <Route>
        <PublicErrorBoundary>
          <MainLayout>
            <PageErrorBoundary>
            <Suspense fallback={<RouteLoading />}>
              <Switch>
              <Route path="/" component={Home} />
              <PublicRouteWithMeta
                path="/domande"
                component={Domande}
                title="Domande civiche"
                description="Risposte e percorsi di consultazione per orientarsi tra atti, dati e servizi del monitoraggio civico."
              />
              <PublicRouteWithMeta
                path="/temi"
                component={Themes}
                title="Atlante dei temi"
                description="Luoghi e temi negli atti di Lamezia Terme. Esplora le fonti e confronta le fasi documentate per periodo, luogo e argomento."
              />
              <Route path="/temi/:id" component={ThemeDetail} />
              <PublicRouteWithMeta
                path="/contratti"
                component={Contracts}
                title="Contratti pubblici sotto osservazione"
                description="Consultazione civica di contratti, CIG, importi e indicatori disponibili, da leggere con verifica sulle fonti e senza promessa di copertura completa."
              />
              <Route path="/incarichimetro" component={Incarichimetro} />
              <Route path="/contratti/:id" component={ContractStoryline} />
              <PublicRouteWithMeta
                path="/aggiornamenti"
                component={Aggiornamenti}
                title="Aggiornamenti e notifiche"
                description="Segui atti, delibere e contratti di Lamezia Terme per luogo e tema, con preferenze salvate su questo dispositivo."
              />
              <Route path="/albo" component={Albo} />
              <Route path="/avvisi">
                <Avvisi />
              </Route>
              <Route path="/albo/:id" component={AlboDetail} />
              <PublicRouteWithMeta
                path="/atti-fondamentali"
                component={AttiFondamentali}
                title="Atti fondamentali"
                description="Documenti di programmazione e atti fondamentali raccolti per agevolare la consultazione pubblica."
              />
              <PublicRouteWithMeta
                path="/regolamenti"
                component={Regolamenti}
                title="Regolamenti"
                description="I regolamenti del Comune di Lamezia Terme, versione dopo versione: che cosa è cambiato, quando e con quale atto."
              />
              <Route path="/regolamenti/:id" component={Regolamento} />
              <Route path="/bandi" component={BandiRedirect} />
              <Route path="/bandi/:slug" component={BandiRedirect} />
              <PublicRouteWithMeta
                path="/beni-confiscati"
                component={BeniConfiscati}
                title="Beni confiscati"
                description="Schede e mappe informative sui beni confiscati, con cautele di lettura e rinvio alle fonti pubbliche."
              />
              <Route
                path="/beni-confiscati/:slug"
                component={BeneConfiscatoDetail}
              />
              <Route path="/accesso-civico" component={AccessoCivico} />
              <PublicRouteWithMeta
                path="/presidi"
                component={Presidi}
                title="Presìdi comunali"
                description="I controlli del Comune di Lamezia Terme, gli atti disponibili e le domande ancora aperte su appalti, territorio, servizi e organizzazione."
              />
              <PublicRouteWithMeta
                path="/piao"
                component={Piao}
                title="PIAO 2026–2028 · Presìdi e controlli"
                description="Le misure anticorruzione e i presìdi antiriciclaggio del Comune di Lamezia Terme, con responsabilità, scadenze, obiettivi e riferimenti agli allegati."
              />
              <PublicRouteWithMeta
                path="/monitoraggio"
                component={Monitoraggio}
                title="Monitor civico"
                description="Hub documentale che collega criticità pubbliche, programma sotto verifica, atti, PNRR, incarichi, accesso civico e legalità senza formulare accuse autonome."
              />
              <PublicRouteWithMeta
                path="/monitoraggio/nuovo"
                component={MonitoraggioNuovo}
                title="Nuova segnalazione civica"
                description="Modulo per proporre un elemento di monitoraggio civico da valutare con cautele, fonti e verifiche successive."
              />
              <PublicRouteWithMeta
                path="/promessometro"
                component={Promessometro}
                title="Programma del sindaco"
                description="Le proposte di Mario Murone e delle liste collegate alle elezioni comunali del 2025, con le fonti su linee di mandato, atti e risultati osservati."
              />
              <PublicRouteWithMeta
                path="/proposte-civiche"
                component={PropostePubbliche}
                title="Proposte civiche"
                description="Archivio documentale e neutro delle proposte civiche di valore pubblico censite come memoria verificabile."
              />
              <PublicRouteWithMeta
                path="/interventi-locali"
                component={InterventiEvidence}
                title="Interventi locali basati sull'evidenza"
                description="Archivio di politiche e pratiche adottate da enti locali e accompagnate da valutazioni empiriche, con risultati, limiti e trasferibilità potenziale a Lamezia Terme."
              />
              <Route
                path="/interventi-locali/:id"
                component={InterventoEvidenceDetail}
              />
              <Route
                path="/archivio-proposte"
                component={ProposteLegacyRedirect}
              />
              <PublicRouteWithMeta
                path="/macchina-comunale"
                component={MacchinaComunale}
                title="Personale e assunzioni"
                description="Posti coperti e vacanti nel Comune di Lamezia Terme e assunzioni programmate, con gli atti."
              />
              <Route path="/monitoraggio/:id" component={MonitoraggioDetail} />
              <PublicRouteWithMeta
                path="/cronaca"
                component={Cronaca}
                title="Cronaca di Lamezia · Archivio per episodio"
                description="Consulta le notizie di cronaca a Lamezia Terme dal 2025 per periodo e tipologia. Ogni scheda riunisce le fonti e gli eventuali sviluppi."
              />
              <PublicRouteWithMeta
                path="/legalita/timeline"
                component={LegalitaTimelineRedirect}
                title="Timeline legalità e memoria civica"
                description="Struttura pubblica per eventi documentati su legalità, antimafia e memoria istituzionale, con fonti, status e cautele esplicite."
              />
              <PublicRouteWithMeta
                path="/legalita/trame-festival"
                component={TrameFestival}
                title="Trame - Festival"
                description="Raccolta selettiva di idee, proposte e analisi emerse dal festival Trame, pubblicabile solo con fonte, minuto video e verifica redazionale."
              />
              <PublicRouteWithMeta
                path="/legalita"
                component={Legalita}
                title="Guida alle verifiche"
                description="Controlli comunali a Lamezia Terme. Esplora i passaggi documentati, le fonti pubbliche e le verifiche ancora aperte."
              />
              <PublicRouteWithMeta
                path="/delibere"
                component={Delibere}
                title="Delibere"
                description="Consultazione civica delle delibere pubblicate, con ricerca e rinvio alla documentazione disponibile."
              />
              <Route path="/delibere/:id" component={DeliberaDetail} />
              <PublicRouteWithMeta
                path="/convocazioni"
                component={Convocazioni}
                title="Sedute e ordini del giorno"
                description="Calendario e schede di Consiglio e commissioni, organizzate per orientare la consultazione e distinguere fonte, stato e limiti della versione pubblica."
              />
              <Route path="/archivio-sedute" component={ArchivioSedute} />
              <Route path="/convocazioni/:id" component={SedutaDetail} />
              <PublicRouteWithMeta
                path="/organi"
                component={Organi}
                title="Organi istituzionali"
                description="Indice civico degli organi e delle informazioni pubbliche disponibili per orientare la consultazione."
              />
              <Route path="/organi/:slug" component={OrganoDetail} />
              <PublicRouteWithMeta
                path="/amministratori"
                component={Amministratori}
                title="Amministratori"
                description="Schede pubbliche e incarichi amministrativi consultabili come dati informativi da verificare sulle fonti."
              />
              <Route
                path="/amministratori/:id"
                component={AmministratoreDetail}
              />
              <PublicRouteWithMeta
                path="/programmazione"
                component={Programmazione}
                title="Che cosa prevede il Comune · Programma 2026-2028"
                description="I lavori e gli acquisti previsti dal Comune di Lamezia Terme per il 2026-2028, con importi, gare collegate e affidamenti del 2026 fuori programma."
              />
              <PublicRouteWithMeta
                path="/atti-con-importo"
                component={AttiConImporto}
                title="Atti con importo"
                description="Atti del Comune di Lamezia Terme letti sul PDF originale, con gli importi e il rinvio alla scheda dell’Albo."
              />
              <Route path="/pnrr/:cup" component={Pnrr} />
              <PublicRouteWithMeta
                path="/pnrr"
                component={Pnrr}
                title="Progetti e spesa PNRR"
                description="Progetti PNRR del Comune di Lamezia Terme per missione, finanziamenti, contratti collegati per CUP e atti di liquidazione."
              />
              <PublicRouteWithMeta
                path="/opendata"
                component={Opendata}
                title="Open data"
                description="Catalogo civico dei dataset disponibili, con risorse, aggiornamenti e limiti da leggere insieme alle fonti."
              />
              <Route path="/opendata/:id" component={OpendataDetail} />
              <PublicRouteWithMeta
                path="/feeds"
                component={Feeds}
                title="Feed e aggiornamenti"
                description="Canali di aggiornamento per seguire pubblicazioni e novità del monitoraggio civico in modo trasparente."
              />
              <PublicRouteWithMeta
                path="/sviluppatori"
                component={Sviluppatori}
                title="Sviluppatori"
                description="Informazioni tecniche per consultare API, feed e risorse aperte del progetto civico."
              />
              <PublicRouteWithMeta
                path="/performance"
                component={Performance}
                title="Risultati del Comune"
                description="I primi obiettivi del Comune verificati sulle fonti, i passaggi svolti e i documenti che mancano."
              />
              <PublicRouteWithMeta
                path="/performance/confronta"
                component={PerformanceCompareRedirect}
                title="Confronto performance"
                description="Strumento di confronto tra indicatori amministrativi per osservare pattern e differenze da verificare nel contesto."
              />
              <Route path="/performance/:id" component={PerformanceDetail} />
              <PublicRouteWithMeta
                path="/pareri"
                component={PareriVigilanza}
                title="Pareri e vigilanza"
                description="Raccolta informativa di pareri e documenti di vigilanza, organizzata con cautele e collegamenti alle fonti."
              />
              <Route path="/pareri/:id" component={PareriVigilanzaDetail} />
              <PublicRouteWithMeta
                path="/criticita-pubbliche"
                component={Reports}
                title="Registro delle criticità pubbliche"
                description="Registro civico per distinguere segnalazioni, fonti, atti, risposte istituzionali e dati mancanti senza presentare accuse come fatti."
              />
              <PublicRouteWithMeta
                path="/segnalazioni"
                component={Reports}
                title="Segnalazioni e criticità pubbliche"
                description="Area unica per inviare segnalazioni civiche e consultarle come criticità pubbliche da verificare, non accuse."
              />
              <PublicRouteWithMeta
                path="/statistiche"
                component={Statistics}
                title="Statistiche"
                description="Sintesi statistiche del monitoraggio civico, utili per orientare lettura, verifica e approfondimento delle fonti."
              />
              <PublicRouteWithMeta
                path="/fonti-dati"
                component={FontiDati}
                title="Fonti dati"
                description="Indice delle fonti pubbliche considerate dalla versione pubblica, con stato del collegamento, riferimenti, frequenze attese e limiti di lettura."
              />
              <PublicRouteWithMeta
                path="/atlante-territoriale"
                component={AtlanteTerritoriale}
                title="Atlante territoriale"
                description="Mappa pubblica di Lamezia Terme per sezioni censuarie ISTAT, con indicatori, fonte, anno, livello territoriale e limiti di lettura."
              />
              <PublicRouteWithMeta
                path="/atlante-mobilita"
                component={AtlanteMobilita}
                title="Lamezia senza auto · Atlante della mobilità"
                description="Esplora lo schema delle 18 linee urbane e la mappa sperimentale dei tempi a piedi e in autobus con le stime della popolazione ISTAT."
              />
              <PublicRouteWithMeta
                path="/atlante-elettorale"
                component={AtlanteElettorale}
                title="Atlante elettorale · Comunali 2025"
                description="I risultati ufficiosi delle comunali di Lamezia Terme nelle 78 sezioni. Confronta affluenza, candidati e liste su una mappa sperimentale dai confini stimati."
              />
              <PublicRouteWithMeta
                path="/vivere-lamezia"
                component={VivereLamezia}
                title="Vivere Lamezia · Cosa fare in città"
                description="Scopri gli eventi a Lamezia Terme. Teatro, film, concerti, libri, mostre ed escursioni con orari, mappa, costi e fonti."
              />
              <PublicRouteWithMeta
                path="/terzo-settore"
                component={TerzoSettore}
                title="Terzo settore a Lamezia · Enti e 5 per mille"
                description="Associazioni, volontariato e imprese sociali con sede a Lamezia Terme, con gli importi del 5 per mille 2025 e 2024. Ricerca per nome, fonti e dati da scaricare."
              />
              <PublicRouteWithMeta
                path="/natale"
                component={Natale}
                title="Natale lametino · Feste, cibi e canti"
                description="Le tradizioni di Natale a Lamezia Terme, dall’Immacolata all’Epifania. Le grispelle, la cena della Vigilia, la strina, la fhocara, il presepe vivente e una poesia, con le fonti."
              />
              <PublicRouteWithMeta
                path="/stagioni"
                component={Stagioni}
                title="Che tempo fa di solito · Neve, pioggia, freddo e caldo"
                description="Che tempo fa di solito a Lamezia Terme, settimana per settimana. Neve d’inverno, poi freddo, pioggia o caldo, con le medie dal 1996 al 2025 e le fonti."
              />
              <PublicRouteWithMeta
                path="/vocabolario"
                component={Vocabolario}
                title="Vocabolario lametino · Parole e testi"
                description="Cerca in italiano e in dialetto, confronta le forme documentate a Lamezia e ritrovale in poesie, filastrocche e proverbi con le loro fonti."
              />
              <PublicRouteWithMeta
                path="/leggende"
                component={Leggende}
                title="Leggende del Lametino"
                description="Esplora la mappa dei miti e delle leggende di Lamezia Terme, dal castello di Nicastro alle rive del golfo di Sant’Eufemia."
              />
              <PublicRouteWithMeta
                path="/sapori"
                component={Sapori}
                title="Sapori del Lametino · Olio, vino e piatti di festa"
                description="Olio Lametia DOP, vino Lamezia DOC, clementine e piatti della Vigilia e di Pasqua, con le parole in dialetto e le fonti da verificare."
              />
              <PublicRouteWithMeta
                path="/grammatica"
                component={Grammatica}
                title="Grammatica del lametino · Manuale e corso"
                description="Consulta il manuale di grammatica con tabelle, regole ed esempi di Nicastro e Sambiase. Esercizi nel corso collegato."
              />
              <PublicRouteWithMeta
                path="/poesie"
                component={Poesie}
                title="Le poesie del Lametino"
                description="Sfoglia le poesie in dialetto dei poeti lametini. Cerca per autore, titolo o parola, leggi i versi nelle fonti e scopri le voci del Vocabolario."
              />
              <PublicRouteWithMeta
                path="/tracce"
                component={Tracce}
                title="Tracce del Lametino · Monumenti, nomi e parole"
                description="Monumenti, nomi e parole che greci, romani, bizantini, normanni, svevi, spagnoli e Borbone hanno lasciato a Lamezia Terme e dintorni, con mappa e fonti."
              />
              <PublicRouteWithMeta
                path="/calendario-civico"
                component={CalendarioCivico}
                title="Calendario civico lametino · Accadde oggi"
                description="Le date che hanno segnato Lamezia Terme, Nicastro, Sambiase e Sant’Eufemia. Scopri i luoghi, le fotografie e le fonti di ogni ricorrenza storica."
              />
              <PublicRouteWithMeta
                path="/lamezia-ciclabile"
                component={LameziaCiclabile}
                title="Lamezia ciclabile · Atlante della mobilità"
                description="Piste mappate, progetti e pendenze a Lamezia Terme. Esplora i servizi raggiungibili in 15 minuti in bici e i tratti stradali con dati sugli incidenti."
              />
              <PublicRouteWithMeta
                path="/zone"
                component={Zone}
                title="Le zone di Lamezia Terme"
                description="Quartieri e frazioni di Lamezia Terme: confini, residenti, lavori, atti ed eventi. Da consultare e scaricare."
              />
              <Route path="/zone/:id" component={Zona} />
              <PublicRouteWithMeta
                path="/atlante-notturno"
                component={AtlanteNotturno}
                title="Lamezia di notte · Luce e traffico"
                description="Confronta il traffico giornaliero stimato e la luce notturna rilevata dal satellite a Lamezia Terme. Esplora la mappa, i 30 dossier e i 60 punti da verificare."
              />
              <PublicRouteWithMeta
                path="/stato-monitoraggio"
                component={StatoMonitoraggio}
                title="Stato delle fonti"
                description="Dashboard prudente sulla freschezza e copertura operativa delle fonti censite dal monitoraggio civico."
              />
              <PublicRouteWithMeta
                path="/metodologia"
                component={Metodologia}
                title="Metodologia"
                description="Criteri, cautele e limiti per leggere dati, indicatori, ricorrenze e assenze informative come segnali documentali da verificare."
              />
              <Route path="/novita">
                <NewsRoute />
              </Route>
              <Route path="/roadmap" component={RoadmapLegacyRedirect} />
              <PublicRouteWithMeta
                path="/note-legali"
                component={NoteLegali}
                title="Note legali"
                description="Informazioni legali, avvertenze e limiti d’uso per consultare le risorse pubblicate senza dedurre responsabilità o completezza dai dati."
              />
              <PublicRouteWithMeta
                path="/chi-siamo"
                component={ChiSiamo}
                title="Chi siamo"
                description="Presentazione del progetto, dei suoi obiettivi civici e dell’approccio documentale alla trasparenza pubblica."
              />
              <PublicRouteWithMeta
                path="/contatti"
                component={Contatti}
                title="Contatti"
                description="Canali di contatto per informazioni, segnalazioni civiche e richieste relative al monitoraggio documentale."
              />
              <PublicRouteWithMeta
                path="/iscrizioni"
                component={Subscriptions}
                title="Iscrizioni agli aggiornamenti"
                description="Gestione delle preferenze per ricevere aggiornamenti civici e seguire le novità del progetto."
              />
              <PublicRouteWithMeta
                path="/guida"
                component={Guida}
                title="Guida"
                description="Guida pratica per orientarsi tra sezioni, fonti e strumenti del monitoraggio civico."
              />
              <PublicRouteWithMeta
                path="/esplora"
                component={Esplora}
                title="Esplora"
                description="Atti e decisioni, spesa pubblica, amministratori, tradizioni e legalità a Lamezia Terme."
              />
              <Route path="/esplora/:ramo" component={Raccolta} />
              <Route path="/preferiti" component={Preferiti} />
              <Route component={NotFound} />
              </Switch>
            </Suspense>
            </PageErrorBoundary>
          </MainLayout>
        </PublicErrorBoundary>
      </Route>
    </Switch>
  );
}
