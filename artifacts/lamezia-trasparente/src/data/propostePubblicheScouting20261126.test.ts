import { describe, expect, it } from "vitest";
import { PUBLIC_PROPOSALS, getAllPaPublicServiceSubjects, getCanonicalProposalPresentation, getCanonicalProposalPresentationIds, getProposalPrimaryPaSubject, getProposalSecondaryPaSubjects, getProposalInstitutionalCompetence, getProposalInstitutionalState } from "./propostePubbliche";
import { getProposalGeography, isProposalGeoreferenced } from "./proposalGeography";
import type { PublicProposal } from "./propostePubblicheCore";
const cases = [
  {
    "id": "via-settembrini-illuminazione-cristiano-villella-2026",
    "promoter": "massimo-cristiano-carmine-villella-futuro-nazionale",
    "date": "2026-11-25",
    "primary": "4",
    "secondary": [
      "8"
    ],
    "count": 3,
    "area": "sambiase",
    "scope": "area",
    "assessment": "partially_verified"
  },
  {
    "id": "approdo-turistico-leggero-gruppo-pd-2026",
    "promoter": "gruppo-consiliare-pd-lamezia-terme",
    "date": "2026-11-24",
    "primary": "4",
    "secondary": [
      "7",
      "5",
      "11"
    ],
    "count": 6,
    "area": "costa",
    "scope": "area",
    "assessment": "not_assessed"
  },
  {
    "id": "prevenzione-violenza-genere-azione-lamezia-2026",
    "promoter": "azione-lamezia-terme",
    "date": "2026-11-25",
    "primary": "2",
    "secondary": [
      "1",
      "3",
      "8"
    ],
    "count": 6,
    "area": "intera_citta",
    "scope": "citywide",
    "assessment": "not_assessed"
  }
] as const;
describe("Scouting 26 novembre — gate congiunto", () => {
 it("preserva le 15 materie ufficiali e gli ID univoci", () => {
   const subjects = getAllPaPublicServiceSubjects();
   expect(subjects).toHaveLength(15);
   expect(new Set(subjects.map(s=>s.code)).size).toBe(15);
   subjects.forEach(s=>{expect(s.label && s.uri && s.schemeUri && s.authority).toBeTruthy();});
   expect(new Set(PUBLIC_PROPOSALS.map(p=>p.id)).size).toBe(PUBLIC_PROPOSALS.length);
 });
 for (const row of cases) it("verifica acquisizione, canone, tassonomia, destinatario, competenza, stato e geografia: "+row.id, () => {
   const matches=PUBLIC_PROPOSALS.filter(p=>p.id===row.id);
   expect(matches).toHaveLength(1);
   const p=matches[0]!;
   expect(p.promoterId).toBe(row.promoter);
   const port = row.id === "approdo-turistico-leggero-gruppo-pd-2026";
   expect(p.firstSeen).toBe(row.date); expect(p.lastUpdated).toBe(port ? "2026-12-30" : row.date);
   expect(p.sourceUrl).toMatch(/^https:\/\//);
   expect(getCanonicalProposalPresentationIds()).toContain(row.id);
   const c=getCanonicalProposalPresentation(p);
   expect(c.proposalId).toBe(row.id); expect(c.request).toBeTruthy(); expect(c.measures).toHaveLength(row.count);
   const primary=getProposalPrimaryPaSubject(p);
   expect(primary.code).toBe(row.primary); expect(primary.source).toBe("schema.gov.it / AgID");
   const second=getProposalSecondaryPaSubjects(p);
   expect(second.map(s=>s.code)).toEqual([...row.secondary]); expect(second.every(s=>s.uri!==primary.uri)).toBe(true);
   const competence=getProposalInstitutionalCompetence(p);
   expect(competence.sourceAddressee).toBe(p.institutionalRecipient); expect(competence.publicAddressee).toBeTruthy();
   expect(competence.assessmentStatus).toBe(row.assessment); expect(competence.primaryAuthority).toBeUndefined();
   if(row.assessment==="partially_verified") expect(competence.involvedAuthorities[0]?.sourceUrl).toContain("comune.lamezia-terme.cz.it");
   else expect(competence.involvedAuthorities).toEqual([]);
   expect(p.events.map(e=>e.type)).toEqual(port ? ["emersione", "deposito", "calendarizzazione", "discussione"] : ["emersione"]); expect(p.events.map(e=>e.date)).toEqual(port ? [row.date, row.date, "2026-12-23", "2026-12-30"] : [row.date]); expect(p.linkedActs).toHaveLength(port ? 1 : 0);
   const state=getProposalInstitutionalState(p);
   expect(state.hasFormalization).toBe(port); expect(state.hasInstitutionalFollowUp).toBe(port); expect(state.publicState).toBe(port ? "con_seguito" : "segnalata"); expect(state.implementation).toBe("none");
   expect(getProposalInstitutionalState({...p,events:[...p.events,{...p.events[0]!,type:"petizione"}]}).hasFormalization).toBe(port);
   expect(getProposalInstitutionalState({...p,status:"recepita_parzialmente"}).implementation).toBe("none");
   const geo=getProposalGeography(row.id)!;
   expect(geo.scope).toBe(row.scope); expect(geo.areas).toEqual([row.area]); expect(geo.points).toHaveLength(0); expect(isProposalGeoreferenced(row.id)).toBe(false);
 });
 it("mantiene distinti i promotori delle candidature costiere", () => {
   const p=PUBLIC_PROPOSALS.find(p=>p.id==="porto-turistico-marinella-cafarone-ginepri-cristiano-villella-2026")!;
   const q: PublicProposal=PUBLIC_PROPOSALS.find(p=>p.id==="approdo-turistico-leggero-gruppo-pd-2026")!;
   expect(p.promoterId).not.toBe(q.promoterId);
   expect(p.threadId).toBe(q.threadId);
   expect(p.events.some(e=>e.sourceUrl?.includes("297640"))).toBe(false);
   expect(q.status).toBe("discussa");
   expect(q.events.filter(e=>e.evidenceLevel==="fonte_ufficiale")).toHaveLength(2);
   expect(q.events[1]?.title).toContain("91829");
   expect(q.events[2]?.sourceUrl).toContain("297640");
   expect(q.events[2]?.title).toContain("30 dicembre");
   expect(q.linkedActs[0]).toContain("99960");
   expect(q.events.filter(e=>e.type==="discussione")).toHaveLength(1);
   expect(q.events[3]).toMatchObject({date:"2026-12-30",evidenceLevel:"fonte_stampa"});
   expect(q.events[3]?.summary).toContain("11 contrari, 9 favorevoli, 1 astenuto");
   expect(q.events.some(e=>e.type==="recepimento")).toBe(false);
   expect(getProposalInstitutionalState(q).progressStage).toBe("discussa");
   expect(getProposalInstitutionalState(q).implementation).toBe("none");
   expect(q.historicalContext?.sources.some(s=>s.url.startsWith("https://www.regione.calabria.it/"))).toBe(true);
   expect(getCanonicalProposalPresentation(q).measures[0]).toContain("confermato dalla Regione Calabria");
 });
});
