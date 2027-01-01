import { useEffect, useRef } from "react";
import { Link } from "wouter";
import { civicPublicationHrefForAmount } from "@/lib/attoImportoLink";
import { CivicDirectory } from "@/components/layout/CivicDirectory";
import { SourceLink } from "@/components/civic/SourceLink";
import {
  AMOUNT_KIND_LABELS,
  actTitle,
  attiConImportoRegistry,
} from "@/data/attiConImporto";
import "./attiConImporto.css";

const euro = new Intl.NumberFormat("it-IT", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
  useGrouping: "always",
});

const day = new Intl.DateTimeFormat("it-IT", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function formatDay(value: string) {
  return day.format(new Date(value));
}

export function AttiConImporto() {
  const { records, lastVerifiedAt, limits, source } = attiConImportoRegistry;
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    // The destination may be lazy-loaded after the fragment navigation.
    function openReading() {
      const target = document.getElementById(window.location.hash.slice(1));
      if (!target || target.parentElement !== list.current) return;
      target.focus({ preventScroll: true });
      target.scrollIntoView?.({ block: "start" });
    }
    openReading();
    window.addEventListener("hashchange", openReading);
    return () => window.removeEventListener("hashchange", openReading);
  }, []);

  return (
    <CivicDirectory
      section="Atti con importo"
      illustration="spesa"
      title="Atti con importo"
      description="Atti letti sul PDF originale, con importo e fonte. Elenco parziale."
      related={{ href: "/albo/", label: "Albo Pretorio" }}
    >
      <p className="atti-importo-stato">
        Parziale · Albo · {formatDay(lastVerifiedAt)}
      </p>
      <p className="atti-importo-limite">{limits}</p>
      <ol ref={list} className="atti-importo-elenco">
        {records.map((record) => {
          const civicHref = civicPublicationHrefForAmount(record);
          return (
            <li key={record.id} id={record.id} tabIndex={-1}>
              <h2>{actTitle(record)}</h2>
              <p>
                <time dateTime={record.date}>{formatDay(record.date)}</time>
                {" · "}
                {record.organ}
              </p>
              <p>{record.subject}</p>
              {record.amounts.length > 0 ? (
                <ul className="atti-importo-cifre">
                  {record.amounts.map((amount) => (
                    <li key={amount.kind + amount.valueEur + amount.covers}>
                      <strong>{euro.format(amount.valueEur)}</strong>
                      {" · "}
                      {AMOUNT_KIND_LABELS[amount.kind]}
                      <span>{amount.covers}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>L’atto non indica un importo.</p>
              )}
              {record.beneficiary ? (
                <p>Beneficiario: {record.beneficiary.name}</p>
              ) : null}
              <p>
                <SourceLink href={record.documentUrl}>
                  Scheda Albo {record.alboPublication}
                </SourceLink>
                {" · "}
                pubblicazione fino al {formatDay(record.publicationEnd)}
              </p>
              {civicHref ? (
                <p className="atti-importo-civic-return">
                  <Link className="atti-importo-civic-link" href={civicHref}>
                    Registro civico {record.alboPublication}
                  </Link>
                </p>
              ) : null}
              {record.followUpNotes.length > 0 ? (
                <ul className="atti-importo-note">
                  {record.followUpNotes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              ) : null}
            </li>
          );
        })}
      </ol>
      <details className="atti-importo-metodo">
        <summary>Fonti e metodo</summary>
        <p>
          Ogni scheda è stata letta sul PDF dell’
          <a href={source.albo}>Albo pretorio</a>. Delibo resta un indice di
          appoggio: <a href={source.delibo}>atti di Lamezia Terme</a>.
        </p>
        <p>
          Lo stato è parziale. Un importo autorizzato, impegnato o liquidato non
          prova il pagamento. I contribuenti IMU non sono nominati.
        </p>
        <p>Ultimo controllo: {formatDay(lastVerifiedAt)}.</p>
      </details>
    </CivicDirectory>
  );
}
