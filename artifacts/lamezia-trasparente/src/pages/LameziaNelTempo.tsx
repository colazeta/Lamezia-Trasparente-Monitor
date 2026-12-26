import { AtlanteStorico } from "./AtlanteStorico";
import { useState } from "react";
import { Link } from "wouter";

// Revisione manuale sulle schede pubbliche indicate. Solo sintesi originali e link.
// Il luogo serve al filtro, non delimita confini storici o continuità di occupazione.
const museo = "https://www.comune.lamezia-terme.cz.it/it/page/museo-archeologico-lametino";
const eufemia = "https://www.comune.lamezia-terme.cz.it/it/page/sant-eufemia-lamezia";
const tappe = [
  ["Neolitico", "Piana", "I primi campi", "A San Pietro Lametino, come ad Acconia e a Casella di Maida, gli strumenti in pietra raccontano la presenza di comunità agricole. La piana si legge qui anche oltre i confini comunali odierni. I reperti non permettono di tracciare i singoli campi.", museo],
  ["Fine VI – inizi V secolo a.C.", "Sant’Eufemia", "Una polis sul Tirreno", "I Greci di Crotone fondano Terina. Come riconoscere il legame con la città madre? Una tavoletta di bronzo del V secolo a.C. menziona il damiurgo, una carica pubblica attestata anche a Crotone.", museo],
  ["Età greca", "Sant’Eufemia", "Tra le case di Terina", "A Iardini di Renda, presso Sant’Eufemia Vetere, gli archeologi hanno individuato strade e isolati. I muri dividono gli spazi delle abitazioni da quelli interpretati come officine. È una finestra su un quartiere della polis.", "https://www.calabriaterrabuona.it/luoghi/scavi-archeologici-di-terina-lamezia-terme"],
  ["380–370 a.C.", "Piana", "Una scena di nozze a Gizzeria", "Da una necropoli attribuita a Terina proviene un vaso per l’acqua decorato a figure rosse. Vi è dipinta la preparazione di una sposa. Per seguire la storia della polis occorre spingersi fino all’odierna Gizzeria.", museo],
  ["Età romana", "Piana", "Il pavimento sospeso di Palazzo", "A Palazzo, vicino alla sorgente Candiano, i sostegni sotto il pavimento lasciavano spazio alla circolazione dell’aria calda. Le tessere di mosaico e i laterizi sono fra le tracce delle terme e della villa rurale.", "https://www.academia.edu/41009625/Indagini_preliminari_di_aerofotointepretazione_archeologica_nella_piana_settentrionale_di_Lamezia_Terme_CZ_Terina_e_il_suo_territorio_pp_39_57"],
  ["Età normanna", "Sant’Eufemia", "Il pavimento dell’abbazia", "Nel presbiterio della chiesa benedettina gli scavi hanno rivelato un mosaico normanno. Frammenti di intonaco dipinto documentano anche interventi tra il Trecento e il Seicento.", museo],
  ["Età sveva", "Nicastro", "La piana vista da San Teodoro", "Fra due corsi d’acqua, la rupe del castello permetteva di sorvegliare la piana fino al mare. Federico II ampliò la fortezza con una cinta muraria e un mastio a cinque lati. In età angioina e viceregnale le difese cambiarono ancora.", "https://fondoambiente.it/luoghi/castello-svevo-normanno"],
  ["1638", "Sant’Eufemia", "Abitare tra le rovine", "Il terremoto distrusse l’abbazia. Attorno ai ruderi si formò un piccolo nucleo rurale. È da qui che la storia di Sant’Eufemia riparte, molto prima dei villaggi della bonifica.", eufemia],
  ["Dicembre 1769", "Sambiase", "Un villaggio e quattordici chiese", "Il vescovo Pace visitò quattordici chiese, fra cui San Biagio. La ricostruzione comunale collega il nome del villaggio a quel santo. L’identificazione con l’antica stazione di Le Torri resta discussa.", "https://comune.lamezia-terme.cz.it/it/vivere/753646"],
  ["Anni Trenta del Novecento", "Sant’Eufemia", "I villaggi della bonifica", "Durante il fascismo la bonifica cambiò anche la geografia delle case. Sorsero villaggi per le famiglie di coloni, alcune arrivate da altre parti d’Italia. Prese forma il progetto di riunirli in un comune.", eufemia],
  ["15 novembre 1968", "Piana", "Tre comuni, una città", "I sindaci di Nicastro, Sambiase e Sant’Eufemia Lamezia passarono le consegne al commissario prefettizio. Per eleggere il primo consiglio comunale di Lamezia Terme si sarebbe atteso il giugno 1970.", "https://comune.lamezia-terme.cz.it/it/vivere/lamezia-terme"],
] as const;

export function LameziaNelTempo() {
  const [luogo, scegli] = useState("Tutti");
  const elenco = tappe.filter(([, area]) => luogo === "Tutti" || area === luogo);
  return (
    <div className="civic-wrap py-8">
      <div className="mx-auto max-w-3xl">
        <Link className="underline underline-offset-4" href="/calendario-civico">Calendario civico</Link>
        <h1 className="mt-6 font-serif text-4xl sm:text-6xl">Lamezia <em>nel tempo</em></h1>
        <p className="my-4">Dove abitavano le persone prima che esistesse Lamezia Terme?</p>
        <Link className="underline" href="/tracce/">Tracce del Lametino · Periodi e fonti</Link>
        <p className="my-3 text-sm text-muted-foreground">
          Censimento parziale · Verifica documentale in corso · Aggiornamento del <time dateTime="2026-12-26">26 dicembre 2026</time>.
        </p>
        <AtlanteStorico />
        <h2 className="my-4 font-serif text-3xl">Undici tappe nella piana</h2>
        <div role="group" aria-label="Segui un territorio" className="flex flex-wrap gap-2">
          {["Tutti", ...new Set(tappe.map(([, area]) => area))].map(area => (
            <button type="button" key={area} aria-pressed={area === luogo} onClick={() => scegli(area)}
              className="min-h-11 rounded-full border px-4 aria-pressed:bg-foreground aria-pressed:text-background">
              {area}
            </button>
          ))}
        </div>
        <p role="status" className="my-5 text-sm">{elenco.length} {elenco.length === 1 ? "tappa" : "tappe"} · Selezione di luoghi e testimonianze</p>
        <ol>
          {elenco.map(([data, area, titolo, testo, fonte]) => (
            <li key={titolo} className="border-t">
              <details>
                <summary className="cursor-pointer py-5">
                  <span className="text-sm">{data} · {area}</span>
                  <span className="mt-1 block font-serif text-2xl">{titolo}</span>
                </summary>
                <p className="max-w-prose leading-7">{testo}</p>
                <a className="inline-block py-4 text-sm underline underline-offset-4" href={fonte}>
                  Fonte · {fonte.includes("academia.edu") ? "D. Mastroianni · Layers 4, p. 44" : fonte.includes("fondoambiente") ? "FAI" : fonte.includes("terrabuona") ? "Calabria Terra Buona" : fonte === museo ? "Museo archeologico lametino · Comune" : "Comune di Lamezia Terme"}
                </a>
              </details>
            </li>
          ))}
        </ol>
        <Link className="inline-block py-6 underline" href="/leggende">Leggende del Lametino →</Link>
      </div>
    </div>
  );
}
