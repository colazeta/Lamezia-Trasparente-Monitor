# Leggende del Lametino

La pagina `/leggende/` raccoglie dieci racconti: leggende, miti antichi, tradizioni devozionali, un racconto di viaggio e ipotesi di studiosi. La raccolta è parziale e non stabilisce origine, antichità o diffusione orale di una versione. Le regole comuni sono in [`memorie.md`](memorie.md).

## Com’è fatta una scheda

I testi sono in `src/data/leggende.ts`. Gli `id` sono indirizzi permanenti (`?storia=anello`).

| Campo | Che cosa contiene |
| --- | --- |
| `teller` | Chi l’ha raccolta, scritta o proposta. Accompagna sempre il titolo |
| `story` | Il racconto come lo riporta la fonte, riassunto da noi. Nessuna scena aggiunta |
| `behind` | Che cosa c’è davvero in quel luogo: persone, lavoro, resti, documenti |
| `point` | Il luogo sulla mappa di Tracce. Manca quando il racconto non ha un punto |
| `photo` | Una fotografia del luogo, con autore e licenza in `calendario.json` |
| `sources` | La versione raccontata per prima, poi le fonti dei riscontri |

Nessuna coordinata identifica una sepoltura, una grotta delle fate o un edificio ipotetico. La carta a cerchi con le quattro zone non c’è più: i vecchi indirizzi con `?area=` aprono l’elenco completo.

## Come ampliare la raccolta

Leggere la fonte e verificare il legame con il territorio. Confrontare trama, protagonisti e luoghi per distinguere una variante da una ripubblicazione: due pagine che riferiscono la stessa tradizione non sono due attestazioni. Per le leggende conosciute solo per nome, cercare una versione narrata prima di inserirle. Tenere le ipotesi attribuite a chi le propone.

La pubblicazione online non concede diritti di riproduzione: riassunti originali e collegamenti. Per testimonianze registrate documentare consenso, attribuzione e diritti.

## Riscontri da tenere

- La chioccia e i dodici pulcini d’oro stanno nella scheda del Canne, sulla base del resoconto di Vincenzo Villella, senza contarli come racconto autonomo.
- [FAI, I Luoghi del Cuore](https://fondoambiente.it/luoghi/chiesa-della-veterana/1000?ldc=) riporta il sogno della Veterana. La data è interna alla leggenda. Per l’uso pasquale si segue [Meraviglie di Calabria](https://www.meravigliedicalabria.it/museo-diocesano-di-lamezia-terme-storie-di-memoria-e-bellezza/). Non si identificano le lamine esposte con i sigilli originari.
- Il [passo di Kircher](https://bgo.ogs.it/sites/default/files/pdf/bgo00500_Galli.pdf#page=4) è letto nella traduzione inglese riportata da Galli, Muto e Peronace. La distinzione fra le scosse del 27 e del 28 marzo segue gli autori. Il racconto non autorizza a disegnare un lago sulla carta. Il [Museo archeologico](https://www.comune.lamezia-terme.cz.it/it/page/museo-archeologico-lametino) documenta i reperti dell’abbazia.

L’aggiornamento è editoriale. Eseguire i test di leggende, navigazione e sitemap.
