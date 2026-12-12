import { ArrowUpRight } from "lucide-react";
import { CivicDateStamp, civilDayKey } from "@/components/civic/CivicDateStamp";
import {
  decisionLabel,
  type Journey,
  type MunicipalReference,
} from "@/lib/contractJourney";
import { JCITYGOV_ALBO_OFFICIAL_URL } from "@/lib/jcitygovAlboSnapshot";
import { withPublicBasePath } from "@/lib/publicBasePath";
import { formatDate, formatEuro } from "./contractValues";
import "./municipalRecord.css";

function Publication({ act }: { act: MunicipalReference }) {
  const listing = act.provider === "jcitygov";
  const href = listing
    ? JCITYGOV_ALBO_OFFICIAL_URL
    : act.url?.startsWith("/data/public/albo/documents/")
      ? withPublicBasePath(act.url as `/${string}`)
      : null;
  const today = civilDayKey(new Date().toISOString());
  const expired = today && act.expires && act.expires < today;
  const action = listing
    ? expired
      ? "Apri l’Albo"
      : "Cerca nell’Albo"
    : "Apri l’atto (PDF)";
  return (
    <div className="municipal-publication">
      {act.date && (
        <div>
          <span className="sr-only">Data dell’atto</span>
          <CivicDateStamp value={act.date} compact />
        </div>
      )}
      <div>
        <h3>{act.label}</h3>
        <p>
          Pubblicazione <strong>{act.number}</strong>
          {listing && act.published && act.expires && (
            <>
              {" "}
              · dal {formatDate(act.published, "short")} al{" "}
              {formatDate(act.expires, "short")}
            </>
          )}
        </p>
        {listing && (
          <p>
            {expired
              ? "Periodo di pubblicazione concluso. L’atto potrebbe non essere più visibile nell’elenco."
              : "Nell’elenco del Comune cerca il numero di pubblicazione."}
          </p>
        )}
        {!href && <p>Documento non disponibile in archivio.</p>}
      </div>
      {href && (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={action + " · Pubblicazione " + act.number}
        >
          {action} <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      )}
    </div>
  );
}

export function MunicipalRecord({
  journey,
  anac,
  tender,
  supplier,
}: {
  journey: Journey;
  anac: string | null;
  tender?: number | null;
  supplier?: string;
}) {
  const [latest, ...others] = journey.acts ?? [];
  if (!latest) return null;
  const method =
    journey.localMethod !== latest.label ? journey.localMethod : undefined;
  const hasLot = tender != null && tender > 0;
  return (
    <section className="municipal-record" aria-labelledby="municipal-heading">
      <h2 id="municipal-heading">
        Albo pretorio ·{" "}
        {latest.date ? "Ultimo atto collegato" : "Atto collegato"}
      </h2>
      <Publication act={latest} />
      {others.length > 0 && (
        <details>
          <summary>
            {others.length === 1
              ? "Un altro atto dell’Albo"
              : `Altri atti dell’Albo (${others.length})`}
          </summary>
          {others.map((act) => (
            <Publication key={act.provider + act.number} act={act} />
          ))}
        </details>
      )}
      {(method || supplier) && (
        <p className="municipal-info">
          {[method, supplier && "Operatore · " + supplier]
            .filter(Boolean)
            .join(" · ")}
        </p>
      )}
      <div className="municipal-comparison">
        <div>
          <h3>Confronto con ANAC</h3>
          {journey.outcome && <span>{decisionLabel(journey)}</span>}
          {hasLot && (
            <span>
              Valore del lotto <strong>{formatEuro(tender)}</strong>
            </span>
          )}
          {journey.awardAmount != null && (
            <span>
              Aggiudicazione <strong>{formatEuro(journey.awardAmount)}</strong>
            </span>
          )}
          {anac && (
            <a href={anac} target="_blank" rel="noopener noreferrer">
              Scheda ANAC <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          )}
        </div>
        {(hasLot || journey.awardAmount != null) && (
          <p>
            Gli importi del lotto e dell’aggiudicazione non attestano un
            pagamento.
          </p>
        )}
        {journey.anacTitle || journey.method ? (
          <details>
            <summary>Dettagli della procedura ANAC</summary>
            {journey.anacTitle && <p>{journey.anacTitle}</p>}
            {journey.method && <p>{journey.method}</p>}
          </details>
        ) : (
          !journey.events.some((event) => event.source.startsWith("ANAC")) && (
            <p>
              Tra i dati ANAC raccolti non abbiamo trovato riscontri per questo
              CIG.
            </p>
          )
        )}
      </div>
    </section>
  );
}
