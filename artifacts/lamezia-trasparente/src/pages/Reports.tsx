import { CivicRecordLink } from "@/components/CivicRecordLink";
import { useMemo, useRef, useState } from "react";
import { useForm, type UseFormReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useLocation, useSearch } from "wouter";
import { toast } from "sonner";
import {
  ArrowUpRight,
  ChevronDown,
  Copy,
  Search,
  SlidersHorizontal,
  RefreshCw,
} from "lucide-react";
import {
  useCreateReport,
  useListReports,
  getListReportsQueryKey,
  type Report,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { CivicDirectory } from "@/components/layout/CivicDirectory";
import { CivicDateStamp, civilDayKey } from "@/components/civic/CivicDateStamp";
import "./reports.css";

export const formSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, "Il titolo deve avere almeno 5 caratteri")
    .max(100),
  description: z
    .string()
    .trim()
    .min(20, "La descrizione deve essere dettagliata (min. 20 caratteri)"),
  category: z.string().min(1, "Seleziona un ambito"),
  location: z
    .string()
    .trim()
    .min(3, "Specifica un luogo, quartiere o 'non localizzato'"),
  citizenName: z.string().optional(),
  initialSourceUrl: z.string().optional(),
  initialSourceType: z.string().optional(),
  competentOffice: z.string().optional(),
  formalAct: z.string().optional(),
  availableData: z.string().optional(),
  missingData: z.string().optional(),
});

export type FormValues = z.infer<typeof formSchema>;

export const SOURCE_TYPES = [
  "articolo",
  "comunicato",
  "post pubblico",
  "interrogazione",
  "mozione",
  "accesso",
  "albo",
  "delibera",
  "altro",
] as const;

const CATEGORY_OPTIONS = [
  { value: "organico", label: "Organico" },
  { value: "procedimento", label: "Procedimento" },
  { value: "trasparenza", label: "Trasparenza" },
  { value: "servizio", label: "Servizio" },
  { value: "appalto_incarico", label: "Appalto/incarico" },
  { value: "pnrr", label: "PNRR" },
  { value: "ambiente_rifiuti", label: "Ambiente/rifiuti" },
  { value: "viabilita", label: "Viabilità" },
  { value: "verde", label: "Verde" },
  { value: "scuole", label: "Scuole" },
  { value: "uffici", label: "Uffici" },
  { value: "altro", label: "Altro" },
];

const VERIFICATION_LABELS: Record<Report["verificationStatus"], string> = {
  non_verificata: "Non verificata",
  in_verifica: "In verifica",
  documentata: "Documentata",
  risposta_ricevuta: "Risposta ricevuta",
  chiusa: "Chiusa",
  archiviata: "Archiviata",
  da_aggiornare: "Da aggiornare",
};

const OUTCOME_LABELS: Record<Report["outcome"], string> = {
  aperta: "Aperta",
  risolta: "Risolta",
  parzialmente_risolta: "Parzialmente risolta",
  non_risolta: "Non risolta",
  non_verificabile: "Non verificabile",
  archiviata: "Archiviata",
};

const DEFAULT_CAUTION =
  "Scheda da leggere come tracciamento civico: la presenza nel registro non indica responsabilità o irregolarità accertate.";

function getCategoryLabel(value: string) {
  return (
    CATEGORY_OPTIONS.find((option) => option.value === value)?.label ?? value
  );
}

const longDate = new Intl.DateTimeFormat("it-IT", {
  dateStyle: "long",
  timeZone: "UTC",
});

function formatMaybeDate(value?: string | null) {
  const day = civilDayKey(value);
  return day ? longDate.format(new Date(day)) : "Non disponibile";
}

function filterValue(value?: string | null) {
  return value?.trim() || "non indicato";
}

function optionalText(value?: string) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function buildContextLine(label: string, value?: string) {
  const trimmed = optionalText(value);
  return trimmed ? `- ${label}: ${trimmed}` : undefined;
}

export function buildReportSubmission(data: FormValues) {
  const contextLines = [
    buildContextLine(
      "Ufficio o settore potenzialmente competente",
      data.competentOffice,
    ),
    buildContextLine("Atto formale collegato, se noto", data.formalAct),
    buildContextLine("Dati disponibili indicati", data.availableData),
    buildContextLine("Dati mancanti o da richiedere", data.missingData),
  ].filter(Boolean);

  const missingData = optionalText(data.missingData);
  const description = [
    data.description.trim(),
    contextLines.length
      ? [
          "Contesto documentale fornito per la verifica redazionale:",
          ...contextLines,
        ].join("\n")
      : undefined,
    missingData
      ? "Possibile handoff logico: valutare una richiesta Accesso civico/FOIA Machine sui dati mancanti, senza invio automatico."
      : undefined,
  ]
    .filter(Boolean)
    .join("\n\n");

  return {
    title: data.title.trim(),
    description,
    category: data.category,
    location: data.location.trim(),
    ...(optionalText(data.citizenName)
      ? { citizenName: optionalText(data.citizenName) }
      : {}),
    ...(optionalText(data.initialSourceType)
      ? { initialSourceType: optionalText(data.initialSourceType) }
      : {}),
    ...(optionalText(data.initialSourceUrl)
      ? { initialSourceUrl: optionalText(data.initialSourceUrl) }
      : {}),
  };
}

const initialValues: FormValues = {
  title: "",
  description: "",
  category: "",
  location: "",
  citizenName: "",
  initialSourceUrl: "",
  initialSourceType: "",
  competentOffice: "",
  formalAct: "",
  availableData: "",
  missingData: "",
};

function isStaticResponse(error: unknown) {
  if (!error || typeof error !== "object" || !("data" in error)) return false;
  const body = error.data;
  return (
    !!body &&
    typeof body === "object" &&
    "scope" in body &&
    body.scope === "static-frontend"
  );
}

// Only the published registry is returned as an array. A static host can
// instead respond with a 503 object or its HTML shell, even with HTTP 200.
export function Reports() {
  const [path] = useLocation();
  const isRegistry = path.replace(/\/+$/, "") === "/criticita-pubbliche";
  const { data, isLoading, isError, error, isFetching, refetch } =
    useListReports({
      query: { queryKey: getListReportsQueryKey(), retry: false },
    });
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: initialValues,
  });
  const connected =
    !isError &&
    Array.isArray(data) &&
    data.every(
      (report) =>
        report &&
        Number.isInteger(report.id) &&
        typeof report.title === "string" &&
        typeof report.description === "string",
    );
  const isStatic = isStaticResponse(error);
  const retry = !isStatic && (
    <button
      type="button"
      className="reports-link"
      disabled={isFetching}
      onClick={() => refetch()}
    >
      <RefreshCw size={16} aria-hidden="true" />
      {isFetching ? "Verifica in corso…" : "Riprova"}
    </button>
  );

  return (
    <CivicDirectory
      section="Partecipa"
      title={isRegistry ? "Criticità pubbliche" : "Prepara una segnalazione"}
      description={
        isRegistry
          ? "Segui le verifiche della redazione, dalle fonti iniziali alle risposte degli uffici."
          : "Descrivi un fatto da verificare su servizi, lavori o informazioni pubbliche."
      }
      related={
        isRegistry
          ? { href: "/segnalazioni", label: "Prepara una segnalazione" }
          : isStatic
            ? { href: "/proposte-civiche", label: "Leggi le proposte" }
            : { href: "/criticita-pubbliche", label: "Consulta il registro" }
      }
    >
      <div className="reports-page">
        {isRegistry ? (
          isLoading ? (
            <p role="status">Apro il registro…</p>
          ) : !connected ? (
            <section
              className="reports-unavailable"
              aria-labelledby="reports-offline"
            >
              <h2 id="reports-offline">Registro non disponibile</h2>
              <p role="status">
                {isStatic
                  ? "Questa versione del sito non è collegata al registro delle segnalazioni."
                  : "Il servizio delle segnalazioni non è raggiungibile."}{" "}
                Non è possibile verificare quante schede siano pubblicate.
              </p>
              {retry}
              <h2>Puoi consultare anche</h2>
              <RelatedLinks archive />
            </section>
          ) : (
            <ReportRegistry reports={data} />
          )
        ) : (
          <div className="reports-compose">
            <section aria-labelledby="reports-draft">
              <h2 id="reports-draft">
                {connected ? "Nuova segnalazione" : "Prepara una bozza"}
              </h2>
              {isLoading ? (
                <p role="status">Verifico la disponibilità del servizio…</p>
              ) : (
                !connected && (
                  <div className="reports-availability">
                    <p role="status">
                      <strong>
                        {isStatic
                          ? "Invio non attivo su questa versione del sito."
                          : "Invio non disponibile."}
                      </strong>{" "}
                      Puoi compilare e copiare il testo sul tuo dispositivo.
                    </p>
                    {retry}
                  </div>
                )
              )}
              <ReportForm form={form} connected={connected} />
            </section>
            <aside aria-labelledby="reports-review">
              <h2 id="reports-review">Prima di segnalare</h2>
              <p>
                Indica date, luoghi e fonti pubbliche. Evita dati personali e
                attribuzioni di responsabilità non documentate.
              </p>
              <p>
                Solo la redazione può pubblicare una scheda dopo la verifica.
                Una segnalazione non dimostra irregolarità.
              </p>
              <p>
                Non sostituisce l’accesso civico e non viene protocollata. Per le
                comunicazioni formali rivolgiti alle autorità competenti.
              </p>
              <RelatedLinks />
            </aside>
          </div>
        )}
      </div>
    </CivicDirectory>
  );
}

function RelatedLinks({ archive = false }: { archive?: boolean }) {
  const links = archive
    ? [
        ["/proposte-civiche", "Proposte civiche"],
        ["/convocazioni", "Sedute e ordini del giorno"],
        ["/stato-monitoraggio", "Stato delle fonti"],
      ]
    : [
        ["/accesso-civico", "Richiedi un documento"],
        ["/monitoraggio", "Monitor civico"],
        ["/note-legali", "Note legali e privacy"],
      ];
  return (
    <ul className="reports-links">
      {links.map(([href, label]) => (
        <li key={href}>
          <Link href={href}>
            {label}
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

const filterLabels = {
  category: "Ambito",
  location: "Luogo",
  competentOffice: "Ente o ufficio",
  verificationStatus: "Stato della verifica",
  outcome: "Esito",
  initialSourceType: "Tipo di fonte",
};
type Filter = keyof typeof filterLabels;
const filters = Object.keys(filterLabels) as Filter[];

function readFilter(report: Report, key: Filter): string {
  if (key === "category") return getCategoryLabel(report.category);
  if (key === "verificationStatus")
    return VERIFICATION_LABELS[report.verificationStatus] ?? "Non verificata";
  if (key === "outcome")
    return OUTCOME_LABELS[report.outcome] ?? "Non indicato";
  return filterValue(report[key]);
}

function normalise(text: string) {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
}

function hasPublicReference(report: Report) {
  return (
    Number.isSafeInteger(report.id) &&
    report.title.trim() !== "" &&
    !!report.publishedAt &&
    Number.isFinite(Date.parse(report.publishedAt))
  );
}

function ReportRegistry({ reports }: { reports: Report[] }) {
  const selectedId = new URLSearchParams(useSearch()).get("segnalazione");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Partial<Record<Filter, string>>>({});
  const active = filters.filter((key) => selected[key]).length;
  const search = useRef<HTMLInputElement>(null);
  const options = useMemo(
    () =>
      filters.map((key) => ({
        key,
        values: Array.from(
          new Set(reports.map((report) => readFilter(report, key))),
        ).sort((a, b) => a.localeCompare(b, "it")),
      })),
    [reports],
  );
  if (selectedId !== null) {
    const report = reports.find(
      (row) => hasPublicReference(row) && String(row.id) === selectedId,
    );
    return (
      <section aria-label="Scheda della segnalazione">
        <Link className="reports-link" href="/criticita-pubbliche">
          Tutte le segnalazioni pubbliche
        </Link>
        {report ? (
          <ReportRow key={report.id} report={report} expanded />
        ) : (
          <p role="status">Scheda non disponibile nel registro pubblico.</p>
        )}
      </section>
    );
  }
  const words = normalise(query).trim().split(/\s+/).filter(Boolean);
  const results = reports.filter((report) => {
    if (
      !filters.every(
        (key) => !selected[key] || selected[key] === readFilter(report, key),
      )
    )
      return false;
    if (!words.length) return true;
    const text = normalise(
      [
        report.title,
        report.description,
        report.formalAct,
        report.institutionalResponse,
        report.availableData,
        report.missingData,
        report.initialSourceUrl,
        ...filters.map((key) => readFilter(report, key)),
      ].join(" "),
    );
    return words.every((word) => text.includes(word));
  });

  if (!reports.length)
    return (
      <p role="status">
        Nessuna scheda pubblicata. Il registro include solo segnalazioni già
        esaminate dalla redazione.
      </p>
    );

  return (
    <section aria-label="Archivio criticità">
      <p className="reports-caution">
        Sono visibili solo le schede esaminate dalla redazione. La presenza nel
        registro non dimostra responsabilità individuali, irregolarità o
        disfunzioni accertate.
      </p>
      <div className="reports-actions">
        <label className="reports-search civic-search">
          <Search size={19} aria-hidden="true" />
          <input
            ref={search}
            type="search"
            aria-label="Cerca nel registro"
            placeholder="Tema, luogo o fonte"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        {(active > 0 || query) && (
          <button
            className="reports-link"
            type="button"
            onClick={() => {
              setSelected({});
              setQuery("");
              search.current?.focus();
            }}
          >
            Azzera
          </button>
        )}
      </div>
      <details className="reports-filters">
        <summary>
          <SlidersHorizontal size={17} aria-hidden="true" />
          Filtri{active > 0 && " (" + active + ")"}
          <ChevronDown size={16} aria-hidden="true" />
        </summary>
        <div className="reports-fields">
          {options.map(({ key, values }) => (
            <label key={key}>
              {filterLabels[key]}
              <select
                value={selected[key] ?? ""}
                onChange={(event) =>
                  setSelected({ ...selected, [key]: event.target.value })
                }
              >
                <option value="">Qualsiasi</option>
                {values.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      </details>
      <p role="status" className="reports-count">
        {results.length === 0
          ? "Nessuna corrispondenza. Prova a cambiare la ricerca o i filtri."
          : results.length === 1
            ? "1 scheda"
            : results.length + " schede"}
      </p>
      {results.map((report) => (
        <ReportRow key={report.id} report={report} />
      ))}
    </section>
  );
}

function ReportRow({
  report,
  expanded = false,
}: {
  report: Report;
  expanded?: boolean;
}) {
  const updateDay = civilDayKey(report.updatedAt ?? report.createdAt);
  const fields = [
    ["Ultimo aggiornamento", formatMaybeDate(updateDay)],
    ["Data di emersione pubblica", formatMaybeDate(report.publicEmergenceDate)],
    [
      "Fonte iniziale",
      [report.initialSourceType, report.initialSourceUrl]
        .filter(Boolean)
        .join(" · ") || "Non indicata",
    ],
    [
      "Atto formale collegato",
      report.formalAct ?? "Nessun atto formale collegato nella scheda",
    ],
    [
      "Ente o ufficio potenzialmente competente",
      report.competentOffice ?? "Da verificare",
    ],
    [
      "Risposta istituzionale",
      report.institutionalResponse
        ? report.institutionalResponse +
          (report.institutionalResponseDate
            ? " · " + formatMaybeDate(report.institutionalResponseDate)
            : "")
        : "Non disponibile",
    ],
    [
      "Dati disponibili nel portale",
      report.availableData ?? "Non ancora associati",
    ],
    [
      "Dati mancanti o da richiedere",
      report.missingData ?? "Da valutare in redazione",
    ],
  ];
  return (
    <details className="reports-row" open={expanded}>
      <summary>
        {updateDay && (
          <span>
            <span className="sr-only">Ultimo aggiornamento </span>
            <CivicDateStamp value={updateDay} compact />
          </span>
        )}
        <span className="reports-subject">
          <span>
            {getCategoryLabel(report.category)} · {filterValue(report.location)}
          </span>
          <strong>{report.title}</strong>
          <span>
            Fonte{" "}
            {report.initialSourceType ??
              report.initialSourceUrl ??
              "non indicata"}{" "}
            · Esito {readFilter(report, "outcome").toLowerCase()}
          </span>
        </span>
        <span className="reports-verification">
          {readFilter(report, "verificationStatus")}
        </span>
        <ChevronDown size={18} aria-hidden="true" />
      </summary>
      <div>
        <p>{report.description}</p>
        <dl>
          {fields.map(([name, value]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <p className="reports-caution">
          {report.interpretiveCaution || DEFAULT_CAUTION}
        </p>
        {hasPublicReference(report) && (
          <CivicRecordLink
            recordId={`segnalazione:${report.id}`}
            title={report.title}
          />
        )}
        {report.foiaLink &&
          /^(?:https?:\/\/|\/(?!\/))/i.test(report.foiaLink) && (
            <a className="reports-link" href={report.foiaLink}>
              Prepara una richiesta di accesso civico
              <ArrowUpRight aria-hidden="true" size={17} />
            </a>
          )}
      </div>
    </details>
  );
}

// An explicit, local copy is useful on the static site too. Keep the optional
// private contact field out of both the preview and the clipboard.
function draftText(values: FormValues) {
  return [
    optionalText(values.title),
    buildContextLine("Ambito", getCategoryLabel(values.category)),
    buildContextLine("Luogo", values.location),
    optionalText(values.description),
    buildContextLine("Fonte iniziale", values.initialSourceUrl),
    buildContextLine("Tipo di fonte", values.initialSourceType),
    buildContextLine("Ufficio da verificare", values.competentOffice),
    buildContextLine("Atto collegato", values.formalAct),
    buildContextLine("Dati disponibili", values.availableData),
    buildContextLine("Dati mancanti", values.missingData),
  ]
    .filter(Boolean)
    .join("\n");
}

function ReportForm({
  form,
  connected,
}: {
  form: UseFormReturn<FormValues>;
  connected: boolean;
}) {
  const {
    register,
    formState: { errors },
  } = form;
  const queryClient = useQueryClient();
  const createReport = useCreateReport();
  const [manualCopy, setManualCopy] = useState("");
  const [feedback, setFeedback] = useState("");

  async function copyDraft() {
    const text = draftText(form.getValues());
    if (!text) {
      setFeedback("Scrivi almeno un dettaglio per copiare la bozza.");
      form.setFocus("title");
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      setManualCopy("");
      setFeedback("Bozza copiata. Nessuna segnalazione inviata.");
    } catch {
      setManualCopy(text);
      setFeedback("Seleziona e copia il testo qui sotto.");
    }
  }

  function send(data: FormValues) {
    if (!connected || createReport.isPending) return;
    setFeedback("");
    createReport.mutate(
      { data: buildReportSubmission(data) },
      {
        onSuccess: (report) => {
          if (!Number.isInteger(report?.id)) {
            setFeedback(
              "Invio non confermato. Puoi copiare il testo prima di lasciare la pagina.",
            );
            return;
          }
          toast.success("Segnalazione inviata alla redazione");
          setFeedback(
            "Invio confermato. La pubblicazione richiede la verifica della redazione.",
          );
          form.reset();
          setManualCopy("");
          queryClient.invalidateQueries({ queryKey: getListReportsQueryKey() });
        },
        onError: () => {
          setFeedback(
            "Invio non confermato. Puoi copiare il testo e riprovare più tardi.",
          );
        },
      },
    );
  }

  function requiredField(
    name: "title" | "description" | "location" | "category",
  ) {
    return {
      ...register(name),
      required: connected,
      "aria-invalid": !!errors[name],
      "aria-describedby": errors[name]
        ? "report-" + name + "-error"
        : undefined,
    };
  }
  function message(name: keyof FormValues) {
    return (
      errors[name] && (
        <small role="alert" id={"report-" + name + "-error"}>
          {errors[name]?.message}
        </small>
      )
    );
  }
  return (
    <form
      aria-label="Prepara una segnalazione"
      autoComplete="off"
      onSubmit={(event) => event.preventDefault()}
      onChange={() => {
        setManualCopy("");
        setFeedback("");
      }}
    >
      <fieldset disabled={createReport.isPending}>
        <label>
          Titolo
          <input
            {...requiredField("title")}
            minLength={5}
            maxLength={100}
            placeholder="Es. Manutenzione stradale"
          />
          {message("title")}
        </label>
        <div className="reports-fields">
          <label>
            Ambito
            <select {...requiredField("category")}>
              <option value="">Scegli un ambito</option>
              {CATEGORY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            {message("category")}
          </label>
          <label>
            Luogo o quartiere
            <input
              {...requiredField("location")}
              placeholder="Es. non localizzato"
            />
            {message("location")}
          </label>
        </div>
        <label>
          Descrizione
          <textarea
            {...requiredField("description")}
            minLength={20}
            rows={4}
            placeholder="Che cosa hai osservato e quando? Scrivi almeno 20 caratteri, senza dati personali."
          />
          {message("description")}
        </label>
        <details className="reports-sources">
          <summary>
            Fonti e documenti facoltativi{" "}
            <ChevronDown size={18} aria-hidden="true" />
          </summary>
          <p>
            Indica solo riferimenti pubblici. Le informazioni su atti, uffici e
            dati vengono aggiunte alla descrizione per la verifica. Non
            attribuire responsabilità a persone o uffici.
          </p>
          <div className="reports-fields">
            <label>
              Fonte iniziale o URL
              <input
                {...register("initialSourceUrl")}
                placeholder="Link o riferimento pubblico"
              />
            </label>
            <label>
              Tipo di fonte
              <select {...register("initialSourceType")}>
                <option value="">Se noto</option>
                {SOURCE_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Ufficio da verificare
              <input {...register("competentOffice")} />
            </label>
            <label>
              Atto formale collegato
              <input {...register("formalAct")} />
            </label>
            <label>
              Dati disponibili
              <textarea {...register("availableData")} rows={3} />
            </label>
            <label>
              Dati mancanti o da richiedere
              <textarea {...register("missingData")} rows={3} />
            </label>
          </div>
          <p>
            Indicare dati mancanti non avvia una richiesta di accesso civico.
          </p>
        </details>
        {connected && (
          <div>
            <label>
              Il tuo nome (facoltativo)
              <input
                {...register("citizenName")}
                aria-describedby="report-name-note"
              />
            </label>
            <p id="report-name-note">
              Il nome è riservato alla redazione e resta escluso dalla scheda
              pubblica e dalla copia. Puoi lasciare il campo vuoto.
            </p>
          </div>
        )}
        <p>
          {connected &&
            "La redazione verifica ogni segnalazione prima di pubblicarla. "}
          La bozza non viene salvata. Copiala prima di lasciare la pagina.
        </p>
        <div className="reports-actions">
          {connected && (
            <button
              className="reports-primary"
              type="button"
              onClick={form.handleSubmit(send)}
            >
              {createReport.isPending
                ? "Invio in corso…"
                : "Invia alla redazione"}
            </button>
          )}
          <button
            type="button"
            className={connected ? "reports-link" : "reports-primary"}
            onClick={copyDraft}
          >
            <Copy size={17} aria-hidden="true" />
            Copia bozza
          </button>
        </div>
        <p role="status">{feedback}</p>
        {manualCopy && (
          <textarea
            readOnly
            aria-label="Bozza da copiare"
            onFocus={(event) => event.currentTarget.select()}
            value={manualCopy}
            rows={5}
          />
        )}
      </fieldset>
    </form>
  );
}
