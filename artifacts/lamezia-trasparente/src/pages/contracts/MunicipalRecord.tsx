import { ArrowUpRight } from "lucide-react";
import { Link } from "wouter";
import { CivicDateStamp, civilDayKey } from "@/components/civic/CivicDateStamp";
import type { Journey, MunicipalReference } from "@/lib/contractJourney";
import type { ContractProcess } from "@/lib/contractProcess";
import type { ContractReference } from "@/lib/contractIndex";
import { companyName } from "@/lib/companyName";
import { supplierPath } from "@/lib/supplierPath";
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

export function ContractSpendingSummary({
  process,
  tender,
  supplier,
  source,
  tenderAward,
}: {
  process: ContractProcess;
  tender?: number | null;
  supplier?: string;
  source?: ContractReference | null;
  tenderAward?: Journey["tenderAward"];
}) {
  const suppliers = source?.suppliers;
  const hasLot = tender != null && tender > 0;
  const award = process.awardAmount;
  return (
    <section
      className="contract-spending"
      aria-label="Spesa e ultimo passaggio"
    >
      <div className="contract-spending-lead">
        <div>
          <dl className="contract-amounts">
            <div>
              <dt>Aggiudicazione</dt>
              <dd>
                {award != null ? (
                  <strong>{formatEuro(award)}</strong>
                ) : source?.cancelled ? (
                  "Codice annullato"
                ) : process.stage === "interrotta" ? (
                  "Non aggiudicata"
                ) : (
                  "Importo non disponibile"
                )}
              </dd>
            </div>
            <div>
              <dt>Valore del lotto</dt>
              <dd>
                {hasLot ? (
                  <strong>{formatEuro(tender)}</strong>
                ) : (
                  "Non disponibile"
                )}
              </dd>
            </div>
          </dl>
          {(hasLot || award != null) && (
            <p>
              {tenderAward && (
                <>
                  ANAC registra {formatEuro(tenderAward.total)} per tutti i{" "}
                  {tenderAward.lots} lotti: qui c’è la parte di questo.{" "}
                </>
              )}
              Gli importi indicati non attestano un pagamento.
            </p>
          )}
        </div>
        <div className="contract-last-step">
          <CivicDateStamp value={process.lastDay} compact />
          <div>
            <h2>Ultimo passaggio documentato</h2>
            <p>{process.lastLabel}</p>
            {process.stageLabel !== process.lastLabel && (
              <span>
                {process.stage !== "altro" &&
                  process.stage !== "interrotta" &&
                  "Fase · "}
                {process.stageLabel}
              </span>
            )}
          </div>
        </div>
      </div>
      <dl className="contract-parties">
        {process.method && (
          <div>
            <dt>Procedura</dt>
            <dd>{process.method}</dd>
          </div>
        )}
        <div>
          <dt>{suppliers && suppliers.length > 1 ? "Imprese" : "Operatore"}</dt>
          {suppliers ? (
            suppliers.map(({ key, name, role }) => (
              <dd key={key}>
                <Link href={supplierPath(key)}>{companyName(name)}</Link>
                {role && role !== "consorzio" && ` (${role})`}
              </dd>
            ))
          ) : (
            <dd>
              {supplier || "Non indicato"}
              {!supplier && award != null && (
                <small>
                  Il nome non è nell’estratto usato qui. Verifica nella scheda
                  ANAC.
                </small>
              )}
            </dd>
          )}
        </div>
      </dl>
    </section>
  );
}

export function MunicipalRecord({
  journey,
  source,
  description,
}: {
  journey: Journey;
  source?: ContractReference | null;
  description?: string;
}) {
  const nationalMethod = source?.procedure || journey.method;
  const hasNationalData =
    source?.source === "ANAC" ||
    source?.source === "Albo e ANAC" ||
    source?.checkedAt ||
    journey.anacTitle ||
    nationalMethod ||
    journey.outcome ||
    journey.events.some((event) => event.source.startsWith("ANAC"));
  return (
    <section className="municipal-record" aria-labelledby="municipal-heading">
      <h2 id="municipal-heading">Documenti e riferimenti</h2>
      {description && description !== journey.anacTitle && <p>{description}</p>}
      {journey.acts?.map((act) => (
        <Publication key={act.provider + act.number} act={act} />
      ))}
      {journey.localMethod && (
        <p>Procedura indicata negli atti comunali · {journey.localMethod}</p>
      )}
      {journey.anacTitle && <p>Oggetto in ANAC · {journey.anacTitle}</p>}
      {nationalMethod && <p>Procedura in ANAC · {nationalMethod}</p>}
      {journey.outcome && <p>{journey.buyerOutcome ? "Esito sul portale di gara" : "Esito in ANAC"} · {journey.outcome}</p>}
      {!hasNationalData && (
        <p>
          Tra i dati ANAC raccolti non abbiamo trovato riscontri per questo CIG.
        </p>
      )}
    </section>
  );
}
