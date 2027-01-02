/** Gli indirizzi degli avvisi di servizio: `/avvisi#voucher-trasporto-scolastico`. */
export const SERVICE_FRAGMENT_IDS = {
  housing: "una-casa-per-tutti",
  piao: "consultazione-piao-2027-2029",
  piaoInclusion: "consultazione-piao-inclusione-2027",
  rent: "contributo-affitto-2026",
  market: "mercato-via-misiani-gennaio-2027",
  poverty: "buono-servizio-esiti-2026",
  welfare: "tavoli-tematici-welfare",
  welfareTraining: "formazione-welfare-di-comunita",
  cie: "carta-identita-cartacea-2027",
  levyRegister: "lista-leva-2010",
  fees: "diritti-segreteria-sue-suap",
  card: "civic-service-notice",
  voucher: "voucher-trasporto-scolastico",
  schoolEnrollment: "iscrizioni-scuola-2027-2028",
  schoolMeals: "mensa-scolastica-2026-2027",
  tax: "rottamazione-quinquies",
  imu: "saldo-imu-2026",
  salvatore: "viabilita-via-ss-salvatore",
  holiday: "natale-insieme-proposte",
  offices: "orari-uffici-natale-2026",
  aep: "contributi-attivita-ottobre-2024",
} as const;

const fragments = new Set<string>(Object.values(SERVICE_FRAGMENT_IDS));

export const isServiceFragment = (id: string) => fragments.has(id);
