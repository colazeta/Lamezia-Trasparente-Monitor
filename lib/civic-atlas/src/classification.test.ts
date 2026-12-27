import assert from "node:assert/strict";
import test from "node:test";
import { ALBO_PUBLIC_AREA_THEME_TAXONOMY } from "../../publication-standardisation/src/albo-area-theme";
import { classifyCivic, CIVIC_THEMES } from "./classification";
import type { CivicKind } from "./types";

function classify(kind: CivicKind, text: string, themeIds?: string[]) {
  return classifyCivic({ kind, text, themeIds });
}

test("reuses Albo concepts and resolves several subjects once per document", () => {
  for (const { id, label } of ALBO_PUBLIC_AREA_THEME_TAXONOMY.themes)
    assert.ok(CIVIC_THEMES.some((t) => t.id === id && t.label === label));
  const result = classify(
    "delibera",
    "Adeguamento sismico ed efficientamento energetico della scuola dell’infanzia. Interventi sulla scuola.",
  );
  assert.deepEqual(result.themes.map((t) => t.id).sort(), [
    "ambiente_energia",
    "lavori_infrastrutture",
    "scuola_educazione",
  ]);
  assert.ok(result.themes.every((t) => t.evidence && t.confidence !== "low"));
  assert.match(
    result.themes.find((t) => t.id === "scuola_educazione")!.evidence,
    /education-facilities/,
  );
});

test("maps programme, spending, PNRR and civic proposal categories without dropping provenance", () => {
  const sources = [
    "pa:4",
    "pa:8",
    "mobilita",
    "mobilita_sicurezza",
    "mobilita",
  ];
  const { themes } = classify("proposta", "MOBILITÀ", sources);
  assert.equal(themes.length, 1);
  assert.equal(themes[0].id, "mobilita_sicurezza");
  assert.match(themes[0].evidence, /pa:4, pa:8/);
  assert.equal(
    classify("programma", "", ["mare/costa"]).themes[0].id,
    "ambiente_energia",
  );
  assert.equal(
    classify("progetto", "", ["istruzione"]).themes[0].id,
    "scuola_educazione",
  );
  assert.equal(
    classify("contratto", "", ["comune"]).themes[0].id,
    "amministrazione_personale",
  );
  for (let i = 1; i <= 15; i++)
    assert.notEqual(
      classify("proposta", "", ["pa:" + i]).themes[0].id,
      "non_classificato",
    );
});

test("avoids accidental substrings, generic meetings and arbitrary topic labels", () => {
  const { themes } = classify(
    "commissione",
    "Intervento del consigliere sul calendario lavori. Consultazione preliminare.",
    ["altro", "etichetta non verificata"],
  );
  assert.equal(themes[0].id, "non_classificato");
  assert.equal(themes[0].confidence, "low");
  assert.doesNotMatch(themes[0].evidence, /etichetta/);
  assert.ok(
    !classify("atto", "Mobilità del personale").themes.some(
      (t) => t.id === "mobilita_sicurezza",
    ),
  );
  assert.ok(
    !classify(
      "atto",
      "Cessazione immediata di attività del teatro",
    ).themes.some((t) => t.id === "cultura_sport_turismo"),
  );
});

test("keeps unavailable subjects and generic titles unresolved", () => {
  const hidden = classify(
    "delibera",
    "Delibera 2026/111 · Oggetto non riprodotto",
  );
  assert.equal(hidden.themes[0].id, "non_classificato");
  assert.match(hidden.themes[0].evidence, /Oggetto non disponibile/);
  assert.equal(hidden.phase, "menzione");
  assert.equal(
    classify("determina", "Liquidazione · Servizi").themes[0].id,
    "non_classificato",
  );
  assert.equal(
    classify("determina", "Liquidazione · Progetto territoriale digitale")
      .themes[0].id,
    "servizi_civici",
  );
  assert.equal(
    classify("intervento", "Riduzione dei consumi energetici").themes[0].id,
    "ambiente_energia",
  );
});

test("recognises distinct agenda items for municipal offices and roads", () => {
  for (const [subject, expected] of [
    ["Elezione del vicepresidente", "amministrazione_personale"],
    ["Interventi sulla rete stradale", "lavori_infrastrutture"],
    ["Istituzione dell’isola pedonale sul Corso", "mobilita_sicurezza"],
    ["Avvio della prima microforesta urbana", "ambiente_energia"],
    ["Accessi al presidio ospedaliero", "welfare_salute"],
  ])
    assert.equal(classify("commissione", subject).themes[0].id, expected);
});

test("an agenda, report, programme or proposal cannot certify execution", () => {
  for (const kind of [
    "commissione",
    "consiglio",
    "segnalazione",
    "tema",
  ] as const) {
    assert.equal(
      classify(kind, "Approvazione del progetto esecutivo").phase,
      "menzione",
    );
    assert.equal(classify(kind, "Lavori completati").phase, "menzione");
  }
  assert.equal(
    classify("consiglio", "Proposta di approvazione del progetto").phase,
    "proposto",
  );
  assert.equal(classify("programma", "Collaudo positivo").phase, "proposto");
  assert.equal(classify("proposta", "Progetto finanziato").phase, "proposto");
  const supplied = classifyCivic({
    kind: "consiglio",
    text: "Punto 2",
    phase: "deliberato",
    phaseEvidence: "Verbale approvato, punto 2",
  });
  assert.equal(supplied.phase, "deliberato");
  assert.equal(supplied.phaseEvidence, "Verbale approvato, punto 2");
});

test("the phase follows evidence for the specific document", () => {
  for (const [kind, text, phase] of [
    ["delibera", "Presa d’atto della relazione sul quartiere", "menzione"],
    ["atto", "Richiesta di finanziamento della pista ciclabile", "proposto"],
    [
      "delibera",
      "Approvazione del progetto esecutivo per la pista ciclabile",
      "deliberato",
    ],
    [
      "delibera",
      "Asilo nido Estia, approvato il progetto esecutivo delle opere supplementari",
      "deliberato",
    ],
    ["determina", "Impegno di spesa per la pista ciclabile", "finanziato"],
    ["progetto", "Intervento finanziato dalla Regione", "finanziato"],
    ["intervento", "Lavori completati", "realizzato"],
    [
      "determina",
      "Approvazione del certificato di regolare esecuzione",
      "realizzato",
    ],
  ] as const) {
    const result = classify(kind, text);
    assert.equal(result.phase, phase, text);
    assert.ok(result.phaseEvidence);
  }
});

test("does not promote revoked, hypothetical, intermediate or accounting references", () => {
  for (const text of [
    "Revoca del finanziamento concesso",
    "Progetto non ancora finanziato",
    "Schema di convenzione per concessione finanziamento",
    "Prenotazione impegno di spesa",
    "Liquidazione di fatture e saldo dell’impegno di spesa",
    "Affidamento del servizio di collaudo",
    "Realizzazione del nuovo stadio. Pagamento del secondo SAL",
    "Mancata approvazione del progetto",
    "Il progetto è stato completato?",
    "Lavori completati parzialmente",
    "Pista ciclabile, CUP C81B21003540001. PNRR",
  ])
    assert.equal(classify("determina", text).phase, "menzione", text);
});
