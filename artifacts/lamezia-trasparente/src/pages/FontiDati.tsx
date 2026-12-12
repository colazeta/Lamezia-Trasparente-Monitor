import { useEffect, useState } from "react";
import { ArrowRight, ChevronDown, ExternalLink } from "lucide-react";
import { Link } from "wouter";
import { PageMeta } from "@/components/seo/PageMeta";
import { DATA_SOURCES } from "@/data/dataSources";
import { RegisterTools, useRegister } from "./SourceRegister";

const LINK_SCOPE_LABELS = {
  specifico: "Collegamento specifico",
  consultazione: "Portale di consultazione",
  fallback: "Fallback/documentazione",
  generico: "Collegamento generico",
} as const;

const DATA_TYPE_DESCRIPTIONS = [
  {
    label: "Dati ufficiali",
    text: "informazioni pubblicate da enti pubblici o piattaforme istituzionali, riportate con link alla fonte quando disponibile.",
  },
  {
    label: "Dati estratti",
    text: "campi ricavati da feed, file o testi ufficiali con regole documentate. Possono richiedere verifica sul documento originale.",
  },
  {
    label: "Dati arricchiti",
    text: "normalizzazioni, geocodifiche, categorie o collegamenti aggiunti per rendere i dati più leggibili e navigabili.",
  },
  {
    label: "Indicatori interpretativi",
    text: "misure di sintesi che aiutano a individuare ricorrenze, concentrazioni o documentazione mancante, senza attribuire responsabilità o intenzioni.",
  },
];

const types = Array.from(new Set(DATA_SOURCES.map((s) => s.dataType)));
const criteria = {
  lastKnownUpdate: "Ultimo aggiornamento noto",
  sourceLinkAvailability: "Link sorgente",
  identifierCoverage: "Identificativi chiave",
  attachmentAvailability: "Allegati o risorse",
  coverageLimits: "Limiti di copertura",
};
type Criterion = keyof typeof criteria;
type Quality = typeof import("@/data/dataQuality");

export function FontiDati() {
  const register = useRegister("tipo", types);
  const results = DATA_SOURCES.filter(
    (source) =>
      (!register.filter || register.filter === source.dataType) &&
      register.matches(
        source.name,
        source.description,
        source.dataType,
        source.linkLabel,
        source.href,
      ),
  );
  const [criterion, setCriterion] = useState<Criterion | "">("");
  const [quality, setQuality] = useState<Quality | null>(null);
  const [failed, setFailed] = useState(false);
  const compare = Boolean(criterion);

  // The quality matrix uses the PNRR snapshot. Browsing the directory requires neither.
  useEffect(() => {
    if (!compare || quality) return;
    let active = true;
    setFailed(false);
    import("@/data/dataQuality").then(
      (data) => {
        if (active) setQuality(data);
      },
      () => {
        if (active) setFailed(true);
      },
    );
    return () => {
      active = false;
    };
  }, [compare, quality]);

  return (
    <>
      <PageMeta
        title="Fonti dati pubbliche e stato dei dataset"
        description="Elenco delle fonti ufficiali, estratte, arricchite o da verificare usate dal portale civico, con indicazioni sulla qualità informativa dei dati."
        path="/fonti-dati"
      />
      <div className="civic-wrap src-register">
        <header className="src-heading">
          <div>
            <h1 className="civic-title" id="v0-section-title">
              Fonti e limiti dei dati
            </h1>
            <p className="civic-intro-text">
              Trova la fonte originale e verifica cosa copre, come si aggiorna e
              quali dati possono mancare.
            </p>
          </div>
          <Link href="/stato-monitoraggio">
            Stato del monitoraggio <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </header>

        <section aria-labelledby="elenco-fonti">
          <h2 id="elenco-fonti" className="sr-only">
            Elenco delle fonti monitorate
          </h2>
          <RegisterTools
            register={register}
            placeholder="Cerca ente o argomento"
            filterLabel="Tipo di dato"
            count={results.length}
            total={DATA_SOURCES.length}
            comparison={
              <select
                id="osservatorio-qualita"
                aria-label="Confronta le fonti per criterio"
                value={criterion}
                onChange={(event) =>
                  setCriterion(event.target.value as Criterion | "")
                }
              >
                <option value="">Confronta le fonti</option>
                {Object.entries(criteria).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            }
          >
            <option value="">Tutti i tipi di dato</option>
            {types.map((type) => (
              <option value={type} key={type}>
                {type}
              </option>
            ))}
          </RegisterTools>
          {criterion && (
            <div className="src-comparison">
              <div className="src-count">
                <h3>{criteria[criterion]}</h3>
                <button
                  type="button"
                  onClick={() => {
                    setCriterion("");
                    document
                      .getElementById("osservatorio-qualita")
                      ?.focus({ preventScroll: true });
                  }}
                >
                  Chiudi confronto
                </button>
              </div>
              {quality ? (
                <details>
                  <summary>
                    Come leggere il confronto{" "}
                    <ChevronDown size={17} aria-hidden="true" />
                  </summary>
                  <dl className="src-definition">
                    {quality.QUALITY_LEGEND.map((item) => (
                      <div key={item.label}>
                        <dt>{item.label}</dt>
                        <dd>{item.text}</dd>
                      </div>
                    ))}
                  </dl>
                  <p>
                    La matrice riguarda solo le basi già censite dal portale.
                    Non vengono stimate percentuali per i dati mancanti. Le
                    lacune richiedono una verifica sui documenti e non indicano
                    automaticamente irregolarità.
                  </p>
                  <Link href="/metodologia">
                    Metodo di lettura{" "}
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </details>
              ) : (
                <p role="status">
                  {failed
                    ? "Confronto non disponibile. Le schede delle fonti restano consultabili."
                    : "Caricamento dei dati di confronto…"}
                </p>
              )}
            </div>
          )}
          {results.map((source) => {
            const row =
              criterion &&
              quality?.DATA_QUALITY_MATRIX.find(
                (entry) => entry.sourceName === source.name,
              );
            const historical = source.href.startsWith(
              "https://albo.tinnvision.cloud/?ente=",
            );
            return (
              <article className="src-line" key={source.name}>
                <details>
                  <summary>
                    <h3>{source.name}</h3>
                    <span className="src-kind">{source.dataType}</span>
                    <ChevronDown size={18} aria-hidden="true" />
                  </summary>
                  <div className="src-body">
                    <p>{source.description}</p>
                    <dl className="src-definition">
                      <div>
                        <dt>{LINK_SCOPE_LABELS[source.linkScope]}</dt>
                        <dd>{source.linkNote}</dd>
                      </div>
                      <div>
                        <dt>Frequenza di aggiornamento</dt>
                        <dd>{source.updateFrequency}</dd>
                      </div>
                      <div>
                        <dt>Limiti principali</dt>
                        <dd>{source.limitations}</dd>
                      </div>
                    </dl>
                    {historical && (
                      <Link href="/stato-monitoraggio#albo-comune-rilevazione">
                        Consulta la rilevazione corrente dell’Albo{" "}
                        <ArrowRight size={17} aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                </details>
                <a
                  className="src-link"
                  href={source.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Apri ${historical ? "Tinnvision · storico" : "fonte"} · ${source.linkLabel} (nuova scheda)`}
                >
                  {historical ? "Apri Tinnvision · storico" : "Apri fonte"}
                  <ExternalLink size={16} aria-hidden="true" />
                </a>
                {criterion && quality && (
                  <p className="src-metric">
                    {row ? (
                      <>
                        {criterion === "sourceLinkAvailability" && (
                          <strong>{row.sourceTraceability} · </strong>
                        )}
                        {row[criterion]}
                      </>
                    ) : (
                      "Nessun dato documentato per questa fonte."
                    )}
                  </p>
                )}
              </article>
            );
          })}
        </section>

        <section className="src-section" aria-labelledby="tipi-dato">
          <h2 id="tipi-dato">Tipi di dato e stato informativo</h2>
          <dl className="src-definition">
            {DATA_TYPE_DESCRIPTIONS.map((item) => (
              <div key={item.label}>
                <dt>{item.label}</dt>
                <dd>{item.text}</dd>
              </div>
            ))}
          </dl>
          <p>
            Il registro è curato manualmente. Le fonti possono essere
            incomplete, non aggiornate o non ancora collegate. La mappatura dei
            singoli flussi, la registrazione automatica delle modifiche e le
            verifiche periodiche dei collegamenti sono parziali.
          </p>
        </section>
        <aside className="src-section">
          <h2>Uso prudente dei dati</h2>
          <p>
            Gli indicatori pubblici possono evidenziare concentrazione,
            ricorrenza, rotazione debole o documentazione mancante. Richiedono
            ulteriori verifiche. Non sono prova di illegalità, corruzione,
            favoritismo, collusione o infiltrazione criminale.
          </p>
          <div className="src-links">
            <Link href="/metodologia">
              Metodologia <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link href="/note-legali">
              Note legali e cautele interpretative{" "}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </aside>
      </div>
    </>
  );
}
