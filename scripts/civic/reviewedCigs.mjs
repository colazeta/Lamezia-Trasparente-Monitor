// Conferme puntuali sulla prima pagina degli atti già pubblicati. Il dato
// dell'Albo resta intatto. Non promuovere automaticamente le estrazioni PDF.
// act = numero di registro generale. determination e date appartengono alla
// determina di settore. Un CUP non documentato resta nullo. Per la 2732 il
// codice A01D5289C5 identifica il contratto specifico, 9181061337 l'accordo quadro.
const verified = [
  {
    number: "2026/2725", act: "1330", determination: "341", date: "2026-08-13", page: 1,
    cig: "BC59BBA1AD", cup: "C85E24000220006",
    sha256: "0e9bda925b7ba95ad4eb5fcbd97df50bd7d6c5d5c32e4d78cec03c36015cce93",
  },
  {
    number: "2026/2726", act: "1328", determination: "336", date: "2026-08-12", page: 1,
    cig: "9705430633", cup: "C88C22000350006",
    sha256: "ede98be0620845ed117228d306b2486f397b2d478cde7be34624615760641fc5",
  },
  {
    number: "2026/2729", act: "1340", determination: "139", date: "2026-08-18", page: 1,
    cig: "B9C8AB7512", cup: "C81B21003460001",
    sha256: "d6b088defa2f9ff8eb3e7d4329cd3876fc4d4b9926dd8d2c9cfbbfbb21a431e7",
  },
  {
    number: "2026/2730", act: "1342", determination: "140", date: "2026-08-19", page: 1,
    cig: "B63A87D3EA", cup: "C86F24000150006",
    sha256: "8afc9d6ebf2babc6a9f34112c015ecc56f31ec6f03badb480e9e17e37bcbd335",
  },
  {
    number: "2026/2731", act: "1343", determination: "141", date: "2026-08-19", page: 1,
    cig: "A0187A63A4", cup: "C81B21003520001",
    sha256: "a2f5603b696f49f7759153582c4728633acac968c437fdf5a3c1a5b6e5ab3c07",
  },
  {
    number: "2026/2732", act: "1344", determination: "142", date: "2026-08-19", page: 1,
    cig: "A01D5289C5", cup: "C84E21000290001",
    sha256: "76b73980df65098c7c6b8a9b23b46b57e460900817bf17f454aad25a4988e49c",
  },
  {
    number: "2026/2733", act: "1345", determination: "143", date: "2026-08-19", page: 1,
    cig: "B9E7D56EB2", cup: "C84E21000290001",
    sha256: "e68c2842bd0a0f642e107d82fca4b7a8b392ef9ed68d1a9da2fa3cb4c50ba89e",
  },
  {
    number: "2026/2735", act: "1346", determination: "145", date: "2026-08-20", page: 1,
    cig: "B4A8CE6CE1", cup: "C86F24000150006",
    sha256: "f86a73c444876cb21479002b5b16684ef2bb06a956974d7ffae2d7195c9382f9",
  },
  {
    number: "2026/2736", act: "1347", determination: "144", date: "2026-08-20", page: 1,
    cig: "80442759B9", cup: "C85I17000050002",
    sha256: "1e23cabcc269bc29a7d85692de54f0623f38653295a0e5630286e077e54a8eb9",
  },
  {
    number: "2026/2746", act: "1349", determination: "343", date: "2026-08-20", page: 1,
    cig: "BCBA16AF4C", cup: "C84H24000630005",
    sha256: "7e72675ef147e077273c5c510ba42acd1b57e8b0d908f1cc88af6ad7ddd9ec0c",
  },
  {
    number: "2026/2747", act: "1348", determination: "344", date: "2026-08-20", page: 1,
    cig: "B43A3A975A", cup: "C85H22003140002",
    sha256: "018215911390d3e501dd7c1842db875e91c91241895cb15fb66cad4a9822f197",
  },
  {
    number: "2026/2761", act: "1356", determination: "349", date: "2026-08-24", page: 1,
    cig: "BA40458244", cup: null,
    sha256: "06ac1612c81a6e2610a20254cb2c078a23396dcd1243dbf330eacb6ddff931aa",
  },
  {
    number: "2026/2762", act: "1360", determination: "147", date: "2026-08-25", page: 1,
    cig: "BCC389A2DD", cup: "C82C22000050006",
    sha256: "71a38e9a3bb026b05931a8e6e0a89561c1d92d2ba3b5cdeeac958fa54b8d4ecf",
  },
  {
    number: "2026/2783", act: "1354", determination: "84", date: "2026-08-17", page: 1,
    cig: "BCB680D8DC", cup: null,
    sha256: "f9b4fc7f1ac8968b6de337f2f002fc6eef884da52de3e3420e8a31de0332d5b0",
  },
  {
    number: "2026/2784", act: "1355", determination: "86", date: "2026-08-21", page: 1,
    cig: "B24820344C", cup: null,
    sha256: "a21b69ffcc755b60e02551cb01688e50d5ab340db58e114db2a99b18d1aeaffa",
  },
  {
    number: "2026/2785", act: "1353", determination: "87", date: "2026-08-21", page: 1,
    cig: "B10F05AA17", cup: null,
    sha256: "0c9b320273572985286f49b1e105f2e74f83f65fa27e8c4751a2c63e08007216",
  },
  {
    number: "2026/2797", act: "1367", determination: "37", date: "2026-01-28", page: 1,
    cig: "BA17F7B9CE", cup: null,
    sha256: "fce4ffa05c5fd1c050b23281a9c659cd6ed6007f431839f3c232955cbd09f42c",
  },
  {
    number: "2026/2798", act: "1364", determination: "324", date: "2026-08-07", page: 1,
    cig: "B94F3C7834", cup: null,
    sha256: "ff86900ca6aec1bffb6f9db397d2dbafc398fdba474f070dd3bee78e4941b82f",
  },
  {
    number: "2026/2799", act: "1362", determination: "322", date: "2026-08-05", page: 1,
    cig: "BBD93EF334", cup: null,
    sha256: "d7106c9ca47af7e33409415d50dfb0123624ea128e7673991fd15330ccdefa32",
  },
  {
    number: "2026/2802", act: "1363", determination: "38", date: "2026-01-28", page: 1,
    cig: "BA19CCDBF3", cup: null,
    sha256: "416200bae87134717ef8d5389e3eecce06d8f4a7b774303690ec7c24892f0e54",
  },
  {
    number: "2026/2842", act: "1387", determination: "356", date: "2026-09-02", page: 1,
    cig: "BCBA630FB9", cup: "C89I24000160006",
    sha256: "be611fc3d01d1d91616297bb860a29332b808aeecfe5162c6d17fdaea96ad26c",
  },
  {
    number: "2026/2846", act: "1384", determination: "39", date: "2026-09-02", page: 1,
    cig: "BA558BFAEF", cup: null,
    sha256: "c0ac83de611bd8ebdd9c1ca008bc13d178e12348ea2d7548895ad30d3c25e0bc",
  },
  {
    number: "2026/2847", act: "1385", determination: "355", date: "2026-09-02", page: 1,
    cig: "BCD358274C", cup: null,
    sha256: "84d0ea9d42633daa9fa745d33fde2a99250b8afcecc06ec838a625af96d1fe76",
  },
  {
    number: "2026/2849", act: "1383", determination: "149", date: "2026-09-01", page: 1,
    cig: "A0187A63A4", cup: "C81B21003520001",
    sha256: "822da6fbc8a64277ca900127733da2cea352cf8cbb976b253f502254cb6c0063",
  },
];

export function reviewedCigs(register, manifest) {
  const proofs = new Map();
  if (new Set(verified.map(p => p.number)).size !== verified.length) throw Error("Lettura duplicata");
  if (!Array.isArray(manifest?.documents) || !Array.isArray(manifest.decisions)) return proofs;
  for (const proof of verified) {
    const { number, act, date, sha256, cig } = proof;
    const record = register.records.find(row => row.number === number);
    // A later register refresh may supply the same CIG; retain the independently
    // reviewed CUP and page so that the archive conflict guard still applies.
    if (!record || (record.cig && record.cig !== cig) || record.kind !== "determina" ||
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
