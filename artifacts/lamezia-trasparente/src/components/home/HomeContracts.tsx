import { useState } from "react";
import { ArrowRight, ChevronRight, Scale } from "lucide-react";
import { Link } from "wouter";
import { ListSkeleton } from "@/components/layout/LoadingSkeleton";
import { configuredApiBaseUrl } from "@/lib/apiBaseUrl";
import { useContractIndex } from "@/lib/useContractIndex";
import { formatDate } from "@/pages/contracts/contractValues";

// Centesimi allineati anche quando il valore è un numero intero.
const euro = new Intl.NumberFormat("it-IT", {
  style: "currency",
  currency: "EUR",
  useGrouping: "always",
});

export function HomeContracts() {
  const [settled, setSettled] = useState(false);
  const news = useContractIndex("news", () => setSettled(true));
  if (!settled && !news)
    return <ListSkeleton label="Carico i contratti…" rows={3} />;
  if (!news?.latest.length)
    return <p role="status">Contratti recenti non disponibili.</p>;
  return (
    <section className="spesa-recent" aria-labelledby="latest-contracts">
      <div className="spesa-head">
        <h2 id="latest-contracts">Contratti recenti</h2>
        {!configuredApiBaseUrl && (
          <Link href="/contratti?vista=gara">
            <Scale aria-hidden size={16} /> Con o senza gara
          </Link>
        )}
      </div>
      <ul>
        {news.latest.map((row) => (
          <li key={row.cig}>
            <Link
              href={
                configuredApiBaseUrl
                  ? `/contratti?q=${encodeURIComponent(row.cig)}`
                  : `/contratti/${row.id}`
              }
            >
              <span className="spesa-detail">
                <time dateTime={row.day}>{formatDate(row.day, "short")}</time>
                <strong>{row.title}</strong>
                <small>
                  {row.categoryLabel}
                  {row.categoryLabel && row.stageLabel && <span aria-hidden> · </span>}
                  {row.stageLabel}
                </small>
              </span>
              {row.awardAmount != null && row.awardAmount > 0 ? (
                <span className="spesa-value">
                  Aggiudicazione <b>{euro.format(row.awardAmount)}</b>
                </span>
              ) : row.tender != null && row.tender > 0 ? (
                <span className="spesa-value">
                  Valore del lotto <b>{euro.format(row.tender)}</b>
                </span>
              ) : null}
              <span className={row.stageLabel ? "sr-only" : "spesa-cig"}>
                CIG {row.cig}
              </span>
              <ChevronRight aria-hidden size={16} />
            </Link>
          </li>
        ))}
      </ul>
      <Link href="/contratti">
        Tutti i contratti{configuredApiBaseUrl ? "" : ` (${news.count})`}
        <ArrowRight aria-hidden size={17} />
      </Link>
    </section>
  );
}
