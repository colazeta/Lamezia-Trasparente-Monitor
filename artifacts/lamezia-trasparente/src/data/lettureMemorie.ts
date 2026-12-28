import ruga from "@/assets/memorie/ruga.webp";
import notte from "@/assets/leggende-notte.webp";
import nicastro from "@/assets/memorie/nicastro.webp";
import lampada from "@/assets/memorie/lamp.webp";
import grispelle from "@/assets/natale/grispelle.webp";
import comune from "@/assets/home-piazza/comune.webp";
import portoni from "@/assets/natale/portoni.webp";
import libro from "@/assets/lessico.webp";
import pastilli from "@/assets/natale/pastilli.webp";
import festa from "@/assets/natale/scena.webp";
import pignolata from "@/assets/natale/pignolata.webp";
import presepe from "@/assets/natale/presepe.webp";

// Le didascalie introducono le schede. Testi, varianti e fonti restano nelle raccolte.
// Le voci dei piatti usano gli stessi rimandi di data/sapori.ts.
export const letture = [
  {
    category: "Vocabolario",
    title: "La",
    italic: "ruga",
    description:
      "A Sambiase la ruga è il vicinato. Comincia sulla soglia di casa, dove ci si siede a parlare.",
    cta: "Scopri la parola",
    href: "/vocabolario/?voce=ruga",
    image: ruga,
    alt: "Due donne sedute a parlare in un vicolo, illustrazione",
  },
  {
    category: "Leggende",
    title: "Le fate",
    italic: "del Canne",
    description:
      "A San Teodoro si racconta che, di notte, le fate uscissero dalle grotte per passeggiare tra i vicoli.",
    cta: "Leggi la leggenda",
    href: "/leggende/?storia=canne",
    image: notte,
    alt: "Il castello al chiaro di luna, illustrazione",
  },
  {
    category: "Poesie",
    title: "La festa",
    italic: "della Bella",
    description:
      "L’8 settembre, di vicolo in vicolo con la nonna. Antonietta Muraca ricorda la festa e le visite ai parenti.",
    cta: "Leggi la poesia",
    href: "/poesie/?testo=festa-bella",
    image: nicastro,
    alt: "Il profilo di Nicastro e del castello, illustrazione",
  },
  {
    category: "Proverbi",
    title: "Al lume",
    italic: "della sera",
    description:
      "«Allu lustru d’a lumera, simu tutti ’i ’na manera.» Un detto di Nicastro sulla luce che ci rende uguali.",
    cta: "Leggi il proverbio",
    href: "/vocabolario/?vista=proverbi&testo=lume-uguali",
    image: lampada,
    alt: "Una lucerna accesa accanto a un libro aperto, illustrazione",
  },
  {
    category: "Sapori",
    title: "Le",
    italic: "grispèlli",
    description:
      "Per Borelli le frittelle si aspettano alla porta, finito il canto. Per Muraca sono già pronte per tutti.",
    cta: "Scopri la voce",
    href: "/vocabolario/?voce=grispelli",
    image: grispelle,
    alt: "Un piatto di grispelle ancora calde, illustrazione",
  },
  {
    category: "Calendario civico",
    title: "Tre comuni,",
    italic: "una città",
    description:
      "La legge è del 4 gennaio 1968. Nicastro, Sambiase e Sant’Eufemia diventano un solo comune il 3 febbraio.",
    cta: "Leggi la storia",
    href: "/calendario-civico/?giorno=01-04&storia=tre-comuni",
    image: comune,
    alt: "Un palazzo civico affacciato sulla piazza, illustrazione",
  },
  {
    category: "Vocabolario",
    title: "La",
    italic: "vinella",
    description:
      "A Sambiase, per la novena, chi doveva svegliare l’organista si fermava all’imbocco della vinella. Così si chiamava il vicolo.",
    cta: "Scopri la parola",
    href: "/vocabolario/?voce=vinella",
    image: ruga,
    alt: "Un vicolo tra le case, con i panni stesi al sole, illustrazione",
  },
  {
    category: "Leggende",
    title: "Ingrid",
    italic: "e Gerlando",
    description:
      "Di notte, sotto il castello di Nicastro, si sente un cavallo. Si racconta che il paggio cerchi ancora Ingrid.",
    cta: "Leggi la leggenda",
    href: "/leggende/?storia=ingrid",
    image: notte,
    alt: "La luna piena dietro il castello di Nicastro, illustrazione",
  },
  {
    category: "Poesie",
    title: "I giochi",
    italic: "di strada",
    description:
      "Trottole, nascondino e una camicia persa giocando. Nei versi di Antonio Agatone, la mamma aspetta sulla soglia.",
    cta: "Leggi la poesia",
    href: "/poesie/?testo=juachi",
    image: portoni,
    alt: "Tre portoni colorati lungo la strada, illustrazione",
  },
  {
    category: "Proverbi",
    title: "Il ballo",
    italic: "dei topi",
    description:
      "«Quandu ’u gattu un c’è, i surici abballanu.» A Nicastro anche i topi sanno quando comincia la festa.",
    cta: "Leggi il proverbio",
    href: "/vocabolario/?vista=proverbi&testo=gatto-topi",
    image: libro,
    alt: "Una penna su un libro aperto davanti al paese, illustrazione",
  },
  {
    category: "Sapori",
    title: "Le",
    italic: "pastìlli",
    description:
      "A Serrastretta le castagne asciugavano sui graticci delle pastillére, piccoli essiccatoi fra i castagni o in paese.",
    cta: "Scopri la voce",
    href: "/vocabolario/?voce=pastilli",
    image: pastilli,
    alt: "Una ciotola di castagne secche e sbucciate, illustrazione",
  },
  {
    category: "Calendario civico",
    title: "Santa",
    italic: "Lucia",
    description:
      "Anna Colistra ricorda il 13 dicembre a Nicastro. Si giocava fra i banchi del mercato e le porte restavano aperte.",
    cta: "Leggi la storia",
    href: "/calendario-civico/?giorno=12-13&storia=santa-lucia",
    image: festa,
    alt: "Famiglie in una piazza illuminata per le feste, illustrazione",
  },
  {
    category: "Vocabolario",
    title: "La",
    italic: "lumera",
    description:
      "Una piccola lucerna a olio da tenere in mano. La parola che dà il nome a questo sito.",
    cta: "Scopri la parola",
    href: "/vocabolario/?voce=lumera",
    image: lampada,
    alt: "La fiammella di una lucerna sul davanzale, illustrazione",
  },
  {
    category: "Leggende",
    title: "La",
    italic: "Veterana",
    description:
      "Secondo la leggenda, una figlia di Federico II vide in sogno dove costruire la chiesa, sul colle di fronte.",
    cta: "Leggi la leggenda",
    href: "/leggende/?storia=veterana",
    image: nicastro,
    alt: "Il castello di Nicastro visto dalla valle, illustrazione",
  },
  {
    category: "Poesie",
    title: "Le vie",
    italic: "di Sambiase",
    description:
      "Una tina lavata in strada, il grano steso ad asciugare. Antonio Agatone ci accompagna dal Bracciu alla Craparizza.",
    cta: "Leggi la poesia",
    href: "/poesie/?testo=vii-sambiasii",
    image: ruga,
    alt: "Le case di un vicolo con due donne sulla soglia, illustrazione",
  },
  {
    category: "Proverbi",
    title: "L’occhio",
    italic: "e il cuore",
    description:
      "«Uacchju non vidi, cori ’un doli.» A volte, per sentire meno la nostalgia di casa, basta cambiare strada.",
    cta: "Leggi il proverbio",
    href: "/vocabolario/?vista=proverbi&testo=occhio-cuore",
    image: portoni,
    alt: "Una porta illuminata fra due portoni chiusi, illustrazione",
  },
  {
    category: "Sapori",
    title: "La",
    italic: "pignulata",
    description:
      "Nella poesia sulla Vigilia, la pignulata arriva a fine cena, poco prima di uscire per la messa.",
    cta: "Scopri la voce",
    href: "/vocabolario/?voce=pignulata",
    image: pignolata,
    alt: "La pignolata sul piatto da portata, illustrazione",
  },
  {
    category: "Calendario civico",
    title: "Il presepe",
    italic: "nei vicoli",
    description:
      "Santo Stefano del 2025. A Sambiase il presepe vivente si snoda da corso Vittorio Emanuele fino all’Addolorata.",
    cta: "Leggi la storia",
    href: "/calendario-civico/?giorno=12-26&storia=presepe",
    image: presepe,
    alt: "La capanna del presepe sotto un cielo stellato, illustrazione",
  },
] as const;
