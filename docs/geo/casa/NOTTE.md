# Luce e strade nelle zone OMI

L’[Atlante notturno di Lamezia Trasparente](https://lameziatrasparente.it/atlante-notturno) propone due punti di verifica per ciascuna di 30 priorità stradali. Il collegamento permette di passare dal dossier immobiliare alle proposte di sopralluogo. **I punti indicano luoghi da verificare.** Non misurano illuminamento, traffico o sicurezza e non dimostrano un effetto sulle quotazioni. Una zona senza punti può comunque avere problemi di illuminazione.

Le coordinate del [CSV dell’Atlante notturno](https://lameziatrasparente.it/notte/Punti_di_verifica.csv) e i perimetri integrali dell’Agenzia delle Entrate – OMI del primo semestre 2026 sono riproiettati in UTM 33N. Ogni punto deve risultare interno a una sola zona. La procedura blocca l’aggiornamento in presenza di punti esterni, coincidenti con un confine, associati a più zone o con identificativi duplicati. Non attribuisce tutta una strada alla zona di un singolo punto.

Nella verifica del 12 dicembre 2026 tutti i 60 punti ricadono in modo univoco in 12 delle 29 zone. Le priorità 8, 15 e 16 attraversano due zone nei punti considerati. La somma dei conteggi di punti è 60, mentre i 33 abbinamenti tra priorità e zona corrispondono a 30 priorità distinte. Sette punti si trovano a meno di dieci metri dal bordo della zona assegnata e sono segnalati in `audit.within10m`. La soglia evidenzia casi sensibili all’allineamento cartografico. Non è una misura dell’accuratezza delle coordinate.

Nel file `notte.json`, `id` è il numero della priorità nell’Atlante notturno, `name` è la strada e `n` è il numero di punti di quella priorità nella zona. Il collegamento al dossier è `/atlante-notturno#dossier-{id}`. Sono riportate le impronte SHA-256 dei due input. L’abbinamento resta riferito alla geografia 2026 S1 anche per chi consulta quotazioni di altri anni.

Dalla radice del repository, con Python, Shapely 2.1 o successivo e pyproj, ripetere l’incrocio quando variano i punti proposti o le geometrie della stessa edizione. Il passaggio a un’altra edizione richiede una verifica delle nuove zone.

```bash
python /percorso/night.py --geometry /percorso/20261.geojson --output /tmp/notte.json
```

Elaborazione di Lamezia Trasparente sui punti del proprio Atlante notturno e sui perimetri dell’Agenzia delle Entrate – OMI ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.it)). Riferimenti stradali dell’Atlante notturno © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).
