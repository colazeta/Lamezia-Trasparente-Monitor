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
