import { ExternalLink } from "lucide-react";
import { isCurrent } from "@/lib/scadenze";
import { useNow } from "@/lib/useNow";

// Avviso pubblico definitivo (artt. 1.3, 1.4, 2, 4, 5.2 e 6), non il precedente schema.
const BANDO = {
  validity: { from: "2026-12-04", until: "2027-01-18", untilAt: "2027-01-18T13:00:00+01:00" },
  source: "https://calabriaeuropa.regione.calabria.it/bando/sostegno-agli-enti-del-terzo-settore-per-la-prosecuzione-e-il-consolidamento-della-gestione-di-beni-immobili-confiscati-alla-criminalita-organizzata-destinati-a-finalita-sociali/",
  notice: "https://calabriaeuropa.regione.calabria.it/wp-content/uploads/2026/12/Avviso-Pubblico.pdf",
} as const;

export function BandoRiuso() {
  const now = useNow(Date.parse(BANDO.validity.untilAt));
  if (!isCurrent(BANDO.validity, now)) return null;
  const sourceClass = "inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";
  return (
    <section aria-labelledby="bc-bando-ets-title" className="rounded-2xl border border-border bg-card p-4 sm:p-5">
      <p className="eyebrow text-primary">Regione Calabria · Avviso del 3 dicembre 2026</p>
      <h2 id="bc-bando-ets-title">Sostegno regionale al riuso sociale</h2>
      <p className="text-sm font-semibold">
        Domande via PEC entro <time dateTime={BANDO.validity.untilAt}>18 gennaio 2027, ore 13:00</time> (ora italiana).
      </p>
      <dl className="mt-3 grid gap-2 sm:grid-cols-3 text-sm">
        <div><dt className="text-muted-foreground">Dotazione regionale</dt><dd className="font-semibold">1,5 milioni di euro</dd></div>
        <div><dt className="text-muted-foreground">Massimo per progetto</dt><dd className="font-semibold">150.000 euro</dd></div>
        <div><dt className="text-muted-foreground">Durata</dt><dd className="font-semibold">24 mesi</dd></div>
      </dl>
      <div className="mt-3 space-y-2 text-sm text-muted-foreground">
        <p>Per singoli enti del Terzo Settore iscritti al RUNTS o alla sezione imprese sociali del Registro delle Imprese.</p>
        <p>Sede legale o operativa in Calabria. Immobile confiscato e trasferito a un ente territoriale.</p>
        <p>Titolo di affidamento valido, stipulato da almeno 5 anni.</p>
        <p>Si sostengono servizi sociali, culturali ed educativi già attivi; il bando non finanzia lavori edilizi.</p>
        <p>Esclusi gli enti già finanziati dall’Azione 4.h.2. Non è verificata l’ammissibilità dei gestori lametini.</p>
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4">
        <a className={sourceClass} href={BANDO.source}>Bando e modulistica <ExternalLink size={16} aria-hidden="true" /></a>
        <a className={sourceClass} href={BANDO.notice}>Avviso ufficiale (PDF) <ExternalLink size={16} aria-hidden="true" /></a>
      </div>
    </section>
  );
}
