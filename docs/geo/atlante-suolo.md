# Consumo di suolo nel comune di Lamezia Terme

Il [Rapporto SNPA 50/2026](https://www.snpambiente.it/pubblicazioni/report-snpa/consumo-di-suolo-ecosistemi-urbani-e-stato-del-territorio-edizione-2026/), pubblicato il 27 ottobre 2026, riporta dati fino al 2025. Fonte ISPRA e Sistema nazionale per la protezione dell'ambiente. I [dati allegati](https://www.snpambiente.it/wp-content/uploads/2026/10/consumo_suolo_2026_dati_principali-1.xlsx) sono rilasciati in [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.it), come indicano le pagine 5 e 37 del [PDF](https://www.snpambiente.it/wp-content/uploads/2026/10/Rapporto_consumo_suolo_2026.pdf#page=5). Lamezia Trasparente ha estratto la riga comunale, convertito i valori in JSON e calcolato le medie annue per il confronto.

## Lettura

Dal foglio `Comuni_2006_2025` si seleziona il codice `PRO_COM` numerico 79160, corrispondente a `079160`, verificando l'unicità della riga e il nome Lamezia Terme. La superficie artificiale complessiva (`hectares`) nel 2025 è di 2.391,86 ha, il 14,858% della superficie comunale (`percent`). La definizione differisce dalla quota dei centri e nuclei abitati nei censimenti ISTAT. I dati del foglio comunale non descrivono le variazioni interne a singole sezioni o quartieri.

Ogni periodo riporta l'anno iniziale (`from`), quello finale (`to`), il nuovo consumo lordo (`gross`), il ripristino di superfici già consumate (`restored`) e il consumo netto (`net`), tutti in ettari. Il primo intervallo copre sei anni, il secondo tre e i restanti dieci un anno ciascuno. L'interfaccia divide il netto per la durata del periodo senza attribuire quote fittizie agli anni intermedi. Ogni confronto riguarda la stessa edizione, evitando di combinare revisioni diverse.

## Riproducibilità

Acquisizione verificata il 12 dicembre 2026. SHA-256 del file XLSX originale `716e884e4249c6585b0d5d869a2dc76fd1c7bb14205a2e54e8d56e867b8cf3bd`. Dalla radice del progetto basta Python 3.9 o successivo, senza pacchetti aggiuntivi.

```bash
python3 scripts/territorio/suolo_snpa.py --check
python3 -B scripts/territorio/suolo_snpa_test.py
```

Il primo comando scarica il foglio, ne controlla l'impronta e confronta le 38 misure con il [JSON](../../artifacts/lamezia-trasparente/src/data/suolo-snpa.json). Con `--xlsx percorso/del/file.xlsx` usa il file originale già scaricato. I test locali controllano anche il rifiuto di file inattesi, celle mancanti, valori non numerici e squilibri. Il netto deve coincidere con il lordo meno i ripristini entro 0,01 ha di arrotondamento.

Per rigenerare il JSON si omette `--check`. In caso di errore il file precedente rimane disponibile. Per la revisione annuale vanno riesaminati fonte, licenza, intestazioni, comuni e intervalli, poi aggiornati percorso, impronta, date e test nella stessa modifica. Qualora emergano valori netti negativi occorre adattare la rappresentazione delle barre a entrambi i lati dello zero prima della pubblicazione. Git conserva la versione precedente.
