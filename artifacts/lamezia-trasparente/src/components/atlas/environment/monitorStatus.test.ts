import { describe, expect, it } from "vitest";
import { partialAcquisitionMessage } from "./monitorStatus";

describe("Messaggio acquisizione ambientale", () => {
  it("distingue il controllo non riuscito dai cicli senza inventare un conteggio", () => {
    expect(partialAcquisitionMessage(["FCI"], 0)).toBe("Acquisizione parziale. Verifica non riuscita: Meteosat-12. I dati già acquisiti restano visibili.");
  });
  it("usa il singolare senza separatori vuoti se manca solo un ciclo", () => {
    expect(partialAcquisitionMessage([], 1)).toBe("Acquisizione parziale. 1 ciclo Meteosat da recuperare. I dati già acquisiti restano visibili.");
  });
  it("descrive insieme l'errore di fonte e i cicli da recuperare", () => {
    expect(partialAcquisitionMessage(["FCI", "LICA"], 2)).toContain("Verifica non riuscita: Meteosat-12, vento. 2 cicli Meteosat da recuperare.");
  });
  it("mantiene distinti gli indicatori dell’aria", () => {
    expect(partialAcquisitionMessage(["NO2", "O3"], 0)).toContain("NO₂, O₃");
  });
  it("non mostra duplicati o valori non riconosciuti come nomi attestati", () => {
    expect(partialAcquisitionMessage(["FCI", "FCI", "unknown", "toString"], 0)).toContain("Meteosat-12, fonte non identificata");
  });
  it("non mostra un avviso se non ci sono problemi noti", () => {
    expect(partialAcquisitionMessage([], 0)).toBeNull();
  });
});

import { airObservationAgeCount } from "./monitorStatus";
const gas = (t: string) => ({name:"NO2" as const,t,v:39.097,median:17.93,n:15});
const fine = (t: string) => ({name:"PM10" as const,t,v:4.718,median:12.981,n:28});

describe("Età delle misure dell’aria al controllo",()=>{
  it("uses the actual check date and the end of hourly and daily periods",()=>{
    const checked = "2027-01-02T03:33:32Z";
    expect(airObservationAgeCount({airChecked:checked,air:[gas("2026-12-29T21:00:00Z"),fine("2026-12-30")]})).toBe(2);
    expect(airObservationAgeCount({airChecked:checked,air:[gas("2027-01-01T04:00:00Z"),fine("2027-01-01")]})).toBe(0);
    expect(airObservationAgeCount({airChecked:checked,air:[gas("2026-12-29T21:00:00Z"),fine("2027-01-01")]})).toBe(1);
  });
  it("does not claim older than 24 hours at the exact period-end boundary",()=>{
    const samples = [gas("2027-01-01T00:00:00Z"),fine("2026-12-31")];
    expect(airObservationAgeCount({airChecked:"2027-01-02T00:00:00Z",air:samples})).toBe(0);
    expect(airObservationAgeCount({airChecked:"2027-01-02T01:00:00Z",air:samples})).toBe(1);
    expect(airObservationAgeCount({airChecked:"2027-01-02T01:00:01Z",air:samples})).toBe(2);
  });
  it("does not make a recency claim without consistent measurement intervals or a check",()=>{
    expect(airObservationAgeCount({air:[gas("2026-12-29T21:00:00Z")]})).toBeNull();
    expect(airObservationAgeCount({airChecked:"2027-01-02T03:33:32Z",air:[]})).toBeNull();
    expect(airObservationAgeCount({airChecked:"bad",air:[gas("2026-12-29T21:00:00Z")]})).toBeNull();
    expect(airObservationAgeCount({airChecked:"2027-01-02T03:33:32Z",air:[gas("2027-01-03T00:00:00Z")]})).toBeNull();
    expect(airObservationAgeCount({airChecked:"2027-01-02T03:33:32Z",air:[gas("2026-12-29"),fine("2026-12-29T21:00:00Z")]})).toBeNull();
  });
});
