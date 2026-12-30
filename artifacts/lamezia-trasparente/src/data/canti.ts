export type Canto = {
  id: string;
  title: string;
  group: "amore" | "santantonio";
  /** Riga per riga, dialetto e italiano. */
  verses: [string, string][];
  /** Parole che oggi si riconoscono a fatica. */
  glosses?: [string, string][];
};

export const collections = {
  amore: {
    title: "Canti d’amore",
    credit:
      "Raccolti da F. Agapito e stampati in «La Calabria», rivista di letteratura popolare diretta da Luigi Bruzzano, Monteleone, 15 luglio 1893, p. 88",
    url: "https://archive.org/details/lacalabria00bruzgoog/page/n158/mode/1up",
  },
  santantonio: {
    title: "Le ragazze a sant’Antonio",
    credit:
      "Strofe cantate durante la festa, stampate in «La Calabria», Monteleone, 15 agosto 1893, pp. 89–91",
    url: "https://archive.org/details/lacalabria00bruzgoog/page/n165/mode/1up",
  },
} as const;

// Testi del 1893, fuori diritti. Trascritti dalla scansione, con due refusi
// corretti («cunsuoli» per «cnnsuoli»). Le traduzioni sono di questo sito.
export const canti: Canto[] = [
  {
    id: "canto-calamita",
    title: "La calamita",
    group: "amore",
    verses: [
      ["Sugnu venutu a sti luochi vantati,", "Sono venuto in questi luoghi famosi,"],
      ["Dduvi c’è lu mia beni di sta vita:", "dove c’è il bene della mia vita."],
      ["Cca ci sta la mia ’nnamurata,", "Qui sta la mia innamorata,"],
      ["Mi ci ha tiratu ccu la calamita,", "mi ci ha tirato con la calamita."],
      ["O faccia di ’na tassa ’nargentata,", "O faccia di tazza inargentata,"],
      ["Capilli vrunni e bucca sapurita,", "capelli biondi e bocca saporita,"],
      ["Quandu ccu st’uocchi mi fai na guardata,", "quando con questi occhi mi dai uno sguardo"],
      ["Mi sani e mi cunsuoli sta mia vita.", "mi guarisci e mi consoli la vita."],
    ],
    glosses: [["tassa", "tazza"], ["vrunni", "biondi"]],
  },
  {
    id: "canto-carta",
    title: "Sulla carta stampata",
    group: "amore",
    verses: [
      ["Bella, ch’alla carta si’ stampata,", "Bella, che sulla carta sei stampata,"],
      ["E dintra nci si’ tu, donna pulita,", "e lì dentro ci sei tu, donna graziosa,"],
      ["Lu piattu l’hai di carta ricamata,", "il petto l’hai di carta ricamata,"],
      ["La facci l’hai di rosi culurita,", "la faccia l’hai colorata di rose,"],
      ["A trizza l’hai di perni caricata,", "la treccia l’hai carica di perle"],
      ["Ed io ci spennirò d’ogni munita:", "e io ci spenderò ogni moneta."],
      ["Si’ cchiù bella tu ca nu lla fata,", "Sei più bella tu di una fata,"],
      ["Tiri li cori ccu la calamita.", "tiri i cuori con la calamita."],
    ],
    glosses: [["piattu", "petto"], ["perni", "perle"], ["munita", "moneta"]],
  },
  {
    id: "canto-finestra",
    title: "Quattro giorni fuori",
    group: "amore",
    verses: [
      ["Affaccia a ssa finestra, ngratu amore,", "Affacciati a quella finestra, amore ingrato,"],
      ["Senti stu mio cantari appassionatu;", "senti questo mio cantare appassionato."],
      ["Si tu nun ti rivigli alla palora,", "Se non ti svegli alla mia parola"],
      ["Iu criju ca di mia ti nd’hai scurdatu.", "io credo che di me ti sei scordata."],
      ["Su quattru juorni chi jisti di fora,", "Sono quattro giorni che andasti fuori,"],
      ["Priastu nuovu amanti t’hai truvatu:", "presto ti sei trovata un nuovo amante."],
      ["Dicci ss’amanti chi t’ama d’ancora,", "Di’ a quest’amante che ti ama ancora,"],
      ["Dicci ca si’ lla mia, ch’haju tornatu.", "digli che sei la mia e che sono tornato."],
    ],
    glosses: [["palora", "parola"], ["rivigli", "risvegli"], ["jisti", "andasti"], ["priastu", "presto"]],
  },
  {
    id: "canto-aquila",
    title: "Tieni il piede fermo",
    group: "amore",
    verses: [
      ["Aquila, di bellizzi nd’hai ’nu ternu,", "Aquila, di bellezze ne hai un terno,"],
      ["Nun t’amari ccu d’autru, ch’iu mi dannu;", "non amarti con altri, ché io mi danno."],
      ["Ti tiagnu ntra stu piattu ppi ’n eternu", "Ti tengo in questo petto in eterno"],
      ["Senza nissuna macula d’ingannu.", "senza nessuna macchia d’inganno."],
      ["Ma tu, giojuzza, tieni piadi fermu,", "Ma tu, gioia mia, tieni il piede fermo,"],
      ["Cà ppi dispiattu di chi puorta sdegnu,", "ché, per dispetto di chi porta sdegno,"],
      ["Hai d’esseri la mia prima di l’annu.", "devi essere mia prima dell’anno."],
    ],
    glosses: [["tiagnu", "tengo"], ["piadi", "piede"], ["dispiattu", "dispetto"]],
  },
  {
    id: "canto-trecce",
    title: "La donna che entra in chiesa",
    group: "amore",
    verses: [
      ["Donna, ccu ssi capilli ’nanillati", "Donna, con questi capelli ad anelli"],
      ["’Nu ’ntrizzaturi d’oru ci tiniti;", "ci tenete un nastro d’oro per le trecce."],
      ["Vinin li festi e vi li pittinati,", "Vengono le feste e ve li pettinate,"],
      ["Trema la terra quandu li sciugliti:", "trema la terra quando li sciogliete."],
      ["Quandu alla gghiasa pigghiati mu jati", "Quando vi avviate per andare in chiesa"],
      ["La genti fannu largu e vua trasiti;", "la gente fa largo e voi entrate."],
      ["Quandu all’acquasantaru vi calati,", "Quando vi chinate all’acquasantiera"],
      ["’Nu specchiu strallucenti mi pariti:", "mi parete uno specchio che riluce."],
      ["A chillu cantu chi v’inginucchiati", "In quell’angolo dove vi inginocchiate"],
      ["’Nu mazzu di garofani spanditi;", "spandete un mazzo di garofani."],
      ["Quandu la curunella dispensati,", "Quando dite il rosario"],
      ["Allu cori di l’angili trasiti.", "entrate nel coro degli angeli."],
      ["Veni la sira e vi jati curcati,", "Viene la sera e andate a coricarvi,"],
      ["La luna fa la ninna e vua durmiti;", "la luna fa la ninna e voi dormite."],
      ["Veni lla matina e vi levati,", "Viene la mattina e vi alzate,"],
      ["La spera di lu suli tarteniti.", "il raggio del sole trattenete."],
    ],
    glosses: [["’ntrizzaturi", "nastro per le trecce"], ["gghiasa", "chiesa"], ["trasiti", "entrate"], ["curunella", "coroncina del rosario"]],
  },
  {
    id: "canto-perduta",
    title: "Ora che l’ho persa viva",
    group: "amore",
    verses: [
      ["Chi hai, cara, chi ciangi e ti lamienti?", "Che hai, cara, che piangi e ti lamenti?"],
      ["Lascia ciangiri a mia, piarsi l’amanti:", "Lascia piangere me, che ho perso l’amante."],
      ["Si la perdia morta u nn’era nenti,", "Se la perdevo morta non era niente,"],
      ["A cchianu a chianu quitavanu li chianti:", "a poco a poco cessavano i pianti."],
      ["Mo chi la piarsi viva, ciangiu sempre,", "Ora che l’ho persa viva piango sempre,"],
      ["Mo chi la viju a manu d’autru amanti;", "ora che la vedo in mano a un altro amante."],
      ["Iu mi cci ’mpignirò nsinca li dienti,", "Io ci impegnerò perfino i denti,"],
      ["Li furchi fazzu armari lluocu avanti,", "farò alzare le forche qui davanti,"],
      ["Mu cci resta lu dittu di la genti", "perché resti il detto fra la gente"],
      ["Ca ppi ’na donna si persi n’amanti.", "che per una donna si perse un amante."],
    ],
    glosses: [["piarsi", "persi"], ["mo", "ora"], ["nsinca", "perfino"], ["a cchianu a chianu", "a poco a poco"]],
  },
  {
    id: "canto-marito",
    title: "Un buon marito",
    group: "santantonio",
    verses: [
      ["Sant’Antoni miu benignu,", "Sant’Antonio mio benigno,"],
      ["Tanta brutta non ci sugnu;", "tanto brutta non sono."],
      ["Tu ’na grazia m’hai di fari,", "Tu una grazia mi devi fare,"],
      ["’Nu bbonu maritu m’hai di mandari.", "un buon marito mi devi mandare."],
    ],
  },
  {
    id: "canto-corona",
    title: "La corona del santo",
    group: "santantonio",
    verses: [
      ["Sant’Antoni miu abbucatu,", "Sant’Antonio mio avvocato,"],
      ["Bella curuna ch’aviti allu latu!", "bella corona che avete al lato!"],
      ["Vi l’ha fatta la mamma di Diu,", "Ve l’ha fatta la madre di Dio,"],
      ["Fammi la grazia, Sant’Antoni miu.", "fammi la grazia, sant’Antonio mio."],
    ],
  },
  {
    id: "canto-tredici",
    title: "Tredici grazie",
    group: "santantonio",
    verses: [
      ["Sant’Antoni miu bbiatu,", "Sant’Antonio mio beato,"],
      ["Tridici grazi Diu v’ha datu;", "tredici grazie vi ha dato Dio"],
      ["E l’aviti in dispensoriu,", "e le avete da dispensare,"],
      ["Protettori Sant’Antoniu.", "protettore sant’Antonio."],
    ],
  },
];

export const cantoById = new Map(canti.map((canto) => [canto.id, canto]));
