import { useEffect } from "react";
import { ArrowDown, ArrowUp, CalendarClock, ExternalLink, Info } from "lucide-react";
import { CivicDateStamp } from "@/components/civic/CivicDateStamp";
import { romeDay } from "@/lib/scadenze";
import { PIAO_CONSULTATION } from "@/lib/piao/consultazione";
import { SCHOOL_ENROLLMENT, schoolOnlinePhase } from "@/lib/schoolEnrollment";
import { isServiceFragment, SERVICE_FRAGMENT_IDS } from "@/lib/serviceFragments";
import {
  SERVICE_NOTICE_META, isServiceNoticeCurrent,
  AEP_DEADLINE_DATE, DEADLINE_DATE, FEES_NOTICE_DATE, HOLIDAY_DEADLINE_DATE, HOUSING_UPDATE_DATE, IMU_DEADLINE_DATE, INCLUSION_DEADLINE, LEVY_NOTICE_DATE, LEVY_CHECKED_DATE, OFFICE_NOTICE_END, POVERTY_UPDATE_DATE, RENT_CERTIFICATE_END, ROTTAMAZIONE_DEADLINE_DATE, SALVATORE_END_DATE, VOUCHER_DEADLINE_DATE, WELFARE_TRAINING_DEADLINE, WELFARE_UPDATE_DATE,
} from "@/lib/serviceNoticeRegistry";
import "./civicServiceNotices.css";

const MUNICIPAL_NOTICE = "https://comune.lamezia-terme.cz.it/it/news/115184/carta-dedicata-a-te-2026-2027";
const INPS_NOTICE = "https://www.inps.it/it/it/inps-comunica/notizie/dettaglio-news-page.news.2026.12.date-e-scadenze-per-adi-auu-e-carta-dedicata-a-te-a-dicembre-2026.html";
const VOUCHER_NOTICE = "https://comune.lamezia-terme.cz.it/it/news/2094924";
const VOUCHER_FORM = "https://comune.lamezia-terme.cz.it/s3/3458/allegati/servizi-sociali/allegato-a-modello-di-domanda.pdf";
const IMU_RATES = "https://lamezia-terme-api.municipiumapp.it/s3/3458/allegati/tributi/id-prospetto-imu.pdf";
const SALVATORE_NOTICE = "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/292588?p_p_state=pop_up";
const TRENTO_NOTICE = "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/292573?p_p_state=pop_up";
const ROTTAMAZIONE_NOTICE = "https://comune.lamezia-terme.cz.it/it/news/2053720";
const ROTTAMAZIONE_ADER = "https://www.agenziaentrateriscossione.gov.it/link-esterni/Rottamazione-quinquies-enti-territoriali";
const HOLIDAY_NOTICE = "https://comune.lamezia-terme.cz.it/it/news/2089337";
const MUNICIPAL_EVENTS = "https://comune.lamezia-terme.cz.it/it/eventi";
const OFFICE_MORNING = "07:30–13:30";
const OFFICE_AFTERNOON = "14:00–17:00";
const OFFICE_HOLIDAY_DAYS = [
  { date: "2026-12-23", day: 23, afternoon: true },
  { date: "2026-12-24", day: 24, afternoon: false },
  { date: "2026-12-30", day: 30, afternoon: true },
  { date: OFFICE_NOTICE_END, day: 31, afternoon: false },
] as const;
const OFFICE_NOTICE = "https://www.comune.lamezia-terme.cz.it/it/news/modifica-temporanea-per-festivita-natalizie-orari-uffici-comunali?type=1";
const AEP_NOTICE = "https://comune.lamezia-terme.cz.it/it/news/contributi-per-gli-eventi-occorsi-negli-anni-2023-e-2024-a-favore-delle-attivita-economiche-e-produttive";
const AEP_FORMS = "https://www.regione.calabria.it/wp-content/uploads/2026/11/modulistica-AEP.zip";
const AEP_REGION = "https://www.regione.calabria.it/o-c-d-p-c-n-1219-del-18-settembre-2026-disposizioni-operative-a-definire-le-modalita-di-applicazione-delle-procedure-contenute-nellordinanza-del-capo-del-dipartimento-della-protez/";
const HOUSING_NOTICE = "https://www.comune.lamezia-terme.cz.it/it/news/avviso-pubblico-una-casa-per-tutti-2097235?type=3";
const MARKET_DAY = "2027-01-04";
const MARKET_NOTICE = "https://comune.lamezia-terme.cz.it/it/news/mercato-del-mercoledi-via-misiani-anticipato-al-4-gennaio-2027";
const INCLUSION_NOTICE = "https://www.comune.lamezia-terme.cz.it/it/news/consultazione-pubblica-per-la-sezione-performance-e-inclusione-sociale-del-piao-2027-2029";
const RENT_NOTICE = "https://comune.lamezia-terme.cz.it/it/news/sostegno-allaccesso-alle-abitazioni-in-locazione";
const RENT_BANDO = "https://comune.lamezia-terme.cz.it/s3/3458/allegati/avvisopubblicopercontributoaffittoanno2026.pdf";
const RENT_FORM = "https://comune.lamezia-terme.cz.it/s3/3458/allegati/all-a-mod-domandaaffittoanno2026.pdf";
const RENT_COURT = "https://www.cortecostituzionale.it/scheda-pronuncia/2018/166";
const POVERTY_NOTICE = "https://comune.lamezia-terme.cz.it/it/news/2102561";
const WELFARE_NOTICE = "https://comune.lamezia-terme.cz.it/it/news/2101326";
const WELFARE_REPORT_NOTICE = "https://comune.lamezia-terme.cz.it/it/news/la-persona-al-centro";
const WELFARE_REPORT_CHECKED = "2027-01-02";
const WELFARE_TRAINING_START = "2027-01-29";
const WELFARE_TRAINING_NOTICE = "https://comune.lamezia-terme.cz.it/it/eventi/738868";
const FEES_NOTICE = "https://comune.lamezia-terme.cz.it/it/news/2100240";
const FEES_TABLE = "https://comune.lamezia-terme.cz.it/s3/3458/allegati/sue/adeguamento-diritti-di-segreteria_delibera-311_2026.pdf";
const FEES_RESOLUTION = "https://comune.lamezia-terme.cz.it/s3/3458/allegati/sue/dlg_00311_21-12-2026.pdf";
const LEVY_NOTICE = "https://comune.lamezia-terme.cz.it/it/news/formazione-della-lista-di-leva-giovani-nati-nel-2010";
const CIE_TRANSITION_END = "2027-12-31";
const CIE_MUNICIPAL_NOTICE = "https://comune.lamezia-terme.cz.it/it/news/115171/avviso-carte-di-identita-cartacee";
const CIE_PROROGA = "https://www.gazzettaufficiale.it/atto/serie_generale/caricaArticoloDefault/originario?atto.codiceRedazionale=26G00265&atto.dataPubblicazioneGazzetta=2026-12-31&atto.tipoProvvedimento=DECRETO-LEGGE";
const CIE_ART_11 = "https://www.gazzettaufficiale.it/atto/serie_generale/caricaArticolo?art.codiceRedazionale=26A04071&art.dataPubblicazioneGazzetta=2026-08-07&art.flagTipoArticolo=0&art.idArticolo=11&art.idGruppo=4&art.idSottoArticolo=1&art.idSottoArticolo1=10&art.progressivo=0&art.versione=1";
const CIE_BOOK = "https://www.prenotazionicie.interno.gov.it/cittadino/n/sc/wizardAppuntamentoCittadino/sceltaComune";
const CIE_LOCAL_BOOK = "https://www.comune.lamezia-terme.cz.it/it/book";
const sourceClass =
  "inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

function CartaDedicataNotice() {
  return (
    <section aria-labelledby="civic-service-notice" className="service-notice">
      <p className="eyebrow text-primary">Avviso di servizio · sito del Comune</p>
      <h2 id={SERVICE_FRAGMENT_IDS.card} className="title-block mt-2 text-foreground">
        Carta Dedicata a te: primo acquisto entro il 16 dicembre
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        Per chi è già stato individuato come beneficiario, serve almeno un acquisto entro{" "}
        <time dateTime={DEADLINE_DATE}>mercoledì 16 dicembre 2026</time>{" "}
        per non perdere la quota 2026 di 500 euro. Non è una scadenza per fare domanda.
      </p>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        Chi riceve la carta per la prima volta ritira prima la lettera allo sportello comunale
        di via A. Perugini, al piano terra, e poi la carta a Poste Italiane. L’orario
        pubblicato dal Comune per l’ultimo giorno dello sportello è 09:00–13:00:
        riguarda il ritiro della lettera, non l’orario del primo acquisto.
      </p>
      <div className="mt-1 flex flex-wrap gap-x-5">
        <a className={sourceClass} href={MUNICIPAL_NOTICE}>
          Avviso del Comune <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
        </a>
        <a className={sourceClass} href={INPS_NOTICE}>
          Scadenza su INPS <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
        </a>
      </div>
    </section>
  );
}

function SchoolEnrollmentNotice({ now = new Date() }: { now?: Date } = {}) {
  const phase = schoolOnlinePhase(now);
  return (
    <section id={SERVICE_FRAGMENT_IDS.schoolEnrollment} aria-labelledby="iscrizioni-scuola-title" className="service-notice">
      <p className="eyebrow text-primary">Scuola · indicazioni nazionali del Ministero</p>
      <h2 id="iscrizioni-scuola-title" className="title-block mt-2 text-foreground">Iscrizioni scolastiche 2027/2028</h2>
      <p className="mt-2 text-sm font-semibold text-foreground" aria-live="polite">{phase === "before" ? "Iscrizioni online non ancora aperte." : phase === "open" ? "Finestra online in corso secondo il calendario ministeriale." : "Finestra online conclusa secondo il calendario ministeriale."}</p>
      <p className="mt-1 max-w-3xl text-sm leading-6 text-muted-foreground">
        <strong className="text-foreground">Classi prime di primaria e secondarie statali:</strong> su Unica dalle <time dateTime={SCHOOL_ENROLLMENT.onlineOpens}>8:00 del 12 gennaio 2027</time> alle <time dateTime={SCHOOL_ENROLLMENT.onlineCloses}>20:00 del 16 febbraio 2027</time> (ora italiana). Accesso con SPID, CIE, CNS o eIDAS. Per le paritarie la procedura online vale se la scuola aderisce.
      </p>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        <strong className="text-foreground">Scuola dell’infanzia:</strong> domanda cartacea alla scuola prescelta, dal <time dateTime={SCHOOL_ENROLLMENT.start}>12 gennaio</time> al <time dateTime={SCHOOL_ENROLLMENT.end}>16 febbraio 2027</time>. Usa la scheda A allegata alla nota ministeriale; verifica gli orari con la segreteria. L’orario delle 20:00 riguarda soltanto la procedura online, non attesta un orario di chiusura degli uffici.
      </p>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">È possibile indicare fino a due scuole alternative nella domanda online; le segreterie possono assistere chi non dispone degli strumenti digitali. Iscrizione non equivale ad ammissione; per i percorsi particolari valgono le indicazioni della circolare. Non si tratta delle iscrizioni ai nidi comunali.</p>
      <div className="mt-1 flex flex-wrap gap-x-5">
        <a className={sourceClass} href={SCHOOL_ENROLLMENT.unica}>Piattaforma Unica: iscrizioni<ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0"/></a>
        <a className={sourceClass} href={SCHOOL_ENROLLMENT.notice}>Ufficio scolastico regionale: nota e scheda A<ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0"/></a>
        <a className={sourceClass} href={SCHOOL_ENROLLMENT.circular}>Circolare MIM 222952 del 22 dicembre (PDF)<ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0"/></a>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">Calendario nazionale pubblicato il 23 dicembre 2026 dall’USR Calabria. Fonte consultata il 2 gennaio 2027; disponibilità dei singoli plessi non verificata.</p>
    </section>
  );
}

// The Comune's menu page retains its old 2024 slug; the actual title and
// attachment both identify 2026/2027. Do not copy the clinical table here.
const SCHOOL_MEALS_NOTICE = "https://comune.lamezia-terme.cz.it/it/news/2028689";
const SCHOOL_MEALS_MENU = "https://www.comune.lamezia-terme.cz.it/it/public_documents/menu-refezione-scolastica-anno-2024";
const SCHOOL_MEALS_PARENT_PORTAL = "https://www6.itcloudweb.com/lameziatermeportalegen";

function SchoolMealsNotice() {
  return (
    <section id={SERVICE_FRAGMENT_IDS.schoolMeals} aria-labelledby="school-meals-title" className="service-notice">
      <p className="eyebrow text-primary">Scuola · servizio comunale</p>
      <h2 id="school-meals-title" className="title-block mt-2 text-foreground">Mensa scolastica 2026/2027</h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground"><strong className="text-foreground">Nuovi utenti:</strong> iscrizione online durante l’anno scolastico. Per gli utenti già iscritti, riconferma automatica.</p>
      <p className="mt-1 text-sm leading-6 text-muted-foreground">L’iscrizione a scuola non iscrive automaticamente alla mensa.</p>
      <p className="mt-1 text-sm leading-6 text-muted-foreground">Non abbiamo verificato l’allegato tariffario 2027: per l’importo applicato, consulta il servizio comunale.</p>
      <div className="mt-1 flex flex-wrap gap-x-5">
        <a className={sourceClass} href={SCHOOL_MEALS_PARENT_PORTAL}>Portale Genitori<ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0"/></a>
        <a className={sourceClass} href={SCHOOL_MEALS_MENU}>Menù ufficiale 2026/2027<ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0"/></a>
        <a className={sourceClass} href={SCHOOL_MEALS_NOTICE}>Avviso, tariffe e modulistica del Comune<ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0"/></a>
      </div>
      <details className="mt-2 border-t border-border">
        <summary className="min-h-11 cursor-pointer content-center text-sm font-medium text-primary">ISEE, diete speciali e pagamenti</summary>
        <p className="text-sm leading-6 text-muted-foreground">Per le riduzioni occorre presentare la certificazione ISEE; per le diete speciali seguire le istruzioni e il modulo ufficiale. Le ricariche tramite PagoPA sono la modalità prioritaria prevista dall’avviso.</p>
      </details>
      <p className="mt-1 text-xs text-muted-foreground">Avviso del 4 agosto; menù aggiornato dal Comune il 3 novembre 2026. Fonti consultate il 2 gennaio 2027.</p>
    </section>
  );
}

function SchoolTransportVoucherNotice() {
  return (
    <section
      id={SERVICE_FRAGMENT_IDS.voucher}
      aria-labelledby="voucher-trasporto-scolastico-title"
      className="service-notice"
    >
      <p className="eyebrow text-primary">Avviso di servizio · sito del Comune</p>
      <h2 id="voucher-trasporto-scolastico-title" className="title-block mt-2 text-foreground">
        Voucher per il trasporto scolastico degli alunni con disabilità
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        <strong className="text-foreground">Domande entro{" "}
          <time dateTime={VOUCHER_DEADLINE_DATE}>venerdì 29 gennaio 2027</time>
        </strong>, salvo proroghe. Usa il modulo del Comune e presentalo al Protocollo o via PEC,
        secondo le istruzioni dell’avviso.
      </p>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        Per l’anno scolastico 2026/27, il contributo riguarda gli alunni con disabilità certificata
        e privi di autonomia, residenti a Lamezia alla pubblicazione dell’avviso e iscritti e
        frequentanti infanzia, primaria o secondaria di primo grado. Le famiglie devono avere già
        organizzato il trasporto senza aver richiesto né utilizzato il servizio comunale.
      </p>
      <ul aria-label="Fasce ISEE e importi massimi" className="mt-2 space-y-1 text-sm leading-6 text-muted-foreground">
        <li><strong className="text-foreground">Fino a 800 €</strong> · ISEE fino a 15.000 €</li>
        <li><strong className="text-foreground">Fino a 550 €</strong> · ISEE da 15.000,01 € a 30.000 €</li>
        <li><strong className="text-foreground">Fino a 300 €</strong> · ISEE oltre 30.000 € o assente</li>
      </ul>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        Gli importi possono diminuire: dipendono dalle risorse e si riducono per ulteriori figli ammessi nello stesso nucleo.
      </p>
      <div className="mt-1 flex flex-wrap gap-x-5">
        <a className={sourceClass} href={VOUCHER_NOTICE}>
          Requisiti e allegati del Comune <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
        </a>
        <a className={sourceClass} href={VOUCHER_FORM}>
          Modulo del Comune (PDF) <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
        </a>
      </div>
    </section>
  );
}

function ImuBalanceNotice() {
  return (
    <section id={SERVICE_FRAGMENT_IDS.imu} aria-labelledby="saldo-imu-2026-title" className="service-notice">
      <p className="eyebrow text-primary">Scadenza tributaria</p>
      <h2 id="saldo-imu-2026-title" className="title-block mt-2 text-foreground">
        Saldo IMU 2026: 16 dicembre
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        Per chi deve versare il saldo, la scadenza ordinaria è{" "}
        <time dateTime={IMU_DEADLINE_DATE}>mercoledì 16 dicembre 2026</time>.
        Il prospetto n. 13766 riporta le aliquote 2026 deliberate dal Comune di Lamezia Terme.
      </p>
      <div className="mt-1 flex flex-wrap gap-x-5">
        <a className={sourceClass} href={IMU_RATES}>
          Prospetto IMU 2026 del Comune (PDF) <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
        </a>
      </div>
    </section>
  );
}

function StreetTrafficNotice() {
  return (
    <section id={SERVICE_FRAGMENT_IDS.salvatore} aria-labelledby="viabilita-via-ss-salvatore-title" className="service-notice">
      <p className="eyebrow text-primary">Viabilità temporanea · ordinanza comunale</p>
      <h2 id="viabilita-via-ss-salvatore-title" className="title-block mt-2 text-foreground">
        Via SS. Salvatore e via Trento: divieti del 15 e 16 dicembre
      </h2>
      <h3 className="mt-3 text-sm font-bold text-foreground">Via SS. Salvatore · divieto di transito e sosta</h3>
      <ul aria-label="Orari dei divieti" className="mt-2 space-y-1 text-sm leading-6 text-muted-foreground">
        <li><strong className="text-foreground"><time dateTime="2026-12-15">Martedì 15 dicembre</time></strong> · 13:00–16:00</li>
        <li><strong className="text-foreground"><time dateTime={SALVATORE_END_DATE}>Mercoledì 16 dicembre</time></strong> · 07:30–13:00</li>
      </ul>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        Divieti per tutti i veicoli, con rimozione forzata per la sosta. Il tratto
        interessato è quello indicato dalla segnaletica temporanea: l’ordinanza non indica civici.
      </p>
      <a className={sourceClass} href={SALVATORE_NOTICE}>
        Ordinanza comunale n. 329/2026 <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
      </a>
      <div className="mt-2 border-t border-border pt-3">
        <h3 className="text-sm font-bold text-foreground">Via Trento · solo divieto di sosta</h3>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">
          <strong className="text-foreground"><time dateTime={SALVATORE_END_DATE}>Mercoledì 16 dicembre</time> · 07:00–13:00.</strong>{" "}
          Rimozione forzata nel tratto segnalato, eccetto veicoli di polizia e di emergenza.
        </p>
        <a className={sourceClass} href={TRENTO_NOTICE}>
          Ordinanza comunale n. 327/2026 <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
        </a>
      </div>
    </section>
  );
}

function RottamazioneNotice() {
  return (
    <section
      id={SERVICE_FRAGMENT_IDS.tax}
      aria-labelledby="rottamazione-quinquies-title"
      className="service-notice"
    >
      <p className="eyebrow text-primary">Avviso di servizio · sito del Comune</p>
      <h2 id="rottamazione-quinquies-title" className="title-block mt-2 text-foreground">
        Rottamazione quinquies: domande entro il 15 dicembre
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        Il Comune indica come termine <time dateTime={ROTTAMAZIONE_DEADLINE_DATE}>martedì 15 dicembre 2026</time>.
        L’avviso riguarda i carichi ammissibili per entrate comunali affidati alla riscossione
        dal 2000 al 2023. La domanda si presenta online sul sito dell’Agenzia delle entrate-Riscossione.
      </p>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        <strong className="text-foreground">Se fai domanda senza accedere all’area riservata</strong>,
        conferma subito il link della prima e-mail: dopo 72 ore la richiesta viene annullata.
        L’e-mail di presa in carico non è la ricevuta: scarica la ricevuta R-DA-2026-ET
        dal link che AdER ti invia se la documentazione è corretta.
      </p>
      <div className="mt-1 flex flex-wrap gap-x-5">
        <a className={sourceClass} href={ROTTAMAZIONE_NOTICE}>
          Avviso del Comune <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
        </a>
        <a className={sourceClass} href={ROTTAMAZIONE_ADER}>
          Domanda online su AdER <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
        </a>
      </div>
    </section>
  );
}

function HolidayProposalsNotice() {
  return (
    <section
      id={SERVICE_FRAGMENT_IDS.holiday}
      aria-labelledby="natale-insieme-proposte-title"
      className="service-notice"
    >
      <p className="eyebrow text-primary">Avviso di servizio · sito del Comune</p>
      <h2 id="natale-insieme-proposte-title" className="title-block mt-2 text-foreground">
        Natale Insieme: proponi un evento
      </h2>
      <a className={sourceClass} href={MUNICIPAL_EVENTS}>
        Cerchi un appuntamento? Vedi gli eventi pubblicati dal Comune
        <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
      </a>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        <strong className="text-foreground">Proposte via PEC entro il{" "}
          <time dateTime={HOLIDAY_DEADLINE_DATE}>31 gennaio 2027</time>
        </strong>. Il Comune raccoglie iniziative gratuite per il pubblico, da svolgere a Lamezia
        entro quella data. È un avviso per gli organizzatori, non il calendario degli eventi.
      </p>
      <a className={sourceClass} href={HOLIDAY_NOTICE}>
        Requisiti e modulo sul sito del Comune <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
      </a>
    </section>
  );
}

function HolidayOfficeHoursNotice() {
  return (
    <section
      id={SERVICE_FRAGMENT_IDS.offices}
      aria-labelledby="orari-uffici-natale-2026-title"
      className="service-notice"
    >
      <p className="eyebrow text-primary">Avviso di servizio · sito del Comune</p>
      <h2 id="orari-uffici-natale-2026-title" className="title-block mt-2 text-foreground">
        Uffici comunali: orari del 23, 24, 30 e 31 dicembre
      </h2>
      <ul className="mt-2 max-w-3xl space-y-2 text-sm leading-6 text-muted-foreground">
        <li>
          <strong className="text-foreground"><time dateTime="2026-12-24">24</time> e{" "}
          <time dateTime="2026-12-31">31 dicembre</time>:</strong> {OFFICE_MORNING}, chiusi il pomeriggio.
        </li>
        <li>
          <strong className="text-foreground"><time dateTime="2026-12-23">23</time> e{" "}
          <time dateTime="2026-12-30">30 dicembre</time>:</strong> {OFFICE_MORNING} e {OFFICE_AFTERNOON}.
        </li>
      </ul>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        La chiusura pomeridiana non riguarda il Comando di Polizia Locale.
        Per un appuntamento verifica gli orari del singolo sportello.
      </p>
      <a className={sourceClass} href={OFFICE_NOTICE}>
        Avviso e disposizione del Comune <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
      </a>
    </section>
  );
}

function BusinessDamageContributionNotice() {
  return (
    <section
      id={SERVICE_FRAGMENT_IDS.aep}
      aria-labelledby="contributi-attivita-ottobre-2024-title"
      className="service-notice"
    >
      <p className="eyebrow text-primary">Avviso di servizio · Comune e Regione</p>
      <h2 id="contributi-attivita-ottobre-2024-title" className="title-block mt-2 text-foreground">
        Danni di ottobre 2024: contributi alle attività economiche
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        <strong className="text-foreground">Solo per chi aveva già presentato il Modulo C1</strong>{" "}
        per i danni a un’attività situata a Lamezia Terme tra il 19 e il 21 ottobre 2024.
        Occorre presentare una nuova domanda al Comune entro{" "}
        <time dateTime={AEP_DEADLINE_DATE}>venerdì 25 dicembre 2026</time>.
      </p>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        <strong className="text-foreground">Da preparare:</strong> domanda C.1, dichiarazione
        sostitutiva e perizia asseverata. Se alla data della domanda i lavori sono stati
        eseguiti e la spesa sostenuta, allega anche il modulo di rendicontazione.
      </p>
      <div className="mt-1 flex flex-wrap gap-x-5">
        <a className={sourceClass} href={AEP_FORMS}>
          Scarica i moduli della Regione (ZIP) <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
        </a>
        <a className={sourceClass} href={AEP_NOTICE}>
          Avviso del Comune <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
        </a>
        <a className={sourceClass} href={AEP_REGION}>
          Istruzioni della Regione <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
        </a>
      </div>
    </section>
  );
}

// Both the short agenda and the full notices must use the same local validity
// window. The end of an office-hours notice is not an application deadline.
function HousingRentUpdate({ now = new Date() }: { now?: Date } = {}) {
  return (
    <section id={SERVICE_FRAGMENT_IDS.housing} aria-labelledby="housing-rent-title" className="service-notice">
      <p className="eyebrow text-primary">Aggiornamento del Comune · <time dateTime={HOUSING_UPDATE_DATE}>15 dicembre 2026</time></p>
      <h2 id="housing-rent-title" className="title-block mt-2 text-foreground">
        Una Casa per Tutti: prime mensilità del contributo affitto
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        Il Comune comunica 5 mensilità (gennaio–maggio 2027) per tutti i 166 nuclei beneficiari.
        Per i primi 68 in graduatoria è stata liquidata anche la mensilità di giugno.
        Gli accrediti vanno ai proprietari, non agli inquilini.
      </p>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        Le mensilità restanti, fino alle 12 previste, dipendono dai prossimi trasferimenti regionali.
        L’avviso non apre nuove domande.
      </p>
      <a className={sourceClass} href={HOUSING_NOTICE}>
        Leggi l’aggiornamento del Comune <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
      </a>
      {romeDay(now) >= WELFARE_REPORT_CHECKED && <>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
          <strong className="text-foreground">Due conteggi, non due aggiornamenti di pagamento.</strong>{" "}
          Il comunicato sul Report welfare del <time dateTime="2026-12-29">29 dicembre</time> indica
          168 nuclei nel programma e 12 mesi di copertura; l’avviso sulle liquidazioni del 15 dicembre
          riguarda 166 nuclei. Il comunicato non chiarisce la differenza né attesta altri accrediti.
        </p>
        <a className={sourceClass} href={WELFARE_REPORT_NOTICE}>
          Comunicato del 29 dicembre <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
        </a>
      </>}
    </section>
  );
}

function MarketScheduleNotice() {
  return (
    <section id={SERVICE_FRAGMENT_IDS.market} aria-labelledby="market-schedule-title" className="service-notice">
      <p className="eyebrow text-primary">Ordinanza comunale n. 340 del 31 dicembre 2026</p>
      <h2 id="market-schedule-title" className="title-block mt-2 text-foreground">
        Mercato di via Misiani: anticipato al 4 gennaio
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        L’ordinanza sposta il mercato dell’area G. Lucchino a <strong className="text-foreground"><time dateTime={MARKET_DAY}>lunedì 4 gennaio 2027</time></strong>,
        invece di mercoledì 6 gennaio. L’avviso non specifica gli orari.
      </p>
      <a className={sourceClass} href={MARKET_NOTICE}>
        Avviso e ordinanza del Comune <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
      </a>
    </section>
  );
}

function PiaoConsultationNotice() {
  return (
    <section id={SERVICE_FRAGMENT_IDS.piao} aria-labelledby="piao-consultation-title" className="service-notice">
      <p className="eyebrow text-primary">Consultazione · Comune</p>
      <h2 id="piao-consultation-title" className="title-block mt-2 text-foreground">
        PIAO 2027–2029: invia le osservazioni
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        <strong className="text-foreground">Entro le{" "}
          <time dateTime={PIAO_CONSULTATION.validity.untilAt}>12:00 di martedì 5 gennaio 2027</time>
        </strong> (ora italiana), tramite PEC e con il modulo del Comune.
      </p>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        Cittadini e associazioni possono proporre osservazioni motivate su valore pubblico, rischi corruttivi e trasparenza. È distinta dalla consultazione sull’accessibilità.
      </p>
      <div className="mt-1 flex flex-wrap gap-x-5">
        <a className={sourceClass} href={PIAO_CONSULTATION.sourceUrl}>
          Avviso e modulo del Comune <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
        </a>
        <a className={sourceClass} href={PIAO_CONSULTATION.signedNoticeUrl}>
          Avviso firmato (PDF) <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
        </a>
      </div>
    </section>
  );
}

function PiaoInclusionNotice() {
  return (
    <section id={SERVICE_FRAGMENT_IDS.piaoInclusion} aria-labelledby="piao-inclusion-title" className="service-notice">
      <p className="eyebrow text-primary">Consultazione · Comune</p>
      <h2 id="piao-inclusion-title" className="title-block mt-2 text-foreground">
        PIAO: inclusione e accessibilità
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        <strong className="text-foreground">Osservazioni entro il <time dateTime={INCLUSION_DEADLINE}>5 gennaio 2027</time>.</strong>{" "}
        L’avviso è rivolto solo alle associazioni rappresentative delle persone con disabilità, iscritte al RUNTS e attive a Lamezia.
      </p>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        Le proposte riguardano accesso ai luoghi, ai servizi, anche digitali, e alla comunicazione. Usa il modulo e le modalità dell’avviso.
      </p>
      <a className={sourceClass} href={INCLUSION_NOTICE}>
        Avviso e modulo del Comune <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
      </a>
    </section>
  );
}

function RentContributionNotice() {
  return (
    <section id={SERVICE_FRAGMENT_IDS.rent} aria-labelledby="rent-contribution-title" className="service-notice">
      <p className="eyebrow text-primary">Fondo nazionale · avviso del 22 dicembre 2026</p>
      <h2 id="rent-contribution-title" className="title-block mt-2 text-foreground">
        Contributo affitto 2026
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        <strong className="text-foreground">Domanda entro 60 giorni dalla pubblicazione.</strong>{" "}
        Il bando non riporta il giorno finale: confermalo con l’ufficio comunale, senza aspettare l’ultimo giorno.
      </p>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        Riguarda i canoni pagati nel 2026, fondo di competenza 2027. È distinto da Una Casa per Tutti; dipende dai trasferimenti regionali.
      </p>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        La domanda firmata va al Protocollo, a mano, via e-mail o PEC, con i documenti richiesti. Per chi presenta prima del 15 gennaio,
        la DSU 2027 è integrabile entro il termine del bando.
      </p>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        <strong className="text-foreground"><time dateTime={RENT_CERTIFICATE_END}>31 marzo 2027</time></strong>: eventuale integrazione
        dell’attestazione ISE/ISEE, non proroga della domanda.
      </p>
      <div className="mt-3 rounded-lg border border-border p-3 text-sm leading-6">
        <p className="font-semibold">Da chiarire prima di compilare</p>
        <ul className="mt-1 list-disc space-y-2 pl-5">
          <li>Il bando (punto 6.5) indica ISE/ISEE 2027; il modulo A (allegati, punto 4) indica 2026. Chiedi quale attestazione consegnare.</li>
          <li>Il modulo richiama il requisito di lunga residenza per i soli immigrati e una norma dichiarata incostituzionale dalla Corte nel 2018. L’applicazione concreta va chiarita con il Comune.</li>
        </ul>
        <a className={sourceClass} href={RENT_COURT}>Sentenza 166/2018 <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" /></a>
      </div>
      <div className="mt-1 flex flex-wrap gap-x-5">
        <a className={sourceClass} href={RENT_NOTICE}>Avviso e allegati del Comune <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" /></a>
        <a className={sourceClass} href={RENT_BANDO}>Bando (PDF) <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" /></a>
        <a className={sourceClass} href={RENT_FORM}>Modulo A (PDF) <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" /></a>
      </div>
    </section>
  );
}

function PovertyServiceUpdate() {
  return (
    <section id={SERVICE_FRAGMENT_IDS.poverty} aria-labelledby="poverty-service-title" className="service-notice">
      <p className="eyebrow text-primary">Aggiornamento del Comune · <time dateTime={POVERTY_UPDATE_DATE}>30 dicembre 2026</time></p>
      <h2 id="poverty-service-title" className="title-block mt-2 text-foreground">
        Buono servizio contro la povertà: esiti 2026
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        Il Comune comunica l’approvazione degli esiti (atto 2169 del 23 dicembre) per l’accesso ai servizi residenziali e semiresidenziali.
      </p>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        Gli ammessi delle due finestre e gli esclusi si consultano sul sito istituzionale. Questo avviso non apre nuove domande.
      </p>
      <a className={sourceClass} href={POVERTY_NOTICE}>
        Consulta l’avviso ufficiale <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
      </a>
    </section>
  );
}

function WelfareTablesUpdate({ now = new Date() }: { now?: Date } = {}) {
  return (
    <section id={SERVICE_FRAGMENT_IDS.welfare} aria-labelledby="welfare-tables-title" className="service-notice">
      <p className="eyebrow text-primary">Aggiornamento del Comune · <time dateTime={WELFARE_UPDATE_DATE}>24 dicembre 2026</time></p>
      <h2 id="welfare-tables-title" className="title-block mt-2 text-foreground">
        Welfare locale: avvio dei tavoli tematici
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        La determina 2168 del 23 dicembre dispone l’avvio dei tavoli; il Comune pubblica gli enti del Terzo settore ammessi.
      </p>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        L’avviso non indica un calendario degli incontri.
      </p>
      <a className={sourceClass} href={WELFARE_NOTICE}>
        Consulta l’avviso ufficiale <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
      </a>
      {romeDay(now) >= WELFARE_REPORT_CHECKED && <>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
          Nel comunicato del <time dateTime="2026-12-29">29 dicembre</time> il Comune indica
          <strong className="text-foreground"> 5 tavoli e 41 ammissioni</strong> ai lavori
          (non necessariamente 41 enti distinti). Non sono riportate le prossime date.
        </p>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
          Nello stesso comunicato: 311 alunni con assistenza specialistica (a.s. 2026/27);
          520 famiglie e 1.433 persone interessate dall’Assegno di inclusione (gennaio–aprile 2026);
          174 progetti di vita, 156 firmati. Indicatori con periodi diversi, non sommabili.
        </p>
        <a className={sourceClass} href={WELFARE_REPORT_NOTICE}>
          Comunicato del 29 dicembre sui dati 2026 <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
        </a>
      </>}
    </section>
  );
}

function WelfareTrainingNotice() {
  return (
    <section id={SERVICE_FRAGMENT_IDS.welfareTraining} aria-labelledby="welfare-training-title" className="service-notice">
      <p className="eyebrow text-primary">Formazione professionale · avviso del Comune</p>
      <h2 id="welfare-training-title" className="title-block mt-2 text-foreground">
        Welfare di comunità: laboratorio gratuito
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        <strong className="text-foreground">Iscrizioni entro il <time dateTime={WELFARE_TRAINING_DEADLINE}>15 gennaio 2027</time>.</strong>{" "}
        L’avviso non specifica l’orario di chiusura delle iscrizioni. Il laboratorio prende avvio il <time dateTime={WELFARE_TRAINING_START}>29 gennaio 2027</time>.
      </p>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        Per operatori del welfare e dell’animazione territoriale con preparazione in ambito sociale o esperienza sul campo, e almeno due anni di lavoro nelle reti territoriali.
      </p>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        Mediazione dei conflitti e negoziazione, in presenza presso Comunità Progetto Sud (via del Progresso 472) e online.
      </p>
      <a className={sourceClass} href={WELFARE_TRAINING_NOTICE}>
        Avviso e iscrizioni sul sito del Comune <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
      </a>
    </section>
  );
}

function UpdatedFeesNotice() {
  return (
    <section id={SERVICE_FRAGMENT_IDS.fees} aria-labelledby="updated-fees-title" className="service-notice">
      <p className="eyebrow text-primary">Aggiornamento del Comune · <time dateTime={FEES_NOTICE_DATE}>22 dicembre 2026</time></p>
      <h2 id="updated-fees-title" className="title-block mt-2 text-foreground">
        Diritti di segreteria: edilizia e attività produttive
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        La delibera 311 del 21 dicembre aggiorna gli importi degli sportelli SUE e SUAP, senza effetto retroattivo. Pagamento via PagoPA alla presentazione dell’istanza.
      </p>
      <p className="mt-2 max-w-3xl text-sm font-semibold text-foreground">Esempi di singole voci del tariffario</p>
      <ul className="mt-1 list-disc space-y-1 pl-5 text-sm leading-6">
        <li>Manutenzione straordinaria: leggera (CILA) <strong>100 €</strong>; pesante (SCIA) <strong>150 €</strong>.</li>
        <li>Accesso ordinario a una pratica: archivio corrente <strong>25 €</strong>; archivio di deposito <strong>30 €</strong>.</li>
        <li>Voce Bed and Breakfast: <strong>100 €</strong>.</li>
      </ul>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        Non è il costo complessivo della pratica: altre voci, esenzioni, bolli o conguagli possono incidere.
      </p>
      <div className="mt-3 rounded-lg border border-border p-3 text-sm leading-6">
        <p className="font-semibold">Da chiarire con il Comune</p>
        <ul className="mt-1 list-disc space-y-2 pl-5">
          <li>La delibera indica la data di esecutività; l’articolo 2 dell’allegato indica il giorno successivo.</li>
          <li>Per le barriere architettoniche l’articolo 2 indica l’esenzione, ma la voce 27 (interventi pesanti, CILA) riporta 100 €.</li>
        </ul>
      </div>
      <div className="mt-1 flex flex-wrap gap-x-5">
        <a className={sourceClass} href={FEES_NOTICE}>Avviso del Comune <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" /></a>
        <a className={sourceClass} href={FEES_TABLE}>Tariffario ufficiale (PDF) <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" /></a>
        <a className={sourceClass} href={FEES_RESOLUTION}>Delibera 311 (PDF) <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" /></a>
      </div>
    </section>
  );
}

function PaperIdentityNotice() {
  return (
    <section id={SERVICE_FRAGMENT_IDS.cie} aria-labelledby="paper-identity-title" className="service-notice">
      <p className="eyebrow text-primary">Aggiornamento normativo · 1 gennaio 2027</p>
      <h2 id="paper-identity-title" className="title-block mt-2 text-foreground">
        Carta d’identità cartacea: proroga limitata
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        <strong className="text-foreground">Fino al <time dateTime={CIE_TRANSITION_END}>31 dicembre 2027</time>, solo per alcuni usi.</strong>{" "}
        Il decreto-legge 244 del 31 dicembre 2026, art. 1 comma 24, è in vigore dal 1 gennaio
        2027 e proroga il regime transitorio dell’art. 11 comma 2 del DL 108/2026.
        Il decreto deve ancora essere convertito in legge. L’avviso comunale del 31 luglio 2026,
        consultato il 1 gennaio, riporta ancora il precedente termine del 31 gennaio 2027.
      </p>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        Nelle more del rilascio della CIE, la carta cartacea <strong className="text-foreground">non scaduta</strong> può essere
        utilizzata nei casi previsti dalla norma, come nei rapporti con la pubblica amministrazione,
        per servizi essenziali, prestazioni sanitarie e previdenziali, consegna di posta e atti giudiziari,
        prelievi e depositi presso banche e poste. Non è una proroga generale della scadenza personale
        del documento né un nuovo termine per presentare la domanda di CIE.
      </p>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        <strong className="text-foreground">Non valida per l’espatrio dal 3 agosto 2026.</strong>{" "}
        Rimane distinta la disciplina dei contratti già stipulati entro il 3 agosto 2026,
        nei quali la carta era usata per l’identificazione (comma 1).
        Per il rinnovo, il Comune invita a programmare il rilascio della CIE tramite appuntamento.
        Non abbiamo verificato la disponibilità degli appuntamenti.
      </p>
      <div className="mt-1 flex flex-wrap gap-x-5">
        <a className={sourceClass} href={CIE_PROROGA}>
          Gazzetta Ufficiale · DL 244/2026, art. 1 c. 24 <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
        </a>
        <a className={sourceClass} href={CIE_ART_11}>
          Disciplina originaria · art. 11 <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
        </a>
        <a className={sourceClass} href={CIE_MUNICIPAL_NOTICE}>
          Avviso comunale precedente (31 luglio 2026) <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
        </a>
        <a className={sourceClass} href={CIE_BOOK}>
          Agenda CIE del Ministero <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
        </a>
        <a className={sourceClass} href={CIE_LOCAL_BOOK}>
          Prenotazione sul portale comunale <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
        </a>
      </div>
    </section>
  );
}

function LevyRegisterNotice() {
  return (
    <section id={SERVICE_FRAGMENT_IDS.levyRegister} aria-labelledby="lista-leva-title" className="service-notice">
      <p className="eyebrow text-primary">Anagrafe · manifesto del Comune</p>
      <h2 id="lista-leva-title" className="title-block mt-2 text-foreground">Lista di leva 2010</h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        Per i giovani di sesso maschile che compiono 17 anni nel 2027, il manifesto richiede l’iscrizione.
      </p>
      <p className="mt-2 text-sm font-semibold text-foreground">Non è una convocazione al servizio militare.</p>
      <p className="mt-1 max-w-3xl text-sm leading-6 text-muted-foreground">Vale il domicilio legale; genitori e tutori curano l’iscrizione. Il manifesto non indica un termine.</p>
      <div className="mt-1 flex flex-wrap gap-x-5">
        <a className={sourceClass} href={LEVY_NOTICE}>Avviso e manifesto del Comune <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" /></a>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">Per istruzioni: Ufficio comunale di leva. Manifesto del <time dateTime={LEVY_NOTICE_DATE}>22 dicembre 2026</time> · verificato il <time dateTime={LEVY_CHECKED_DATE}>2 gennaio 2027</time>.</p>
    </section>
  );
}

const serviceContent = {
  tax: RottamazioneNotice,
  imu: ImuBalanceNotice,
  salvatore: StreetTrafficNotice,
  card: CartaDedicataNotice,
  aep: BusinessDamageContributionNotice,
  schoolEnrollment: SchoolEnrollmentNotice,
  schoolMeals: SchoolMealsNotice,
  voucher: SchoolTransportVoucherNotice,
  holiday: HolidayProposalsNotice,
  offices: HolidayOfficeHoursNotice,
  housing: HousingRentUpdate,
  market: MarketScheduleNotice,
  piao: PiaoConsultationNotice,
  piaoInclusion: PiaoInclusionNotice,
  rent: RentContributionNotice,
  poverty: PovertyServiceUpdate,
  welfareTraining: WelfareTrainingNotice,
  welfare: WelfareTablesUpdate,
  fees: UpdatedFeesNotice,
  cie: PaperIdentityNotice,
  levyRegister: LevyRegisterNotice,
} as const;

export function visibleServices(now: Date) {
  return SERVICE_NOTICE_META.filter(notice => isServiceNoticeCurrent(notice, now)).map(notice => ({ ...notice, Content: serviceContent[notice.key] }));
}

export function CivicServiceAgenda({ now = new Date() }: { now?: Date } = {}) {
  const today = romeDay(now);
  const nextOfficeDay = OFFICE_HOLIDAY_DAYS.find(({ date }) => date >= today);
  const visible = visibleServices(now)
    .map(service => {
      if (service.key === "offices" && nextOfficeDay) {
        const hours = nextOfficeDay.afternoon
          ? `${OFFICE_MORNING} e ${OFFICE_AFTERNOON}`
          : `${OFFICE_MORNING}, pomeriggio chiuso`;
        return { ...service, agendaDate: nextOfficeDay.date, action: `${nextOfficeDay.day} dicembre · ${hours}` };
      }
      if (service.key === "market") {
        // Keep the change visible through the cancelled customary day, but
        // never present the already-past replacement day as an upcoming date.
        return today <= MARKET_DAY
          ? { ...service, agendaDate: MARKET_DAY }
          : { ...service, agendaDate: null, action: "Sostituito il mercato del 6 gennaio" };
      }
      if (service.key === "schoolEnrollment") {
        const phase = schoolOnlinePhase(now);
        const action = phase === "before" ? "Apertura il 12 gennaio; online dalle 8:00" : phase === "open" ? "Online entro le 20:00; infanzia in segreteria" : "Online concluse; infanzia: verifica gli orari della scuola";
        return { ...service, agendaDate: service.end, action };
      }
      // No date stamp for editorial windows or the relative rental term.
      return { ...service, agendaDate: "withoutAgendaDate" in service ? null : service.end };
    })
    .sort((a, b) => (a.agendaDate ?? "9999").localeCompare(b.agendaDate ?? "9999"));
  if (!visible.length) return null;
  const dated = visible.filter(service => service.agendaDate !== null);
  const updates = visible.filter(service => service.agendaDate === null)
    .sort((a, b) => b.start.localeCompare(a.start));
  const links = (entries: typeof visible) => (
    <ul>
      {entries.map(({ key, title, action, agendaDate }) => (
        <li key={key}>
          <a href={`#${SERVICE_FRAGMENT_IDS[key]}`}>
            {agendaDate === null || key === "offices" || key === "salvatore" ? (
              <span className="service-agenda-hours">
                {agendaDate === null ? <Info aria-hidden="true" size={27} /> : <CalendarClock aria-hidden="true" size={27} />}
              </span>
            ) : (
              <CivicDateStamp value={agendaDate} tone="brand" compact />
            )}
            <span>
              <span className="service-agenda-name">{title}</span>
              <span className="service-agenda-action">{action}</span>
            </span>
            <ArrowDown size={16} aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
  return (
    <nav className="service-agenda" aria-labelledby="service-agenda-title">
      <h2 id="service-agenda-title" tabIndex={-1}>
        {dated.length ? "Date utili" : "Altri avvisi"}
      </h2>
      {dated.length > 0 && links(dated)}
      {updates.length > 0 && (
        <>
          {dated.length > 0 && <h3 className="mt-4 text-sm font-semibold">Aggiornamenti e altri avvisi</h3>}
          {links(updates)}
        </>
      )}
    </nav>
  );
}

export function CivicServiceNotices({ now = new Date() }: { now?: Date } = {}) {
  const visible = visibleServices(now);

  useEffect(() => {
    // Resolve cold shared links and same-page client-router search navigation.
    // Native anchors and Back retain their own scroll restoration.
    let frame = 0;
    function reveal() {
      window.cancelAnimationFrame(frame);
      const id = window.location.hash.slice(1);
      if (!isServiceFragment(id)) return;
      frame = window.requestAnimationFrame(() => {
        if (window.location.hash === `#${id}`) {
          document.getElementById(id)?.scrollIntoView?.({ block: "start" });
        }
      });
    }
    reveal();
    window.addEventListener("pushState", reveal);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("pushState", reveal);
    };
  }, []);

  if (!visible.length) return null;
  return (
    <div className="service-notices">
      <div className="service-nav">
        <p>Nel dettaglio</p>
        <a href="#service-agenda-title">
          <ArrowUp size={16} aria-hidden="true" /> Torna all’elenco
        </a>
      </div>
      <div className="service-list">
        {visible.map(({ key, Content }) => key === "schoolEnrollment" ? <SchoolEnrollmentNotice key={key} now={now} /> : key === "housing" ? <HousingRentUpdate key={key} now={now} /> : key === "welfare" ? <WelfareTablesUpdate key={key} now={now} /> : <Content key={key} />)}
      </div>
    </div>
  );
}
