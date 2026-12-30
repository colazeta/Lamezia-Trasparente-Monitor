# Immobili confiscati: una riga per bene

`data/processed/territorio/beni_confiscati_immobili.json` alimenta le schede di
`/beni-confiscati`. Lo scrive:

```bash
node scripts/territorio/beni-confiscati-immobili.mjs
```

- **Fonte.** Catalogo aperto ANBSC, immobili destinati e in amministrazione nel
  Comune di Lamezia Terme. Licenza IODL 2.0.
- **Fotografia.** 29 dicembre 2026: 221 destinati e 119 in amministrazione, 340
  in tutto. Gli stessi conteggi dello
  [snapshot spaziale](beni-confiscati-spatial-snapshot.md).
- **Campi.** Codice ANBSC, tipo, metri quadri, destinazione, scopo, data e numero
  del decreto.
- **Esclusi.** Procedimento e tribunale, occupazione, stato di conservazione,
  stima, quota, coordinate. Le coordinate della fonte sono quelle del Comune.
- **Controlli.** Un tipo, una destinazione o una finalità mai visti fermano lo
  script. Codici mancanti o ripetuti anche.

## Come si leggono

| Nella fonte | Nella scheda |
|---|---|
| Trasferimento al patrimonio degli enti territoriali | Al Comune, o a un ente locale |
| Mantenimento al patrimonio dello Stato | Allo Stato |
| Vendita, vendita una tantum per ammissione al passivo | Alla vendita |
| In amministrazione, o destinati senza tipologia | Senza destinazione |
| Estinti effetti per altro atto ablativo | Fuori dalla gestione |

Ogni scheda riunisce gli immobili dello stesso decreto. Quelli in attesa sono
riuniti per tipo.

La destinazione è quella decisa dallo Stato. Non prova l’uso di oggi: per questo
i due siti riaperti stanno in un registro a parte, `beni_confiscati_lamezia_pilot.json`,
con fonti proprie e senza un codice ANBSC attribuito.
