// Conferme puntuali sulla prima pagina degli atti già pubblicati. Il dato
// dell'Albo resta intatto. Non promuovere automaticamente le estrazioni PDF.
const verified = [
  {
    number: "2026/2746", act: "1349", date: "2026-08-20", page: 1,
    cig: "BCBA16AF4C", cup: "C84H24000630005",
    sha256: "7e72675ef147e077273c5c510ba42acd1b57e8b0d908f1cc88af6ad7ddd9ec0c",
  },
];

export function reviewedCigs(register, manifest) {
  const proofs = new Map();
  if (!Array.isArray(manifest?.documents) || !Array.isArray(manifest.decisions)) return proofs;
  for (const proof of verified) {
    const { number, act, date, sha256, cig } = proof;
    const record = register.records.find(row => row.number === number);
    if (!record || record.cig || record.kind !== "determina" ||
        record.act?.number !== act || record.act.date !== date) continue;
    const year = number.split("/")[0];
    const path = "data/public/albo/documents/" + year + "/" + sha256 + ".pdf";
    const matches = row => row.publication_number === number;
    const approved = row => row.public_visibility === "publishable" && row.privacy_risk === "low" &&
      row.preservation_status === "archived" && row.content_type === "application/pdf" &&
      row.storage_path === path && row.sha256 === sha256;
    const docs = manifest.documents.filter(matches);
    const decisions = manifest.decisions.filter(matches);
    if (docs.length !== 1 || decisions.length !== 1 || docs[0].id !== decisions[0].id ||
        !docs.every(approved) || !decisions.every(approved)) continue;
    if (!/^(?:\d{7}[A-F0-9]{3}|[A-UXYZ][A-F0-9]{9})$/.test(cig)) throw Error("CIG letto non valido");
    proofs.set(number, proof);
  }
  return proofs;
}
