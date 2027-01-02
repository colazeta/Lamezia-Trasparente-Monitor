// Avviso firmato del Comune, p. 2; non confondere l'ora di chiusura con il giorno.
export const PIAO_CONSULTATION = {
  validity: {
    from: "2026-12-22",
    until: "2027-01-05",
    untilAt: "2027-01-05T12:00:00+01:00",
  },
  sourceUrl: "https://www.comune.lamezia-terme.cz.it/it/news/avviso-pubblico-per-la-consultazione-sul-piao-2027-2029",
  signedNoticeUrl: "https://comune.lamezia-terme.cz.it/s3/3458/allegati/segreteria-generale/piao/avviso-piao-2027-2029-signed.pdf",
} as const;

export const PIAO_CONSULTATION_END = Date.parse(PIAO_CONSULTATION.validity.untilAt);
