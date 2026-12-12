"""Verifica il JSON finale con python -m unittest test_volumi."""
import json
import os
from pathlib import Path
import unittest

from volumi import AREAS, CODES, hundredths


class TestVolumi(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = json.loads(Path(os.environ.get('VOLUMI_DATA', Path(__file__).with_name('volumi.json'))).read_text(encoding='utf-8'))

    def test_scala_e_ordine(self):
        d = self.data
        self.assertEqual(d['years'],list(range(2011,d['years'][-1]+1)))
        self.assertEqual(set(d['ntn']),set(CODES)|set(AREAS))
        for code, annual in d['ntn'].items():
            self.assertEqual(len(annual),len(d['years']))
            for n, sizes in zip(annual,d['sizes'][code],strict=True):
                self.assertEqual(len(sizes),5)
                self.assertEqual(hundredths(str(n)),sum(hundredths(str(x)) for x in sizes))
        for i in range(len(d['years'])):
            seq=[d['ntn'][k][i] for k in ('M208','CAL','SUD','MEZ','ITA')]
            self.assertEqual(seq,sorted(seq))

    def test_totali(self):
        d = self.data
        i = d['years'].index(2025)
        self.assertEqual(d['ntn']['M208'][i-1:i+1],[483.06,488.08])
        self.assertEqual(round(d['ntn']['ITA'][i]),766757)
        self.assertEqual(round(d['ntn']['CAL'][i]),17991)
        self.assertEqual(d['imi']['M208']['2022'],1.21)
        self.assertFalse(set(d['imiArchive']['M208'])&set(d['imi']['M208']))

    def test_censimento(self):
        d = self.data['stock']['M208']
        self.assertEqual(d['2001']['occupied'],23999)
        self.assertEqual(d['2023']['unoccupied'],9940)
        self.assertEqual(d['2023']['population'],67246)
        for year in ('1991','2001','2011','2021','2023'):
            self.assertEqual(d[year]['occupied']+d[year]['unoccupied'],d[year]['total'])

    def test_non_interpolazione(self):
        d = self.data
        self.assertFalse('2025' in d['imi']['M208'])
        self.assertFalse('2019' in d['stock']['M208'])
        self.assertEqual([x['year'] for x in d['audit'] if x['summed']],[2015,2016])
        self.assertEqual([x['date'] for x in d['events']], sorted(x['date'] for x in d['events']))
