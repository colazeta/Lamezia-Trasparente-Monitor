import { describe, expect, it } from "vitest";
import { spendingCategory, spendingLabels } from "./contractSpending";

describe("spendingCategory", () => {
  it.each([
    "Gestione dei nidi comunali · Lotto 3, via Giovanni XXIII",
    "Gestione dei nidi comunali · Lotto 2, via Spartivento",
    "Gestione dei nidi comunali · Lotto 1, via Conforti",
    "Recupero del palazzo ex servizi sociali per spazio infanzia",
    "Sistema informatico di gestione della refezione scolastica",
    "Efficientamento energetico della scuola media",
  ])("privilegia la destinazione scolastica di %s", (title) => {
    expect(spendingCategory({ title })).toBe("scuola");
  });

  it("riconosce lo stesso ambito con il solo oggetto di un atto o di un lotto", () => {
    const title = "Determina comunale";
    const subject = "Asilo nido Nike · Progettazione e sicurezza";
    for (const field of ["headline", "anacTitle", "description"]) {
      expect(
        spendingCategory({ title, [field]: subject, cpvCode: "71300000-1" }),
      ).toBe("scuola");
    }
  });

  it.each([
    ["Ripristino viabilit&#224; dopo un evento meteorico", "mobilita"],
    ["Coordinamento della sicurezza per il teatro", "cultura"],
    ["Allestimento seggi elettorali", "comune"],
    ["Pulizia delle fognature", "ambiente"],
    ["Accoglienza titolari di protezione internazionale", "sociale"],
    ["Servizio integrato energia", "energia"],
    ["Rete Wi-Fi degli edifici comunali", "digitale"],
    ["Assicurazione del palazzetto dello sport", "sport"],
    ["Ampliamento impianto di video-sorveglianza", "sicurezza"],
    ["Lavori di riqualificazione del quartiere", "territorio"],
    ["Lavori al centro anziani e all’asilo nido", "territorio"],
    ["Ripristino impianti per scuola e palazzo municipale", "territorio"],
    ["Mobilità del personale comunale", "comune"],
    ["Interventi di messa in sicurezza", "altro"],
    ["Determina comunale", "altro"],
    ["Procedura telematica per affidamento di servizi", "altro"],
    ["Trasporto di materiali e forniture", "altro"],
    ["Corsi di formazione specialistica per il personale", "altro"],
  ])("classifica per parole intere e contesto • %s", (title, expected) => {
    expect(spendingCategory({ title })).toBe(expected);
    expect(spendingLabels).toHaveProperty(expected);
  });

  it.each([
    ["45214100-1", "scuola"],
    ["45233140", "mobilita"],
    ["45246000-3", "ambiente"],
    ["71314200-4", "energia"],
    ["92610000-0", "sport"],
    ["48771000-3", "digitale"],
    ["85310000-5", "sociale"],
    ["99999999", "altro"],
    ["926", "altro"],
    [null, "altro"],
  ])("usa il CPV %s quando l’oggetto è generico", (cpvCode, expected) => {
    expect(spendingCategory({ title: "Lotto 1", cpvCode })).toBe(expected);
  });

  it("usa una descrizione CPV specifica senza forzare quelle trasversali", () => {
    const title = "Servizio in concessione";
    expect(
      spendingCategory({
        title,
        cpvDescription: "SERVIZI DI MENSA SCOLASTICA",
      }),
    ).toBe("scuola");
    expect(
      spendingCategory({
        title,
        cpvCode: "92000000-1",
        cpvDescription: "SERVIZI RICREATIVI, CULTURALI E SPORTIVI",
      }),
    ).toBe("altro");
  });
});
