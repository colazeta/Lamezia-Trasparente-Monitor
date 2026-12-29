/**
 * Dal testo dei sottotitoli a pagine leggibili, tutto sul dispositivo.
 *
 * Accetta la trascrizione copiata da YouTube e i file SRT e VTT. Raccoglie le
 * righe in capoversi e in finestre di quindici minuti. Non deduce oratori,
 * punti all'ordine del giorno o presenze: i sottotitoli non li contengono.
 */
export type Step = { ms: number; text: string };
export type WordsChapter = { key: string; title: string; blocks: Step[] };

export const maxWords = 4_000_000;
const windowMs = 15 * 60_000;
const spoken =
  /^\s*(?:\d+\s*(?:or[ae]|minut[oi]|second[oi]|hours?|minutes?|seconds?)(?:\s*,\s*|\s+e\s+|\s+and\s+|\s+)?)+/i;

function time(h: string | undefined, m: string, s: string, fraction = "") {
  if (Number(s) > 59 || (h && Number(m) > 59)) return null;
  return (
    (Number(h ?? 0) * 3600 + Number(m) * 60 + Number(s)) * 1000 +
    Number(fraction.padEnd(3, "0") || 0)
  );
}

const plain = (line: string) =>
  line
    .replace(/<[^>]*>|\{\\[^}]*\}/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&gt;/g, ">")
    .replace(/&lt;/g, "<")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "’")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

function cues(lines: string[]) {
  const steps: Step[] = [];
  let ms: number | null = null;
  let recent: string[] = [];
  for (const line of lines) {
    const cue = /^\s*(?:(\d{1,2}):)?(\d{1,2}):(\d{2})[.,](\d{1,3})\s+-->/.exec(line);
    if (cue) {
      ms = time(cue[1], cue[2], cue[3], cue[4]);
      continue;
    }
    const text = plain(line);
    if (!text) {
      ms = null;
      continue;
    }
    if (ms === null) continue;
    // Automatic captions roll: the same line returns in the next two cues.
    if (recent.includes(text)) continue;
    recent = [...recent.slice(-1), text];
    steps.push({ ms, text });
  }
  return steps;
}

function pasted(lines: string[]) {
  const steps: Step[] = [];
  let last = -1;
  for (const line of lines) {
    const found = /^\s*(?:(\d{1,2}):)?(\d{1,2}):(\d{2})(?!\d*[.,:]\d)/.exec(line);
    const ms = found && time(found[1], found[2], found[3]);
    // A time that goes back is something said in the room, not a mark.
    if (found && ms !== null && ms >= last) {
      last = ms;
      steps.push({ ms, text: plain(line.slice(found[0].length).replace(spoken, "")) });
    } else if (steps.length) {
      const text = plain(line);
      if (!text || !text.replace(spoken, "")) continue;
      const step = steps[steps.length - 1];
      step.text = (step.text + " " + text).trim();
    }
  }
  return steps;
}

export function readWords(raw: string): Step[] | null {
  if (raw.length > maxWords) return null;
  const lines = raw.replace(/^\uFEFF/, "").split(/\r\n?|\n/);
  const steps = (raw.includes("-->") ? cues(lines) : pasted(lines)).filter((s) => s.text);
  return steps.length > 1 ? steps : null;
}

export function clock(ms: number) {
  const s = Math.floor(ms / 1000);
  return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}

/** Capoversi di circa un minuto, capitoli di quindici. */
export function wordsChapters(steps: Step[]): WordsChapter[] {
  const chapters: WordsChapter[] = [];
  let block: Step | null = null;
  for (const { ms, text } of steps) {
    const index = Math.floor(ms / windowMs);
    const key = String(index);
    let chapter = chapters[chapters.length - 1];
    if (chapter?.key !== key) {
      chapter = {
        key,
        title: `Da ${clock(index * windowMs)} a ${clock((index + 1) * windowMs)}`,
        blocks: [],
      };
      chapters.push(chapter);
      block = null;
    }
    const elapsed = block ? ms - block.ms : 0;
    if (!block || elapsed >= 75_000 || (elapsed >= 45_000 && /[.!?]$/.test(block.text))) {
      block = { ms, text };
      chapter.blocks.push(block);
    } else block.text += " " + text;
  }
  return chapters;
}

/** Stessa lunghezza dell'originale, per evidenziare le parole trovate. */
export const flat = (text: string) =>
  text.replace(/[\u00C0-\u024F]/g, (c) => c.normalize("NFD")[0]).toLowerCase();

export function occurrences(text: string, term: string) {
  const needle = flat(term.trim());
  const found: number[] = [];
  if (needle.length < 2) return found;
  const hay = flat(text);
  for (let i = hay.indexOf(needle); i !== -1; i = hay.indexOf(needle, i + needle.length))
    found.push(i);
  return found;
}
