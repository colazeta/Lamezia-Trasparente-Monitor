"""Normalizza gli intervalli OMI per abitazioni, mantenendo separata la superficie."""
import csv
from pathlib import Path

CITIES={
    "M208":("079160","Lamezia Terme"), "C352":("079023","Catanzaro"),
    "D086":("078045","Cosenza"), "D122":("101010","Crotone"),
    "F537":("102047","Vibo Valentia"), "H224":("080063","Reggio Calabria"),
    "H235":("078102","Rende"), "B180":("074001","Brindisi"),
    "L331":("081021","Trapani"), "M088":("088012","Vittoria"),
}
TYPES={"Abitazioni civili","Abitazioni di tipo economico","Ville e Villini","Abitazioni signorili"}
HEADER="period istat cadastre city province zone link belt description type condition sale_min sale_max sale_area rent_min rent_max rent_area".split()
RAW="semestre codice_istat codice_catastale comune sigla_provincia zona link_zona fascia descrizione_zona destinazione tipologia stato_conservativo compravendita_min compravendita_max superficie_compravendita locazione_min locazione_max superficie_locazione".split()
def check_header(header):
    if header[:len(RAW)]!=RAW:
        raise ValueError(f'Tracciato OMI inatteso: {header}')
def normalise(row, issues):
    p,istat,code,_,province,zone,link,belt,name,kind,typ,cond,lo,hi,area,rlo,rhi,rarea=row[:len(RAW)]
    if kind!='Residenziale' or typ not in TYPES or code not in CITIES:
        return None
    expected,city=CITIES[code]
    if istat!=expected or not (zone and link and cond and zone.startswith(belt)):
        raise ValueError(f'Codice inatteso o mancante: {row}')
    def validate(measure,a,b,u):
        if not (a or b or u):
            return ['','','']
        if not (a and b and 0<float(a)<=float(b)<float('inf') and u in {'L','N'}):
            issues.append([p,code,zone,typ,cond,measure,a,b,u])
            return ['','','']
        return [a,b,u]
    lo,hi,area=validate('sale',lo,hi,area)
    rlo,rhi,rarea=validate('rent',rlo,rhi,rarea)
    if not (lo or rlo):
        raise ValueError(f'Quote mancanti: {row}')
    return [p,istat,code,city,province,zone,link,belt,name,typ,cond,lo,hi,area,rlo,rhi,rarea]
def write_quotes(path,records):
    seen=set()
    with Path(path).open("w",encoding='utf-8',newline='') as f:
        out=csv.writer(f,lineterminator='\n')
        out.writerow(HEADER)
        for row in sorted(records):
            k=(row[0],row[2],row[5],row[9],row[10])
            if k in seen: raise ValueError(f'Duplicato: {k}')
            seen.add(k)
            out.writerow(row)
    return len(seen)
