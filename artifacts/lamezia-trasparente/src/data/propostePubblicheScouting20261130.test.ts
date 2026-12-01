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
      "2026-10-05"
    ],
    "events": [
      "emersione"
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
   const state=getProposalInstitutionalState(p); expect(state.hasFormalization).toBe(false); expect(state.hasInstitutionalFollowUp).toBe(false); expect(state.publicState).toBe("segnalata"); expect(state.implementation).toBe("none");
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
