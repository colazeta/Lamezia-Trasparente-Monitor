import { describe, expect, it } from "vitest";
import { clock, flat, occurrences, readWords, wordsChapters } from "./sessionWords";

// Testi di prova inventati, mai presi da una seduta.
describe("Parole di una seduta", () => {
  it("legge la trascrizione copiata da YouTube, con o senza la durata a parole", () => {
    expect(readWords("0:00\nprima riga\n0:055 secondiseconda\nriga\n1:02:03 terza")).toEqual([
      { ms: 0, text: "prima riga" },
      { ms: 5000, text: "seconda riga" },
      { ms: 3723000, text: "terza" },
    ]);
    expect(readWords("0:05\n5 secondi\nprima\n1:10\n1 minuto e 10 secondi\nseconda")).toEqual([
      { ms: 5000, text: "prima" },
      { ms: 70000, text: "seconda" },
    ]);
  });

  it("tratta come testo un’ora detta in aula", () => {
    expect(readWords("10:00\nconvocazione alle\n9:30 in seconda\n10:20\ngrazie")).toEqual([
      { ms: 600000, text: "convocazione alle 9:30 in seconda" },
      { ms: 620000, text: "grazie" },
    ]);
  });

  it("toglie dai VTT le righe che scorrono e i segni di formato", () => {
    const vtt =
      "WEBVTT\nKind: captions\n\n00:00:01.000 --> 00:00:03.000\nbuongiorno\n\n" +
      "00:00:03.000 --> 00:00:05.000\nbuongiorno\na<00:00:04.000><c> tutti</c>\n\n" +
      "00:00:05.000 --> 00:00:07.000\na tutti\napriamo &amp; votiamo\n";
    expect(readWords(vtt)!.map((s) => s.text)).toEqual(["buongiorno", "a tutti", "apriamo & votiamo"]);
    const srt = "1\n00:00:01,500 --> 00:00:03,000\nuno\n\n2\n00:00:04,000 --> 00:00:05,000\ndue\n";
    expect(readWords(srt)).toEqual([{ ms: 1500, text: "uno" }, { ms: 4000, text: "due" }]);
  });

  it("rifiuta un testo senza minuti", () => {
    for (const raw of ["", "solo parole\nsenza tempi", "0:00\nuna riga sola", "x".repeat(4_000_001)])
      expect(readWords(raw)).toBeNull();
  });

  it("raccoglie capoversi e finestre di quindici minuti senza perdere parole", () => {
    const steps = Array.from({ length: 400 }, (_, i) => ({ ms: i * 5000, text: "parola" + i }));
    const chapters = wordsChapters(steps);
    expect(chapters.map((c) => c.title)).toEqual([
      "Da 00:00:00 a 00:15:00",
      "Da 00:15:00 a 00:30:00",
      "Da 00:30:00 a 00:45:00",
    ]);
    const words = chapters.flatMap((c) => c.blocks.flatMap((b) => b.text.split(" ")));
    expect(words).toEqual(steps.map((s) => s.text));
    expect(clock(chapters[2].blocks[0].ms)).toBe("00:30:00");
  });

  it("cerca senza badare a maiuscole e accenti", () => {
    const text = "Già. L’UNITÀ è già pronta";
    expect(flat(text)).toHaveLength(text.length);
    expect(occurrences(text, "gia")).toEqual([0, 15]);
    expect(occurrences(text, "unità")).toEqual([7]);
    expect(occurrences(text, "è")).toEqual([]);
  });
});
