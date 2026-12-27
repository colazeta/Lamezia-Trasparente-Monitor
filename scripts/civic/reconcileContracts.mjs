// Controlli per la revisione interna. Le date degli eventi di esecuzione
// forniscono contesto. Un estratto vuoto non prova che i lavori siano fermi.
const validCig = value => typeof value === 'string' && /^[A-Z0-9]{10}$/.test(value) &&
  value !== '0000000000';
const validDate = value => typeof value === 'string' && /^\d{4}-\d\d-\d\d$/.test(value) &&
  Number.isFinite(Date.parse(value)) && new Date(value).toISOString().startsWith(value);
const eventKinds = new Set([
  'design', 'signature', 'start', 'delivery', 'suspension', 'resumption',
  'progress', 'subcontract', 'change', 'completion', 'inspection',
]);

// Gli estratti prevedono una sola scheda e un solo esito per CIG.
// In caso di ripetizione, anche identica, non scegliere tra le due righe.
function uniqueRows(rows) {
  const index = new Map();
  for (const row of rows) {
    if (validCig(row?.cig)) index.set(row.cig, index.has(row.cig) ? null : row);
  }
  return index;
}

function eventsByCig(execution) {
  const index = new Map();
  for (const event of execution) {
    if (!validCig(event?.cig) || !eventKinds.has(event.kind) || !validDate(event.date)) continue;
    const { cig, date, kind } = event;
    if (!index.has(cig)) index.set(cig, new Map());
    index.get(cig).set(date + ':' + kind, { date, kind });
  }
  return index;
}

// Le schede CIG non identificano da sole l'ente. Per cercare altri ordini
// esigiamo l'abbinamento CIG, ID ordine e CPV anche nell'archivio comunale.
function municipalOrders(cards, decisions, authority) {
  const registry = uniqueRows(authority);
  const orders = new Map();
  for (const [cig, card] of cards) {
    const row = registry.get(cig);
    const award = decisions.get(cig);
    const cpv = card?.primary?.code;
    if (!card || !validCig(card.frameworkCig) || card.frameworkCig === cig ||
        typeof cpv !== 'string' || !/^\d{8}-\d$/.test(cpv) ||
        typeof card.tenderId !== 'string' || !/^CONSIP_ORDINE_\d+$/.test(card.tenderId) ||
        row?.contractingAuthorityTaxId !== '00301390795' || row.recordId !== card.tenderId ||
        row.cpvIsPrimary !== true || row.cpvCode !== cpv || row.outcome !== 'AGGIUDICATA' ||
        card.outcome !== 'AGGIUDICATA' || award?.outcome !== 'AGGIUDICATA' ||
        !validDate(award.awardDate)) continue;
    const amount = award.awardAmount;
    const cents = Math.round(amount * 100);
    orders.set(cig, {
      cig, tenderId: card.tenderId, cpv, frameworkCig: card.frameworkCig, awardDate: award.awardDate,
      awardAmount: Number.isSafeInteger(cents) && cents >= 0 && cents / 100 === amount ? amount : null,
    });
  }
  return orders;
}

function laterOrders(order, orders, cards) {
  if (!order) return [];
  const candidates = [];
  for (const next of orders.values()) {
    const { cig, tenderId, awardDate, awardAmount } = next;
    if (cig === order.cig || tenderId === order.tenderId || awardDate <= order.awardDate ||
        next.frameworkCig !== order.frameworkCig || next.cpv !== order.cpv ||
        ![undefined, false].includes(cards.get(cig).cancelled)) continue;
    const absoluteDifferenceEuros = awardAmount === null || order.awardAmount === null ? null :
      Math.abs(Math.round(awardAmount * 100) - Math.round(order.awardAmount * 100)) / 100;
    candidates.push({ cig, tenderId, awardDate, awardAmount, absoluteDifferenceEuros });
  }
  return candidates.sort((a, b) => a.awardDate.localeCompare(b.awardDate) || a.cig.localeCompare(b.cig));
}

export function reconcileContracts(details, awards, execution, authority = []) {
  if (![details, awards, execution, authority].every(Array.isArray)) throw Error('Estratti ANAC non riconosciuti');
  const cards = uniqueRows(details);
  const decisions = uniqueRows(awards);
  const events = eventsByCig(execution);
  const orders = municipalOrders(cards, decisions, authority);
  const cases = [];
  const coverage = {
    detailRows: details.length, awardRows: awards.length, executionRows: execution.length,
    detailCigs: cards.size, ambiguousCigs: 0, withAwardRecord: 0, withExecution: 0,
    comparableDeadlines: 0, cancelledWithAward: 0, invitationAfterDeadline: 0,
    municipalOrders: orders.size, cancelledWithCandidates: 0,
  };
  for (const cig of [...cards.keys()].sort()) {
    const card = cards.get(cig);
    const award = decisions.get(cig);
    if (!card || award === null) {
      coverage.ambiguousCigs++;
      continue;
    }
    if (award) coverage.withAwardRecord++;
    const timeline = events.get(cig);
    if (timeline) coverage.withExecution++;
    const context = {
      cig,
      execution: timeline ? [...timeline.keys()].sort().map(key => timeline.get(key)) : [],
    };

    // La data di registrazione dell'esito e quella di aggiudicazione
    // descrivono passaggi diversi. Non confrontarle per cercare anomalie.
    if (card.cancelled === true && award?.outcome === 'AGGIUDICATA' && validDate(award.awardDate)) {
      coverage.cancelledWithAward++;
      const framework = validCig(card.frameworkCig) && card.frameworkCig !== cig;
      const order = orders.get(cig);
      const candidates = laterOrders(order, orders, cards);
      if (candidates.length) coverage.cancelledWithCandidates++;
      cases.push({
        ...context, kind: 'cancelled-with-award', cancelled: true, awardDate: award.awardDate,
        ...(framework && { frameworkCig: card.frameworkCig }),
        ...(order && { tenderId: order.tenderId, cpv: order.cpv, awardAmount: order.awardAmount, candidates }),
        possibleExplanations: [
          'Il CIG può essere stato cancellato dopo l’aggiudicazione.',
          'Gli archivi possono recepire una rettifica in tempi diversi.',
          ...(framework ? ['Un altro ordine sullo stesso accordo quadro potrebbe essere sostitutivo oppure autonomo.'] : []),
        ],
        nextCheck: candidates.length
          ? 'Verificare data e motivazione della cancellazione e cercare un atto che colleghi esplicitamente gli ordini prima di ipotizzare una sostituzione.'
          : 'Cercare data e motivazione della cancellazione, eventuale CIG sostitutivo e atti di esecuzione.',
      });
    }

    if (!validDate(card.invitation) || !validDate(card.deadline)) continue;
    coverage.comparableDeadlines++;
    if (card.invitation <= card.deadline) continue;
    coverage.invitationAfterDeadline++;
    const restricted = card.procedure === 'PROCEDURA RISTRETTA';
    cases.push({
      ...context, kind: 'invitation-after-deadline', invitation: card.invitation, deadline: card.deadline,
      days: (Date.parse(card.invitation) - Date.parse(card.deadline)) / 86400000,
      possibleExplanations: [
        ...(restricted ? ['Nella procedura ristretta il termine può riferirsi alle domande di partecipazione, prima dell’invito a presentare offerte.'] : []),
        'Una proroga o una rettifica potrebbe essere presente solo negli atti di gara.',
      ],
      nextCheck: 'Confrontare bando, lettera di invito ed eventuali rettifiche, distinguendo il termine per le domande da quello per le offerte.',
    });
  }
  return { coverage, cases };
}
