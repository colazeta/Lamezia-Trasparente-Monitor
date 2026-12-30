// Named votes from the council decisions archived in the Albo.
//   node scripts/civic/councilVotes.mjs            writes data/public/consiglio/voti.json
//   node scripts/civic/councilVotes.mjs --check    fails if the file is out of date
// Needs pdftotext. Reads only acts already archived as publishable originals.
// A vote enters only when the act states it: names, totals and roster must agree.
// Nothing is deduced from attendance, groups or who spoke.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = resolve(import.meta.dirname, "../..");
const ARCHIVE = resolve(ROOT, "data/public/albo/documents");
const OUT = resolve(ROOT, "data/public/consiglio/voti.json");
const TITLE = /DELIBERAZIONE DEL CONSIGLIO COMUNALE N\. (\d+) del (\d{2})\/(\d{2})\/(\d{4})/;
export const CHOICES = ["favorevole", "contrario", "astenuto", "assente"];

const plain = (s) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z]/g, "");
const fail = (message) => {
  throw Error(message);
};

/** Page breaks and running footers fall in the middle of a list of names. */
export function clean(raw) {
  return raw
    .replace(/\f/g, "\n")
    .replace(/^.*DELIBERAZIONE DEL CONSIGLIO COMUNALE N\..*Pag\. \d+ di \d+.*$/gm, "")
    .replace(/\s+/g, " ");
}

/** «MURACA CARMELINA ISA  Si» in two columns: the roster of that sitting. */
export function roster(raw, people) {
  const start = raw.search(/COGNOME E NOME\s+PRESENTE/);
  const end = raw.search(/Presenti n° \d+ Assenti n° \d+/);
  if (start < 0 || end < start) fail("Attendance table not found");
  const rows = raw.slice(start, end).split("\n").slice(1);
  const names = rows.flatMap((row) =>
    [...row.matchAll(/([A-ZÀ-Ù][A-ZÀ-Ù' ]+?)\s{2,}(Si|No)\b/g)].map((m) => m[1].trim()),
  );
  return names.map((name) => {
    // The act writes the surname first, the site writes it last.
    const key = [...plain(name)].sort().join("");
    const found = people.filter((p) => [...plain(p.name)].sort().join("") === key);
    if (found.length !== 1) fail("Unknown member: " + name);
    const first = found[0].name.split(" ")[0];
    const at = plain(name).lastIndexOf(plain(first));
    return {
      slug: found[0].slug,
      surname: plain(name).slice(0, at),
      initials: name
        .split(" ")
        .slice(-found[0].name.split(" ").length)
        .map((w) => w[0].toLowerCase()),
      given: plain(name).slice(at),
    };
  });
}

/** «Caruso F., Mastroianni A.» against the roster. Homonyms need an initial. */
export function names(list, members) {
  const text = list.replace(/[.;]/g, " ").replace(/\s+/g, " ").trim();
  if (!text || /^\/+$/.test(text)) return [];
  const found = [];
  let rest = text.replace(/^[, ]+/, "");
  while (rest) {
    const candidates = members
      .filter((m) => {
        const letters = plain(rest);
        return letters.startsWith(m.surname);
      })
      .sort((a, b) => b.surname.length - a.surname.length);
    if (!candidates.length) fail("Unreadable name near: " + rest.slice(0, 30));
    const surname = candidates[0].surname;
    const same = members.filter((m) => m.surname === surname);
    let i = 0;
    for (let n = 0; n < surname.length; i++) if (plain(rest[i])) n++;
    let tail = rest.slice(i);
    const mark = /^ ?((?:[A-Z][A-Za-z]?(?: |(?=,)|$)){1,3})/.exec(tail);
    const initials = mark ? plain(mark[1]) : "";
    let chosen = same;
    if (same.length > 1) {
      if (!initials) fail("Ambiguous surname near: " + rest.slice(0, 30));
      chosen = same.filter((m) => m.given[0] === initials[0]);
      if (chosen.length > 1) {
        const second = initials.slice(1);
        chosen = second ? chosen.filter((m) => m.given.includes(second)) : [];
      }
    }
    if (chosen.length !== 1) fail("Ambiguous name near: " + rest.slice(0, 30));
    if (mark && initials && chosen[0].given[0] === initials[0]) tail = tail.slice(mark[0].length);
    found.push(chosen[0].slug);
    rest = tail.replace(/^[, ]+/, "");
  }
  if (new Set(found).size !== found.length) fail("Name repeated in the same list");
  return found;
}

const LIST = String.raw`n\.? ?(\d+|//)\.? ?(?:\(([^)]*)\))?`;
const pick = (block, label) => {
  const m = new RegExp(label + " " + LIST, "i").exec(block);
  if (m) return { count: m[1] === "//" ? 0 : Number(m[1]), list: m[2] ?? "" };
  return new RegExp(label + " ?//", "i").test(block) ? { count: 0, list: "" } : null;
};

/** Every roll call of one act, in order. The last one decides the text. */
export function votes(raw, members) {
  const text = clean(raw);
  const parts = text.split(/(?=Atteso l.esito della votazione)/).slice(1);
  if (!parts.length) fail("No roll call");
  return parts.map((part) => {
    const block = part.slice(0, part.search(/Astenuti[^;]*?(?:;|\/\/|DELIBERA)/) + 400);
    const intro = block.slice(0, block.search(/Consiglieri presenti/));
    const time = /(?:delle|inizio) ore (\d{1,2})[.,:](\d{2})/.exec(intro) ?? fail("No time");
    const present = pick(block, "Consiglieri presenti") ?? fail("No attendance");
    const roll = {
      favorevole: pick(block, "Voti favorevoli"),
      contrario: pick(block, "Voti contrari"),
      astenuto: pick(block, "Astenuti"),
      assente: pick(block, "Consiglieri assenti"),
    };
    const out = {
      stage: /sull.emendamento/i.test(intro)
        ? "emendamento"
        : /emendata/i.test(intro)
          ? "testo emendato"
          : "testo",
      time: time[1].padStart(2, "0") + ":" + time[2],
      present: present.count,
      roll: {},
    };
    for (const choice of CHOICES) {
      const row = roll[choice] ?? fail("Missing list: " + choice);
      const found = names(row.list, members);
      if (found.length !== row.count)
        fail(`Declared ${row.count} ${choice}, read ${found.length}`);
      out.roll[choice] = found.sort();
    }
    const all = CHOICES.flatMap((c) => out.roll[c]);
    if (new Set(all).size !== all.length) fail("Same member in two lists");
    if (all.length !== members.length) fail("Roster and roll call disagree");
    if (all.length - out.roll.assente.length !== present.count)
      fail("Attendance and votes disagree");
    return out;
  });
}

export function readAct(raw, people) {
  const head = TITLE.exec(raw) ?? fail("Not a council decision");
  const members = roster(raw, people);
  return {
    number: Number(head[1]),
    date: [head[4], head[3], head[2]].join("-"),
    members: members.length,
    votes: votes(raw, members),
  };
}

async function build() {
  const { INSTITUTIONAL_OFFICIALS } = await import(
    "../../lib/db/src/institutional-officials-data.ts"
  );
  const { participants } = await import(
    "../../artifacts/lamezia-trasparente/src/data/councilMembers.ts"
  );
  const people = new Map(
    [
      ...INSTITUTIONAL_OFFICIALS.map(({ slug, name }) => [slug, name]),
      ...Object.entries(participants),
    ].map(([slug, name]) => [slug, { slug, name }]),
  );
  const json = (path) => JSON.parse(readFileSync(resolve(ROOT, path), "utf8"));
  const register = json("data/public/albo/registro.json").records.filter(
    (r) => r.kind === "delibera-consiglio",
  );
  const address = new Map(
    json("data/public/albo/documents-manifest.json").documents.map((d) => [
      d.sha256,
      d.document_url,
    ]),
  );
  // The manifest covers the latest run only. The archive keeps every original
  // under its own fingerprint, so the act itself says which decision it is.
  const acts = [];
  for (const year of readdirSync(ARCHIVE).sort())
    for (const file of readdirSync(resolve(ARCHIVE, year)).sort()) {
      if (!file.endsWith(".pdf")) continue;
      const path = resolve(ARCHIVE, year, file);
      const raw = execFileSync("pdftotext", ["-layout", path, "-"], {
        encoding: "utf8",
        maxBuffer: 64 * 1024 * 1024,
        stdio: ["ignore", "pipe", "ignore"],
      });
      if (!TITLE.test(raw.slice(0, 1500))) continue;
      const sha256 = createHash("sha256").update(readFileSync(path)).digest("hex");
      if (sha256 + ".pdf" !== file) throw Error("Fingerprint mismatch: " + file);
      let act;
      try {
        act = readAct(raw, [...people.values()]);
      } catch (error) {
        throw Error(file.slice(0, 12) + ": " + error.message);
      }
      const entries = register.filter(
        (r) => r.act && Number(r.act.number) === act.number && r.act.date === act.date,
      );
      if (entries.length !== 1) throw Error("Not in the register: " + act.number);
      acts.push({
        ...act,
        publication: entries[0].number,
        ...(address.get(sha256) && { source: address.get(sha256) }),
        sha256,
      });
    }
  const read = new Set(acts.map((a) => a.publication));
  // Acts the Albo published whose text is not in the archive: said, not guessed.
  const withoutText = register
    .filter((r) => !read.has(r.number))
    .map((r) => ({
      publication: r.number,
      ...(r.act && { number: Number(r.act.number), date: r.act.date }),
    }))
    .sort((a, b) => a.publication.localeCompare(b.publication));
  acts.sort((a, b) => b.date.localeCompare(a.date) || a.number - b.number);
  return { schemaVersion: "voti-consiglio.v1", acts, withoutText };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const text = JSON.stringify(await build(), null, 1) + "\n";
  if (process.argv.includes("--check")) {
    if (readFileSync(OUT, "utf8") !== text) fail("voti.json is out of date");
  } else {
    mkdirSync(resolve(OUT, ".."), { recursive: true });
    writeFileSync(OUT, text);
  }
  const { acts, withoutText } = JSON.parse(text);
  console.log(
    `${acts.length} acts, ${acts.flatMap((a) => a.votes).length} roll calls, ${withoutText.length} acts without a readable text`,
  );
}
