export const AIRPORT_PUBLICATION = Object.freeze({
  "source": "Fonte: Assaeroporti, Associazione Italiana Gestori Aeroporti",
  "source_url": "https://assaeroporti.com/",
  "update_policy": "Controllo mensile il 28. I nuovi mesi vengono pubblicati dopo la validazione.",
  "caveat": "La fonte misura traffico aeroportuale mensile dello scalo, non soli arrivi a Lamezia Terme: passeggeri e movimenti sono conteggi complessivi di aeroporto secondo le tabelle Assaeroporti.",
  "licence_or_terms_note": "Riuso autorizzato per gli aggregati mensili dell’aeroporto di Lamezia Terme con attribuzione. Il consenso scritto non specifica il prelievo automatizzato. Riprodotte con l’autorizzazione di Assaeroporti – Copyright 2003."
});

export function makeAirportPublicMetadata({ generatedAt, latestMonth, recordCount }) {
  return {
    schema_version: 1,
    dataset_id: "lamezia-air-traffic-monthly",
    source: AIRPORT_PUBLICATION.source,
    source_url: AIRPORT_PUBLICATION.source_url,
    generated_at: generatedAt,
    latest_data_point: latestMonth,
    record_count: recordCount,
    update_policy: AIRPORT_PUBLICATION.update_policy,
    caveat: AIRPORT_PUBLICATION.caveat,
    licence_or_terms_note: AIRPORT_PUBLICATION.licence_or_terms_note,
  };
}
