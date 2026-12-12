import { useEffect, useState } from "react";
import { ArrowUpRight, Check, ChevronDown, Copy } from "lucide-react";
import { Link } from "wouter";
import { bdncpUrlForCig } from "@/lib/bdncp";
import { usableCpv } from "@/lib/anacCigDetails";
import type { ContractReference } from "@/lib/contractIndex";
import { isDirect, type Journey } from "@/lib/contractJourney";
import { procurementHeading, procurementText } from "@/lib/procurementText";
import { formatDate, formatDateTime } from "./contractValues";
import "./ContractIdentifiers.css";

function Cig({ cig }: { cig: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");
  useEffect(() => {
    if (status !== "copied") return;
    const timer = window.setTimeout(() => setStatus("idle"), 3000);
    return () => window.clearTimeout(timer);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(cig);
      setStatus("copied");
    } catch {
      setStatus("manual");
    }
  }

  return (
    <div className="cig-copy">
      <abbr title="Codice identificativo di gara">CIG</abbr>
      <code>{cig}</code>
      <button
        type="button"
        aria-label="Copia CIG"
        title="Copia CIG"
        onClick={copy}
      >
        {status === "copied" ? (
          <Check size={17} aria-hidden="true" />
        ) : (
          <Copy size={16} aria-hidden="true" />
        )}
      </button>
      <span role="status">
        {status === "copied" && "Copiato"}
        {status === "manual" && "Seleziona il CIG e copialo."}
      </span>
    </div>
  );
}

function RegisterLink({
  value,
  label,
}: {
  value: string;
  label: "CPV" | "Gara";
}) {
  const hint =
    label === "Gara"
      ? "Cerca i lotti nel registro"
      : "Cerca altri contratti con questo CPV";
  return (
    <Link
      href={"/contratti?q=" + encodeURIComponent(value)}
      aria-label={label + " " + value + " · " + hint}
      title={hint}
    >
      {value}
    </Link>
  );
}

function Cpv({
  code,
  description,
}: {
  code: string;
  description?: string | null;
}) {
  return (
    <>
      <RegisterLink label="CPV" value={code} />
      {description && (
        <span>{procurementHeading(procurementText(description))}</span>
      )}
    </>
  );
}

export function ContractIdentifiers({
  cig,
  cup,
  source,
  journey,
}: {
  cig: string;
  cup?: string | null;
  source?: ContractReference | null;
  journey: Journey;
}) {
  const anac = bdncpUrlForCig(cig);
  const tenderId = source?.tenderId;
  const shortId =
    tenderId && /^\d{1,14}$/.test(tenderId) ? tenderId : undefined;
  const lotCount = source?.lotCount;
  const lots =
    lotCount != null && lotCount > 0
      ? lotCount + (lotCount === 1 ? " lotto" : " lotti")
      : null;
  const buyerUrl = source?.buyerUrl?.startsWith("https://")
    ? source.buyerUrl
    : undefined;
  const primary = usableCpv(source?.cpvCode);
  const framework =
    source?.frameworkCig && source.frameworkCig !== cig
      ? source.frameworkCig
      : undefined;
  const frameworkLink = bdncpUrlForCig(framework);
  // A CPV may be supplied with or without its check digit.
  const seen = new Set([primary?.slice(0, 8)]);
  const secondary = source?.secondaryCpvs?.filter(({ code }) => {
    if (!usableCpv(code) || seen.has(code.slice(0, 8))) return false;
    seen.add(code.slice(0, 8));
    return true;
  });
  const deadline = !isDirect(journey) && journey.deadline;
  const more =
    ((tenderId || lots) && !shortId) ||
    cup ||
    source?.cui ||
    frameworkLink ||
    buyerUrl ||
    secondary?.length ||
    source?.publication ||
    deadline ||
    source?.checkedAt;

  return (
    <section className="contract-identifiers" aria-label="Dati di gara">
      <div className="tender-line">
        <Cig key={cig} cig={cig} />
        {anac && (
          <a
            className="tender-anac"
            href={anac}
            target="_blank"
            rel="noopener noreferrer"
          >
            Scheda ANAC <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        )}
        {tenderId && !shortId && lotCount != null && lotCount > 1 && (
          <div className="tender-number">
            <Link href={"/contratti?q=" + encodeURIComponent(tenderId)}>
              Cerca i {lotCount} lotti della gara
            </Link>
          </div>
        )}
        {shortId && (
          <div className="tender-number">
            Gara <RegisterLink label="Gara" value={shortId} />
            {lots && <span> · {lots}</span>}
          </div>
        )}
      </div>
      <div className="tender-cpv">
        <abbr title="Vocabolario comune per gli appalti pubblici">
          CPV principale
        </abbr>
        {primary ? (
          <Cpv code={primary} description={source?.cpvDescription} />
        ) : (
          <span>Non disponibile</span>
        )}
      </div>
      {source?.delegated && (
        <p>
          Il Comune di Lamezia Terme ha delegato la gara a un’altra stazione
          appaltante.
        </p>
      )}
      {source?.discrepancies?.map((note) => (
        <p className="tender-difference" key={note}>
          {note}
        </p>
      ))}
      {more && (
        <details>
          <summary>
            Altri dati di gara <ChevronDown size={16} aria-hidden="true" />
          </summary>
          <dl>
            {tenderId && !shortId && (
              <div>
                <dt>Identificativo di gara</dt>
                <dd>
                  <RegisterLink label="Gara" value={tenderId} />
                </dd>
              </div>
            )}
            {!shortId && lots && (
              <div>
                <dt>Lotti della gara</dt>
                <dd>{lots}</dd>
              </div>
            )}
            {cup && (
              <div>
                <dt>CUP · Progetto</dt>
                <dd>
                  <code>{cup}</code>
                </dd>
              </div>
            )}
            {source?.cui && (
              <div>
                <dt>CUI · Intervento</dt>
                <dd>
                  <code>{source.cui}</code>
                </dd>
              </div>
            )}
            {frameworkLink && (
              <div>
                <dt>CIG dell’accordo quadro</dt>
                <dd>
                  <a
                    href={frameworkLink}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {framework} <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                </dd>
              </div>
            )}
            {source?.publication && (
              <div>
                <dt>Pubblicazione</dt>
                <dd>{formatDate(source.publication)}</dd>
              </div>
            )}
            {deadline && (
              <div>
                <dt>Termine per le offerte</dt>
                <dd>{formatDate(deadline)}</dd>
              </div>
            )}
            {buyerUrl && (
              <div>
                <dt>Portale della stazione appaltante</dt>
                <dd>
                  <a href={buyerUrl} target="_blank" rel="noopener noreferrer">
                    Atti di gara <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                </dd>
              </div>
            )}
            {!!secondary?.length && (
              <div className="tender-secondary">
                <dt>CPV secondari</dt>
                {secondary.map((item) => (
                  <dd key={item.code}>
                    <Cpv code={item.code} description={item.description} />
                  </dd>
                ))}
              </div>
            )}
          </dl>
          {source?.checkedAt && (
            <p>
              Dati ANAC acquisiti il{" "}
              {source.checkedAt.includes("T")
                ? formatDateTime(source.checkedAt)
                : formatDate(source.checkedAt)}
              .
            </p>
          )}
        </details>
      )}
    </section>
  );
}
