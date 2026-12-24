import { ArrowRight, ChevronRight, Scale } from "lucide-react";
import { Link } from "wouter";
import { RollingAmount } from "@/components/home/motion/reveal";
import { configuredApiBaseUrl } from "@/lib/apiBaseUrl";
import { useContractIndex } from "@/lib/useContractIndex";
import { formatDate, formatEuro } from "@/pages/contracts/contractValues";

export function HomeContracts() {
  const news = useContractIndex("news");
  if (!news?.latest.length) return null;
  return (
    <section className="home-contracts" aria-labelledby="latest-contracts">
      <div className="home-contracts-head">
        <h2 id="latest-contracts">Contratti recenti</h2>
        {!configuredApiBaseUrl && (
          <Link href="/contratti?vista=gara">
            <Scale aria-hidden="true" size={18} /> Con o senza gara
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
              <span className="home-contract-meta">
                <time dateTime={row.day}>{formatDate(row.day, "short")}</time>
                {row.categoryLabel && <span>{row.categoryLabel}</span>}
              </span>
              <strong>{row.title}</strong>
              <small>
                {row.stageLabel && <span>{row.stageLabel}</span>}
                {row.awardAmount != null && row.awardAmount > 0 ? (
                  <span>
                    Aggiudicazione{" "}
                    <RollingAmount>{formatEuro(row.awardAmount)}</RollingAmount>
                  </span>
                ) : row.tender != null && row.tender > 0 ? (
                  <span>
                    Valore del lotto{" "}
                    <RollingAmount>{formatEuro(row.tender)}</RollingAmount>
                  </span>
                ) : null}
                <span className={row.stageLabel ? "sr-only" : undefined}>
                  CIG {row.cig}
                </span>
              </small>
              <ChevronRight aria-hidden="true" size={18} />
            </Link>
          </li>
        ))}
      </ul>
      <Link
        href="/contratti"
        className="inline-flex min-h-11 items-center gap-2 font-semibold text-primary hover:underline"
      >
        Tutti i contratti{configuredApiBaseUrl ? "" : ` (${news.count})`}{" "}
        <ArrowRight aria-hidden="true" size={17} />
      </Link>
    </section>
  );
}
