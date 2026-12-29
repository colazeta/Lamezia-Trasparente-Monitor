import { useState } from "react";
import { Link } from "wouter";
import {
  ArrowLeft,
  ArrowUpRight,
  CircleDashed,
  FileCheck2,
  Link2,
  Search,
} from "lucide-react";
import { CivicDateStamp } from "@/components/civic/CivicDateStamp";
import { PageMeta } from "@/components/seo/PageMeta";
import { bdncpUrlForCig } from "@/lib/bdncp";
import {
  comparableAmount,
  supplierSnapshot,
  type SupplierAward,
  type groupSuppliers,
} from "@/lib/incarichiRicorrenze";
import {
  archivioWhiteList,
  perimetroFornitore,
  portaliFornitore,
  riscontriFornitore,
  type RiscontroFornitore,
} from "@/lib/fornitoriRiscontri";
import { withPublicBasePath } from "@/lib/publicBasePath";
import { supplierPath } from "@/lib/supplierPath";

type Supplier = ReturnType<typeof groupSuppliers>[number];

export { supplierPath };

const euro = new Intl.NumberFormat("it-IT", {
  style: "currency", useGrouping: "always",
  currency: "EUR",
});
const day = (value: string) => value.split("-").reverse().join("/");
const external = { target: "_blank", rel: "noopener noreferrer" };

function SupplierLinks({ supplier }: { supplier?: Supplier }) {
  const [copied, setCopied] = useState(false);
  const [fallback, setFallback] = useState("");
  async function copyLink() {
    if (!supplier) return;
    const url = new URL(
      withPublicBasePath(supplierPath(supplier.id)),
      window.location.origin,
    ).href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setFallback("");
    } catch {
      setFallback(url);
      setCopied(false);
    }
  }
  return (
    <div className="supplier-actions">
      <Link href="/incarichimetro?vista=fornitori">
        <ArrowLeft size={17} aria-hidden />
        Torna ai fornitori
      </Link>
      {supplier && (
        <button type="button" onClick={copyLink}>
          <Link2 size={17} aria-hidden />
          <span aria-live="polite">
            {copied ? "Link copiato" : "Copia link"}
          </span>
        </button>
      )}
      {fallback && (
        <input
          readOnly
          aria-label="Link alla scheda da copiare"
          value={fallback}
          onFocus={(e) => e.currentTarget.select()}
        />
      )}
    </div>
  );
}

function CheckLine({
  title,
  children,
  status,
  found = false,
}: {
  title: string;
  children: React.ReactNode;
  status: string;
  found?: boolean;
}) {
  const Icon = found ? FileCheck2 : CircleDashed;
  return (
    <li>
      <div className="supplier-check-line">
        <Icon aria-hidden size={19} />
        <h3>{title}</h3>
        <span>{status}</span>
      </div>
      <div className="supplier-check-info">{children}</div>
    </li>
  );
}

function RegistryCheck({
  kind,
  hits,
}: {
  kind: "whitelist" | "agcm";
  hits: RiscontroFornitore[];
}) {
  const isList = kind === "whitelist";
  return (
    <CheckLine
      title={isList ? "White list prefettizia" : "Rating di legalità AGCM"}
      found={hits.length > 0}
      status={hits.length ? "Riscontro documentale" : "Da verificare"}
    >
      {hits.map((hit, index) => (
        <div className="supplier-hit" key={index}>
          <strong>{hit.label}</strong>
          {hit.date && (
            <small>
              {isList ? "Edizione" : "Decisione"} del {day(hit.date)}
            </small>
          )}
          {hit.expires && <small>Scadenza indicata · {day(hit.expires)}</small>}
          {hit.note && <p>{hit.note}</p>}
          <a href={hit.url} {...external}>
            {hit.source} <ArrowUpRight size={15} aria-hidden />
          </a>
          <small>Consultazione del {day(hit.checkedAt)}</small>
        </div>
      ))}
      {isList && hits.length > 0 && (
        <p>
          Riscontro d’archivio. Conferma la posizione attuale con la prefettura.
        </p>
      )}
      <details className="work-fold">
        <summary>Copertura della ricerca</summary>
        <p>{perimetroFornitore[kind]}</p>
        {isList && (
          <a {...external} href={archivioWhiteList}>
            Archivio storico delle white list{" "}
            <ArrowUpRight aria-hidden size={15} />
          </a>
        )}
      </details>
      <a href={portaliFornitore[kind]} {...external}>
        {isList ? "Consulta le white list" : "Consulta l’elenco AGCM"}{" "}
        <ArrowUpRight aria-hidden size={15} />
      </a>
    </CheckLine>
  );
}

function SupplierChecks({ supplier }: { supplier: Supplier }) {
  const checks = riscontriFornitore(supplier.id);
  const aliases = [...new Set(supplier.rows.map((r) => r.name))].filter(
    (name) => name !== supplier.name,
  );
  return (
    <section aria-labelledby="inc-checks" className="supplier-checks">
      <h2 id="inc-checks">Verifiche sul fornitore</h2>
      <p>
        Le fonti hanno date e coperture diverse. Un dato mancante non indica
        irregolarità.
      </p>
      <ul>
        <CheckLine
          title="Identità nelle gare"
          found
          status="Identificativo ANAC"
        >
          <p>
            {supplier.rows.length > 1
              ? "Stesso codice fiscale nei dati ANAC per i CIG elencati."
              : "Operatore identificato dal codice fiscale nei dati ANAC."}{" "}
            Consultazione del {day(supplierSnapshot.checkedAt)}.
          </p>
          {aliases.length > 0 && (
            <p>Altre denominazioni nei dati ANAC · {aliases.join(" · ")}</p>
          )}
          <a href="#inc-gare">Controlla i CIG</a>
        </CheckLine>
        <RegistryCheck kind="whitelist" hits={checks.whitelist} />
        <RegistryCheck kind="agcm" hits={checks.agcm} />
      </ul>
      <details className="work-fold supplier-manual">
        <summary>
          <Search size={16} aria-hidden />
          Altre verifiche manuali
        </summary>
        <p>
          Confronta l’identificativo dell’impresa con quello della gara. Il nome
          da solo può essere ambiguo.
        </p>
        <dl>
          <div>
            <dt>
              <a {...external} href="https://www.registroimprese.it/">
                Registro Imprese <ArrowUpRight size={15} aria-hidden />
              </a>
            </dt>
            <dd>
              Confronta la denominazione, la sede e l’attività. Alcuni documenti
              possono essere a pagamento.
            </dd>
          </div>
          <div>
            <dt>
              <a
                {...external}
                href="https://servizi.anticorruzione.it/RicercaAttestazioniWebApp/"
              >
                Attestazioni SOA · ANAC <ArrowUpRight size={15} aria-hidden />
              </a>
            </dt>
            <dd>
              Per i lavori, se pertinente, verifica categoria, classifica e data
              dell’attestazione.
            </dd>
          </div>
          <div>
            <dt>
              <a
                {...external}
                href="https://services.accredia.it/ppsearch/accredia_companymask_remote.jsp?ID_LINK=1739"
              >
                Certificazioni · Accredia <ArrowUpRight size={15} aria-hidden />
              </a>
            </dt>
            <dd>
              Controlla ambito, stato e sede delle eventuali certificazioni dei
              sistemi di gestione.
            </dd>
          </div>
        </dl>
      </details>
    </section>
  );
}

function SupplierHistory({ supplier }: { supplier: Supplier }) {
  const counts = new Map<string, number>();
  for (const row of supplier.rows) {
    const year = row.date?.slice(0, 4) || "Senza data";
    counts.set(year, (counts.get(year) ?? 0) + 1);
  }
  const max = Math.max(...counts.values());
  const joint = supplier.rows.filter((r) => !r.solo).length;
  return (
    <aside aria-labelledby="inc-history" className="supplier-years">
      <h2 id="inc-history">CIG per anno</h2>
      <p>Per data di aggiudicazione, negli anni presenti nel registro.</p>
      <dl>
        {Array.from(counts, ([year, count]) => (
          <div key={year}>
            <dt>{year}</dt>
            <dd>
              <span className="inc-track" aria-hidden="true">
                <span style={{ width: (100 * count) / max + "%" }} />
              </span>
              <strong>{count}</strong>
            </dd>
          </div>
        ))}
      </dl>
      <p>
        {joint > 0 && <>{joint} CIG con più soggetti o ruoli. </>}Una gara può
        includere più CIG. Nel totale delle gare la contiamo una volta.
      </p>
      <details className="work-fold">
        <summary>Come leggere gli importi</summary>
        <p>
          Consideriamo le aggiudicazioni con un solo operatore, un solo CIG
          censito per gara e importo positivo. Le somme escludono le quote non
          attribuibili. I pagamenti effettivi possono essere diversi.
        </p>
      </details>
    </aside>
  );
}

function AwardEvidence({ row }: { row: SupplierAward }) {
  const archive = supplierSnapshot.archives[row.archive];
  const bdncp = bdncpUrlForCig(row.cig);
  const amount = comparableAmount(row);
  return (
    <article className="work-entry">
      {row.date ? (
        <CivicDateStamp value={row.date} compact />
      ) : (
        <small>Senza data</small>
      )}
      <div>
        <div className="work-label">
          CIG {row.cig} {row.cpv && " · CPV " + row.cpv}
        </div>
        <h4>
          <Link href={"/contratti/" + row.contractId}>
            {row.title} <ArrowUpRight aria-hidden="true" size={18} />
          </Link>
        </h4>
        {row.category && (
          <p className="supplier-category">
            {row.category.toLocaleLowerCase("it")}
          </p>
        )}
        <p>
          {row.name} ·{" "}
          {row.role === "OPERATORE ECONOMICO MONOSOGGETTIVO"
            ? "Operatore singolo"
            : row.role}
        </p>
        <p>
          {amount !== null ? (
            <strong>{euro.format(amount)} aggiudicati</strong>
          ) : row.cancelled ? (
            "Codice annullato in ANAC · importo escluso dal totale"
          ) : !row.solo ? (
            "Più soggetti o ruoli · quota individuale esclusa dal totale"
          ) : row.lotCount > 1 ? (
            "Gara con più CIG · importo escluso dal totale"
          ) : (
            "Importo non disponibile"
          )}
        </p>
        <div className="work-links">
          {bdncp && (
            <a href={bdncp} target="_blank" rel="noopener noreferrer">
              Scheda ANAC <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          )}
          <a href={archive.url} title={archive.member}>
            Aggiudicatari ZIP · record {row.row}
          </a>
        </div>
      </div>
    </article>
  );
}

function SupplierTenders({ rows }: { rows: SupplierAward[] }) {
  const tenders = new Map<string, SupplierAward[]>();
  for (const row of rows) {
    const entries = tenders.get(row.tenderId) ?? [];
    entries.push(row);
    tenders.set(row.tenderId, entries);
  }
  return (
    <section className="inc-evidence" aria-labelledby="inc-gare">
      <h2 id="inc-gare">Gare e contratti</h2>
      <p>
        Seleziona un contratto per seguire le sue fasi e leggere gli atti
        disponibili.
      </p>
      {Array.from(tenders, ([tenderId, entries]) => (
        <div key={tenderId} className="supplier-tender">
          <h3>
            Gara {tenderId} <span>· {entries.length} CIG</span>
          </h3>
          {entries.map((row) => (
            <AwardEvidence row={row} key={row.cig} />
          ))}
        </div>
      ))}
      <p>
        Fonte · ANAC, Aggiudicatari. Le righe sono numerate a partire da 1 dopo
        l’intestazione del CSV.{" "}
        <a href={supplierSnapshot.licenceUrl} {...external}>
          Rielaborazione CC BY-SA 4.0 <ArrowUpRight size={15} aria-hidden />
        </a>
      </p>
    </section>
  );
}

export function SchedaFornitore({ supplier }: { supplier?: Supplier }) {
  if (!supplier)
    return (
      <section>
        <PageMeta
          title="Scheda fornitore non disponibile"
          description="Consulta i fornitori del registro dei contratti comunali."
          path={withPublicBasePath("/incarichimetro")}
        />
        <SupplierLinks />
        <h1 className="civic-title" id="inc-profile-title" tabIndex={-1}>
          Scheda non disponibile
        </h1>
        <p>
          Questa chiave non corrisponde a un fornitore nel registro
          consultabile. Verifica il link o torna all’elenco.
        </p>
      </section>
    );
  return (
    <div className="supplier-profile">
      <PageMeta
        title={supplier.name + " · Fornitori"}
        description={
          "Gare di " +
          supplier.name +
          " nel registro di Lamezia Terme e riscontri nelle fonti pubbliche."
        }
        path={withPublicBasePath(supplierPath(supplier.id))}
      />
      <SupplierLinks supplier={supplier} />
      <header>
        <p>Scheda fornitore · Comune di Lamezia Terme</p>
        <h1 className="civic-title" id="inc-profile-title" tabIndex={-1}>
          {supplier.name}
        </h1>
        <dl className="inc-stats">
          <div>
            <dt>Gare distinte</dt>
            <dd>{supplier.tenders}</dd>
          </div>
          <div>
            <dt>CIG</dt>
            <dd>{supplier.rows.length}</dd>
          </div>
          <div>
            <dt>Importo aggiudicato</dt>
            <dd>
              {supplier.amount === null
                ? "Non disponibile"
                : euro.format(supplier.amount)}
              <small>
                {supplier.priced === 0
                  ? "Nessun importo attribuibile"
                  : "Su " +
                    supplier.priced +
                    " di " +
                    supplier.tenders +
                    (supplier.tenders === 1 ? " gara" : " gare")}
              </small>
            </dd>
          </div>
        </dl>
      </header>
      <div className="supplier-overview">
        <SupplierChecks supplier={supplier} />
        <SupplierHistory supplier={supplier} />
      </div>
      <SupplierTenders rows={supplier.rows} />
    </div>
  );
}
