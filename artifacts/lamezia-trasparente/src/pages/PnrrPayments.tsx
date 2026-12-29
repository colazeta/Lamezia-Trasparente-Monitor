import { Link } from "wouter";
import { describeProject } from "@/lib/pnrrTopics";
import type { PnrrViewProject } from "@/data/lameziaPnrr";
import { useState } from "react";
import { ArrowDown, ChevronDown, ExternalLink } from "lucide-react";
import {
  paymentData,
  paymentSummary,
  type PaymentProject,
  type PaymentRecord,
} from "@/lib/pnrrPayments";
import { PartTitle } from "./pnrrPart";

const euro = new Intl.NumberFormat("it-IT", {
  style: "currency", useGrouping: "always",
  currency: "EUR",
});
const pct = new Intl.NumberFormat("it-IT", {
  style: "percent",
  maximumFractionDigits: 1,
});
const format = (n: number | null) =>
  n == null ? "Dato assente" : euro.format(n);
const municipality = "Comune di Lamezia Terme";
const region = "Regione Calabria";
export const paymentPeriod = new Intl.DateTimeFormat("it-IT", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
}).format(new Date(paymentData.referenceDate));

function PaymentSources() {
  return (
    <details className="funds-origin">
      <summary>
        Fonte e copertura <ChevronDown size={15} aria-hidden />
      </summary>
      <p>
        Pagamenti e finanziamenti della sola quota PNRR sui medesimi progetti,
        per soggetto attuatore. Importi cumulati, compresi eventuali anticipi.
        La quota PNRR è soggetta a verifica. Le liquidazioni comunali non si
        sommano ai pagamenti.
      </p>
      <p>
        Confronto per CUP, codice locale e submisura.{" "}
        {paymentData.projects.length} schede nazionali nell’estratto. Un dato
        assente resta escluso dal calcolo.
      </p>
      <p>
        Italia Domani, dati ReGiS nella copia di DataCivicLab. Il periodo dei
        pagamenti viene dalla nota tecnica, perché manca nelle singole righe.
        Verifica del {paymentData.checkedAt.split("-").reverse().join("/")}.
      </p>
      <div>
        {[
          [paymentData.sourceUrl, "Italia Domani"],
          [paymentData.mirrorUrl, "Copia consultata"],
          [paymentData.notesUrl, "Nota tecnica"],
        ].map(([href, name]) => (
          <a key={href} href={href} target="_blank" rel="noopener noreferrer">
            {name}
            <ExternalLink size={14} aria-hidden />
          </a>
        ))}
      </div>
    </details>
  );
}
function Gauge({ share }: { share: number | null }) {
  if (share == null) return null;
  return (
    <div className="funds-scale">
      <strong>{pct.format(share)}</strong>
      <div aria-hidden="true">
        <i style={{ width: Math.min(100, Math.max(0, share * 100)) + "%" }} />
      </div>
    </div>
  );
}
export function PaymentSummary({
  projects,
  index,
  onSelect,
  regional,
}: {
  regional?: boolean;
  projects: PaymentProject[];
  index: Map<string, PaymentRecord>;
  onSelect: (authority: string) => void;
}) {
  const [authority, setAuthority] = useState(regional ? region : municipality);
  const data = paymentSummary(projects, index, authority);
  return (
    <section className="funds-balance" aria-labelledby="pnrr-payment-title">
      <div className="funds-top">
        <h2 id="pnrr-payment-title">Pagamenti PNRR</h2>
        <span>{paymentPeriod}</span>
      </div>
      <div
        className="funds-switch civic-switch"
        role="group"
        aria-label="Soggetto attuatore dei pagamenti"
      >
        {[
          [municipality, "Comune"],
          [region, "Regione"],
        ].map(([id, name]) => (
          <button
            type="button"
            key={id}
            aria-pressed={id === authority}
            onClick={() => setAuthority(id)}
          >
            {name}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        <strong className="funds-amount">{format(data.paid)}</strong>
        {data.funded != null && (
          <p>
            su {format(data.funded)} finanziati per{" "}
            {data.count === 1 ? "1 progetto" : data.count + " progetti"}
          </p>
        )}
        <Gauge share={data.share} />
        <p className="funds-caption">
          ReGiS tramite DataCivicLab ·{" "}
          {authority === region
            ? "Intero progetto regionale, senza riparto locale."
            : "Solo progetti con pagamenti registrati."}{" "}
          Possibili anticipi.
        </p>
      </div>
      <div className="funds-links">
        {data.count > 0 && (
          <button
            type="button"
            onClick={() =>
              onSelect(authority === municipality ? "comune" : "regione")
            }
          >
            Vedi{" "}
            {data.count === 1 ? "il progetto" : "i " + data.count + " progetti"}
            <ArrowDown size={15} aria-hidden />
          </button>
        )}
        <PaymentSources />
      </div>
    </section>
  );
}

export function ProjectPayment({
  row,
  amount,
}: {
  row: PaymentRecord;
  amount: number | null | undefined;
}) {
  const differs =
    amount != null &&
    Math.round(amount * 100) !== Math.round(row.fundedTotal * 100);
  return (
    <section
      className="funds-project"
      aria-label="Finanziamenti e pagamenti ReGiS"
    >
      <div className="funds-top">
        <PartTitle>Pagamenti · {row.implementer}</PartTitle>
        <span>{paymentPeriod}</span>
      </div>
      <table>
        <thead>
          <tr>
            <th scope="col">Risorse</th>
            <th scope="col">Finanziati</th>
            <th scope="col">Pagati</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Totale</th>
            <td>{format(row.fundedTotal)}</td>
            <td>{format(row.paidTotal)}</td>
          </tr>
          <tr>
            <th scope="row">di cui PNRR</th>
            <td>{format(row.fundedPnrr)}</td>
            <td>{format(row.paidPnrr)}</td>
          </tr>
        </tbody>
      </table>
      {row.paidPnrr != null && row.fundedPnrr > 0 && (
        <Gauge share={row.paidPnrr / row.fundedPnrr} />
      )}
      {differs && (
        <p className="funds-diff">
          La scheda comunale indica {format(amount)}. Il totale ReGiS è diverso.
          Le due fonti restano separate.
        </p>
      )}
      {row.paidPnrr == null && (
        <p>Pagamento non disponibile in questa edizione.</p>
      )}
      {row.implementer === region && (
        <p>Intero progetto regionale, senza riparto locale.</p>
      )}
      <p className="funds-caption">
        Quota PNRR · ReGiS tramite DataCivicLab · Codice locale {row.clp} ·{" "}
        {row.submeasure}
      </p>
      <PaymentSources />
    </section>
  );
}

export function PaymentList({
  projects,
  index,
}: {
  projects: PnrrViewProject[];
  index: Map<string, PaymentRecord>;
}) {
  const rows = projects.flatMap((project) => {
    const record = index.get(project.key);
    return record ? [{ record, project }] : [];
  });
  return (
    <section
      className="funds-table"
      aria-label="Pagamenti registrati per progetto"
    >
      <div className="funds-top">
        <h3>Quota PNRR · {paymentPeriod}</h3>
        <PaymentSources />
      </div>
      <p className="funds-caption">
        Pagamenti cumulati, anticipi compresi. Importi soggetti a verifica. Per la
        Regione manca il riparto locale.
      </p>
      {rows.length ? (
        <ul>
          {rows.map(({ project, record }) => (
            <li key={project.key}>
              <div>
                <small>
                  {record.implementer} · {project.cup}
                </small>
                <Link href={"/pnrr/" + project.cup}>
                  <strong>{describeProject(project).name}</strong>
                  <ExternalLink size={16} aria-hidden />
                </Link>
              </div>
              <div className="funds-figures">
                <span>
                  Finanziati <b>{format(record.fundedPnrr)}</b>
                </span>
                <span>
                  Pagati <b>{format(record.paidPnrr)}</b>
                </span>
              </div>
              {record.paidPnrr != null && record.fundedPnrr > 0 && (
                <Gauge share={record.paidPnrr / record.fundedPnrr} />
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-5">Nessun abbinamento per i filtri selezionati.</p>
      )}
    </section>
  );
}
