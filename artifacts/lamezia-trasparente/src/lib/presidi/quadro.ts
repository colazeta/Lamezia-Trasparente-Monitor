import { andamento, type Edizione, type Scheda } from "./tipi";

export function osservazioni(d: Edizione, s: Scheda) {
  const filtro = (r: { scheda: string }) => r.scheda === s.id;
  const documenti = d.documenti
    .filter(filtro)
    .sort((a, b) => a.data.localeCompare(b.data));
  const prove = (d.prove ?? []).filter(filtro);
  const misure = d.misure.filter(filtro);
  const rubriche = d.serie.fonti
    .filter((f) => f.schede.includes(s.id))
    .map((f) => ({ ...f, ...andamento(d.serie, f.id) }));
  const esiti = d.attuali.filter(filtro);
  const indicatori = d.indicatori.filter(filtro);
  const storico = d.storico.filter(filtro);
  const autorita =
    documenti.some((f) => f.tipo === "rilievo") ||
    esiti.some((v) => v.conformita === "non conforme");
  const organizzazione =
    documenti.some((f) => f.tipo === "organizzazione") ||
    esiti.some((v) => v.criticita);
  // A directory count (even positive) never serves as evidence of a control.
  const tracce = Boolean(
    prove.length ||
    documenti.length ||
    misure.length ||
    esiti.some((v) => v.prova !== "insufficiente"),
  );
  const interno =
    s.accesso === "Verifica interna" || s.accesso === "Solo regole generali";
  const carenza = (!tracce && !interno) || esiti.some((v) => v.lacuna);
  const stato = autorita
    ? "Rilievo documentato"
    : organizzazione
      ? "Criticità organizzativa"
      : carenza
        ? "Da documentare"
        : documenti.length
          ? "Fonte documentale"
          : misure.length
            ? "Dati disponibili"
            : esiti.length
              ? "Verifica redazionale"
              : "Verifica riservata";
  return {
    s,
    prove,
    documenti,
    misure,
    rubriche,
    esiti,
    indicatori,
    storico,
    autorita,
    organizzazione,
    novita:
      d.cronologia.periodi[0]?.variazioni.some((v) => v.scheda === s.id) ??
      false,
    tracce,
    interno,
    carenza,
    stato,
  };
}

export type Quadro = ReturnType<typeof osservazioni>;
export const normalizza = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
