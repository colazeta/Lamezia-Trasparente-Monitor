"""Verifiche locali della base OMI, senza traffico verso le fonti."""
from pathlib import Path
import csv
import json
import os
import unittest
from statistics import median

from normalise import CITIES, normalise, RAW

HERE=Path(os.environ.get("OMI_DATA",Path(__file__).parent))


class TestOMI(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        with (HERE/'quotes.csv').open(encoding='utf-8') as f:
            cls.rows=list(csv.DictReader(f))
        cls.local=[r for r in cls.rows if r['cadastre']=='M208']
        cls.audit=json.loads((HERE/'omi_audit.json').read_text(encoding='utf-8'))

    def test_primary_key(self):
        keys={(r['period'],r['cadastre'],r['zone'],r['type'],r['condition']) for r in self.rows}
        self.assertEqual(len(keys),len(self.rows))
        self.assertEqual(len(self.rows),self.audit['rows'])
        self.assertEqual(len(self.local),self.audit['lamezia_rows'])
        self.assertEqual(set(CITIES),{r['cadastre'] for r in self.rows})
        self.assertEqual(len({r['period'] for r in self.local}),self.audit['periods'])

    def test_intervals(self):
        for r in self.rows:
            for m in ['sale','rent']:
                lo,hi,basis=[r[m+'_'+suffix] for suffix in ['min','max','area']]
                if not any([lo,hi,basis]):continue
                self.assertIn(basis,['L','N'])
                self.assertTrue(0<float(lo)<=float(hi))

    def test_agid(self):
        self.assertEqual(len(self.audit['agid']),len(CITIES))
        for city in self.audit['agid']:
            self.assertGreater(city['observations'],0)
            self.assertEqual(city['unmatched']+city['different'],0)
            self.assertEqual(city['period'],self.audit['last'])

    def test_transition(self):
        entries=[r for r in self.local if r['type']=='Abitazioni civili' and r['condition']=='NORMALE']
        a={(r['zone'],r['link']) for r in entries if r['period']=='20241'}
        b={(r['zone'],r['link']) for r in entries if r['period']=='20242'}
        self.assertEqual((len(a),len(b),len(a&b)),(31,28,9))
        # Il cambio di perimetro non si può interpretare come un salto di prezzo.
        now=[r for r in entries if r['period']=='20261']
        self.assertEqual(len(now),28)
        self.assertEqual(sum(r['rent_area']=='N' for r in now),9)
        self.assertEqual(sum(r['rent_area']=='L' for r in now),18)
        self.assertEqual(median((float(r['sale_min'])+float(r['sale_max']))/2 for r in now),832.5)

    def test_invalid_rent_keeps_sale(self):
        # Effettiva anomalia del II semestre 2012, B1 a Reggio Calabria.
        issues=[]
        row=['20122','080063','H224','REGGIO DI  CALABRIA','RC','B1','RC00000002','B',
             'ARGINE DX CALOPINACE - VIE ASCHENEZ, VERONA, REGGIO CAMPI, CUZZOCREA, BATTAGLIA.',
             'Residenziale','Abitazioni civili','NORMALE','1500','2100','L','6.7','6.5','N']
        self.assertEqual(len(row),len(RAW))
        self.assertEqual(normalise(row,issues)[11:],['1500','2100','L','','',''])
        self.assertEqual(len(issues),1)

    @unittest.skipUnless((HERE/'history.csv').is_file(), "Appendice storica non caricata")
    def test_history(self):
        with (HERE/'history.csv').open(encoding='utf-8') as f:
            history=list(csv.DictReader(f))
        sources=json.loads((HERE/'history_sources.json').read_text(encoding="utf-8"))
        self.assertEqual(len(history),348)
        self.assertEqual(len(sources),153)
        self.assertEqual(sum(r['observations'] for r in sources if r['sample_check']),24)
        first={r['zone']:(r['link'],' '.join(r['description'].split())) for r in self.local if r['period']=='20091'}
        self.assertEqual(len(first),24)
        for row in history:
            self.assertEqual(first[row['zone']],(row['link'],' '.join(row['description'].split())))
            self.assertLess(row['period'],'20091')

    def test_benchmarks(self):
        with (HERE/'benchmarks.csv').open(encoding='utf-8') as f:
            panel=list(csv.DictReader(f))
        self.assertEqual({r['area'] for r in panel},{'Italia','Mezzogiorno','Calabria'})
        for r in panel:
            self.assertTrue(0<int(r['municipalities'])<=int(r['zones']))
            self.assertGreater(float(r['median']),0)
            self.assertIn(r['basis'],('L','N'))


if __name__=='__main__':
    unittest.main()
