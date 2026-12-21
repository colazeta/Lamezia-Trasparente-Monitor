export const zones = {
  zangarona: {
    name: "Zangarona",
    lat: 38.97097,
    lon: 16.34299,
    atlas: "loc:07916010014",
  },
  nicastro: {
    name: "Nicastro",
    lat: 38.98167,
    lon: 16.32385,
    atlas: "quartiere:nicastro",
  },
  sambiase: {
    name: "Sambiase · Caronte",
    lat: 38.97405,
    lon: 16.25987,
    atlas: "loc:07916010004",
  },
  eufemia: {
    name: "Piana e golfo di Sant’Eufemia",
    lat: 38.93929,
    lon: 16.23398,
    atlas: "loc:07916010012",
  },
};
export type Zone = keyof typeof zones;
const storico = "https://www.lameziastorica.it/";
export const stories: {
  id: string;
  zone: Zone;
  place: string;
  title: string;
  genre: string;
  story: string;
  credit: string;
  url: string;
}[] = [
  {
    id: "anello",
    zone: "zangarona",
    place: "Cave di marmo nero",
    title: "L’anello delle Fate delle Grutte",
    genre: "Leggenda",
    story:
      "A mezzogiorno le fate ballavano sotto gli alberi. Un giorno una di loro perse un anello. Un contadino lo raccolse e lo regalò alla fidanzata. Alle nozze, per paura di essere scoperto, evitò di lasciare alle fate il consueto posto vuoto a tavola. L’offesa gli costò una jestima, una maledizione destinata a durare finché l’anello non fosse tornato alla sua padrona.",
    credit: "Felicia Villella · LameziaTerme.it",
    url: "https://www.lameziaterme.it/grotta-fate-leggenda-zangarona/",
  },
  {
    id: "canne",
    zone: "nicastro",
    place: "Torrente Canne e castello",
    title: "Le fate del Canne",
    genre: "Leggenda",
    story:
      "Sulle rive del Canne le fate aspettavano il buio. Uscivano dalle grotte, si aggiravano fra le rovine del castello e scendevano nei vicoli di Nicastro. Poi tornavano lungo l’acqua in cerca di miele, bacche e fiori.",
    credit: "Museo digitale dell’olio · La strada dell’olio, tappa 2",
    url: "https://museodigitaleolio.it/it/wp-content/uploads/sites/2/2023/11/LASTRA1.pdf",
  },
  {
    id: "ingrid",
    zone: "nicastro",
    place: "Castello normanno-svevo",
    title: "Ingrid e Gerlando",
    genre: "Leggenda",
    story:
      "Di notte, intorno alle mura, si sentirebbero gli zoccoli di un cavallo. È Gerlando che cerca Ingrid. Nella leggenda la ragazza, cresciuta alla corte di Federico II, si innamora del suo paggio. Le guardie lo costringono a fuggire nel bosco. A lei rimane una stanza chiusa nel castello.",
    credit: "Italiani.it · Ingrid e Gerlando",
    url: "https://www.italiani.it/ingrid-e-gerlando-un-amore-da-leggenda-nellantico-castello-di-nicastro/",
  },
  {
    id: "caronte",
    zone: "sambiase",
    place: "Sorgenti termali",
    title: "La signora della sorgente",
    genre: "Interpretazione",
    story:
      "L’acqua calda che affiora a Caronte suggerisce a Vincenzo Villella il volto di una dea. La stessa signora che fa germogliare i campi può inaridirli. L’autore ipotizza un antico culto della Madre Terra presso la sorgente. L’esistenza di un tempio resta un’ipotesi.",
    credit: "Vincenzo Villella · La fonte sacra di Caronte",
    url: storico + "caronte.html",
  },
  {
    id: "ligea",
    zone: "eufemia",
    place: "Terina e foce dell’Ocinaro",
    title: "L’ultima riva di Ligea",
    genre: "Mito antico",
    story:
      "Il Tirreno porta a riva il corpo della sirena Ligea. I marinai le scavano una tomba nella sabbia e il fiume Ocinaro ne lava il sepolcro. Nell’Alexandra attribuita a Licofrone la scena si svolge presso Terina. La posizione della tomba appartiene al mito.",
    credit: "LameziaTerme.it · Altre Sirene, con il passo dell’Alexandra",
    url: "https://www.lameziaterme.it/altre-sirene-quelle-del-mito-a-lamezia/",
  },
  {
    id: "lamo",
    zone: "eufemia",
    place: "Paludi della piana",
    title: "Lamo, il dio della palude",
    genre: "Leggenda",
    story:
      "Nella versione riferita da Vincenzo Villella, dalle paludi emerge una figura avvolta in una pelle di lupo. È Lamo, che trascina le ragazze nel mondo dei morti. Il racconto dà un volto alla paura della malaria nella piana di Sant’Eufemia.",
    credit: "Vincenzo Villella · Lamo",
    url: storico + "lamo.html",
  },
  {
    id: "portosalvo",
    zone: "eufemia",
    place: "Sant’Eufemia Marina e Porto Salvo",
    title: "La stella nella tempesta",
    genre: "Tradizione devozionale",
    story:
      "Il veliero è già in vista dell’approdo quando il mare si alza. Franceschino Gregoraci scorge una stella che illumina il volto di Maria e promette di dedicarle una chiesa se riuscirà a toccare terra. Alla promessa mantenuta la tradizione fa risalire l’origine della chiesa di Porto Salvo.",
    credit:
      "Vincenzo Villella · Maria SS. di Porto Salvo, dal racconto di Zaffina",
    url: storico + "portosalvo.html",
  },
  {
    id: "scheria",
    zone: "eufemia",
    place: "Istmo fra i due golfi",
    title: "Scheria era qui?",
    genre: "Interpretazione",
    story:
      "Ulisse racconta le sue peregrinazioni alla corte di Alcinoo, re dei Feaci. Dove si trovava la loro terra? I fratelli Wolf hanno proposto di riconoscerla nell’istmo fra Sant’Eufemia e Squillace. È una lettura moderna della geografia dell’Odissea, tuttora discussa.",
    credit: "Vincenzo Villella · Scheria, la terra dei Feaci",
    url: storico + "scheria.html",
  },
];
