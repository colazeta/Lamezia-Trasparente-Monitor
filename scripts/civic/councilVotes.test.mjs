import assert from "node:assert/strict";
import test from "node:test";
import { clean, names, readAct, roster } from "./councilVotes.mjs";

// Invented council. The layout is that of the Albo acts, the people are not.
const people = [
  ["anna-rossi", "Anna Rossi"],
  ["bruno-rossi", "Bruno Rossi"],
  ["carlo-de-luca", "Carlo De Luca"],
  ["maria-lia-verdi", "Maria Lia Verdi"],
  ["pietro-verdi", "Pietro Verdi"],
].map(([slug, name]) => ({ slug, name }));
const table = `
COGNOME E NOME       PRESENTE   COGNOME E NOME     PRESENTE
ROSSI ANNA           Si         ROSSI BRUNO        Si
DE LUCA CARLO        No         VERDI MARIA LIA    Si
VERDI PIETRO         Si
Presenti n° 4 Assenti n° 1
`;
const call = ({ intro, yes, no, off, away, present = 4 }) => `
Atteso l’esito della votazione per appello nominale ${intro}, che di seguito si riporta:
Consiglieri presenti n. ${present} (…);
Voti favorevoli ${yes};
Voti contrari ${no};
Astenuti ${off};
Consiglieri assenti ${away};
`;
const act = (...calls) => `
DELIBERAZIONE DEL CONSIGLIO COMUNALE N. 7 del 02/03/2026
${table}${calls.join("")}
DELIBERA di approvare.`;
const text = {
  intro: "delle ore 9.05",
  yes: "n. 3 (Rossi A., Rossi B. Verdi ML.)",
  no: "n. 1 (Verdi P.)",
  off: "//",
  away: "n. 1 (De Luca)",
};
const members = () => roster(table, people);

test("reads who voted what, with totals that agree", () => {
  const out = readAct(act(call({ ...text, no: "n. 0", present: 3, away: "n. 2 (De Luca, Verdi P.)" })), people);
  assert.equal(out.number, 7);
  assert.equal(out.date, "2026-03-02");
  assert.equal(out.members, 5);
  assert.deepEqual(out.votes[0], {
    stage: "testo",
    time: "09:05",
    present: 3,
    roll: {
      favorevole: ["anna-rossi", "bruno-rossi", "maria-lia-verdi"],
      contrario: [],
      astenuto: [],
      assente: ["carlo-de-luca", "pietro-verdi"],
    },
  });
});

test("keeps the amendment apart from the amended text", () => {
  const same = { ...text, no: "//", present: 3, away: "n. 2 (De Luca, Verdi P.)" };
  const out = readAct(
    act(
      call({ ...same, intro: "delle ore 9,05 sull'emendamento alla proposta" }),
      call({ ...same, intro: "con inizio ore 9,20 sulla proposta così come emendata" }),
    ),
    people,
  );
  assert.deepEqual(out.votes.map((v) => [v.stage, v.time]), [
    ["emendamento", "09:05"],
    ["testo emendato", "09:20"],
  ]);
});

test("homonyms need an initial and a page footer may cut the list", () => {
  assert.deepEqual(names("Rossi A., Rossi B.", members()), ["anna-rossi", "bruno-rossi"]);
  assert.throws(() => names("Rossi, De Luca", members()), /Ambiguous/);
  assert.throws(() => names("Bianchi", members()), /Unreadable/);
  assert.throws(() => names("De Luca, De Luca", members()), /repeated/);
  assert.equal(
    clean("Rossi A.,\n  Atto: DELIBERAZIONE DEL CONSIGLIO COMUNALE N. 7 Pag. 2 di 5\nRossi B."),
    "Rossi A., Rossi B.",
  );
});

test("stops instead of guessing when the act does not add up", () => {
  const read = (change) => () => readAct(act(call({ ...text, no: "//", present: 3, away: "n. 2 (De Luca, Verdi P.)", ...change })), people);
  assert.doesNotThrow(read({}));
  assert.throws(read({ yes: "n. 4 (Rossi A., Rossi B., Verdi ML.)" }), /Declared 4/);
  assert.throws(read({ away: "n. 1 (De Luca)" }), /Roster and roll call/);
  assert.throws(read({ present: 4 }), /Attendance and votes/);
  assert.throws(read({ off: "n. 1 (Rossi A.)" }), /two lists/);
  assert.throws(read({ intro: "" }), /No time/);
});
