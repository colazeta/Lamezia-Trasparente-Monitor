// ANAC publishes company names in capitals. Lower-case them for reading without
// touching acronyms, initials and legal forms.
const forms: [RegExp, string][] = [
  [/\bS\.?\s?R\.?\s?L\.?\s?S\b\.?/g, "S.r.l.s."],
  [/\bS\.?\s?R\.?\s?L\b\.?/g, "S.r.l."],
  [/\bS\.?\s?P\.?\s?A\b\.?/g, "S.p.A."],
  [/\bS\.?\s?N\.?\s?C\b\.?/g, "S.n.c."],
  [/\bS\.?\s?A\.?\s?S\b\.?/g, "S.a.s."],
];
const minor =
  /^(?:di|de|del|dei|della|delle|dell|degli|da|dal|e|ed|a|al|in|per|con|tra|and|la|il|lo|le|gli)$/i;
const plain = /^(?:VIA|SAN|DUE|TRE|SUD|ORE)$/;

export function companyName(name: string) {
  if (/[a-z]/.test(name)) return name;
  const accented = name.replace(/([AEIOU])'(?=\s|$|\))/g, (_, vowel: string) =>
    (vowel + "\u0300").normalize("NFC"),
  );
  const parts: string[] = [];
  let text = accented;
  for (const [form, value] of forms)
    text = text.replace(form, () => {
      parts.push(value);
      return `\u0001${parts.length - 1}\u0002`;
    });
  let first = true;
  return text
    .replace(/\u0001\d+\u0002|(?:\p{L}\.){2,}\p{L}?|[\p{L}\p{N}.]*\p{L}[\p{L}\p{N}.]*/gu, (word) => {
      if (word.startsWith("\u0001")) return word;
      const start = first;
      first = false;
      if (word.includes(".") || /\d/.test(word)) return word;
      if (minor.test(word))
        return start && word.length > 1
          ? word[0] + word.slice(1).toLocaleLowerCase("it")
          : word.toLocaleLowerCase("it");
      if (word.length <= 3 && !plain.test(word)) return word;
      return word[0] + word.slice(1).toLocaleLowerCase("it");
    })
    .replace(/\u0001(\d+)\u0002/g, (_, i: string) => parts[Number(i)])
    .replace(/\s+/g, " ")
    .trim();
}
