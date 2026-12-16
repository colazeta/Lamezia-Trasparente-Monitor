import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  ArrowRight,
  ChevronDown,
  Copy,
  ListChecks,
  LockKeyhole,
} from "lucide-react";
import { Link, useSearch } from "wouter";
import { richiestaPresidio } from "@/lib/presidi/richieste";
import { CivicDateStamp, civilDayKey } from "@/components/civic/CivicDateStamp";
import { PageMeta } from "@/components/seo/PageMeta";
import "./accessoCivico.css";
import {
  calculateFoiaCivicMeterMetrics,
  calculateIndicativeDeadline,
  foiaDeadlineFilterLabels,
  foiaRegisterStatuses,
  foiaRequestTypeLabels,
  foiaSourceModuleLabels,
  formatFoiaDate,
  matchesFoiaDeadlineFilter,
  seedFoiaRegisterEntries,
  type FoiaDeadlineFilter,
  type FoiaLinkedContext,
  type FoiaRegisterEntry,
  type FoiaRegisterStatus,
  type FoiaRequestType,
  type FoiaSourceModule,
} from "@/lib/accessoCivicoRegister";

const DEFAULT_ENTE = "Comune di Lamezia Terme";
const DEFAULT_OFFICE = "Responsabile della trasparenza / Ufficio competente";
function todayInItaly() {
  const timestamp = new Date().toISOString();
  return civilDayKey(timestamp) ?? timestamp.slice(0, 10);
}

type RequestKind = FoiaRequestType;
type ProblemCategoryId =
  | "atto"
  | "contratto"
  | "cig-cup"
  | "liquidazione"
  | "pnrr"
  | "verbale"
  | "incompleto";

type GeneratorState = {
  presidio?: string;
  requestKind: RequestKind;
  category: ProblemCategoryId;
  requesterName: string;
  documentTarget: string;
  dateReference: string;
  recipientOffice: string;
  contact: string;
  details: string;
};

type Template = {
  id: RequestKind;
  title: string;
  description: string;
};

type ProblemCategory = {
  id: ProblemCategoryId;
  label: string;
  shortLabel: string;
  hint: string;
  suggestedKind: RequestKind;
  subjectPrefix: string;
  bodyPrompt: string;
  sourceModule: FoiaSourceModule;
  linkedKind: FoiaLinkedContext["kind"];
};

const templates: Template[] = [
  {
    id: "semplice",
    title: "Accesso civico semplice",
    description:
      "Per chiedere la pubblicazione di documenti, dati o informazioni soggetti a obbligo di pubblicazione.",
  },
  {
    id: "generalizzato",
    title: "Accesso civico generalizzato",
    description:
      "Per chiedere dati o documenti detenuti dall'amministrazione, ulteriori rispetto a quelli pubblicati.",
  },
  {
    id: "integrazione",
    title: "Integrazione o chiarimento",
    description:
      "Per segnalare in modo prudente un documento pubblicato in modo incompleto o non accessibile.",
  },
];

const problemCategories: ProblemCategory[] = [
  {
    id: "atto",
    shortLabel: "Atto amministrativo",
    label: "Non trovo un atto",
    hint: "Delibera, determina, ordinanza o altro atto amministrativo non rintracciato nella sezione consultata.",
    suggestedKind: "generalizzato",
    subjectPrefix: "documento o atto non rintracciato",
    bodyPrompt:
      "il documento/atto indicato, o le informazioni essenziali per rintracciarlo, non risultano disponibili nella sezione consultata",
    sourceModule: "atti",
    linkedKind: "atto",
  },
  {
    id: "contratto",
    shortLabel: "Contratto o convenzione",
    label: "Non trovo un contratto/convenzione",
    hint: "Contratti, convenzioni, accordi, allegati o informazioni di contesto.",
    suggestedKind: "generalizzato",
    subjectPrefix: "contratto o convenzione non rintracciati",
    bodyPrompt:
      "il contratto, la convenzione o gli allegati indicati non risultano rintracciati nella sezione consultata",
    sourceModule: "contratti",
    linkedKind: "documento",
  },
  {
    id: "cig-cup",
    shortLabel: "Codice CIG o CUP",
    label: "Non trovo un CIG/CUP",
    hint: "Codici identificativi di gara o progetto da verificare su atti, affidamenti o interventi.",
    suggestedKind: "generalizzato",
    subjectPrefix: "CIG/CUP o riferimenti di progetto non rintracciati",
    bodyPrompt:
      "il CIG, il CUP o gli ulteriori riferimenti necessari a identificare la procedura/progetto non risultano disponibili nella sezione consultata",
    sourceModule: "cig-cup",
    linkedKind: "criticita",
  },
  {
    id: "liquidazione",
    shortLabel: "Liquidazione",
    label: "Non trovo una liquidazione",
    hint: "Mandato, determina di liquidazione, beneficiario, importo o causale.",
    suggestedKind: "generalizzato",
    subjectPrefix: "liquidazione non rintracciata",
    bodyPrompt:
      "la liquidazione o i relativi dati essenziali non risultano rintracciati nella sezione consultata",
    sourceModule: "liquidazioni",
    linkedKind: "documento",
  },
  {
    id: "pnrr",
    shortLabel: "Stato di un progetto PNRR",
    label: "Non trovo lo stato di un progetto PNRR",
    hint: "Avanzamento, milestone, importi, cronoprogramma o documentazione collegata a un progetto PNRR.",
    suggestedKind: "generalizzato",
    subjectPrefix: "stato di avanzamento progetto PNRR",
    bodyPrompt:
      "lo stato di avanzamento o la documentazione essenziale del progetto PNRR indicato non risultano disponibili nella sezione consultata",
    sourceModule: "pnrr",
    linkedKind: "progetto",
  },
  {
    id: "verbale",
    shortLabel: "Verbale di seduta",
    label: "Non trovo un verbale/resoconto di seduta",
    hint: "Verbali, resoconti, registrazioni o allegati relativi a sedute di organi collegiali.",
    suggestedKind: "generalizzato",
    subjectPrefix: "verbale o resoconto di seduta non rintracciato",
    bodyPrompt:
      "il verbale, il resoconto o gli allegati della seduta indicata non risultano rintracciati nella sezione consultata",
    sourceModule: "organi",
    linkedKind: "documento",
  },
  {
    id: "incompleto",
    shortLabel: "Documento incompleto",
    label: "Documento pubblicato in modo incompleto o non accessibile",
    hint: "Documento con allegati mancanti, file non leggibile, scansione incompleta o link non funzionante.",
    suggestedKind: "integrazione",
    subjectPrefix:
      "richiesta di integrazione/chiarimento su documento incompleto o non accessibile",
    bodyPrompt:
      "il documento indicato risulta non pienamente consultabile o presenta informazioni/allegati che sembrano incompleti nella sezione consultata",
    sourceModule: "pubblicazioni",
    linkedKind: "documento",
  },
];

const initialGenerator: GeneratorState = {
  requestKind: "generalizzato",
  category: "atto",
  requesterName: "",
  documentTarget: "",
  dateReference: "",
  recipientOffice: DEFAULT_OFFICE,
  contact: "",
  details: "",
};

function getCategory(id: ProblemCategoryId) {
  return (
    problemCategories.find((category) => category.id === id) ??
    problemCategories[0]
  );
}

function buildSubject(form: GeneratorState) {
  const category = getCategory(form.category);
  const item =
    form.documentTarget.trim() || "[documento/atto/progetto da indicare]";

  if (form.presidio) {
    return `${foiaRequestTypeLabels[form.requestKind]} — ${item}`;
  }
  if (form.requestKind === "semplice") {
    return `Richiesta di accesso civico semplice: ${category.subjectPrefix} — ${item}`;
  }

  if (form.requestKind === "integrazione") {
    return `Richiesta di integrazione/chiarimento: ${category.subjectPrefix} — ${item}`;
  }

  return `Richiesta di accesso civico generalizzato: ${category.subjectPrefix} — ${item}`;
}

function buildRequestText(form: GeneratorState) {
  const category = getCategory(form.category);
  const requester =
    form.requesterName.trim() || "[nome e cognome del/della richiedente]";
  const recipient = form.recipientOffice.trim() || DEFAULT_OFFICE;
  const item =
    form.documentTarget.trim() || "[documento/atto/progetto da indicare]";
  const dateReference =
    form.dateReference.trim() || "[data, periodo o estremi noti]";
  const contact =
    form.contact.trim() || "[recapito email/PEC o altro contatto]";
  const details =
    form.details.trim() ||
    "[aggiungere eventuali riferimenti utili: sezione consultata, URL, numero atto, CIG/CUP, ufficio, importo, seduta o progetto]";
  const subject = buildSubject(form);

  const legalReference =
    form.requestKind === "semplice"
      ? "ai sensi dell'art. 5, comma 1, del d.lgs. 33/2013"
      : form.requestKind === "generalizzato"
        ? "ai sensi dell'art. 5, comma 2, del d.lgs. 33/2013"
        : "come richiesta di chiarimento/integrazione della pubblicazione consultata, da valutare anche ai sensi dell'art. 5 del d.lgs. 33/2013 ove applicabile";

  const requestAction =
    form.requestKind === "semplice"
      ? "chiede la pubblicazione o l'indicazione del collegamento aggiornato al documento, dato o informazione soggetto a obbligo di pubblicazione"
      : form.requestKind === "generalizzato"
        ? "chiede di ricevere copia o indicazione puntuale dei dati/documenti detenuti dall'amministrazione"
        : "chiede un chiarimento e, ove possibile, l'integrazione della pubblicazione o l'indicazione del documento completo/accessibile";

  // Una traccia non presuppone che l’atto esista o che sia stato omesso.
  if (form.presidio) {
    return [
      `Al ${DEFAULT_ENTE}`,
      recipient,
      `Oggetto: ${subject}`,
      "",
      `Il/La sottoscritto/a ${requester}, contattabile a ${contact}, ${legalReference}, ${requestAction} con riferimento a quanto segue.`,
      "",
      item,
      `Riferimento: ${dateReference}`,
      form.details.trim(),
      "",
      "La richiesta riguarda esclusivamente documenti già formati e detenuti dal Comune. È sufficiente il collegamento puntuale, se già pubblicati. Si chiede di valutare l’accesso parziale ove necessario, con oscuramento delle informazioni da proteggere.",
      "",
      "Distinti saluti,",
      requester,
      "Data: [data di invio]",
    ].join("\n");
  }

  return [
    `Destinatario: ${DEFAULT_ENTE}`,
    `Ufficio/recapito da verificare: ${recipient}`,
    `Oggetto: ${subject}`,
    "",
    `Il/La sottoscritto/a ${requester}, contattabile a ${contact}, ${legalReference}, espone quanto segue.`,
    "",
    `Nella sezione consultata, ${category.bodyPrompt}. La presente segnalazione è formulata in termini neutrali e sulla base delle informazioni disponibili al richiedente.`,
    "",
    `Documento/atto/progetto di riferimento: ${item}`,
    `Data o periodo di riferimento: ${dateReference}`,
    `Categoria del problema: ${category.label}`,
    `Ulteriori dettagli: ${details}`,
    "",
    `Per quanto sopra, ${requestAction}. Si chiede cortesemente di indicare, se diverso, l'ufficio competente o il canale corretto a cui indirizzare la richiesta.`,
    "",
    "Si chiede un riscontro nei termini previsti dalla normativa applicabile, di norma entro 30 giorni per l'accesso civico. La richiesta non contiene, per quanto noto al richiedente, dati personali non necessari; prima dell'invio il testo deve essere verificato e adattato al caso concreto.",
    "",
    "Promemoria prima dell'invio: verificare destinatario, riferimenti normativi, riferimenti dell'atto/progetto, recapiti e dati personali. Questo testo è una bozza informativa e non costituisce consulenza legale personalizzata.",
    "",
    "Distinti saluti,",
    requester,
    `Data: [data di invio]`,
  ].join("\n");
}

async function copyText(text: string, successMessage: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(successMessage);
  } catch {
    toast.error(
      "Copia non riuscita. Seleziona il testo e copialo manualmente.",
    );
  }
}

function GeneratorSection({
  onAddDraft,
}: {
  onAddDraft: (entry: FoiaRegisterEntry) => void;
}) {
  const [form, setForm] = useState<GeneratorState>(initialGenerator);
  const codici = new URLSearchParams(useSearch()).getAll("presidio");
  const codice = codici.length === 1 ? codici[0] : "";
  const traccia = richiestaPresidio(codice);
  const [cig, setCig] = useState("");
  const daIdentificare = traccia?.periodo === null;
  const valido = !daIdentificare || /^[A-Z0-9]{10}$/.test(cig);
  const modifica =
    form.documentTarget ||
    form.dateReference ||
    form.details ||
    form.recipientOffice !== DEFAULT_OFFICE;
  function inserisciTraccia() {
    if (!traccia || !valido) return;
    setForm((current) => ({
      ...current,
      presidio: codice,
      category: daIdentificare ? "contratto" : "atto",
      requestKind: "generalizzato",
      documentTarget: traccia.documento,
      dateReference: traccia.periodo ?? `CIG ${cig}`,
      recipientOffice: traccia.ufficio,
      details: traccia.dettagli,
    }));
    document.getElementById("document-target")?.focus();
  }
  const field = (
    key: keyof Omit<GeneratorState, "requestKind" | "category" | "presidio">,
  ) => ({
    value: form[key],
    onChange: (
      event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => {
      const value = event.currentTarget.value;
      setForm((current) => ({ ...current, [key]: value }));
    },
  });
  const selectedCategory = getCategory(form.category);
  const requestText = useMemo(() => buildRequestText(form), [form]);
  const subject = useMemo(() => buildSubject(form), [form]);

  const updateCategory = (value: ProblemCategoryId) => {
    const category = getCategory(value);
    setForm((current) => ({
      ...current,
      category: value,
      requestKind:
        current.requestKind === getCategory(current.category).suggestedKind
          ? category.suggestedKind
          : current.requestKind,
    }));
  };

  const addDraftToRegister = () => {
    const entry: FoiaRegisterEntry = {
      publicFields: {
        requestId: `FOIA-SESSION-${Date.now().toString().slice(-6)}`,
        creationDate: todayInItaly(),
        subject,
        requestType: form.requestKind,
        recipientOffice: form.recipientOffice.trim() || DEFAULT_OFFICE,
        sourceModule: selectedCategory.sourceModule,
        status: "bozza",
        outcome: "Bozza generata, non inviata automaticamente.",
        linkedContext: form.documentTarget.trim()
          ? {
              label: form.documentTarget.trim(),
              kind: selectedCategory.linkedKind,
            }
          : undefined,
        publicNotes:
          "Traccia di sessione non persistente. Verificare destinatario, riferimenti e dati personali prima dell'eventuale invio manuale.",
      },
    };
    onAddDraft(entry);
    toast.success("Riepilogo aggiunto al registro di sessione.");
  };

  return (
    <div className="foia-workspace">
      <section data-tour="accesso-civico-new" aria-labelledby="generator-title">
        <h2 id="generator-title" tabIndex={-1}>
          Prepara una richiesta
        </h2>
        {traccia && (
          <section aria-label="Traccia dal presidio" className="foia-letter">
            <Link href={`/presidi/?scheda=${codice}`}>
              Presìdi comunali · {codice}
            </Link>
            <p>{traccia.titolo}</p>
            {form.presidio === codice ? (
              <span role="status">
                Traccia inserita. Verifica gli estremi, il tipo di richiesta e
                il destinatario prima di usare la bozza.
              </span>
            ) : (
              <>
                <span>{traccia.documento}.</span>
                {daIdentificare && (
                  <div className="foia-fields">
                    <label htmlFor="presidio-cig">CIG della procedura</label>
                    <input
                      id="presidio-cig"
                      value={cig}
                      autoComplete="off"
                      aria-describedby="presidio-cig-help"
                      onChange={(e) =>
                        setCig(e.currentTarget.value.trim().toUpperCase())
                      }
                    />
                    <small id="presidio-cig-help">
                      Inserisci il codice di 10 lettere o cifre riportato nella
                      fonte, senza altri dati.
                    </small>
                  </div>
                )}
                <p className="foia-quiet">
                  Controlla prima se l’atto è già disponibile. Puoi modificare
                  la traccia di accesso generalizzato in ogni campo.
                </p>
                {modifica && (
                  <p>
                    La traccia sostituirà i campi della richiesta. Nome e
                    contatto restano invariati.
                  </p>
                )}
                <button
                  type="button"
                  className="foia-action disabled:opacity-50"
                  onClick={inserisciTraccia}
                  disabled={!valido}
                >
                  {modifica
                    ? "Sostituisci i dati della richiesta"
                    : "Usa questa traccia"}
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
              </>
            )}
          </section>
        )}
        <div className="foia-fields">
          <div className="foia-choice">
            <label htmlFor="foia-category">Cosa cerchi?</label>
            <select
              id="foia-category"
              data-testid="foia-category-select"
              value={form.category}
              aria-describedby="foia-category-help"
              onChange={(event) =>
                updateCategory(event.target.value as ProblemCategoryId)
              }
            >
              {problemCategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.shortLabel}
                </option>
              ))}
            </select>
            <small id="foia-category-help">{selectedCategory.hint}</small>
          </div>
          <div className="foia-choice">
            <label htmlFor="foia-template">Tipo di richiesta</label>
            <select
              id="foia-template"
              data-testid="foia-template-select"
              value={form.requestKind}
              aria-describedby="foia-template-help"
              onChange={(event) => {
                const requestKind = event.target.value as RequestKind;
                setForm((current) => ({ ...current, requestKind }));
              }}
            >
              {templates.map((template) => (
                <option key={template.id} value={template.id}>
                  {template.title}
                </option>
              ))}
            </select>
            <small>
              <span id="foia-template-help">
                {
                  templates.find((template) => template.id === form.requestKind)
                    ?.description
                }
              </span>{" "}
              <a href="#come-funziona-title">Quale modello scegliere?</a>
            </small>
          </div>
          <label>
            Documento, atto o progetto
            <input
              id="document-target"
              placeholder="Titolo o numero di riferimento"
              {...field("documentTarget")}
            />
          </label>
          <label>
            Data, periodo o estremi noti
            <input id="date-reference" {...field("dateReference")} />
          </label>
          <label>
            Dettagli utili e fonti consultate
            <textarea id="details" rows={3} {...field("details")} />
          </label>
          <details className="foia-fold">
            <summary>
              <span>Ufficio e dati del richiedente</span>
              <ChevronDown aria-hidden="true" size={18} />
            </summary>
            <div className="foia-fields">
              <label>
                Ufficio destinatario da verificare
                <input id="recipient-office" {...field("recipientOffice")} />
              </label>
              <label>
                Nome richiedente
                <input
                  id="requester-name"
                  aria-describedby="requester-name-help"
                  {...field("requesterName")}
                />
              </label>
              <label>
                Contatto
                <input
                  id="contact"
                  aria-describedby="requester-name-help"
                  {...field("contact")}
                />
              </label>
              <p id="requester-name-help">
                Verifica nome e recapito prima dell'invio. Servono solo per la
                bozza, restano fuori dal registro.
              </p>
            </div>
          </details>
        </div>
      </section>

      <section className="foia-preview" aria-labelledby="foia-preview-title">
        <div className="foia-line">
          <h2 id="foia-preview-title">La tua bozza</h2>
          <button
            type="button"
            className="foia-copy"
            data-testid="foia-copy-generated"
            onClick={() =>
              copyText(requestText, "Richiesta copiata negli appunti.")
            }
          >
            <Copy aria-hidden="true" size={17} /> Copia richiesta
          </button>
        </div>
        <div className="foia-letter">
          <h3>Oggetto</h3>
          <p data-testid="foia-generated-subject">{subject}</p>
          <pre
            data-testid="foia-generated-body"
            tabIndex={0}
            role="region"
            aria-label="Testo richiesta"
          >
            {requestText}
          </pre>
        </div>
        <p className="foia-warning">
          Verifica destinatario, riferimenti normativi, estremi dell'atto,
          recapiti, dati personali e allegati. La bozza è informativa e non
          sostituisce una verifica legale o amministrativa sul caso concreto.
        </p>
        <button
          type="button"
          className="foia-action"
          onClick={addDraftToRegister}
        >
          <ListChecks aria-hidden="true" size={19} /> Aggiungi bozza al registro
        </button>
        <p className="foia-quiet">
          Il registro conserva solo un riepilogo finché resti in questa pagina.
          Copia il testo prima di uscire.
        </p>
      </section>
    </div>
  );
}

function Templates() {
  return (
    <section className="foia-templates" aria-labelledby="templates-title">
      <h2 id="templates-title" tabIndex={-1}>
        Modelli da copiare
      </h2>
      <p>
        Questi esempi partono da un atto non rintracciato e non includono i dati
        inseriti nella bozza.{" "}
        <a href="#generator-title">Personalizza la richiesta</a>
      </p>
      <h3 id="come-funziona-title" tabIndex={-1}>
        Quale modello scegliere?
      </h3>
      {templates.map((template) => (
        <div className="foia-line" key={template.id}>
          <div>
            <h4>{template.title}</h4>
            <p>{template.description}</p>
          </div>
          <button
            type="button"
            className="foia-action"
            aria-label={`Copia modello per ${template.title.toLowerCase()}`}
            onClick={() =>
              copyText(
                buildRequestText({
                  ...initialGenerator,
                  requestKind: template.id,
                }),
                "Modello copiato negli appunti.",
              )
            }
          >
            <Copy size={17} aria-hidden="true" /> Copia modello
          </button>
        </div>
      ))}
      <p>
        Per l’accesso semplice puoi chiedere anche il collegamento corretto. Per
        quello generalizzato la richiesta va resa precisa e verificabile, anche
        se non richiede motivazione.
      </p>
      <p>
        Usa formulazioni neutrali come “documento non rintracciato” o “richiesta
        di chiarimento”. Prima dell’invio verifica sempre destinatario,
        riferimenti normativi, dati personali e allegati.
      </p>
    </section>
  );
}

function RispostometroSection({ entries }: { entries: FoiaRegisterEntry[] }) {
  const today = todayInItaly();
  const metrics = useMemo(
    () => calculateFoiaCivicMeterMetrics(entries, { today }),
    [entries, today],
  );

  const metricCards = [
    {
      label: "Voci nel registro",
      value: metrics.totalPublicRequests,
      note: "Comprende gli esempi e le tue bozze.",
    },
    {
      label: "Con data di invio",
      value: metrics.sentRequests,
      note: "Conteggio basato sulla data pubblica di invio, se presente.",
    },
    {
      label: "In attesa",
      value: metrics.pendingRequests,
      note: "Stati “inviata” o “in attesa”, senza valutazioni sul merito.",
    },
    {
      label: "Scadenze prossime",
      value: metrics.upcomingDeadlines,
      note: "Termini indicativi entro 14 giorni, da verificare caso per caso.",
    },
    {
      label: "Oltre termine indicativo",
      value: metrics.overdueToVerify,
      note: "Segnale da verificare, non violazione accertata.",
    },
    {
      label: "Con risposta",
      value: metrics.answeredRequests,
      note: "Stati “risposta ricevuta” o “chiusa” nel registro di sessione.",
    },
    {
      label: "Dinieghi / riesami / silenzi",
      value:
        metrics.deniedRequests +
        metrics.reviewRequests +
        metrics.silenceSignals,
      note: `${metrics.deniedRequests} dinieghi, ${metrics.reviewRequests} riesami, ${metrics.silenceSignals} silenzi: classificazioni documentali, non giudizi di legittimità.`,
    },
    {
      label: "Senza scadenza stimata",
      value: metrics.noEstimatedDeadline,
      note: "Richieste inviate con data di scadenza pubblica assente o non valida.",
    },
  ];

  return (
    <details className="foia-fold foia-metrics">
      <summary id="rispostometro-title">
        <span>Rispostometro civico</span>
        <ChevronDown size={18} aria-hidden="true" />
      </summary>
      <p>
        Riepilogo dell’intero registro, compresi gli esempi. Si usano solo i
        campi pubblicabili. Le cifre non misurano le risposte effettive del
        Comune.
      </p>
      <dl>
        {metricCards.map((metric) => (
          <div key={metric.label}>
            <dt>{metric.label}</dt>
            <dd>
              <strong>{metric.value}</strong>
              <span>{metric.note}</span>
            </dd>
          </div>
        ))}
      </dl>
      <p>
        Le scadenze superate sono segnali da verificare con l’ufficio
        competente. Non accertano ritardi o responsabilità.
      </p>
    </details>
  );
}

function RegisterSection({ entries }: { entries: FoiaRegisterEntry[] }) {
  const today = todayInItaly();
  const [statusFilter, setStatusFilter] = useState<FoiaRegisterStatus | "all">(
    "all",
  );
  const [moduleFilter, setModuleFilter] = useState<FoiaSourceModule | "all">(
    "all",
  );
  const [deadlineFilter, setDeadlineFilter] =
    useState<FoiaDeadlineFilter>("all");

  const filteredEntries = useMemo(
    () =>
      entries.filter((entry) => {
        const publicFields = entry.publicFields;
        return (
          (statusFilter === "all" || publicFields.status === statusFilter) &&
          (moduleFilter === "all" ||
            publicFields.sourceModule === moduleFilter) &&
          matchesFoiaDeadlineFilter(entry, deadlineFilter, today)
        );
      }),
    [deadlineFilter, entries, moduleFilter, statusFilter, today],
  );

  const activeFilters = [statusFilter, moduleFilter, deadlineFilter].filter(
    (value) => value !== "all",
  ).length;
  return (
    <section aria-labelledby="registro-title" className="foia-register">
      <h2 id="registro-title" tabIndex={-1}>
        Registro di sessione
      </h2>
      <p>
        Qui trovi esempi dimostrativi e i riepiloghi delle tue bozze. Nulla
        viene inviato o pubblicato. Nome e contatto restano fuori dal registro.
        Se ricarichi o lasci la pagina perdi le bozze.
      </p>
      <details className="foia-fold foia-filters">
        <summary>
          <span>Filtri{activeFilters > 0 ? ` (${activeFilters})` : ""}</span>
          <ChevronDown size={18} aria-hidden="true" />
        </summary>
        <div
          className="foia-fields"
          role="group"
          aria-label="Filtri registro FOIA"
        >
          <label>
            Stato
            <select
              id="foia-status-filter"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(
                  event.target.value as FoiaRegisterStatus | "all",
                )
              }
            >
              <option value="all">Tutti gli stati</option>
              {foiaRegisterStatuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
          <label>
            Tema
            <select
              id="foia-module-filter"
              value={moduleFilter}
              onChange={(event) =>
                setModuleFilter(event.target.value as FoiaSourceModule | "all")
              }
            >
              <option value="all">Tutti i temi</option>
              {Object.entries(foiaSourceModuleLabels).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Scadenza indicativa
            <select
              id="foia-deadline-filter"
              value={deadlineFilter}
              onChange={(event) =>
                setDeadlineFilter(event.target.value as FoiaDeadlineFilter)
              }
            >
              {Object.entries(foiaDeadlineFilterLabels).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </details>
      <div className="foia-line">
        <p role="status">
          {filteredEntries.length}{" "}
          {filteredEntries.length === 1 ? "voce" : "voci"} su {entries.length}
        </p>
        {activeFilters > 0 && (
          <button
            type="button"
            className="foia-action"
            onClick={() => {
              setStatusFilter("all");
              setModuleFilter("all");
              setDeadlineFilter("all");
              const field = document.getElementById("foia-status-filter");
              const panel = field?.closest("details");
              if (panel?.open) field?.focus();
              else panel?.querySelector("summary")?.focus();
            }}
          >
            Azzera filtri
          </button>
        )}
      </div>
      {filteredEntries.length === 0 && (
        <p>Nessuna richiesta corrisponde ai filtri selezionati.</p>
      )}
      {filteredEntries.map(({ publicFields: item }) => {
        const sample = seedFoiaRegisterEntries.some(
          ({ publicFields }) => publicFields.requestId === item.requestId,
        );
        return (
          <details className="foia-fold foia-entry" key={item.requestId}>
            <summary>
              <span>
                <span className="sr-only">Creazione </span>
                <CivicDateStamp compact value={item.creationDate} />
              </span>
              <span>
                <span className="foia-quiet">
                  {sample ? "Esempio" : "Questa sessione"} ·{" "}
                  {foiaSourceModuleLabels[item.sourceModule]}
                </span>
                <strong>{item.subject}</strong>
              </span>
              <span>
                <strong>{item.status}</strong>
                {item.estimatedDeadline && (
                  <span className="foia-quiet">
                    Scadenza indicativa {formatFoiaDate(item.estimatedDeadline)}
                  </span>
                )}
              </span>
              <ChevronDown size={18} aria-hidden="true" />
            </summary>
            <dl>
              <div>
                <dt>ID richiesta</dt>
                <dd>{item.requestId}</dd>
              </div>
              <div>
                <dt>Data di invio</dt>
                <dd>{formatFoiaDate(item.sentDate)}</dd>
              </div>
              <div>
                <dt>Tipo</dt>
                <dd>{foiaRequestTypeLabels[item.requestType]}</dd>
              </div>
              <div>
                <dt>Destinatario</dt>
                <dd>{item.recipientOffice}</dd>
              </div>
              <div>
                <dt>Esito</dt>
                <dd>{item.outcome ?? "—"}</dd>
              </div>
              <div>
                <dt>Riferimento</dt>
                <dd>
                  {item.linkedContext
                    ? `${item.linkedContext.label} (${item.linkedContext.kind})`
                    : "—"}
                </dd>
              </div>
              <div>
                <dt>Note</dt>
                <dd>{item.publicNotes ?? "—"}</dd>
              </div>
            </dl>
          </details>
        );
      })}
      <p className="foia-warning">
        Le scadenze sono promemoria indicativi da verificare con l’ufficio
        competente, senza garanzie legali. Ad esempio, a 30 giorni da un invio
        di oggi la data stimata sarebbe il{" "}
        {formatFoiaDate(calculateIndicativeDeadline(today, 30))}.
      </p>
      <RispostometroSection entries={entries} />
    </section>
  );
}

const views = [
  { id: "generator-title", label: "Richiesta" },
  { id: "registro-title", label: "Registro" },
  { id: "templates-title", label: "Modelli" },
] as const;

function currentView(hash: string) {
  if (
    [
      "#registro-title",
      "#rispostometro-title",
      "#foia-status-filter",
      "#foia-deadline-filter",
      "#foia-module-filter",
    ].includes(hash)
  )
    return "registro-title";
  if (["#templates-title", "#come-funziona-title"].includes(hash))
    return "templates-title";
  return "generator-title";
}

export function AccessoCivico() {
  const [registerEntries, setRegisterEntries] = useState<FoiaRegisterEntry[]>(
    seedFoiaRegisterEntries,
  );
  const [hash, setHash] = useState(() => window.location.hash);
  const view = currentView(hash);

  // The form stays mounted so moving between the register and the draft
  // never puts personal fields in the URL or in browser storage.
  useEffect(() => {
    const sync = () => setHash(window.location.hash);
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  useEffect(() => {
    if (!hash) return;
    const target = document.getElementById(hash.slice(1));
    if (!target?.closest(".foia-page")) return;
    const details = target.closest("details");
    if (details) details.open = true;
    target.focus({ preventScroll: true });
    const start =
      hash === "#come-funziona-title"
        ? document.getElementById("templates-title")
        : target;
    start?.scrollIntoView?.({ block: "start" });
  }, [hash]);

  const addDraft = (entry: FoiaRegisterEntry) => {
    setRegisterEntries((current) => [entry, ...current]);
    window.location.hash = "registro-title";
  };

  return (
    <>
      <PageMeta
        title="Accesso civico — richiesta e registro"
        description="Generatore guidato di bozze per accesso civico semplice, accesso civico generalizzato e richieste di integrazione, con registro di sessione delle richieste."
        path="/accesso-civico"
      />
      <div className="civic-wrap foia-page">
        <header data-tour="accesso-civico-intro">
          <h1 className="civic-title">Accesso civico</h1>
          <p className="civic-intro-text">
            Prepara una bozza per chiedere dati o documenti al Comune di Lamezia
            Terme.
          </p>
          <p className="foia-local">
            <LockKeyhole aria-hidden="true" size={16} />{" "}
            <span>
              Solo su questa pagina. Nessun invio automatico di email o PEC.
            </span>
          </p>
        </header>
        <nav aria-label="Accesso civico" className="foia-nav">
          {views.map(({ id, label }) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={view === id ? "location" : undefined}
            >
              {label}
            </a>
          ))}
        </nav>
        <div hidden={view !== "generator-title"}>
          <GeneratorSection onAddDraft={addDraft} />
        </div>
        <div hidden={view !== "registro-title"}>
          <RegisterSection
            key={registerEntries.length}
            entries={registerEntries}
          />
        </div>
        <div hidden={view !== "templates-title"}>
          <Templates />
        </div>
        <Link className="foia-action foia-back" href="/monitoraggio">
          Torna al Monitor civico <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </div>
    </>
  );
}
