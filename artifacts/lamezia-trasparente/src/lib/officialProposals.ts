import type { Official } from "@workspace/api-client-react";
import {
  PUBLIC_PROPOSALS,
  type PublicProposal,
} from "@/data/propostePubbliche";
import { listStaticOfficials } from "./institutionalStaticData";

// Only explicitly named promoters. A party affiliation, a reference in the title
// or a match in the free-text summary never creates an attribution.
const jointPromoters: Record<string, string[]> = {
  "bernadette-serratore-lidia-vescio": ["bernadette-serratore", "lidia-vescio"],
  "serratore-vitale": ["bernadette-serratore", "annita-vitale"],
  "oscar-branca-maria-lucia-raso": ["oscar-branca", "maria-lucia-raso"],
  "massimo-cristiano-carmine-villella-futuro-nazionale": [
    "massimo-cristiano",
    "carmine-villella",
  ],
};
// The promoter field lists surnames, the two dossiers explicitly identify all
// three people. Do not extend these links to other initiatives by the group.
const namedGroupMotions = new Set([
  "stadi-renda-riga-regolarizzazione-apertura-pubblico-2026",
  "piano-ricognizione-interventi-rete-idrica-pd-2026",
]);
const groupMembers = ["gennarino-masi", "lidia-vescio", "fabrizio-muraca"];
const aliases: Record<string, [string, string]> = {
  "giancarlo-nicotera-consigliere-lamezia-terme": [
    "giancarlo-nicotera",
    "Giancarlo Nicotera",
  ],
  "oscar-branca-gruppo-bevilacqua": ["oscar-branca", "Oscar Branca"],
  // 2025 municipal candidacies list RASO MARIALUCIA and GIANTURCO GENNARO detto MIMMO.
  "marialucia-raso": ["maria-lucia-raso", "Marialucia Raso"],
  "mimmo-gianturco": ["gennaro-gianturco", "Mimmo Gianturco"],
};

const people = listStaticOfficials();
function personalName(label: string) {
  return label.split(/\s+(?:\(|—)/)[0].trim();
}

type Person = Pick<Official, "name" | "slug">;

function attribution(
  person: Person,
  proposal: PublicProposal,
  uniqueName: boolean,
) {
  const { promoterId, promoter, coPromoters } = proposal;
  const name = personalName(promoter);
  const alias = aliases[promoterId];
  if (
    (person.slug === promoterId && person.name === name) ||
    (alias?.[0] === person.slug && alias[1] === name)
  )
    return "promotore";
  if (
    (jointPromoters[promoterId]?.includes(person.slug) &&
      name.split(" e ").includes(person.name)) ||
    (promoterId === "gruppo-consiliare-pd-lamezia-terme" &&
      namedGroupMotions.has(proposal.id) &&
      groupMembers.includes(person.slug)) ||
    (uniqueName &&
      coPromoters?.some((label) => personalName(label) === person.name))
  )
    return "copromotore";
  return null;
}

export function proposalsFor(
  person: Person,
  records: readonly PublicProposal[] = PUBLIC_PROPOSALS,
) {
  const matching = people.filter((p) => p.name === person.name);
  if (!matching.some((p) => p.slug === person.slug)) return [];
  return records
    .flatMap((proposal) => {
      const role = attribution(person, proposal, matching.length === 1);
      return role ? [{ proposal, role }] : [];
    })
    .sort((a, b) => b.proposal.firstSeen.localeCompare(a.proposal.firstSeen));
}
