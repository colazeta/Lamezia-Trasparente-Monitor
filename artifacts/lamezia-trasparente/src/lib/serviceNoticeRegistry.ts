import { isCurrent, nextRomeDayBoundary } from "./scadenze";
import { PIAO_CONSULTATION } from "./piao/consultazione";
import { SCHOOL_ENROLLMENT } from "./schoolEnrollment";

/** Editorial registry shared between the service cards, agenda and search.
 * End dates withoutAgendaDate are visibility windows, not application deadlines. */
export const CHECKED_DATE = "2026-12-06";
export const DEADLINE_DATE = "2026-12-16";
export const VOUCHER_NOTICE_DATE = "2026-12-07";
export const VOUCHER_DEADLINE_DATE = "2027-01-29";
export const IMU_CHECKED_DATE = "2026-12-13";
export const IMU_DEADLINE_DATE = "2026-12-16";
export const SALVATORE_CHECKED_DATE = "2026-12-13";
export const SALVATORE_END_DATE = "2026-12-16";
export const ROTTAMAZIONE_CHECKED_DATE = "2026-12-09";
export const ROTTAMAZIONE_DEADLINE_DATE = "2026-12-15";
export const HOLIDAY_CHECKED_DATE = "2026-12-09";
export const HOLIDAY_DEADLINE_DATE = "2027-01-31";
export const OFFICE_NOTICE_DATE = "2026-12-10";
export const OFFICE_NOTICE_END = "2026-12-31";
export const AEP_CHECKED_DATE = "2026-12-11";
export const AEP_DEADLINE_DATE = "2026-12-25";
export const HOUSING_UPDATE_DATE = "2026-12-15";
// Editorial visibility only: the Comune does not announce a deadline here.
export const HOUSING_FEATURE_END = "2027-01-31";
export const MARKET_NOTICE_DATE = "2026-12-31";
export const MARKET_REPLACED_DAY = "2027-01-06";
export const INCLUSION_NOTICE_DATE = "2026-12-22";
export const RENT_NOTICE_DATE = "2026-12-22";
export const RENT_CERTIFICATE_END = "2027-03-31";
export const INCLUSION_DEADLINE = "2027-01-05";
export const WELFARE_UPDATE_DATE = "2026-12-24";
export const WELFARE_TRAINING_NOTICE_DATE = "2026-12-23";
export const WELFARE_TRAINING_DEADLINE = "2027-01-15";
export const POVERTY_UPDATE_DATE = "2026-12-30";
// Termine di esposizione in questa pagina, non una scadenza del Comune.
export const SOCIAL_FEATURE_END = "2027-01-31";
export const FEES_NOTICE_DATE = "2026-12-22";
// Editorial visibility only; the tariffs have no announced expiry.
export const FEES_FEATURE_END = "2027-01-31";
export const CIE_UPDATE_DATE = "2027-01-01";
// Editorial visibility only: review the decree's conversion and municipal notice before extending.
export const CIE_FEATURE_END = "2027-01-31";
export const LEVY_NOTICE_DATE = "2026-12-22";
export const LEVY_CHECKED_DATE = "2027-01-02";
// Editorial visibility only: the manifesto does not state a deadline.
export const LEVY_FEATURE_END = "2027-01-31";
export const SCHOOL_MEALS_CHECKED_DATE = "2027-01-02";
// Termine editoriale di verifica, non scadenza per iscriversi alla mensa.
export const SCHOOL_MEALS_FEATURE_END = "2027-01-31";

export const SERVICE_NOTICE_META = [
  {
    key: "tax",
    start: ROTTAMAZIONE_CHECKED_DATE,
    end: ROTTAMAZIONE_DEADLINE_DATE,
    title: "Rottamazione quinquies",
    action: "Termine per la domanda",
  },
  {
    key: "imu",
    start: IMU_CHECKED_DATE,
    end: IMU_DEADLINE_DATE,
    title: "Saldo IMU 2026",
    action: "Versamento, se dovuto",
  },
  {
    key: "salvatore",
    start: SALVATORE_CHECKED_DATE,
    end: SALVATORE_END_DATE,
    title: "Via SS. Salvatore e via Trento",
    action: "Divieti il 15 e 16 dicembre",
  },
  {
    key: "card",
    start: CHECKED_DATE,
    end: DEADLINE_DATE,
    title: "Carta Dedicata a te",
    action: "Primo acquisto",
  },
  {
    key: "aep",
    start: AEP_CHECKED_DATE,
    end: AEP_DEADLINE_DATE,
    title: "Danni alle attività economiche",
    action: "Domanda per chi ha già inviato il C1",
  },
  {
    key: "schoolEnrollment",
    start: SCHOOL_ENROLLMENT.published,
    end: SCHOOL_ENROLLMENT.end,
    title: "Iscrizioni scolastiche 2027/2028",
    action: "Termine di iscrizione",
  },
  {
    key: "schoolMeals",
    withoutAgendaDate: true,
    start: SCHOOL_MEALS_CHECKED_DATE,
    end: SCHOOL_MEALS_FEATURE_END,
    title: "Mensa scolastica 2026/2027",
    action: "Iscrizioni, menù e tariffe",
  },
  {
    key: "voucher",
    start: VOUCHER_NOTICE_DATE,
    end: VOUCHER_DEADLINE_DATE,
    title: "Voucher trasporto scolastico",
    action: "Termine per la domanda, salvo proroghe",
  },
  {
    key: "holiday",
    start: HOLIDAY_CHECKED_DATE,
    end: HOLIDAY_DEADLINE_DATE,
    title: "Natale Insieme",
    action: "Invio delle proposte via PEC",
  },
  {
    key: "offices",
    start: OFFICE_NOTICE_DATE,
    end: OFFICE_NOTICE_END,
    title: "Orari degli uffici comunali",
    action: "23, 24, 30 e 31 dicembre 2026",
  },
  {
    key: "housing",
    withoutAgendaDate: true,
    start: HOUSING_UPDATE_DATE,
    end: HOUSING_FEATURE_END,
    title: "Una Casa per Tutti",
    action: "Contributo affitto: prime mensilità liquidate",
  },
  {
    key: "market",
    start: MARKET_NOTICE_DATE,
    end: MARKET_REPLACED_DAY,
    title: "Mercato di via Misiani",
    action: "Anticipato al 4 gennaio",
  },
  {
    key: "piao",
    start: PIAO_CONSULTATION.validity.from,
    end: PIAO_CONSULTATION.validity.until,
    untilAt: PIAO_CONSULTATION.validity.untilAt,
    title: "Consultazione PIAO 2027–2029",
    action: "Osservazioni via PEC entro le 12:00",
  },
  {
    key: "piaoInclusion",
    start: INCLUSION_NOTICE_DATE,
    end: INCLUSION_DEADLINE,
    title: "PIAO: inclusione e accessibilità",
    action: "Osservazioni delle associazioni RUNTS",
  },
  {
    key: "rent",
    withoutAgendaDate: true,
    start: RENT_NOTICE_DATE,
    end: RENT_CERTIFICATE_END,
    title: "Contributo affitto 2026",
    action: "Verifica il termine della domanda; ISE/ISEE entro il 31 marzo",
  },
  {
    key: "poverty",
    withoutAgendaDate: true,
    start: POVERTY_UPDATE_DATE,
    end: SOCIAL_FEATURE_END,
    title: "Buono servizio contro la povertà",
    action: "Esiti delle domande pubblicati",
  },
  {
    key: "welfareTraining",
    start: WELFARE_TRAINING_NOTICE_DATE,
    end: WELFARE_TRAINING_DEADLINE,
    title: "Welfare di comunità: formazione",
    action: "Termine per le iscrizioni al laboratorio",
  },
  {
    key: "welfare",
    withoutAgendaDate: true,
    start: WELFARE_UPDATE_DATE,
    end: SOCIAL_FEATURE_END,
    title: "Welfare locale",
    action: "Avvio dei tavoli tematici",
  },
  {
    key: "fees",
    withoutAgendaDate: true,
    start: FEES_NOTICE_DATE,
    end: FEES_FEATURE_END,
    title: "Diritti di segreteria SUE e SUAP",
    action: "Nuovo tariffario del Comune",
  },
  {
    key: "levyRegister",
    withoutAgendaDate: true,
    start: LEVY_CHECKED_DATE,
    end: LEVY_FEATURE_END,
    title: "Lista di leva 2010",
    action: "Manifesto comunale: iscrizione alla lista, non convocazione",
  },
  {
    key: "cie",
    withoutAgendaDate: true,
    start: CIE_UPDATE_DATE,
    end: CIE_FEATURE_END,
    title: "Carta d’identità cartacea",
    action: "Proroga limitata per alcuni usi; prenota la CIE",
  },
] as const;

export type ServiceNotice = (typeof SERVICE_NOTICE_META)[number];
export type ServiceNoticeKey = ServiceNotice["key"];

export function isServiceNoticeCurrent(notice: ServiceNotice, now = new Date()) {
  return isCurrent({
    from: notice.start,
    until: notice.end,
    untilAt: "untilAt" in notice ? notice.untilAt : undefined,
  }, now);
}

export function nextServiceNoticeBoundary(now = new Date()) {
  const laterCutoffs = SERVICE_NOTICE_META.flatMap(notice =>
    "untilAt" in notice ? [Date.parse(notice.untilAt)] : [],
  ).filter(cutoff => cutoff > now.getTime());
  return Math.min(nextRomeDayBoundary(now), ...laterCutoffs);
}
