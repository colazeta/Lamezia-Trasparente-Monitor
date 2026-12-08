import { ExternalLink } from "lucide-react";

const CHECKED_DATE = "2026-12-06";
const DEADLINE_DATE = "2026-12-16";
const MUNICIPAL_NOTICE = "https://comune.lamezia-terme.cz.it/it/news/115184/carta-dedicata-a-te-2026-2027";
const INPS_NOTICE = "https://www.inps.it/it/it/inps-comunica/notizie/dettaglio-news-page.news.2026.12.date-e-scadenze-per-adi-auu-e-carta-dedicata-a-te-a-dicembre-2026.html";
const VOUCHER_NOTICE_DATE = "2026-12-07";
const VOUCHER_DEADLINE_DATE = "2027-01-29";
const VOUCHER_NOTICE = "https://comune.lamezia-terme.cz.it/it/news/2094924";
const VOUCHER_FORM = "https://comune.lamezia-terme.cz.it/s3/3458/allegati/servizi-sociali/allegato-a-modello-di-domanda.pdf";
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
    <section aria-labelledby="civic-service-notice" className="mt-6 rounded-xl border border-border bg-background p-4 md:p-5">
      <p className="eyebrow text-primary">Avviso di servizio · sito del Comune</p>
      <h2 id="civic-service-notice" className="mt-2 text-lg font-bold text-foreground">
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
      id="voucher-trasporto-scolastico"
      aria-labelledby="voucher-trasporto-scolastico-title"
      className="mt-6 scroll-mt-24 rounded-xl border border-border bg-background p-4 md:p-5"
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
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        Massimi di 800, 550 o 300 euro secondo l’ISEE. Senza ISEE si applica il massimo di 300 euro.
        Gli importi possono diminuire in base alle risorse disponibili; sono previsti importi
        inferiori per ulteriori figli ammessi nello stesso nucleo.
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

export function CivicServiceNotices({ now = new Date() }: { now?: Date } = {}) {
  const today = localDay.format(now);
  return (
    <>
      {today >= CHECKED_DATE && today <= DEADLINE_DATE && <CartaDedicataNotice />}
      {today >= VOUCHER_NOTICE_DATE && today <= VOUCHER_DEADLINE_DATE && <SchoolTransportVoucherNotice />}
    </>
  );
}
