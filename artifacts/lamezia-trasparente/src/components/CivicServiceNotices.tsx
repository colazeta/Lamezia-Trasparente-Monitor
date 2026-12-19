import { useEffect } from "react";
import { ArrowDown, ArrowUp, CalendarClock, ExternalLink } from "lucide-react";
import { CivicDateStamp } from "@/components/civic/CivicDateStamp";

const CHECKED_DATE = "2026-12-06";
const DEADLINE_DATE = "2026-12-16";
const MUNICIPAL_NOTICE = "https://comune.lamezia-terme.cz.it/it/news/115184/carta-dedicata-a-te-2026-2027";
const INPS_NOTICE = "https://www.inps.it/it/it/inps-comunica/notizie/dettaglio-news-page.news.2026.12.date-e-scadenze-per-adi-auu-e-carta-dedicata-a-te-a-dicembre-2026.html";
const VOUCHER_NOTICE_DATE = "2026-12-07";
const VOUCHER_DEADLINE_DATE = "2027-01-29";
const VOUCHER_NOTICE = "https://comune.lamezia-terme.cz.it/it/news/2094924";
const VOUCHER_FORM = "https://comune.lamezia-terme.cz.it/s3/3458/allegati/servizi-sociali/allegato-a-modello-di-domanda.pdf";
const IMU_CHECKED_DATE = "2026-12-13";
const IMU_DEADLINE_DATE = "2026-12-16";
const IMU_RATES = "https://lamezia-terme-api.municipiumapp.it/s3/3458/allegati/tributi/id-prospetto-imu.pdf";
const SALVATORE_CHECKED_DATE = "2026-12-13";
const SALVATORE_END_DATE = "2026-12-16";
const SALVATORE_NOTICE = "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/292588?p_p_state=pop_up";
const TRENTO_NOTICE = "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/292573?p_p_state=pop_up";
const ROTTAMAZIONE_CHECKED_DATE = "2026-12-09";
const ROTTAMAZIONE_DEADLINE_DATE = "2026-12-15";
const ROTTAMAZIONE_NOTICE = "https://comune.lamezia-terme.cz.it/it/news/2053720";
const ROTTAMAZIONE_ADER = "https://www.agenziaentrateriscossione.gov.it/link-esterni/Rottamazione-quinquies-enti-territoriali";
const HOLIDAY_CHECKED_DATE = "2026-12-09";
const HOLIDAY_DEADLINE_DATE = "2027-01-31";
const HOLIDAY_NOTICE = "https://comune.lamezia-terme.cz.it/it/news/2089337";
const MUNICIPAL_EVENTS = "https://comune.lamezia-terme.cz.it/it/eventi";
const OFFICE_NOTICE_DATE = "2026-12-10";
const OFFICE_NOTICE_END = "2026-12-31";
const OFFICE_MORNING = "07:30–13:30";
const OFFICE_AFTERNOON = "14:00–17:00";
const OFFICE_HOLIDAY_DAYS = [
  { date: "2026-12-23", day: 23, afternoon: true },
  { date: "2026-12-24", day: 24, afternoon: false },
  { date: "2026-12-30", day: 30, afternoon: true },
  { date: OFFICE_NOTICE_END, day: 31, afternoon: false },
] as const;
const OFFICE_NOTICE = "https://www.comune.lamezia-terme.cz.it/it/news/modifica-temporanea-per-festivita-natalizie-orari-uffici-comunali?type=1";
const AEP_CHECKED_DATE = "2026-12-11";
const AEP_DEADLINE_DATE = "2026-12-25";
const AEP_NOTICE = "https://comune.lamezia-terme.cz.it/it/news/contributi-per-gli-eventi-occorsi-negli-anni-2023-e-2024-a-favore-delle-attivita-economiche-e-produttive";
const AEP_FORMS = "https://www.regione.calabria.it/wp-content/uploads/2026/11/modulistica-AEP.zip";
const AEP_REGION = "https://www.regione.calabria.it/o-c-d-p-c-n-1219-del-18-settembre-2026-disposizioni-operative-a-definire-le-modalita-di-applicazione-delle-procedure-contenute-nellordinanza-del-capo-del-dipartimento-della-protez/";
const HOUSING_UPDATE_DATE = "2026-12-15";
// Editorial visibility only: the Comune does not announce a deadline here.
const HOUSING_FEATURE_END = "2027-01-31";
const HOUSING_NOTICE = "https://www.comune.lamezia-terme.cz.it/it/news/avviso-pubblico-una-casa-per-tutti-2097235?type=3";
const SERVICE_FRAGMENT_IDS = {
  housing: "una-casa-per-tutti",
  card: "civic-service-notice",
  voucher: "voucher-trasporto-scolastico",
  tax: "rottamazione-quinquies",
  imu: "saldo-imu-2026",
  salvatore: "viabilita-via-ss-salvatore",
  holiday: "natale-insieme-proposte",
  offices: "orari-uffici-natale-2026",
  aep: "contributi-attivita-ottobre-2024",
} as const;
const allowedServiceFragments = new Set<string>(Object.values(SERVICE_FRAGMENT_IDS));

const localDay = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Rome",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const sourceClass =
  "inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

function CartaDedicataNotice() {
  return (
    <section aria-labelledby="civic-service-notice" className="albo-notice">
      <p className="eyebrow text-primary">Avviso di servizio · sito del Comune</p>
      <h2 id={SERVICE_FRAGMENT_IDS.card} className="mt-2 text-lg font-bold text-foreground">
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

function SchoolTransportVoucherNotice() {
  return (
    <section
      id={SERVICE_FRAGMENT_IDS.voucher}
      aria-labelledby="voucher-trasporto-scolastico-title"
      className="albo-notice"
    >
      <p className="eyebrow text-primary">Avviso di servizio · sito del Comune</p>
      <h2 id="voucher-trasporto-scolastico-title" className="mt-2 text-lg font-bold text-foreground">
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
    <section id={SERVICE_FRAGMENT_IDS.imu} aria-labelledby="saldo-imu-2026-title" className="albo-notice">
      <p className="eyebrow text-primary">Scadenza tributaria</p>
      <h2 id="saldo-imu-2026-title" className="mt-2 text-lg font-bold text-foreground">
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
    <section id={SERVICE_FRAGMENT_IDS.salvatore} aria-labelledby="viabilita-via-ss-salvatore-title" className="albo-notice">
      <p className="eyebrow text-primary">Viabilità temporanea · ordinanza comunale</p>
      <h2 id="viabilita-via-ss-salvatore-title" className="mt-2 text-lg font-bold text-foreground">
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
      className="albo-notice"
    >
      <p className="eyebrow text-primary">Avviso di servizio · sito del Comune</p>
      <h2 id="rottamazione-quinquies-title" className="mt-2 text-lg font-bold text-foreground">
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
      className="albo-notice"
    >
      <p className="eyebrow text-primary">Avviso di servizio · sito del Comune</p>
      <h2 id="natale-insieme-proposte-title" className="mt-2 text-lg font-bold text-foreground">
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
      className="albo-notice"
    >
      <p className="eyebrow text-primary">Avviso di servizio · sito del Comune</p>
      <h2 id="orari-uffici-natale-2026-title" className="mt-2 text-lg font-bold text-foreground">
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
      className="albo-notice"
    >
      <p className="eyebrow text-primary">Avviso di servizio · Comune e Regione</p>
      <h2 id="contributi-attivita-ottobre-2024-title" className="mt-2 text-lg font-bold text-foreground">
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
function HousingRentUpdate() {
  return (
    <section id={SERVICE_FRAGMENT_IDS.housing} aria-labelledby="housing-rent-title" className="albo-notice">
      <p className="eyebrow text-primary">Aggiornamento del Comune · <time dateTime={HOUSING_UPDATE_DATE}>15 dicembre 2026</time></p>
      <h2 id="housing-rent-title" className="mt-2 text-lg font-bold text-foreground">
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
    </section>
  );
}

const services = [
  {
    key: "tax",
    start: ROTTAMAZIONE_CHECKED_DATE,
    end: ROTTAMAZIONE_DEADLINE_DATE,
    title: "Rottamazione quinquies",
    action: "Termine per la domanda",
    Content: RottamazioneNotice,
  },
  {
    key: "imu",
    start: IMU_CHECKED_DATE,
    end: IMU_DEADLINE_DATE,
    title: "Saldo IMU 2026",
    action: "Versamento, se dovuto",
    Content: ImuBalanceNotice,
  },
  {
    key: "salvatore",
    start: SALVATORE_CHECKED_DATE,
    end: SALVATORE_END_DATE,
    title: "Via SS. Salvatore e via Trento",
    action: "Divieti il 15 e 16 dicembre",
    Content: StreetTrafficNotice,
  },
  {
    key: "card",
    start: CHECKED_DATE,
    end: DEADLINE_DATE,
    title: "Carta Dedicata a te",
    action: "Primo acquisto",
    Content: CartaDedicataNotice,
  },
  {
    key: "aep",
    start: AEP_CHECKED_DATE,
    end: AEP_DEADLINE_DATE,
    title: "Danni alle attività economiche",
    action: "Domanda per chi ha già inviato il C1",
    Content: BusinessDamageContributionNotice,
  },
  {
    key: "voucher",
    start: VOUCHER_NOTICE_DATE,
    end: VOUCHER_DEADLINE_DATE,
    title: "Voucher trasporto scolastico",
    action: "Termine per la domanda, salvo proroghe",
    Content: SchoolTransportVoucherNotice,
  },
  {
    key: "holiday",
    start: HOLIDAY_CHECKED_DATE,
    end: HOLIDAY_DEADLINE_DATE,
    title: "Natale Insieme",
    action: "Invio delle proposte via PEC",
    Content: HolidayProposalsNotice,
  },
  {
    key: "offices",
    start: OFFICE_NOTICE_DATE,
    end: OFFICE_NOTICE_END,
    title: "Orari degli uffici comunali",
    action: "23, 24, 30 e 31 dicembre 2026",
    Content: HolidayOfficeHoursNotice,
  },
  {
    key: "housing",
    start: HOUSING_UPDATE_DATE,
    end: HOUSING_FEATURE_END,
    title: "Una Casa per Tutti",
    action: "Contributo affitto: prime mensilità liquidate",
    Content: HousingRentUpdate,
  },
] as const;

function visibleServices(now: Date) {
  const today = localDay.format(now);
  return services.filter(({ start, end }) => start <= today && today <= end);
}

export function CivicServiceAgenda({
  now = new Date(),
  compact = false,
}: { now?: Date; compact?: boolean } = {}) {
  const today = localDay.format(now);
  const nextOfficeDay = OFFICE_HOLIDAY_DAYS.find(({ date }) => date >= today);
  const visible = visibleServices(now)
    .map(service => {
      if (service.key === "offices" && nextOfficeDay) {
        const hours = nextOfficeDay.afternoon
          ? `${OFFICE_MORNING} e ${OFFICE_AFTERNOON}`
          : `${OFFICE_MORNING}, pomeriggio chiuso`;
        return { ...service, agendaDate: nextOfficeDay.date, action: `${nextOfficeDay.day} dicembre · ${hours}` };
      }
      // A housing update has no public deadline; the end date is editorial only.
      return { ...service, agendaDate: service.key === "housing" ? null : service.end };
    })
    .sort((a, b) => (a.agendaDate ?? "9999").localeCompare(b.agendaDate ?? "9999"));
  if (!visible.length) return null;
  function entries(items: typeof visible) {
    return (
      <ul>
        {items.map(({ key, title, action, end }) => (
          <li key={key}>
            <a href={`#${SERVICE_FRAGMENT_IDS[key]}`}>
              {key === "offices" || key === "salvatore" || key === "housing" ? (
                <span className="albo-agenda-hours">
                  <CalendarClock aria-hidden="true" size={27} />
                </span>
              ) : (
                <CivicDateStamp value={end} tone="brand" compact />
              )}
              <span>
                <span className="albo-agenda-name">{title}</span>
                <span className="albo-agenda-action">{action}</span>
              </span>
              <ArrowDown size={16} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <nav className="albo-agenda" aria-labelledby="albo-agenda-title">
      <h2 id="albo-agenda-title" tabIndex={-1}>
        Scadenze e avvisi di servizio
      </h2>
      {compact && visible.length > 1 ? (
        <>
          {entries(visible.slice(0, 1))}
          <details className="albo-context">
            <summary>Tutti gli avvisi ({visible.length})</summary>
            {entries(visible.slice(1))}
          </details>
        </>
      ) : (
        entries(visible)
      )}
    </nav>
  );
}

export function CivicServiceNotices({ now = new Date() }: { now?: Date } = {}) {
  const visible = visibleServices(now);

  useEffect(() => {
    // A cold /albo link can resolve its fragment before this lazy route mounts.
    // Only reapply service fragments whose dated card is actually present.
    const id = window.location.hash.slice(1);
    if (!allowedServiceFragments.has(id)) return;
    const frame = window.requestAnimationFrame(() => {
      if (window.location.hash === `#${id}`) {
        document.getElementById(id)?.scrollIntoView({ block: "start" });
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  if (!visible.length) return null;
  return (
    <div className="albo-notices">
      <div className="albo-notice-nav">
        <p>Avvisi di servizio</p>
        <a href="#albo-agenda-title">
          <ArrowUp size={16} aria-hidden="true" /> Torna alle date
        </a>
      </div>
      <div className="albo-notices-list">
        {visible.map(({ key, Content }) => <Content key={key} />)}
      </div>
    </div>
  );
}
