import test from 'node:test';
import assert from 'node:assert/strict';
import { reconcileContracts } from './reconcileContracts.mjs';

const cig = 'B000000001', other = 'B000000002';
const cancelled = { cig, cancelled: true, frameworkCig: other };
const award = { cig, outcome: 'AGGIUDICATA', awardDate: '2025-08-26' };
const restricted = {
  cig, procedure: 'PROCEDURA RISTRETTA', invitation: '2025-06-23', deadline: '2025-06-11',
};

test('cancellazione e aggiudicazione richiedono un riscontro sul medesimo CIG', () => {
  const { coverage, cases } = reconcileContracts([cancelled], [award], []);
  assert.equal(coverage.cancelledWithAward, 1);
  assert.equal(cases[0].kind, 'cancelled-with-award');
  assert.equal(cases[0].awardDate, '2025-08-26');
  assert.equal(cases[0].frameworkCig, other);
  assert.match(cases[0].possibleExplanations.join(' '), /accordo quadro/);
  assert.match(cases[0].nextCheck, /cancellazione/);
  for (const row of [{ ...award, cig: other }, { ...award, outcome: 'NON AGGIUDICATA' },
    { ...award, awardDate: null }, { ...award, awardDate: '2025-02-29' }]) {
    assert.deepEqual(reconcileContracts([cancelled], [row], []).cases, []);
  }
  assert.deepEqual(reconcileContracts([{ ...cancelled, cancelled: 'false' }], [award], []).cases, []);
  assert.deepEqual(reconcileContracts([{ ...cancelled, outcome: 'AGGIUDICATA' }], [], []).cases, []);
});

test('una data di esito diversa da quella di aggiudicazione non produce casi', () => {
  const card = { cig, outcome: award.outcome, outcomeDate: '2026-03-12' };
  assert.deepEqual(reconcileContracts([card], [award], []).cases, []);
});

test('invito successivo alla scadenza, con ipotesi specifica per una procedura ristretta', () => {
  const { coverage, cases } = reconcileContracts([restricted], [], []);
  assert.equal(coverage.comparableDeadlines, 1);
  assert.equal(coverage.invitationAfterDeadline, 1);
  assert.equal(cases[0].kind, 'invitation-after-deadline');
  assert.equal(cases[0].days, 12);
  assert.equal(cases[0].invitation, restricted.invitation);
  assert.equal(cases[0].deadline, restricted.deadline);
  assert.match(cases[0].possibleExplanations.join(' '), /domande di partecipazione/);
  const [open] = reconcileContracts([{ ...restricted, procedure: 'PROCEDURA APERTA' }], [], []).cases;
  assert.doesNotMatch(open.possibleExplanations.join(' '), /ristretta/);
});

test('date inesistenti, mancanti, non canoniche o in ordine non danno segnalazioni', () => {
  for (const invitation of [null, undefined, '2025-07-32', '2025-07-10T12:00Z', ['2025-06-30'],
    restricted.deadline, '2025-06-01']) {
    assert.deepEqual(reconcileContracts([{ ...restricted, invitation }], [], []).cases, []);
  }
  const leap = { cig, deadline: '2024-02-28', invitation: '2024-03-01' };
  assert.equal(reconcileContracts([leap], [], []).cases[0].days, 2);
});

test('CIG ambigui e doppioni non contaminano gli altri confronti', () => {
  const card = { ...restricted, ...cancelled };
  for (const [cards, awards] of [[[card, card], [award]], [[card], [award, { ...award, outcome: null }]]]) {
    const report = reconcileContracts([...cards, { ...restricted, cig: other }], awards, []);
    assert.equal(report.coverage.ambiguousCigs, 1);
    assert.deepEqual(report.cases.map(item => item.cig), [other]);
  }
  for (const bad of [null, '0000000000', 'B000000001 ', 'B000', ['B000000001']]) {
    assert.deepEqual(reconcileContracts([{ ...card, cig: bad }], [{ ...award, cig: bad }], []).cases, []);
  }
});

test('gli eventi restano distinti per tipo e data, senza duplicati, testo grezzo o legami per accordo', () => {
  const first = { cig, kind: 'signature', date: '2025-09-10', private: 'dato privato' };
  const second = { ...first, kind: 'start' };
  const third = { ...first, kind: 'completion', date: '2026-01-30' };
  const rows = [third, first, second, first, { ...second, cig: other }, { ...first, kind: 'dato privato' },
    { ...third, date: '2025-02-30' }, null];
  const cards = [cancelled, { ...restricted, cig: 'B000000003' }];
  const report = reconcileContracts(cards, [award], rows);
  assert.deepEqual(report, reconcileContracts([...cards].reverse(), [award], [...rows].reverse()));
  assert.deepEqual(report.cases[0].execution.map(e => e.kind), ['signature', 'start', 'completion']);
  assert.deepEqual(report.cases[1].execution, []);
  assert.equal(report.coverage.withExecution, 1);
  assert.doesNotMatch(JSON.stringify(report), /dato privato/);
  assert.doesNotMatch(JSON.stringify(report.coverage), /B00000/);
});

test('estratti assenti e array effettivamente vuoti sono condizioni distinte', () => {
  assert.throws(() => reconcileContracts([], null, []), /ANAC/);
  assert.deepEqual(reconcileContracts([], [], []).cases, []);
});

function orders() {
  const first = {
    ...cancelled, tenderId: 'CONSIP_ORDINE_1', primary: { code: '71314200-4' }, outcome: 'AGGIUDICATA',
  };
  const second = { ...first, cig: 'B000000003', tenderId: 'CONSIP_ORDINE_2', cancelled: undefined };
  const authority = [first, second].map(card => ({
    cig: card.cig, recordId: card.tenderId, cpvCode: card.primary.code, cpvIsPrimary: true,
    contractingAuthorityTaxId: '00301390795', outcome: card.outcome,
  }));
  return [[first, second], [
    { ...award, awardAmount: 2880546.96 },
    { ...award, cig: second.cig, awardDate: '2025-09-10', awardAmount: 2880543.96 },
  ], [], authority];
}

test('un ordine comunale successivo sullo stesso accordo è una candidatura da verificare', () => {
  const [cards, awards, execution, authority] = orders();
  const { coverage, cases } = reconcileContracts(cards, awards, execution, authority);
  assert.equal(coverage.municipalOrders, 2);
  assert.equal(coverage.cancelledWithCandidates, 1);
  assert.equal(cases.length, 1);
  assert.deepEqual(cases[0].candidates, [{
    cig: 'B000000003', tenderId: 'CONSIP_ORDINE_2', awardDate: '2025-09-10',
    awardAmount: 2880543.96, absoluteDifferenceEuros: 3,
  }]);
  assert.match(cases[0].possibleExplanations.join(' '), /autonomo/);
  assert.match(cases[0].nextCheck, /atto/);
  assert.equal(reconcileContracts(cards, awards, execution).cases[0].candidates, undefined);
  awards[1].awardAmount = null;
  assert.equal(reconcileContracts(cards, awards, execution, authority).cases[0].candidates[0].absoluteDifferenceEuros, null);
});

test('nessuna candidatura se ordine, CIG, ente, esito, accordo, CPV o data non sono verificabili', () => {
  for (const change of [
    ([cards]) => { cards[1].cancelled = true; },
    ([cards]) => { cards[1].frameworkCig = 'B000000004'; },
    ([cards, , , registry]) => { cards[1].tenderId = registry[1].recordId = cards[0].tenderId; },
    ([cards, , , registry]) => { cards[1].primary = { code: '30199770-8' }; registry[1].cpvCode = '30199770-8'; },
    ([cards]) => { cards.push(cards[1]); },
    ([, decisions]) => { decisions[1].awardDate = decisions[0].awardDate; },
    ([, decisions]) => { decisions[1].awardDate = '2025-01-02'; },
    ([, decisions]) => { decisions[1].outcome = 'ANNULLATA'; },
    ([, decisions]) => { decisions.push(decisions[1]); },
    ([, , , registry]) => { registry[0].contractingAuthorityTaxId = '00000000001'; },
    ([, , , registry]) => { registry[1].contractingAuthorityTaxId = '00000000001'; },
    ([, , , registry]) => { registry[1].recordId = 'CONSIP_ORDINE_3'; },
    ([, , , registry]) => { registry[1].cpvIsPrimary = false; },
    ([, , , registry]) => { registry[1].outcome = 'REVOCATA'; },
    ([, , , registry]) => { registry.push(registry[1]); },
  ]) {
    const args = orders();
    change(args);
    const result = reconcileContracts(...args);
    assert.equal(result.coverage.cancelledWithCandidates, 0, String(change));
    assert.equal(result.cases[0].candidates?.length ?? 0, 0, String(change));
  }
});
