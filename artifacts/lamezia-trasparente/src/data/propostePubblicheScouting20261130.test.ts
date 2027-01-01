import { describe, expect, it } from "vitest";
import { PUBLIC_PROPOSALS, getAllPaPublicServiceSubjects, getCanonicalProposalPresentation, getCanonicalProposalPresentationIds, getProposalPrimaryPaSubject, getProposalSecondaryPaSubjects, getProposalInstitutionalCompetence, getProposalInstitutionalState } from "./propostePubbliche";
import { getProposalGeography, isProposalGeoreferenced } from "./proposalGeography";
const cases = [
  {
    "id": "postazione-ambulanza-ospedale-commissione-sanita-pd-2026",
    "primary": "2",
    "secondary": [],
    "count": 2,
    "area": "nicastro",
    "scope": "area",
    "dates": [
      "2026-11-27"
    ],
    "events": [
      "emersione"
    ]
  },
  {
    "id": "oncologia-organico-infermieri-oss-lamezia-2026",
    "primary": "2",
    "secondary": [
      "3"
    ],
    "count": 3,
    "area": "nicastro",
    "scope": "area",
    "dates": [
      "2026-11-28"
    ],
    "events": [
      "emersione"
    ]
  },
  {
    "id": "oncologia-assunzioni-giovani-democratici-lamezia-2026",
    "primary": "2",
    "secondary": [
      "3"
    ],
    "count": 2,
    "area": "nicastro",
    "scope": "area",
    "dates": [
      "2026-11-28"
    ],
    "events": [
      "emersione"
    ]
  },
  {
    "id": "via-del-progresso-illuminazione-residenti-2026",
    "primary": "4",
    "secondary": [
      "8"
    ],
    "count": 4,
    "area": "nicastro",
    "scope": "area",
    "dates": [
      "2026-11-30"
    ],
    "events": [
      "emersione"
    ]
  },
  {
    "id": "litorale-piano-spiaggia-rifondazione-addunati-2026",
    "primary": "11",
    "secondary": [
      "7",
      "5",
      "4"
    ],
    "count": 6,
    "area": "costa",
    "scope": "area",
    "dates": [
      "2026-11-30"
    ],
    "events": [
      "emersione"
    ]
  },
  {
    "id": "corso-numistrano-isola-pedonale-natalizia-branca-raso-2026",
    "primary": "4",
    "secondary": [
      "12",
      "10"
    ],
    "count": 5,
    "area": "nicastro",
    "scope": "area",
    "dates": [
      "2026-10-05",
      "2026-12-01",
      "2026-12-02",
      "2026-12-09"
    ],
    "events": [
      "emersione",
      "discussione",
      "aggiornamento",
      "aggiornamento"
    ]
  }
] as const;
describe("Scouting 30 novembre — gate congiunto", () => {
 it("preserva il catalogo ufficiale e gli ID univoci", () => {
   const subjects = getAllPaPublicServiceSubjects();
   expect(subjects).toHaveLength(15);
   expect(new Set(subjects.map(s=>s.code)).size).toBe(15);
   subjects.forEach(s=>{expect(s.label && s.uri && s.schemeUri && s.authority).toBeTruthy();});
   expect(new Set(PUBLIC_PROPOSALS.map(p=>p.id)).size).toBe(PUBLIC_PROPOSALS.length);
 });
 for (const row of cases) it("verifica acquisizione, canone, semantica, stato e geografia: "+row.id, () => {
   const matches=PUBLIC_PROPOSALS.filter(p=>p.id===row.id); expect(matches).toHaveLength(1);
   const p=matches[0]!; expect(p.sourceUrl).toMatch(/^https:\/\//); expect(p.institutionalRecipient).toBeTruthy();
   expect(getCanonicalProposalPresentationIds()).toContain(row.id);
   const c=getCanonicalProposalPresentation(p); expect(c.proposalId).toBe(row.id); expect(c.request).toBeTruthy(); expect(c.measures).toHaveLength(row.count);
   const primary=getProposalPrimaryPaSubject(p); expect(primary.code).toBe(row.primary); expect(primary.source).toBe("schema.gov.it / AgID");
   const second=getProposalSecondaryPaSubjects(p); expect(second.map(s=>s.code)).toEqual([...row.secondary]); expect(second.every(s=>s.uri!==primary.uri)).toBe(true);
   const competence=getProposalInstitutionalCompetence(p); expect(competence.sourceAddressee).toBe(p.institutionalRecipient); expect(competence.publicAddressee).toBeTruthy(); expect(competence.assessmentStatus).toBe("not_assessed"); expect(competence.primaryAuthority).toBeUndefined(); expect(competence.involvedAuthorities).toEqual([]);
   expect(p.events.map(e=>e.type)).toEqual([...row.events]); expect(p.events.map(e=>e.date)).toEqual([...row.dates]); expect(p.firstSeen).toBe(row.dates[0]); expect(p.lastUpdated).toBe(row.dates[row.dates.length-1]); expect(p.linkedActs).toHaveLength(0);
   const discussed = row.id === "corso-numistrano-isola-pedonale-natalizia-branca-raso-2026";
   const state=getProposalInstitutionalState(p); expect(state.hasFormalization).toBe(false); expect(state.hasInstitutionalFollowUp).toBe(discussed); expect(state.publicState).toBe(discussed ? "con_seguito" : "segnalata"); expect(state.implementation).toBe("none");
   if (discussed) { expect(p.status).toBe("discussa"); expect(state.progressStage).toBe("discussa"); expect(p.events[1]?.sourceUrl).toBe("https://cityonelamezia.it/2026/12/02/natale-a-lamezia-gruppo-consiliare-bevilacqua-presenta-proposta-per-isola-pedonale-su-corso-numistrano/"); } 
   const unrelated=getProposalInstitutionalCompetence({id:"unrelated-numistrano-test",institutionalRecipient:p.institutionalRecipient}); expect(unrelated.assessmentStatus).toBe("not_assessed"); expect(unrelated.primaryAuthority).toBeUndefined();
   expect(getProposalInstitutionalState({...p,events:[...p.events,{...p.events[0]!,type:"petizione"}]}).hasFormalization).toBe(false);
   expect(getProposalInstitutionalState({...p,status:"recepita_parzialmente"}).implementation).toBe("none");
   const geo=getProposalGeography(row.id)!; expect(geo.scope).toBe(row.scope); expect(geo.areas).toEqual([row.area]); expect(geo.points).toHaveLength(0); expect(isProposalGeoreferenced(row.id)).toBe(false);
 });
});


describe("Scouting 30 novembre — emodinamica permanente", () => {
 it("verifica l’intero gate sul nuovo proposal ID senza confondere competenza, contesto e attuazione", () => {
   const id = "emodinamica-permanente-stasi-2026";
   const matches = PUBLIC_PROPOSALS.filter(p=>p.id===id); expect(matches).toHaveLength(1);
   const p=matches[0]!; expect(p.threadId).toBe("ospedale-emodinamica-h24"); expect(p.institutionalRecipient).toBe("Regione Calabria — Giunta regionale");
   expect(p.sourceUrl).toMatch(/^https:\/\//); expect(getCanonicalProposalPresentationIds()).toContain(id);
   const c=getCanonicalProposalPresentation(p); expect(c.proposalId).toBe(id); expect(c.request).toBeTruthy(); expect(c.measures).toHaveLength(3);
   const subjects=getAllPaPublicServiceSubjects(); expect(subjects).toHaveLength(15); expect(new Set(subjects.map(s=>s.code)).size).toBe(15); subjects.forEach(s=>expect(s.label && s.uri && s.schemeUri && s.authority).toBeTruthy());
   const primary=getProposalPrimaryPaSubject(p); expect(primary.code).toBe("2"); expect(primary.source).toBe("schema.gov.it / AgID"); expect(getProposalSecondaryPaSubjects(p)).toEqual([]);
   const competence=getProposalInstitutionalCompetence(p); expect(competence.sourceAddressee).toBe(p.institutionalRecipient); expect(competence.publicAddressee).toBeTruthy(); expect(competence.assessmentStatus).toBe("partially_verified"); expect(competence.primaryAuthority?.sourceUrl).toBe("https://www.regione.calabria.it/wp-content/uploads/2026/08/REGSED_21_07_2026.pdf");
   const unrelated=getProposalInstitutionalCompetence({id:"unknown-proposal",institutionalRecipient:p.institutionalRecipient}); expect(unrelated.assessmentStatus).toBe("not_assessed"); expect(unrelated.primaryAuthority).toBeUndefined();
   expect(p.firstSeen).toBe("2026-11-29"); expect(p.lastUpdated).toBe(p.firstSeen); expect(p.events.map(e=>e.type)).toEqual(["emersione"]); expect(p.events.map(e=>e.date)).toEqual(["2026-11-29"]); expect(p.linkedActs).toHaveLength(0);
   const state=getProposalInstitutionalState(p); expect(state.publicState).toBe("segnalata"); expect(state.hasFormalization).toBe(false); expect(state.hasInstitutionalFollowUp).toBe(false); expect(state.implementation).toBe("none");
   expect(getProposalInstitutionalState({...p,events:[...p.events,{...p.events[0]!,type:"petizione"}]}).hasFormalization).toBe(false);
   expect(getProposalInstitutionalState({...p,status:"recepita_parzialmente"}).implementation).toBe("none");
   const geo=getProposalGeography(id)!; expect(geo.scope).toBe("area"); expect(geo.areas).toEqual(["nicastro"]); expect(geo.points).toHaveLength(0); expect(isProposalGeoreferenced(id)).toBe(false);
 });
});

describe("Scouting 2 dicembre — gate end-to-end congiunto", () => {
 const rows = [
  {
    "id": "via-cassiodoro-manutenzione-cristiano-villella-2026",
    "primary": "4",
    "secondary": [
      "8"
    ],
    "count": 3,
    "scope": "area",
    "area": "nicastro",
    "assessment": "not_assessed"
  },
  {
    "id": "zona-industriale-san-pietro-lametino-illuminazione-lavoratori-2026",
    "primary": "4",
    "secondary": [
      "8"
    ],
    "count": 1,
    "scope": "area",
    "area": "sant_eufemia",
    "assessment": "not_assessed"
  },
  {
    "id": "imposta-soggiorno-esenzione-disabilita-nicotera-2026",
    "primary": "9",
    "secondary": [
      "2",
      "7"
    ],
    "count": 2,
    "scope": "citywide",
    "area": "intera_citta",
    "assessment": "partially_verified",
    "authority": "https://www.gazzettaufficiale.it/atto/serie_generale/caricaArticolo?art.codiceRedazionale=011G0066&art.dataPubblicazioneGazzetta=2011-03-23&art.flagTipoArticolo=0&art.idArticolo=4&art.idGruppo=0&art.idSottoArticolo=1&art.idSottoArticolo1=10&art.progressivo=0&art.versione=1"
  },
  {
    "id": "trasporto-pubblico-serale-progetto-civico-italia-2026",
    "primary": "4",
    "secondary": [
      "7"
    ],
    "count": 5,
    "scope": "citywide",
    "area": "intera_citta",
    "assessment": "not_assessed"
  },
  {
    "id": "via-settembrini-illuminazione-pagliaro-2026",
    "primary": "4",
    "secondary": [
      "8"
    ],
    "count": 3,
    "scope": "area",
    "area": "sambiase",
    "assessment": "partially_verified",
    "involved": "https://www.comune.lamezia-terme.cz.it/it/unita_organizzative/servizio-controllo-di-gestione-delle-manutenzioni"
  }
] as const;
 it("preserva il catalogo ufficiale integrale e l’unicità degli ID", () => {
   const subjects=getAllPaPublicServiceSubjects();
   expect(subjects).toHaveLength(15);
   expect(new Set(subjects.map(s=>s.code)).size).toBe(15);
   subjects.forEach(s=>expect(s.label && s.uri && s.schemeUri && s.authority).toBeTruthy());
   expect(new Set(PUBLIC_PROPOSALS.map(p=>p.id)).size).toBe(PUBLIC_PROPOSALS.length);
 });
 for(const row of rows) it("verifica il record completo: "+row.id, () => {
   const matches=PUBLIC_PROPOSALS.filter(p=>p.id===row.id); expect(matches).toHaveLength(1);
   const p=matches[0]!; expect(p.sourceUrl).toMatch(/^https:\/\//); expect(p.institutionalRecipient).toBeTruthy();
   expect(getCanonicalProposalPresentationIds()).toContain(row.id);
   const canonical=getCanonicalProposalPresentation(p); expect(canonical.proposalId).toBe(row.id); expect(canonical.request).toBeTruthy(); expect(canonical.measures).toHaveLength(row.count);
   const primary=getProposalPrimaryPaSubject(p); expect(primary.code).toBe(row.primary); expect(primary.source).toBe("schema.gov.it / AgID");
   const secondaries=getProposalSecondaryPaSubjects(p); expect(secondaries.map(s=>s.code)).toEqual([...row.secondary]); expect(secondaries.every(s=>s.uri!==primary.uri)).toBe(true);
   const competence=getProposalInstitutionalCompetence(p); expect(competence.sourceAddressee).toBe(p.institutionalRecipient); expect(competence.publicAddressee).toBeTruthy(); expect(competence.assessmentStatus).toBe(row.assessment);
   if ("authority" in row) expect(competence.primaryAuthority?.sourceUrl).toBe(row.authority); else expect(competence.primaryAuthority).toBeUndefined();
   if ("involved" in row) expect(competence.involvedAuthorities.map(a=>a.sourceUrl)).toContain(row.involved); else expect(competence.involvedAuthorities).toEqual([]);
   const unrelated=getProposalInstitutionalCompetence({id:"unrelated-scouting-test",institutionalRecipient:p.institutionalRecipient}); expect(unrelated.assessmentStatus).toBe("not_assessed"); expect(unrelated.primaryAuthority).toBeUndefined(); expect(unrelated.involvedAuthorities).toEqual([]);
   expect(p.firstSeen).toBe("2026-12-01");
   const hasTaxContext = p.id === "imposta-soggiorno-esenzione-disabilita-nicotera-2026";
   expect(p.lastUpdated).toBe(hasTaxContext ? "2026-12-12" : p.firstSeen);
   expect(p.events.map(e=>e.type)).toEqual(hasTaxContext ? ["emersione", "aggiornamento", "aggiornamento"] : ["emersione"]);
   expect(p.events.map(e=>e.date)).toEqual(hasTaxContext ? ["2026-12-01", "2026-12-04", "2026-12-12"] : ["2026-12-01"]);
   expect(p.linkedActs).toHaveLength(0);
   if (hasTaxContext) {
     expect(p.evidenceLevel).toBe("fonte_stampa");
     expect(p.events[1]?.evidenceLevel).toBe("fonte_ufficiale");
     expect(p.events[1]?.sourceUrl).toContain("/papca/display/288049");
     expect(p.events[1]?.summary).toContain("non è una data di avvio confermata");
     expect(p.events[1]?.summary).toContain("dieci pernottamenti consecutivi all’art. 2, comma 2, e due all’art. 4, comma 1");
     expect(p.events[1]?.summary).toContain("non consente di indicare quale limite si applicherebbe");
     expect(canonical.editorialNote).toContain("schede MEF 2026 e 2027");
     expect(canonical.editorialNote).toContain("Al 12 dicembre");
     expect(p.events[1]?.summary).toContain("Al 3 dicembre");
     expect(p.events[2]?.evidenceLevel).toBe("fonte_ufficiale");
     expect(new URL(p.events[2]!.sourceUrl!).searchParams.get("cc")).toBe("M208");
     expect(new URL(p.events[2]!.sourceUrl!).searchParams.get("annosel")).toBe("2027");
     expect(p.events[2]?.summary).toContain("dopo la rispettiva pubblicazione sul sito del MEF");
     expect(p.events[2]?.summary).toContain("avrebbero dovuto essere pubblicati entro novembre");
   }
   const state=getProposalInstitutionalState(p); expect(state.publicState).toBe("segnalata"); expect(state.hasFormalization).toBe(false); expect(state.hasInstitutionalFollowUp).toBe(false); expect(state.implementation).toBe("none");
   expect(getProposalInstitutionalState({...p,events:[...p.events,{...p.events[0]!,type:"petizione"}]}).hasFormalization).toBe(false);
   expect(getProposalInstitutionalState({...p,status:"recepita_parzialmente"}).implementation).toBe("none");
   const geo=getProposalGeography(row.id)!; expect(geo.scope).toBe(row.scope); expect(geo.areas).toEqual([row.area]); expect(geo.points).toHaveLength(0); expect(isProposalGeoreferenced(row.id)).toBe(false);
 });
 it("mantiene distinti i promotori dello stesso filone Settembrini", () => {
   const a=PUBLIC_PROPOSALS.find(p=>p.id==="via-settembrini-illuminazione-cristiano-villella-2026")!;
   const b=PUBLIC_PROPOSALS.find(p=>p.id==="via-settembrini-illuminazione-pagliaro-2026")!;
   expect(a).toBeTruthy(); expect(b).toBeTruthy(); expect(a.threadId).toBe(b.threadId); expect(a.promoterId).not.toBe(b.promoterId);
 });
});


describe("Scouting 3 dicembre — Bucolia e Piazza Mazzini, gate end-to-end", () => {
 const rows = [
  {
    "id": "illuminazione-bucolia-branca-raso-2026",
    "primary": "4",
    "secondary": [
      "8"
    ],
    "count": 6,
    "scope": "citywide",
    "area": "intera_citta",
    "dates": [
      "2026-11-16",
      "2026-12-02"
    ],
    "authority": "https://www.comune.lamezia-terme.cz.it/it/unita_organizzative/servizio-controllo-di-gestione-delle-manutenzioni",
    "authorityRole": "involved"
  },
  {
    "id": "piazza-mazzini-accesso-progetto-cristiano-villella-2026",
    "primary": "GOVE",
    "secondary": [
      "5",
      "9"
    ],
    "count": 2,
    "scope": "area",
    "area": "nicastro",
    "dates": [
      "2026-09-30",
      "2026-12-02"
    ],
    "authority": "https://www.comune.lamezia-terme.cz.it/it/documenti_pubblici/regolamento-di-funzionamento-del-consiglio-comunale-modificato-con-deliberazione-di-consiglio-comunale-n-1-del-31-01-2025",
    "authorityRole": "primary"
  }
] as const;
 it("preserva le 15 materie ufficiali e l'unicità degli ID", () => {
   const subjects=getAllPaPublicServiceSubjects(); expect(subjects).toHaveLength(15); expect(new Set(subjects.map(s=>s.code)).size).toBe(15);
   subjects.forEach(s=>expect(s.label && s.uri && s.schemeUri && s.authority).toBeTruthy());
   expect(new Set(PUBLIC_PROPOSALS.map(p=>p.id)).size).toBe(PUBLIC_PROPOSALS.length);
 });
 for (const row of rows) it("verifica il record completo: "+row.id, () => {
   const matches=PUBLIC_PROPOSALS.filter(p=>p.id===row.id); expect(matches).toHaveLength(1);
   const p=matches[0]!; expect(p.sourceUrl).toMatch(/^https:\/\//); expect(p.institutionalRecipient).toBeTruthy();
   expect(getCanonicalProposalPresentationIds()).toContain(row.id);
   const c=getCanonicalProposalPresentation(p); expect(c.proposalId).toBe(row.id); expect(c.request).toBeTruthy(); expect(c.measures).toHaveLength(row.count);
   const primary=getProposalPrimaryPaSubject(p); expect(primary.code).toBe(row.primary); expect(primary.source).toBe(row.primary==="GOVE"?"EU Data Theme":"schema.gov.it / AgID");
   const secondaries=getProposalSecondaryPaSubjects(p); expect(secondaries.map(s=>s.code)).toEqual([...row.secondary]); expect(secondaries.every(s=>s.uri!==primary.uri)).toBe(true);
   const competence=getProposalInstitutionalCompetence(p); expect(competence.sourceAddressee).toBe(p.institutionalRecipient); expect(competence.publicAddressee).toBeTruthy(); expect(competence.assessmentStatus).toBe("partially_verified");
   if (row.authorityRole==="primary") {expect(competence.primaryAuthority?.sourceUrl).toBe(row.authority); expect(competence.involvedAuthorities).toEqual([]);} else {expect(competence.primaryAuthority).toBeUndefined(); expect(competence.involvedAuthorities.map(a=>a.sourceUrl)).toContain(row.authority);}
   const unrelated=getProposalInstitutionalCompetence({id:"unrelated-scouting-3-dec-test",institutionalRecipient:p.institutionalRecipient}); expect(unrelated.assessmentStatus).toBe("not_assessed"); expect(unrelated.primaryAuthority).toBeUndefined(); expect(unrelated.involvedAuthorities).toEqual([]);
   expect(p.events.map(e=>e.type)).toEqual(["emersione","aggiornamento"]); expect(p.events.map(e=>e.date)).toEqual([...row.dates]); expect(p.firstSeen).toBe(row.dates[0]); expect(p.lastUpdated).toBe(row.dates[1]); expect(p.linkedActs).toHaveLength(0);
   const state=getProposalInstitutionalState(p); expect(state.hasFormalization).toBe(false); expect(state.hasInstitutionalFollowUp).toBe(false); expect(state.publicState).toBe("segnalata"); expect(state.implementation).toBe("none");
   expect(getProposalInstitutionalState({...p,events:[...p.events,{...p.events[0]!,type:"petizione"}]}).hasFormalization).toBe(false);
   expect(getProposalInstitutionalState({...p,status:"recepita_parzialmente"}).implementation).toBe("none");
   const geo=getProposalGeography(row.id)!; expect(geo.scope).toBe(row.scope); expect(geo.areas).toEqual([row.area]); expect(geo.points).toHaveLength(0); expect(isProposalGeoreferenced(row.id)).toBe(false);
 });
});


describe("Scouting 4 dicembre — via Cerasolo", () => {
 it("verifica il record completo senza inferire competenza o attuazione", () => {
  const id="via-cerasolo-ripristino-idrico-residenti-2026"; const matches=PUBLIC_PROPOSALS.filter(p=>p.id===id); expect(matches).toHaveLength(1); const p=matches[0]!;
  expect(p.institutionalRecipient).toBe("Amministrazione comunale, Sorical e Aterp"); expect(p.sourceUrl).toBe("https://www.lametino.it/ultimora/lamezia-perdita-dacqua-in-via-cerasolo-disagi-insostenibili.html");
  expect(getCanonicalProposalPresentationIds()).toContain(id); const c=getCanonicalProposalPresentation(p); expect(c.proposalId).toBe(id); expect(c.request).toBeTruthy(); expect(c.measures).toHaveLength(2);
  const subjects=getAllPaPublicServiceSubjects(); expect(subjects).toHaveLength(15); expect(new Set(subjects.map(s=>s.code)).size).toBe(15); subjects.forEach(s=>expect(s.label && s.uri && s.schemeUri && s.authority).toBeTruthy());
  const primary=getProposalPrimaryPaSubject(p); expect(primary.code).toBe("11"); expect(primary.source).toBe("schema.gov.it / AgID"); expect(getProposalSecondaryPaSubjects(p)).toEqual([]);
  const competence=getProposalInstitutionalCompetence(p); expect(competence.sourceAddressee).toBe(p.institutionalRecipient); expect(competence.publicAddressee).toBeTruthy(); expect(competence.assessmentStatus).toBe("not_assessed"); expect(competence.primaryAuthority).toBeUndefined(); expect(competence.involvedAuthorities).toEqual([]);
  expect(p.firstSeen).toBe("2026-12-03"); expect(p.lastUpdated).toBe("2026-12-17"); expect(p.events.map(e=>e.type)).toEqual(["emersione","aggiornamento"]); expect(p.events.map(e=>e.date)).toEqual(["2026-12-03","2026-12-17"]); expect(p.events[1]?.sourceUrl).toBe("https://www.lameziaterme.it/lamezia-cristiano-villella-perdita-dacqua-da-tre-mesi-in-via-cesarolo/"); expect(p.events[1]?.summary).toContain("Cristiano e Villella"); expect(p.promoterId).toBe("residenti-via-cerasolo"); expect(p.linkedActs).toHaveLength(0);
  const state=getProposalInstitutionalState(p); expect(state.publicState).toBe("segnalata"); expect(state.hasFormalization).toBe(false); expect(state.hasInstitutionalFollowUp).toBe(false); expect(state.implementation).toBe("none");
  expect(getProposalInstitutionalState({...p,events:[...p.events,{...p.events[0]!,type:"petizione"}]}).hasFormalization).toBe(false); expect(getProposalInstitutionalState({...p,status:"recepita_parzialmente"}).implementation).toBe("none");
  const geo=getProposalGeography(id)!; expect(geo.scope).toBe("area"); expect(geo.areas).toEqual(["sambiase"]); expect(geo.points).toHaveLength(0); expect(isProposalGeoreferenced(id)).toBe(false);
 });
});


describe("Scouting 5 dicembre — regolamento soggiorno e riscaldamento scolastico", () => {
 const rows=[
  {
    "id": "imposta-soggiorno-revisione-regolamento-masi-2026",
    "primary": "9",
    "secondary": [
      "2",
      "7"
    ],
    "count": 5,
    "scope": "citywide",
    "area": "intera_citta",
    "source": "https://www.lametino.it/ultime/lamezia-masi-pd-su-imposta-di-soggiorno-regolamento-pieno-di-contraddizioni-va-riscritto.html",
    "recipient": "Giunta comunale di Lamezia Terme",
    "authority": "https://www.gazzettaufficiale.it/atto/serie_generale/caricaArticolo?art.codiceRedazionale=011G0066&art.dataPubblicazioneGazzetta=2011-03-23&art.flagTipoArticolo=0&art.idArticolo=4&art.idGruppo=0&art.idSottoArticolo=1&art.idSottoArticolo1=10&art.progressivo=0&art.versione=1",
    "events": [
      "emersione"
    ]
  },
  {
    "id": "campanella-fiorentino-riscaldamento-vescio-2026",
    "primary": "1",
    "secondary": [],
    "count": 3,
    "scope": "area",
    "area": "nicastro",
    "source": "https://www.lameziaterme.it/polo-liceale-freddo-studenti-costretti-portare-coperte/",
    "recipient": "Provincia di Catanzaro — in coordinamento con la dirigenza scolastica",
    "authority": "https://www.gazzettaufficiale.it/atto/serie_generale/caricaArticoloDefault/originario?atto.codiceRedazionale=098A7441&atto.dataPubblicazioneGazzetta=1998-08-20&atto.tipoProvvedimento=CIRCOLARE",
    "events": [
      "emersione",
      "aggiornamento",
      "risposta_istituzionale"
    ]
  }
] as const;
 it("preserva il catalogo ufficiale integrale e gli ID univoci",()=>{const subjects=getAllPaPublicServiceSubjects(); expect(subjects).toHaveLength(15); expect(new Set(subjects.map(s=>s.code)).size).toBe(15); subjects.forEach(s=>expect(s.label && s.uri && s.schemeUri && s.authority).toBeTruthy()); expect(new Set(PUBLIC_PROPOSALS.map(p=>p.id)).size).toBe(PUBLIC_PROPOSALS.length);});
 for(const row of rows) it("verifica il record completo "+row.id,()=>{
 const matches=PUBLIC_PROPOSALS.filter(p=>p.id===row.id); expect(matches).toHaveLength(1); const p=matches[0]!; expect(p.sourceUrl).toBe(row.source); expect(p.institutionalRecipient).toBe(row.recipient);
 expect(getCanonicalProposalPresentationIds()).toContain(row.id); const c=getCanonicalProposalPresentation(p); expect(c.proposalId).toBe(row.id); expect(c.request).toBeTruthy(); expect(c.measures).toHaveLength(row.count);
 const primary=getProposalPrimaryPaSubject(p); expect(primary.code).toBe(row.primary); expect(primary.source).toBe("schema.gov.it / AgID"); const secondaries=getProposalSecondaryPaSubjects(p); expect(secondaries.map(s=>s.code)).toEqual([...row.secondary]); expect(secondaries.every(s=>s.uri!==primary.uri)).toBe(true);
 const competence=getProposalInstitutionalCompetence(p); expect(competence.sourceAddressee).toBe(row.recipient); expect(competence.publicAddressee).toBeTruthy(); expect(competence.assessmentStatus).toBe("partially_verified"); expect(competence.primaryAuthority?.sourceUrl).toBe(row.authority);
 const unrelated=getProposalInstitutionalCompetence({id:"unrelated-scouting-5-dec-test",institutionalRecipient:p.institutionalRecipient}); expect(unrelated.assessmentStatus).toBe("not_assessed"); expect(unrelated.primaryAuthority).toBeUndefined();
 expect(p.events.map(e=>e.type)).toEqual([...row.events]); expect(p.events.every(e=>e.date==="2026-12-04")).toBe(true); expect(p.firstSeen).toBe("2026-12-04"); expect(p.lastUpdated).toBe(p.firstSeen); expect(p.linkedActs).toHaveLength(0);
 const isCampanella=row.id==="campanella-fiorentino-riscaldamento-vescio-2026";
 const state=getProposalInstitutionalState(p); expect(state.hasFormalization).toBe(false); expect(state.hasInstitutionalFollowUp).toBe(isCampanella); expect(state.publicState).toBe(isCampanella ? "con_seguito" : "segnalata"); expect(state.implementation).toBe("none");
 if (isCampanella) {
   expect(p.events[1]?.summary).toContain("5 dicembre");
   expect(p.events[2]).toMatchObject({sourceUrl:"https://www.lametino.it/ultimora/lamezia-provincia-su-riscaldamenti-al-campanella-fiorentino-intervenuti-subito-dopo-la-segnalazione.html",evidenceLevel:"fonte_stampa"});
   expect(p.events[2]?.summary).toContain("l’effettivo ripristino non è confermato");
   expect(c.editorialNote).toContain("prima dell’appello");
   expect(state.progressStage).toBe("risposta_ricevuta");
 }
 expect(getProposalInstitutionalState({...p,events:[...p.events,{...p.events[0]!,type:"petizione"}]}).hasFormalization).toBe(false); expect(getProposalInstitutionalState({...p,status:"recepita_parzialmente"}).implementation).toBe("none");
 const g=getProposalGeography(row.id)!; expect(g.scope).toBe(row.scope); expect(g.areas).toEqual([row.area]); expect(g.points).toHaveLength(0); expect(isProposalGeoreferenced(row.id)).toBe(false);
 });
});

describe("Scouting 6 dicembre — sicurezza e mobilità, gate congiunto",()=>{
 const rows=[
  {id:"polizia-locale-mobilita-serratore-vescio-2026", source:"https://cityonelamezia.it/2026/09/29/polizia-locale-mozione-serratore-vescio-chiarezza-sulla-mobilita-degli-agenti-urgente-rafforzare-lorganico/", recipient:"Sindaco e Amministrazione comunale di Lamezia Terme", status:"respinta", count:5, publicState:"con_seguito", competence:"partially_verified", dates:["2026-09-29","2026-10-12","2026-10-12","2026-12-05"], events:["emersione","discussione","risposta_istituzionale","aggiornamento"]},
  {id:"sicurezza-controlli-prefettura-branca-raso-2026", source:"https://www.lameziaterme.it/lamezia-allarme-sicurezza-dopo-aggressione-durante-un-furto-in-casa/", recipient:"Prefetto di Catanzaro, Sindaco di Lamezia Terme e forze dell’ordine", status:"proposta_emersa", count:5, publicState:"segnalata", competence:"not_assessed", dates:["2026-12-04","2026-12-07"],events:["emersione","aggiornamento"]},
 ] as const;
 it("preserva il catalogo ufficiale completo e gli ID univoci",()=>{
  const subjects=getAllPaPublicServiceSubjects(); expect(subjects).toHaveLength(15);
  expect(new Set(subjects.map(s=>s.code)).size).toBe(15);
  subjects.forEach(s=>expect(s.label && s.uri && s.schemeUri && s.authority).toBeTruthy());
  expect(new Set(PUBLIC_PROPOSALS.map(p=>p.id)).size).toBe(PUBLIC_PROPOSALS.length);
 });
 for(const row of rows) it("verifica il record completo "+row.id,()=>{
  const matches=PUBLIC_PROPOSALS.filter(p=>p.id===row.id); expect(matches).toHaveLength(1); const p=matches[0]!;
  expect(p.sourceUrl).toBe(row.source); expect(p.institutionalRecipient).toBe(row.recipient); expect(p.status).toBe(row.status);
  expect(getCanonicalProposalPresentationIds()).toContain(row.id);
  const c=getCanonicalProposalPresentation(p); expect(c.proposalId).toBe(row.id); expect(c.request).toBeTruthy(); expect(c.measures).toHaveLength(row.count);
  const primary=getProposalPrimaryPaSubject(p); expect(primary.code).toBe("8"); expect(primary.source).toBe("schema.gov.it / AgID");
  expect(getProposalSecondaryPaSubjects(p)).toEqual([]);
  const competence=getProposalInstitutionalCompetence(p); expect(competence.sourceAddressee).toBe(row.recipient); expect(competence.publicAddressee).toBeTruthy(); expect(competence.assessmentStatus).toBe(row.competence);
  if(row.competence==="partially_verified") expect(competence.primaryAuthority?.sourceUrl).toBe("https://www.comune.lamezia-terme.cz.it/it/news/mobilita-volontaria-esterna-istruttore-di-vigilanza"); else expect(competence.primaryAuthority).toBeUndefined();
  const unrelated=getProposalInstitutionalCompetence({id:"unrelated-scouting-6-dec-test",institutionalRecipient:p.institutionalRecipient});
  expect(unrelated.assessmentStatus).toBe("not_assessed"); expect(unrelated.primaryAuthority).toBeUndefined();
  expect(p.events.map(e=>e.type)).toEqual([...row.events]); expect(p.events.map(e=>e.date)).toEqual([...row.dates]);
  expect(p.firstSeen).toBe(row.dates[0]); expect(p.lastUpdated).toBe(row.dates[row.dates.length-1]); expect(new Set(p.events.map(e=>e.id)).size).toBe(p.events.length);
  const state=getProposalInstitutionalState(p); expect(state.hasFormalization).toBe(false); expect(state.publicState).toBe(row.publicState); expect(state.implementation).toBe("none");
  expect(getProposalInstitutionalState({...p,events:[...p.events,{...p.events[0]!,type:"petizione"}]}).hasFormalization).toBe(false);
  expect(getProposalInstitutionalState({...p,status:"recepita_parzialmente"}).implementation).toBe("none");
  const g=getProposalGeography(row.id)!; expect(g.scope).toBe("citywide"); expect(g.areas).toEqual(["intera_citta"]); expect(g.points).toHaveLength(0); expect(isProposalGeoreferenced(row.id)).toBe(false);
 });
});

describe("Scouting 7 dicembre — videosorveglianza e confronto sindacale, gate congiunto",()=>{
 const rows=[
  {
    "id": "videosorveglianza-urbana-liberali-2026",
    "source": "https://www.lameziaterme.it/sicurezza-lamezia-liberali-che-fine-ha-fatto-videosorveglianza/",
    "recipient": "Sindaco e Amministrazione comunale di Lamezia Terme",
    "date": "2026-12-06",
    "primary": "8",
    "secondary": [],
    "count": 5,
    "competence": "partially_verified"
  },
  {
    "id": "polizia-locale-confronto-sindacale-csa-cisal-2026",
    "source": "https://cityonelamezia.it/2026/12/05/lamezia-tensione-sulla-riorganizzazione-della-polizia-locale-il-sindacato-si-rivolge-alla-prefettura/",
    "recipient": "Sindaco di Lamezia Terme e Prefettura di Catanzaro",
    "date": "2026-12-05",
    "primary": "3",
    "secondary": [
      "8"
    ],
    "count": 3,
    "competence": "not_assessed"
  }
] as const;
 it("preserva catalogo ufficiale integrale e identificativi univoci",()=>{
  const subjects=getAllPaPublicServiceSubjects(); expect(subjects).toHaveLength(15);
  expect(new Set(subjects.map(s=>s.code)).size).toBe(15);
  subjects.forEach(s=>expect(s.label && s.uri && s.schemeUri && s.authority).toBeTruthy());
  expect(new Set(PUBLIC_PROPOSALS.map(p=>p.id)).size).toBe(PUBLIC_PROPOSALS.length);
 });
 for(const row of rows) it("verifica il record completo "+row.id,()=>{
  const matches=PUBLIC_PROPOSALS.filter(p=>p.id===row.id); expect(matches).toHaveLength(1); const p=matches[0]!;
  expect(p.sourceUrl).toBe(row.source); expect(p.institutionalRecipient).toBe(row.recipient); expect(p.status).toBe("proposta_emersa");
  expect(getCanonicalProposalPresentationIds()).toContain(row.id); const c=getCanonicalProposalPresentation(p); expect(c.proposalId).toBe(row.id); expect(c.request).toBeTruthy(); expect(c.measures).toHaveLength(row.count);
  const primary=getProposalPrimaryPaSubject(p); expect(primary.code).toBe(row.primary); expect(primary.source).toBe("schema.gov.it / AgID");
  const secondaries=getProposalSecondaryPaSubjects(p); expect(secondaries.map(s=>s.code)).toEqual([...row.secondary]); expect(secondaries.every(s=>s.uri!==primary.uri)).toBe(true);
  const competence=getProposalInstitutionalCompetence(p); expect(competence.sourceAddressee).toBe(row.recipient); expect(competence.publicAddressee).toBeTruthy(); expect(competence.assessmentStatus).toBe(row.competence);
  if(row.competence==="partially_verified") expect(competence.primaryAuthority?.sourceUrl).toBe("https://ponlegalita.interno.gov.it/node/12020"); else {expect(competence.primaryAuthority).toBeUndefined(); expect(competence.involvedAuthorities).toEqual([]);}
  const unrelated=getProposalInstitutionalCompetence({id:"unrelated-scouting-7-dec-test",institutionalRecipient:p.institutionalRecipient}); expect(unrelated.assessmentStatus).toBe("not_assessed"); expect(unrelated.primaryAuthority).toBeUndefined();
  expect(p.events.map(e=>e.type)).toEqual(["emersione"]); expect(p.events.map(e=>e.date)).toEqual([row.date]); expect(p.firstSeen).toBe(row.date); expect(p.lastUpdated).toBe(row.date); expect(p.linkedActs).toHaveLength(0);
  const state=getProposalInstitutionalState(p); expect(state.hasFormalization).toBe(false); expect(state.hasInstitutionalFollowUp).toBe(false); expect(state.publicState).toBe("segnalata"); expect(state.implementation).toBe("none");
  expect(getProposalInstitutionalState({...p,events:[...p.events,{...p.events[0]!,type:"petizione"}]}).hasFormalization).toBe(false);
  expect(getProposalInstitutionalState({...p,status:"recepita_parzialmente"}).implementation).toBe("none");
  const g=getProposalGeography(row.id)!; expect(g.scope).toBe("citywide"); expect(g.areas).toEqual(["intera_citta"]); expect(g.points).toHaveLength(0); expect(isProposalGeoreferenced(row.id)).toBe(false);
 });
});


describe("Scouting 8 dicembre — Costabile, UNICEF, mercato: gate congiunto",()=>{
 const rows=[
  {
    "id": "teatro-costabile-cronoprogramma-vescio-2026",
    "source": "https://www.lameziaterme.it/teatro-costabile-vescio-interroga-comune-quando-riaprira/",
    "recipient": "Amministrazione comunale di Lamezia Terme",
    "primary": "10",
    "secondary": [
      "5"
    ],
    "count": 4,
    "competence": "not_assessed",
    "status": "proposta_emersa",
    "publicState": "segnalata",
    "formal": false,
    "events": [
      "emersione",
      "aggiornamento"
    ],
    "dates": [
      "2026-12-07",
      "2026-12-11"
    ],
    "scope": "area",
    "areas": [
      "sambiase"
    ],
    "thread": "sambiase-teatro-costabile-lavori-riapertura-2026"
  },
  {
    "id": "audizione-unicef-diritti-infanzia-vitale-2026",
    "source": "https://www.lameziaterme.it/unicef-mancata-audizione-in-commissione-occasione-persa-di-confronto/",
    "recipient": "Presidente della III Commissione consiliare permanente",
    "primary": "2",
    "secondary": [],
    "count": 1,
    "competence": "partially_verified",
    "status": "proposta_emersa",
    "publicState": "segnalata",
    "formal": false,
    "events": [
      "emersione"
    ],
    "dates": [
      "2026-12-07"
    ],
    "scope": "citywide",
    "areas": [
      "intera_citta"
    ],
    "thread": "diritti-infanzia-audizione-unicef-lamezia"
  },
  {
    "id": "mercato-pino-cosentino-anticipo-goia-fenapi-2026",
    "source": "https://cloud.municipiumapp.it/s3/3458/allegati/ordinanza-spostamento-mercato.pdf",
    "recipient": "Comune di Lamezia Terme",
    "primary": "12",
    "secondary": [],
    "count": 1,
    "competence": "verified",
    "status": "recepita_integralmente",
    "publicState": "con_seguito",
    "formal": true,
    "events": [
      "deposito",
      "recepimento"
    ],
    "dates": [
      "2026-11-24",
      "2026-11-25"
    ],
    "scope": "area",
    "areas": [
      "sambiase"
    ],
    "thread": "mercato-pino-cosentino-calendario"
  }
] as const;
 it("mantiene tutte le 15 materie e ID unici",()=>{const s=getAllPaPublicServiceSubjects();expect(s).toHaveLength(15);expect(new Set(s.map(x=>x.code)).size).toBe(15);s.forEach(x=>expect(x.label&&x.uri&&x.schemeUri&&x.authority).toBeTruthy());expect(new Set(PUBLIC_PROPOSALS.map(p=>p.id)).size).toBe(PUBLIC_PROPOSALS.length);});
 for(const row of rows) it("verifica "+row.id,()=>{const matches=PUBLIC_PROPOSALS.filter(p=>p.id===row.id);expect(matches).toHaveLength(1);const p=matches[0]!;expect(p.sourceUrl).toBe(row.source);expect(p.institutionalRecipient).toBe(row.recipient);expect(p.threadId).toBe(row.thread);expect(p.status).toBe(row.status);expect(getCanonicalProposalPresentationIds()).toContain(row.id);const c=getCanonicalProposalPresentation(p);expect(c.proposalId).toBe(row.id);expect(c.request).toBeTruthy();expect(c.measures).toHaveLength(row.count);const primary=getProposalPrimaryPaSubject(p);expect(primary.code).toBe(row.primary);expect(primary.source).toBe("schema.gov.it / AgID");const secondary=getProposalSecondaryPaSubjects(p);expect(secondary.map(s=>s.code)).toEqual([...row.secondary]);expect(secondary.every(s=>s.uri!==primary.uri)).toBe(true);const a=getProposalInstitutionalCompetence(p);expect(a.sourceAddressee).toBe(row.recipient);expect(a.publicAddressee).toBeTruthy();expect(a.assessmentStatus).toBe(row.competence);if(row.competence==="not_assessed") expect(a.primaryAuthority).toBeUndefined();else expect(a.primaryAuthority?.sourceUrl).toBeTruthy();const unrelated=getProposalInstitutionalCompetence({id:"unrelated-scouting-8-dec",institutionalRecipient:p.institutionalRecipient});expect(unrelated.assessmentStatus).toBe("not_assessed");expect(unrelated.primaryAuthority).toBeUndefined();expect(p.events.map(e=>e.type)).toEqual([...row.events]);expect(p.events.map(e=>e.date)).toEqual([...row.dates]);expect(new Set(p.events.map(e=>e.id)).size).toBe(p.events.length);expect(p.firstSeen).toBe(row.dates[0]);expect(p.lastUpdated).toBe(row.dates[row.dates.length-1]);const state=getProposalInstitutionalState(p);expect(state.hasFormalization).toBe(row.formal);expect(state.publicState).toBe(row.publicState);expect(state.implementation).toBe("none");expect(getProposalInstitutionalState({...p,status:"proposta_emersa",events:[{...p.events[0]!,type:"petizione"}]}).hasFormalization).toBe(false);expect(getProposalInstitutionalState({...p,status:"recepita_integralmente"}).implementation).toBe("none");const g=getProposalGeography(row.id)!;expect(g.scope).toBe(row.scope);expect(g.areas).toEqual([...row.areas]);expect(g.points).toHaveLength(0);expect(isProposalGeoreferenced(row.id)).toBe(false);});
});


describe("Scouting 9 dicembre — aggiornamento Branca–Raso",()=>{
 it("mantiene la stessa proposta e non trasforma l’interrogazione annunciata in deposito",()=>{
  const p=PUBLIC_PROPOSALS.find(p=>p.id==="sicurezza-controlli-prefettura-branca-raso-2026")!;
  expect(PUBLIC_PROPOSALS.filter(x=>x.id===p.id)).toHaveLength(1);
  expect(p.events.at(-1)?.sourceUrl).toBe("https://www.lameziaterme.it/rapina-farmacia-furci-branca-raso-piu-sicurezza/");
  expect(p.events.at(-1)?.type).toBe("aggiornamento");
  expect(getCanonicalProposalPresentation(p).actionTypes).toContain("trasparenza");
  expect(getProposalInstitutionalState(p).hasFormalization).toBe(false);
  expect(getProposalInstitutionalState(p).implementation).toBe("none");
 });
});


describe("Scouting 9 dicembre — Italia delle Identità",()=>{
 it("verifica acquisizione, canonical, materia, destinatario, competenza, stato e geografia sullo stesso ID",()=>{
  const id="sicurezza-organici-italia-delle-identita-2026"; const matches=PUBLIC_PROPOSALS.filter(p=>p.id===id); expect(matches).toHaveLength(1); const p=matches[0]!;
  expect(p.sourceUrl).toBe("https://www.lameziaterme.it/rapina-farmacia-furci-italia-delle-identita-piu-controlli-sicurezza/"); expect(p.institutionalRecipient).toBe("Istituzioni competenti (non specificate nel comunicato)"); expect(p.firstSeen).toBe("2026-12-07"); expect(p.lastUpdated).toBe("2026-12-07");
  expect(getAllPaPublicServiceSubjects()).toHaveLength(15); expect(new Set(PUBLIC_PROPOSALS.map(p=>p.id)).size).toBe(PUBLIC_PROPOSALS.length);
  expect(getCanonicalProposalPresentationIds()).toContain(id); const c=getCanonicalProposalPresentation(p); expect(c.proposalId).toBe(id); expect(c.measures).toHaveLength(3);
  const primary=getProposalPrimaryPaSubject(p); expect(primary.code).toBe("8"); expect(primary.source).toBe("schema.gov.it / AgID"); expect(getProposalSecondaryPaSubjects(p)).toEqual([]);
  const competence=getProposalInstitutionalCompetence(p); expect(competence.sourceAddressee).toBe(p.institutionalRecipient); expect(competence.publicAddressee).toBeTruthy(); expect(competence.assessmentStatus).toBe("not_assessed"); expect(competence.primaryAuthority).toBeUndefined();
  expect(p.status).toBe("proposta_emersa"); expect(p.events.map(e=>e.type)).toEqual(["emersione"]); expect(p.events[0]?.sourceUrl).toBe(p.sourceUrl); const state=getProposalInstitutionalState(p); expect(state.publicState).toBe("segnalata"); expect(state.hasFormalization).toBe(false); expect(state.implementation).toBe("none");
  expect(getProposalInstitutionalState({...p,events:[...p.events,{...p.events[0]!,type:"petizione"}]}).hasFormalization).toBe(false); expect(getProposalInstitutionalState({...p,status:"recepita_parzialmente"}).implementation).toBe("none");
  const g=getProposalGeography(id)!; expect(g.scope).toBe("citywide"); expect(g.areas).toEqual(["intera_citta"]); expect(g.points).toHaveLength(0); expect(isProposalGeoreferenced(id)).toBe(false);
 });
});


describe("Scouting 10 dicembre — Numistrano, seguito riferito",()=>{it("mantiene la discussione senza inferire rigetto o attuazione",()=>{const p=PUBLIC_PROPOSALS.find(x=>x.id==="corso-numistrano-isola-pedonale-natalizia-branca-raso-2026")!;expect(p.events.at(-1)?.sourceUrl).toBe("https://lanuovacalabria.it/lamezia-terme-branca-immacolata-senza-eventi-su-corso-numistrano");expect(p.events.at(-1)?.type).toBe("aggiornamento");expect(p.status).toBe("discussa");expect(getProposalInstitutionalState(p).implementation).toBe("none");expect(getProposalInstitutionalState(p).publicState).toBe("con_seguito");});});


describe("Scouting 11 dicembre — isola ecologica Rotoli",()=>{it("verifica acquisizione, canone, semantica, destinatario, competenza, stato e geografia sullo stesso ID",()=>{
const id="isola-ecologica-rotoli-organizzazione-masi-2026";const matches=PUBLIC_PROPOSALS.filter(p=>p.id===id);expect(matches).toHaveLength(1);const p=matches[0]!;expect(p.sourceUrl).toBe("https://www.lameziaterme.it/rotoli-masi-chiarezza-su-code-attese-isola-ecologica/");expect(p.promoterId).toBe("gennarino-masi");expect(p.institutionalRecipient).toBe("Sindaco e assessore comunale competente per ambiente e rifiuti");expect(p.firstSeen).toBe("2026-12-10");expect(p.lastUpdated).toBe("2026-12-10");expect(p.events.map(e=>e.type)).toEqual(["emersione"]);expect(p.events[0]?.sourceUrl).toBe(p.sourceUrl);expect(p.status).toBe("proposta_emersa");expect(getCanonicalProposalPresentationIds()).toContain(id);const c=getCanonicalProposalPresentation(p);expect(c.proposalId).toBe(id);expect(c.request).toBeTruthy();expect(c.measures).toHaveLength(6);const catalogue=getAllPaPublicServiceSubjects();expect(catalogue).toHaveLength(15);expect(new Set(catalogue.map(x=>x.code)).size).toBe(15);catalogue.forEach(x=>expect(x.label&&x.uri&&x.schemeUri&&x.authority).toBeTruthy());const primary=getProposalPrimaryPaSubject(p);expect(primary.code).toBe("11");expect(primary.source).toBe("schema.gov.it / AgID");expect(getProposalSecondaryPaSubjects(p)).toEqual([]);const a=getProposalInstitutionalCompetence(p);expect(a.sourceAddressee).toBe(p.institutionalRecipient);expect(a.publicAddressee).toBeTruthy();expect(a.assessmentStatus).toBe("partially_verified");expect(a.primaryAuthority?.sourceUrl).toBe("https://www.comune.lamezia-terme.cz.it/it/news/115178/isola-ecologica");expect(getProposalInstitutionalCompetence({id:"unrelated-11-dec",institutionalRecipient:p.institutionalRecipient}).assessmentStatus).toBe("not_assessed");const state=getProposalInstitutionalState(p);expect(state.hasFormalization).toBe(false);expect(state.publicState).toBe("segnalata");expect(state.implementation).toBe("none");expect(getProposalInstitutionalState({...p,events:[{...p.events[0]!,type:"petizione"}]}).hasFormalization).toBe(false);expect(getProposalInstitutionalState({...p,status:"recepita_integralmente"}).implementation).toBe("none");const g=getProposalGeography(id)!;expect(g.scope).toBe("area");expect(g.areas).toEqual(["nicastro"]);expect(g.points).toHaveLength(0);expect(isProposalGeoreferenced(id)).toBe(false);expect(new Set(PUBLIC_PROPOSALS.map(x=>x.id)).size).toBe(PUBLIC_PROPOSALS.length);
});});


describe("Teatro Costabile: contesto ministeriale senza seguito inferito", () => {
  it("espone solo l’antecedente ufficiale e lascia distinta la richiesta di dicembre", () => {
    const p = PUBLIC_PROPOSALS.find((proposal) => proposal.id === "teatro-costabile-cronoprogramma-vescio-2026")!;
    expect(p.evidenceLevel).toBe("fonte_stampa");
    expect(p.linkedActs).toHaveLength(0);
    const context = p.events.at(-1)!;
    expect(context).toMatchObject({
      type: "aggiornamento",
      evidenceLevel: "fonte_ufficiale",
      sourceUrl: "https://trasparenza.cultura.gov.it/archivio96_atti-a-rilevanza-esterna-o-provvedimenti-di-tutela-e-valorizzazione_0_339851_950_1.html",
    });
    expect(context.summary).toMatch(/24 settembre.*10308-P del 28 settembre 2026.*non una risposta all’interrogazione/);
    expect(context.summary).toContain("né la data di riapertura");
    expect(getProposalInstitutionalState(p)).toMatchObject({
      publicState: "segnalata", hasFormalization: false, hasInstitutionalFollowUp: false, implementation: "none",
    });
  });
});


describe("Scouting 12 dicembre — servizi, sport e Polizia Locale", () => {
  const cases12 = [
  {
    "id": "polizia-locale-turni-organico-cristiano-villella-2026",
    "primary": "8",
    "secondary": [],
    "scope": "citywide",
    "areas": [
      "intera_citta"
    ],
    "assessment": "not_assessed",
    "recipient": "Giunta e Consiglio comunale di Lamezia Terme",
    "promoterId": "massimo-cristiano-carmine-villella-futuro-nazionale",
    "url": "https://www.lametino.it/ultime/lamezia-consiglieri-cristiano-e-villella-presentano-interrogazione-su-carenza-personale-polizia-locale-e-sicurezza-urbana.html",
    "measures": 4,
    "authorityUrl": null
  },
  {
    "id": "palasparti-cronoprogramma-vitale-2026",
    "primary": "10",
    "secondary": [
      "5"
    ],
    "scope": "area",
    "areas": [
      "sambiase"
    ],
    "assessment": "not_assessed",
    "recipient": "Amministrazione comunale di Lamezia Terme",
    "promoterId": "annita-vitale",
    "url": "https://www.lameziaterme.it/palasparti-ancora-chiuso-vitale-servono-tempi-certi/",
    "measures": 4,
    "authorityUrl": null
  },
  {
    "id": "trasporto-scolastico-accessibile-progetto-civico-italia-2026",
    "primary": "4",
    "secondary": [
      "1",
      "2"
    ],
    "scope": "citywide",
    "areas": [
      "intera_citta"
    ],
    "assessment": "partially_verified",
    "recipient": "Amministrazione comunale di Lamezia Terme",
    "promoterId": "progetto-civico-italia-lamezia",
    "url": "https://www.corrieredilamezia.it/politica/2026_12_11/lamezia-lucchino-progetto-civico-italia-disabilita-e-trasporto-scolastico-i-voucher-non-bastano-a-fare-inclusione_69107/",
    "measures": 4,
    "authorityUrl": "https://comune.lamezia-terme.cz.it/it/news/115171/avviso-pubblico-per-l-assegnazione-di-voucher-per-trasporto-degli-alunni-con-disabilita"
  }
];
  it("preserva il catalogo ufficiale integrale e l'unicità degli ID", () => {
    const catalogue = getAllPaPublicServiceSubjects();
    expect(catalogue).toHaveLength(15);
    expect(new Set(catalogue.map(x => x.code)).size).toBe(15);
    catalogue.forEach(x => expect(x.label && x.uri && x.schemeUri && x.authority).toBeTruthy());
    expect(new Set(PUBLIC_PROPOSALS.map(p => p.id)).size).toBe(PUBLIC_PROPOSALS.length);
  });
  for (const c of cases12) {
    it("valida tutti i livelli per " + c.id, () => {
      const matches = PUBLIC_PROPOSALS.filter(p => p.id === c.id);
      expect(matches).toHaveLength(1);
      const p = matches[0]!;
      expect(p.sourceUrl).toBe(c.url);
      expect(p.promoterId).toBe(c.promoterId);
      expect(p.institutionalRecipient).toBe(c.recipient);
      expect(p.firstSeen).toBe("2026-12-11");
      const policeUpdate = c.id === "polizia-locale-turni-organico-cristiano-villella-2026";
      expect(p.lastUpdated).toBe(policeUpdate ? "2026-12-21" : "2026-12-11");
      expect(p.status).toBe("proposta_emersa");
      expect(p.events.map(e => e.type)).toEqual(policeUpdate ? ["emersione","aggiornamento","aggiornamento"] : ["emersione"]);
      if (policeUpdate) {
        expect(p.events[1]).toMatchObject({date:"2026-12-18",type:"aggiornamento",sourceUrl:"https://prefettura.interno.gov.it/it/prefetture/catanzaro/notizie/sicurezza-urbana",evidenceLevel:"fonte_ufficiale"});
        expect(getProposalInstitutionalState(p).hasInstitutionalFollowUp).toBe(false);
      }
      expect(p.events[0]?.sourceUrl).toBe(c.url);
      expect(getCanonicalProposalPresentationIds()).toContain(c.id);
      const presentation = getCanonicalProposalPresentation(p);
      expect(presentation.proposalId).toBe(c.id);
      expect(presentation.request).toBeTruthy();
      expect(presentation.measures).toHaveLength(c.measures);
      const primary = getProposalPrimaryPaSubject(p);
      expect(primary.code).toBe(c.primary);
      expect(primary.source).toBe("schema.gov.it / AgID");
      const secondary = getProposalSecondaryPaSubjects(p).map(s => s.code);
      expect(secondary).toEqual(c.secondary);
      expect(secondary).not.toContain(primary.code);
      const assessment = getProposalInstitutionalCompetence(p);
      expect(assessment.sourceAddressee).toBe(c.recipient);
      expect(assessment.publicAddressee).toBeTruthy();
      expect(assessment.assessmentStatus).toBe(c.assessment);
      if (c.authorityUrl) expect(assessment.primaryAuthority?.sourceUrl).toBe(c.authorityUrl);
      else expect(assessment.primaryAuthority).toBeUndefined();
      expect(getProposalInstitutionalCompetence({id:"unrelated-12-dec",institutionalRecipient:p.institutionalRecipient}).assessmentStatus).toBe("not_assessed");
      const state = getProposalInstitutionalState(p);
      expect(state.publicState).toBe("segnalata");
      expect(state.hasFormalization).toBe(false);
      expect(state.implementation).toBe("none");
      expect(getProposalInstitutionalState({...p,events:[{...p.events[0]!,type:"petizione"}]}).hasFormalization).toBe(false);
      expect(getProposalInstitutionalState({...p,status:"recepita_integralmente"}).implementation).toBe("none");
      const geography = getProposalGeography(c.id)!;
      expect(geography.scope).toBe(c.scope);
      expect(geography.areas).toEqual(c.areas);
      expect(geography.points).toHaveLength(0);
      expect(isProposalGeoreferenced(c.id)).toBe(false);
    });
  }
});


describe("Scouting 14 dicembre — Treno dei Due Mari", () => {
  it("verifica acquisizione, canone, tassonomia, competenza, stato e geografia sullo stesso ID", () => {
    const id = "treno-due-mari-barbuto-2026";
    const matches = PUBLIC_PROPOSALS.filter(p => p.id === id);
    expect(matches).toHaveLength(1);
    const p = matches[0]!;
    expect(p.sourceUrl).toBe("https://www.catanzaroinforma.it/politica/2026/12/13/caro-trasporti-di-natale-barbuto-m5s-deposita-interrogazione-urgente/436750/");
    expect(p.promoterId).toBe("elisabetta-barbuto-m5s");
    expect(p.institutionalRecipient).toBe("Presidente della Regione Calabria e Assessore regionale ai Trasporti");
    expect(p.firstSeen).toBe("2026-12-13");
    expect(p.lastUpdated).toBe("2026-12-14");
    expect(p.status).toBe("presentata_formalmente");
    expect(p.events.map(e => e.type)).toEqual(["emersione", "deposito"]);
    expect(p.events[0]?.sourceUrl).toBe(p.sourceUrl);
    expect(p.events[1]?.date).toBe("2026-12-14");
    expect(p.events[1]?.evidenceLevel).toBe("fonte_ufficiale");
    expect(p.events[1]?.sourceUrl).toBe("https://www.consiglioregionale.calabria.it/portale/BancheDati/SindacatoIspettivo/DettaglioIIM?leg=13&numero=271&tipo=INTERROGAZIONE&titolo=Misure+urgenti+per+contrastare+il+caro-trasporti+aereo%2C+ferroviario+e+su+gomma+in+vista+delle+festivit");
    expect(p.linkedActs).toEqual(["Consiglio regionale della Calabria — interrogazione n. 271 del 14 dicembre 2026, punto 4"]);
    expect(getCanonicalProposalPresentationIds()).toContain(id);
    const presentation = getCanonicalProposalPresentation(p);
    expect(presentation.proposalId).toBe(id);
    expect(presentation.request).toBeTruthy();
    expect(presentation.measures).toHaveLength(3);
    const catalogue = getAllPaPublicServiceSubjects();
    expect(catalogue).toHaveLength(15);
    expect(new Set(catalogue.map(x => x.code)).size).toBe(15);
    catalogue.forEach(x => expect(x.label && x.uri && x.schemeUri && x.authority).toBeTruthy());
    expect(new Set(PUBLIC_PROPOSALS.map(p => p.id)).size).toBe(PUBLIC_PROPOSALS.length);
    const primary = getProposalPrimaryPaSubject(p);
    expect(primary.code).toBe("4");
    expect(primary.source).toBe("schema.gov.it / AgID");
    expect(getProposalSecondaryPaSubjects(p)).toEqual([]);
    const assessment = getProposalInstitutionalCompetence(p);
    expect(assessment.sourceAddressee).toBe(p.institutionalRecipient);
    expect(assessment.publicAddressee).toBeTruthy();
    expect(assessment.assessmentStatus).toBe("not_assessed");
    expect(assessment.primaryAuthority).toBeUndefined();
    expect(getProposalInstitutionalCompetence({id:"unrelated-14-dec",institutionalRecipient:p.institutionalRecipient}).assessmentStatus).toBe("not_assessed");
    const state = getProposalInstitutionalState(p);
    expect(state.publicState).toBe("presentata");
    expect(state.progressStage).toBe("formalizzata");
    expect(state.hasInstitutionalFollowUp).toBe(false);
    expect(state.hasFormalization).toBe(true);
    expect(state.implementation).toBe("none");
    expect(getProposalInstitutionalState({...p,status:"proposta_emersa",events:[{...p.events[0]!,type:"petizione"}]}).hasFormalization).toBe(false);
    expect(getProposalInstitutionalState({...p,status:"recepita_integralmente"}).implementation).toBe("none");
    const geography = getProposalGeography(id)!;
    expect(geography.scope).toBe("area");
    expect(geography.areas).toEqual(["sant_eufemia"]);
    expect(geography.points).toHaveLength(0);
    expect(isProposalGeoreferenced(id)).toBe(false);
  });
});


describe("Scouting 17 dicembre — casa, bilancio, strade e fauna", () => {
  const cases = [
  {
    "id": "una-casa-per-tutti-rifinanziamento-sunia-cgil-2026",
    "primary": "2",
    "secondary": [
      "5",
      "9"
    ],
    "recipient": "Regione Calabria, Comune di Lamezia Terme e Ambito Territoriale Sociale di Lamezia Terme",
    "promoterId": "sunia-cgil-area-vasta-calabria",
    "source": "https://www.lameziaterme.it/lamezia-una-trentina-di-famiglie-idonee-ancora-senza-contributo-per-affitto/",
    "count": 5,
    "area": "intera_citta",
    "scope": "citywide",
    "assessment": "partially_verified"
  },
  {
    "id": "spesa-festivita-tari-progetto-civico-italia-2026",
    "primary": "9",
    "secondary": [
      "2",
      "10"
    ],
    "recipient": "Amministrazione comunale",
    "promoterId": "progetto-civico-italia-lamezia",
    "source": "https://www.lameziaterme.it/lamezia-cristiano-progetto-civico-italia-bene-concerti-in-piazza-in-piano-di-rientro-non-serviva-strafare/",
    "count": 4,
    "area": "intera_citta",
    "scope": "citywide",
    "assessment": "partially_verified"
  },
  {
    "id": "via-scalfaro-ripristino-cristiano-villella-2026",
    "primary": "4",
    "secondary": [
      "8"
    ],
    "recipient": "Sindaco e Amministrazione comunale",
    "promoterId": "massimo-cristiano-carmine-villella-futuro-nazionale",
    "source": "https://www.lameziaterme.it/via-scalfaro-una-vergogna-nel-cuore-di-sambiase-strada-dissestata-da-quattro-mesi/",
    "count": 3,
    "area": "sambiase",
    "scope": "area",
    "assessment": "not_assessed"
  },
  {
    "id": "cinghiali-tavolo-interistituzionale-vitale-2026",
    "primary": "11",
    "secondary": [
      "8"
    ],
    "recipient": "Amministrazione comunale",
    "promoterId": "annita-vitale",
    "source": "https://www.lameziaterme.it/lamezia-annita-vitale-ancora-cinghiali-ancora-emergenza/",
    "count": 3,
    "area": "intera_citta",
    "scope": "citywide",
    "assessment": "not_assessed"
  }
];
  it("preserva il catalogo ufficiale integrale e l'unicità degli ID", () => {
    const catalogue = getAllPaPublicServiceSubjects();
    expect(catalogue).toHaveLength(15);
    expect(new Set(catalogue.map(x=>x.code)).size).toBe(15);
    catalogue.forEach(x=>expect(x.label && x.uri && x.schemeUri && x.authority).toBeTruthy());
    expect(new Set(PUBLIC_PROPOSALS.map(p=>p.id)).size).toBe(PUBLIC_PROPOSALS.length);
  });
  for (const c of cases) {
    it("verifica il percorso completo di "+c.id, () => {
      const matches = PUBLIC_PROPOSALS.filter(p=>p.id===c.id);
      expect(matches).toHaveLength(1);
      const p=matches[0]!;
      expect(p.promoterId).toBe(c.promoterId);
      expect(p.sourceUrl).toBe(c.source);
      expect(p.institutionalRecipient).toBe(c.recipient);
      expect(p.firstSeen).toBe("2026-12-16");
      const hasHouseResponse = c.id === "una-casa-per-tutti-rifinanziamento-sunia-cgil-2026";
      expect(p.lastUpdated).toBe(hasHouseResponse ? "2026-12-17" : "2026-12-16");
      expect(p.status).toBe("proposta_emersa");
      expect(p.events.map(e=>e.type)).toEqual(hasHouseResponse ? ["emersione","risposta_istituzionale"] : ["emersione"]);
      expect(p.events[0]?.sourceUrl).toBe(c.source);
      expect(p.linkedActs).toHaveLength(0);
      expect(getCanonicalProposalPresentationIds()).toContain(c.id);
      const canonical=getCanonicalProposalPresentation(p);
      expect(canonical.proposalId).toBe(c.id);
      expect(canonical.request).toBeTruthy();
      expect(canonical.measures).toHaveLength(c.count);
      expect(getProposalPrimaryPaSubject(p).code).toBe(c.primary);
      expect(getProposalPrimaryPaSubject(p).source).toBe("schema.gov.it / AgID");
      expect(getProposalSecondaryPaSubjects(p).map(s=>s.code)).toEqual(c.secondary);
      const competence=getProposalInstitutionalCompetence(p);
      expect(competence.sourceAddressee).toBe(c.recipient);
      expect(competence.publicAddressee).toBeTruthy();
      expect(competence.assessmentStatus).toBe(c.assessment);
      if(c.assessment==="not_assessed") expect(competence.primaryAuthority).toBeUndefined();
      else expect(competence.primaryAuthority?.sourceUrl).toBeTruthy();
      expect(getProposalInstitutionalCompetence({id:"unrelated-17-dec",institutionalRecipient:c.recipient}).assessmentStatus).toBe("not_assessed");
      const state=getProposalInstitutionalState(p);
      expect(state.publicState).toBe(hasHouseResponse ? "con_seguito" : "segnalata");
      expect(state.hasFormalization).toBe(false);
      expect(state.implementation).toBe("none");
      expect(getProposalInstitutionalState({...p,events:[{...p.events[0]!,type:"petizione"}]}).hasFormalization).toBe(false);
      expect(getProposalInstitutionalState({...p,status:"recepita_integralmente"}).implementation).toBe("none");
      const geo=getProposalGeography(c.id)!;
      expect(geo.scope).toBe(c.scope);
      expect(geo.areas).toEqual([c.area]);
      expect(geo.points).toHaveLength(0);
      expect(isProposalGeoreferenced(c.id)).toBe(false);
    });
  }
});


describe("Scouting 18 dicembre — sanità e continuità del dossier Cerasolo", () => {
  it("verifica il nuovo ID e mantiene distinte competenza, destinatario, stato e geografia", () => {
    const id="sanita-organici-specialistica-fdi-lamezia-2026"; const matches=PUBLIC_PROPOSALS.filter(p=>p.id===id); expect(matches).toHaveLength(1); const p=matches[0]!;
    expect(p.promoterId).toBe("fdi-gruppo-consiliare-lamezia"); expect(p.threadId).toBe("ospedale-organici-continuita-chirurgica"); expect(p.sourceUrl).toBe("https://www.lameziaterme.it/sanita-lametina-fdi-piu-personale-servizi-per-ospedale-territorio/"); expect(p.institutionalRecipient).toBe("Vertici dell’ASP di Catanzaro");
    const catalogue=getAllPaPublicServiceSubjects(); expect(catalogue).toHaveLength(15); expect(new Set(catalogue.map(x=>x.code)).size).toBe(15); catalogue.forEach(x=>expect(x.label && x.uri && x.schemeUri && x.authority).toBeTruthy()); expect(new Set(PUBLIC_PROPOSALS.map(p=>p.id)).size).toBe(PUBLIC_PROPOSALS.length);
    expect(getCanonicalProposalPresentationIds()).toContain(id); const c=getCanonicalProposalPresentation(p); expect(c.proposalId).toBe(id); expect(c.request).toBeTruthy(); expect(c.measures).toHaveLength(4);
    expect(getProposalPrimaryPaSubject(p).code).toBe("2"); expect(getProposalPrimaryPaSubject(p).source).toBe("schema.gov.it / AgID"); expect(getProposalSecondaryPaSubjects(p).map(s=>s.code)).toEqual(["3"]);
    const competence=getProposalInstitutionalCompetence(p); expect(competence.sourceAddressee).toBe(p.institutionalRecipient); expect(competence.publicAddressee).toBeTruthy(); expect(competence.assessmentStatus).toBe("partially_verified"); expect(competence.primaryAuthority?.sourceUrl).toBe("https://www.asp.cz.it/distretti-sanitari/distretto-socio-sanitario-di-lamezia-terme/assistenza-specialistica/"); expect(getProposalInstitutionalCompetence({id:"unrelated-18-dec",institutionalRecipient:p.institutionalRecipient}).assessmentStatus).toBe("not_assessed");
    expect(p.firstSeen).toBe("2026-12-17"); expect(p.lastUpdated).toBe(p.firstSeen); expect(p.status).toBe("proposta_emersa"); expect(p.events.map(e=>e.type)).toEqual(["emersione"]); expect(p.events[0]?.sourceUrl).toBe(p.sourceUrl); expect(p.linkedActs).toHaveLength(0);
    const state=getProposalInstitutionalState(p); expect(state.publicState).toBe("segnalata"); expect(state.hasFormalization).toBe(false); expect(state.hasInstitutionalFollowUp).toBe(false); expect(state.implementation).toBe("none"); expect(getProposalInstitutionalState({...p,events:[{...p.events[0]!,type:"petizione"}]}).hasFormalization).toBe(false); expect(getProposalInstitutionalState({...p,status:"recepita_integralmente"}).implementation).toBe("none");
    const g=getProposalGeography(id)!; expect(g.scope).toBe("citywide"); expect(g.areas).toEqual(["intera_citta"]); expect(g.points).toHaveLength(0); expect(isProposalGeoreferenced(id)).toBe(false);
  });
  it("non duplica la richiesta originaria dei residenti e non attribuisce al nuovo evento valore istituzionale", () => {
    const p=PUBLIC_PROPOSALS.find(p=>p.id==="via-cerasolo-ripristino-idrico-residenti-2026")!; expect(PUBLIC_PROPOSALS.filter(p=>p.threadId==="via-cerasolo-servizio-idrico")).toHaveLength(1); expect(p.events[1]?.type).toBe("aggiornamento"); expect(p.events[1]?.sourceUrl).toBe("https://www.lameziaterme.it/lamezia-cristiano-villella-perdita-dacqua-da-tre-mesi-in-via-cesarolo/"); expect(getCanonicalProposalPresentation(p).editorialNote).toContain("Cristiano e Villella"); expect(getProposalInstitutionalState(p).publicState).toBe("segnalata"); expect(getProposalInstitutionalState(p).implementation).toBe("none"); expect(getProposalInstitutionalCompetence(p).assessmentStatus).toBe("not_assessed");
  });
});


describe("Scouting 19 dicembre — sviluppi sui due ID esistenti", () => {
  const cases = [
    { id: "una-casa-per-tutti-rifinanziamento-sunia-cgil-2026", promoter: "sunia-cgil-area-vasta-calabria", recipient: "Regione Calabria, Comune di Lamezia Terme e Ambito Territoriale Sociale di Lamezia Terme", primary: "2", secondary: ["5","9"], count: 5, stage: "risposta_ricevuta", status: "proposta_emersa", dates: ["2026-12-16","2026-12-17"], events: ["emersione","risposta_istituzionale"], sources: ["https://www.lametino.it/ultime/lamezia-assessore-gianturco-su-avviso-una-casa-per-tutti-nessuna-famiglia-idonea-restera-esclusa.html"], scope: "citywide", areas: ["intera_citta"], competence: "partially_verified" },
    { id: "viabilita-manutenzione-vie-vescio-2026", promoter: "lidia-vescio", recipient: "Comune di Lamezia Terme — Amministrazione comunale e Consiglio comunale", primary: "4", secondary: ["8"], count: 8, stage: "discussa", status: "discussa", dates: ["2026-10-12","2026-11-03","2026-12-18"], events: ["emersione","discussione","aggiornamento"], sources: ["https://www.lametino.it/ultime/lamezia-il-consiglio-comunale-approva-il-piano-di-riequilibrio-10-anni-per-risanare-lente.html","https://www.lameziaterme.it/lamezia-strade-sicurezza-lidia-vescio-incalza-comune/"], scope: "area", areas: ["sambiase","nicastro"], competence: "not_assessed" },
  ];
  it("preserva l'intero catalogo e l'unicità degli ID", () => {
    const catalogue=getAllPaPublicServiceSubjects(); expect(catalogue).toHaveLength(15);
    expect(new Set(catalogue.map(x=>x.code)).size).toBe(15);
    catalogue.forEach(x=>expect(x.label && x.uri && x.schemeUri && x.authority).toBeTruthy());
    expect(new Set(PUBLIC_PROPOSALS.map(p=>p.id)).size).toBe(PUBLIC_PROPOSALS.length);
  });
  for (const c of cases) it("verifica l'intero percorso di "+c.id, () => {
    const matches=PUBLIC_PROPOSALS.filter(p=>p.id===c.id); expect(matches).toHaveLength(1); const p=matches[0]!;
    expect(p.promoterId).toBe(c.promoter); expect(p.institutionalRecipient).toBe(c.recipient);
    expect(p.firstSeen).toBe(c.dates[0]); expect(p.lastUpdated).toBe(c.dates[c.dates.length-1]);
    expect(p.status).toBe(c.status); expect(p.events.map(e=>e.date)).toEqual(c.dates); expect(p.events.map(e=>e.type)).toEqual(c.events); expect(p.events.slice(1).map(e=>e.sourceUrl)).toEqual(c.sources);
    expect(p.linkedActs).toHaveLength(0);
    expect(getCanonicalProposalPresentationIds()).toContain(c.id); const canonical=getCanonicalProposalPresentation(p); expect(canonical.proposalId).toBe(c.id); expect(canonical.request).toBeTruthy(); expect(canonical.measures).toHaveLength(c.count);
    expect(getProposalPrimaryPaSubject(p).code).toBe(c.primary); expect(getProposalPrimaryPaSubject(p).source).toBe("schema.gov.it / AgID"); expect(getProposalSecondaryPaSubjects(p).map(s=>s.code)).toEqual(c.secondary);
    const competence=getProposalInstitutionalCompetence(p); expect(competence.sourceAddressee).toBe(c.recipient); expect(competence.publicAddressee).toBeTruthy(); expect(competence.assessmentStatus).toBe(c.competence);
    expect(getProposalInstitutionalCompetence({id:"unrelated-19-dec",institutionalRecipient:c.recipient}).assessmentStatus).toBe("not_assessed");
    const state=getProposalInstitutionalState(p); expect(state.progressStage).toBe(c.stage); expect(state.publicState).toBe("con_seguito"); expect(state.hasFormalization).toBe(false); expect(state.implementation).toBe("none");
    expect(getProposalInstitutionalState({...p,events:[{...p.events[0]!,type:"petizione"}]}).hasFormalization).toBe(false);
    expect(getProposalInstitutionalState({...p,status:"recepita_integralmente"}).implementation).toBe("none");
    const geo=getProposalGeography(c.id)!; expect(geo.scope).toBe(c.scope); expect(geo.areas).toEqual(c.areas); expect(geo.points).toHaveLength(0); expect(isProposalGeoreferenced(c.id)).toBe(false);
  });
});


describe("Scouting 20 dicembre — tavoli urbanistici e ampliamento cimiteri", () => {
  const cases = [
  {
    "id": "urbanistica-tavoli-tecnici-partecipazione-masi-2026",
    "promoter": "gennarino-masi",
    "recipient": "Sindaco e assessora all’Urbanistica; per conoscenza Presidente del Consiglio comunale",
    "source": "https://www.lameziaterme.it/lamezia-urbanistica-psc-masi-interroga-amministrazione-sui-tavoli-tecnici/",
    "scope": "citywide",
    "areas": [
      "intera_citta"
    ],
    "secondary": [
      "GOVE"
    ],
    "count": 5,
    "assessment": "not_assessed"
  },
  {
    "id": "cimiteri-ampliamento-riqualificazione-lamezia-domani-2026",
    "promoter": "lamezia-domani",
    "recipient": "Presidente del Consiglio comunale, Sindaco e Giunta di Lamezia Terme",
    "source": "https://www.lameziaterme.it/lamezia-emergenza-cimiteri-1600-richieste-inevase-per-nuovi-suoli/",
    "scope": "area",
    "areas": [
      "nicastro",
      "sambiase",
      "sant_eufemia"
    ],
    "secondary": [
      "2"
    ],
    "count": 4,
    "assessment": "partially_verified"
  }
];
  it("preserva il catalogo ufficiale integrale e l'unicità degli ID", () => {
    const catalogue=getAllPaPublicServiceSubjects(); expect(catalogue).toHaveLength(15);
    expect(new Set(catalogue.map(x=>x.code)).size).toBe(15);
    catalogue.forEach(x=>expect(x.label && x.uri && x.schemeUri && x.authority).toBeTruthy());
    expect(new Set(PUBLIC_PROPOSALS.map(p=>p.id)).size).toBe(PUBLIC_PROPOSALS.length);
  });
  for (const c of cases) it("verifica tutti i livelli per "+c.id, () => {
    const matches=PUBLIC_PROPOSALS.filter(p=>p.id===c.id); expect(matches).toHaveLength(1); const p=matches[0]!;
    expect(p.promoterId).toBe(c.promoter); expect(p.institutionalRecipient).toBe(c.recipient); expect(p.sourceUrl).toBe(c.source);
    expect(p.status).toBe("proposta_emersa"); expect(p.firstSeen).toBe("2026-12-19"); expect(p.lastUpdated).toBe(p.firstSeen);
    expect(p.events.map(e=>e.type)).toEqual(["emersione"]); expect(p.events[0]?.sourceUrl).toBe(c.source); expect(p.linkedActs).toHaveLength(0);
    expect(getCanonicalProposalPresentationIds()).toContain(c.id); const canonical=getCanonicalProposalPresentation(p);
    expect(canonical.proposalId).toBe(c.id); expect(canonical.request).toBeTruthy(); expect(canonical.measures).toHaveLength(c.count);
    expect(getProposalPrimaryPaSubject(p).code).toBe("5"); expect(getProposalPrimaryPaSubject(p).source).toBe("schema.gov.it / AgID");
    expect(getProposalSecondaryPaSubjects(p).map(s=>s.code)).toEqual(c.secondary); expect(c.secondary).not.toContain("5");
    const assessment=getProposalInstitutionalCompetence(p); expect(assessment.sourceAddressee).toBe(c.recipient);
    expect(assessment.publicAddressee).toBeTruthy(); expect(assessment.assessmentStatus).toBe(c.assessment);
    if(c.assessment==="partially_verified") expect(assessment.primaryAuthority?.sourceUrl).toBe("https://www.comune.lamezia-terme.cz.it/it/unita_organizzative/settore-servizi-manutentivi");
    else expect(assessment.primaryAuthority).toBeUndefined();
    expect(getProposalInstitutionalCompetence({id:"unrelated-20-dec",institutionalRecipient:c.recipient}).assessmentStatus).toBe("not_assessed");
    const state=getProposalInstitutionalState(p); expect(state.publicState).toBe("segnalata"); expect(state.hasFormalization).toBe(false);
    expect(state.hasInstitutionalFollowUp).toBe(false); expect(state.implementation).toBe("none");
    expect(getProposalInstitutionalState({...p,events:[{...p.events[0]!,type:"petizione"}]}).hasFormalization).toBe(false);
    expect(getProposalInstitutionalState({...p,status:"recepita_integralmente"}).implementation).toBe("none");
    const geo=getProposalGeography(c.id)!; expect(geo.scope).toBe(c.scope); expect(geo.areas).toEqual(c.areas);
    expect(geo.points).toHaveLength(0); expect(isProposalGeoreferenced(c.id)).toBe(false);
  });
});

describe("Scouting 27 dicembre: Rotoli e Ficarelli", () => {
  const cases = [
    {id:"isola-ecologica-rotoli-accessi-pro-sant-eufemia-2026", promoter:"pro-sant-eufemia-lamezia-1935", date:"2026-12-22", thread:"rotoli-isola-ecologica-organizzazione-servizio", primary:"11", secondary:[], area:"nicastro", competence:"partially_verified", measures:2},
    {id:"zona-industriale-san-pietro-lametino-illuminazione-cristiano-villella-2026", promoter:"massimo-cristiano-carmine-villella-futuro-nazionale", date:"2026-12-24", thread:"san-pietro-lametino-zona-industriale-illuminazione", primary:"4", secondary:["8"], area:"sant_eufemia", competence:"not_assessed", measures:3},
  ];
  it("verifica il catalogo ufficiale e la catena completa per ciascun ID", () => {
    const catalogue=getAllPaPublicServiceSubjects();
    expect(catalogue).toHaveLength(15);
    expect(new Set(catalogue.map(x=>x.code)).size).toBe(15);
    catalogue.forEach(x=>expect(x.label&&x.uri&&x.schemeUri&&x.authority).toBeTruthy());
    expect(new Set(PUBLIC_PROPOSALS.map(x=>x.id)).size).toBe(PUBLIC_PROPOSALS.length);
    for(const c of cases){
      const matches=PUBLIC_PROPOSALS.filter(p=>p.id===c.id);
      expect(matches).toHaveLength(1);
      const p=matches[0]!;
      expect(p.promoterId).toBe(c.promoter);
      expect(p.threadId).toBe(c.thread);
      expect(p.firstSeen).toBe(c.date);
      expect(p.lastUpdated).toBe(c.date);
      expect(p.status).toBe("proposta_emersa");
      expect(p.events.map(e=>e.type)).toEqual(["emersione"]);
      expect(p.events[0]?.sourceUrl).toBe(p.sourceUrl);
      expect(getCanonicalProposalPresentationIds()).toContain(c.id);
      const canonical=getCanonicalProposalPresentation(p);
      expect(canonical.request).toBeTruthy();
      expect(canonical.measures).toHaveLength(c.measures);
      const primary=getProposalPrimaryPaSubject(p);
      expect(primary.code).toBe(c.primary);
      expect(primary.source).toBe("schema.gov.it / AgID");
      expect(getProposalSecondaryPaSubjects(p).map(s=>s.code)).toEqual(c.secondary);
      const a=getProposalInstitutionalCompetence(p);
      expect(a.sourceAddressee).toBe(p.institutionalRecipient);
      expect(a.publicAddressee).toBeTruthy();
      expect(a.assessmentStatus).toBe(c.competence);
      expect(getProposalInstitutionalCompetence({id:"unrelated-"+c.id,institutionalRecipient:p.institutionalRecipient}).assessmentStatus).toBe("not_assessed");
      if(c.competence==="partially_verified") expect(a.primaryAuthority?.sourceUrl).toBe("https://comune.lamezia-terme.cz.it/it/news/1645668");
      const state=getProposalInstitutionalState(p);
      expect(state.publicState).toBe("segnalata");
      expect(state.hasFormalization).toBe(false);
      expect(state.implementation).toBe("none");
      expect(getProposalInstitutionalState({...p,events:[{...p.events[0]!,type:"petizione"}]}).hasFormalization).toBe(false);
      expect(getProposalInstitutionalState({...p,status:"recepita_integralmente"}).implementation).toBe("none");
      const geo=getProposalGeography(c.id)!;
      expect(geo.scope).toBe("area");
      expect(geo.areas).toEqual([c.area]);
      expect(geo.points).toHaveLength(0);
      expect(isProposalGeoreferenced(c.id)).toBe(false);
    }
  });
});
