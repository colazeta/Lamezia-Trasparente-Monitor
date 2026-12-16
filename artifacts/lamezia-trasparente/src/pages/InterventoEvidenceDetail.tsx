import { useEffect, type ReactNode } from "react";
import { Link, useRoute, useSearchParams } from "wouter";
import { ArrowLeft, ArrowUp, ExternalLink } from "lucide-react";
import { PageMeta } from "@/components/seo/PageMeta";
import {
  EVIDENCE_AREA_LABELS,
  EVIDENCE_IMPLEMENTABILITY_LABELS,
  EVIDENCE_INTERVENTION_TYPE_LABELS,
  EVIDENCE_STRENGTH_LABELS,
  useEvidenceIntervention,
} from "@/lib/evidenceDirectory";
import { topicsForEvidence } from "@/lib/civicEvidence";
import "./evidence.css";

const sections = {
  intervento: "L’intervento",
  risultati: "Risultati osservati",
  limiti: "Limiti e cautele",
  valutazione: "Metodo di valutazione",
  lamezia: "Trasferibilità a Lamezia",
  strumenti: "Strumenti e costi",
  fonti: "Fonti e studi",
};
type SectionKey = keyof typeof sections;

function Section({ id, children }: { id: SectionKey; children: ReactNode }) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} tabIndex={-1}>
        {sections[id]}
      </h2>
      {children}
    </section>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function List({ values }: { values: readonly string[] }) {
  return (
    <ul>
      {values.map((entry, index) => (
        <li key={index}>{entry}</li>
      ))}
    </ul>
  );
}

function Source({ url, label }: { url: string; label: string }) {
  return (
    <a href={url} target="_blank" rel="noopener noreferrer">
      {label} <ExternalLink size={15} aria-hidden="true" />
    </a>
  );
}

export function InterventoEvidenceDetail() {
  const [, params] = useRoute("/interventi-locali/:id");
  const { item, loading, error } = useEvidenceIntervention(params?.id);
  const [query] = useSearchParams();
  const back =
    "/interventi-locali" + (query.size ? "?" + query.toString() : "");

  // A shared fragment may arrive before the full record is available.
  useEffect(() => {
    if (!item) return;
    const target = window.location.hash.slice(1);
    if (Object.hasOwn(sections, target) || target === "indice-intervento") {
      document.getElementById(target)?.scrollIntoView?.();
    }
  }, [item]);

  const returnLink = (
    <Link className="evidence-back" href={back}>
      <ArrowLeft size={17} aria-hidden="true" />
      Torna all’archivio
    </Link>
  );

  if (!item || item.evidenceStrength === "da_verificare") {
    const title = loading
      ? "Caricamento della scheda…"
      : error
        ? "Impossibile caricare la scheda"
        : "Scheda non disponibile";
    return (
      <div className="civic-wrap evidence-page">
        <PageMeta
          title={title}
          description="Archivio degli interventi locali valutati."
          path="/interventi-locali"
        />
        {returnLink}
        <h1 className="civic-title" aria-live="polite">
          {title}
        </h1>
        {error ? (
          <p className="civic-intro-text">
            Riprova tra poco o torna all’elenco per consultare le altre schede.
          </p>
        ) : (
          !loading && (
            <p className="civic-intro-text">
              La scheda non esiste oppure è ancora in verifica. In questo
              archivio pubblichiamo solo gli interventi con una valutazione
              documentata.
            </p>
          )
        )}
      </div>
    );
  }

  const relatedTopics = topicsForEvidence(item.primaryArea);
  return (
    <div className="civic-wrap evidence-page evidence-detail">
      <PageMeta
        title={item.title}
        description={`${item.authority}, ${item.territory} · Misura, valutazione empirica, risultati, limiti e trasferibilità potenziale.`}
        path={`/interventi-locali/${item.id}`}
      />
      {returnLink}
      <header>
        <p className="evidence-area">
          {EVIDENCE_AREA_LABELS[item.primaryArea]}
        </p>
        <h1 className="civic-title">{item.title}</h1>
        <p className="civic-intro-text">
          {item.territory} · {item.country}
        </p>
      </header>
      <div className="evidence-layout">
        <aside>
          <nav
            aria-label="Indice della scheda"
            id="indice-intervento"
            tabIndex={-1}
          >
            {Object.entries(sections).map(([id, label]) => (
              <a key={id} href={"#" + id}>
                {label}
              </a>
            ))}
          </nav>
          <p>Ultima verifica · {item.lastVerifiedAt}</p>
        </aside>

        <div className="evidence-article">
          <Section id="intervento">
            <p>{item.measure}</p>
            <dl>
              <Fact label="Ente responsabile">{item.authority}</Fact>
              <Fact label="Periodo di attuazione">
                {item.implementationYear}
              </Fact>
              <Fact label="Problema affrontato">{item.problem}</Fact>
              <Fact label="Meccanismo operativo">{item.mechanism}</Fact>
              <Fact label="Popolazione interessata">{item.population}</Fact>
            </dl>
          </Section>
          <Section id="risultati">
            <p className="evidence-effect">{item.effectSize}</p>
            <p>{item.results}</p>
          </Section>
          <Section id="limiti">
            <List values={item.limitations} />
            <h3>Effetti indesiderati o rischi</h3>
            <p>{item.unintendedEffects}</p>
          </Section>
          <Section id="valutazione">
            <dl>
              <Fact label="Forza dell’evidenza">
                {EVIDENCE_STRENGTH_LABELS[item.evidenceStrength]}
              </Fact>
              <Fact label="Disegno empirico">{item.evaluationMethod}</Fact>
              <Fact label="Comparatore">{item.comparator}</Fact>
              <Fact label="Esiti misurati">
                <List values={item.outcomes} />
              </Fact>
            </dl>
          </Section>
          <Section id="lamezia">
            <p className="evidence-limit">
              La forza dell’evidenza riguarda il disegno e la leggibilità della
              valutazione nel contesto osservato. Non misura automaticamente la
              replicabilità a Lamezia Terme e non sostituisce una diagnosi
              locale, una verifica giuridica o una valutazione ex ante.
            </p>
            <dl>
              <Fact label="Implementabilità">
                {EVIDENCE_IMPLEMENTABILITY_LABELS[item.implementability]}
              </Fact>
              <Fact label="Trasferibilità a un comune italiano">
                {item.transferabilityItaly}
              </Fact>
              <Fact label="Possibile adattamento a Lamezia">
                {item.lameziaAdaptation}
              </Fact>
              <Fact label="Capacità o dati necessari">
                <List values={item.capacityDataNeeds} />
              </Fact>
            </dl>
            {relatedTopics.length > 0 && (
              <nav aria-label="Temi collegati a Lamezia Terme">
                <h3>Lo stesso tema a Lamezia Terme</h3>
                <p>
                  Consulta gli atti e le proposte locali. Il collegamento
                  tematico non indica che il Comune abbia adottato o realizzato
                  l’intervento studiato.
                </p>
                <ul>
                  {relatedTopics.map(({ href, label }) => (
                    <li key={href}>
                      <Link href={href}>{label}</Link>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </Section>
          <Section id="strumenti">
            <dl>
              <Fact label="Scala territoriale">{item.territorialScale}</Fact>
              <Fact label="Stato">{item.interventionStatus}</Fact>
              <Fact label="Tipo di intervento">
                {item.interventionTypes
                  .map((value) => EVIDENCE_INTERVENTION_TYPE_LABELS[value])
                  .join(" · ")}
              </Fact>
              <Fact label="Strumenti">
                <List values={item.tools} />
              </Fact>
              <Fact label="Costi e requisiti">{item.costsRequirements}</Fact>
            </dl>
          </Section>
          <Section id="fonti">
            <h3>Fonte primaria</h3>
            <Source {...item.primarySource} />
            <h3>Studi di valutazione</h3>
            <ul className="evidence-sources">
              {item.evaluationStudies.map((study) => (
                <li key={study.url}>
                  <Source {...study} />
                  <p>{study.citation}</p>
                  {study.doi && <p>DOI {study.doi}</p>}
                </li>
              ))}
            </ul>
          </Section>
          <div className="evidence-controls">
            {returnLink}
            <a href="#indice-intervento">
              Indice <ArrowUp size={15} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
