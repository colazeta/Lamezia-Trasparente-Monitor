import copy
import importlib.util
import json
from pathlib import Path
import unittest
spec=importlib.util.spec_from_file_location('context',Path(__file__).with_name('build-lamezia-idise-context.py'))
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
class ContextTests(unittest.TestCase):
    def setUp(self):self.extract=json.loads(m.RAW.read_text())
    def test_exact_projection(self):
        x=m.projection(self.extract);self.assertEqual(x,json.loads(m.OUT.read_text()))
        g=x['geographies'];self.assertEqual([r['populationInScope'] for r in g],[57098,293129,1598915,52242301]);self.assertEqual([r['indicators']['DIS3'] for r in g],[35.73,35.01,37.27,21.26]); self.assertEqual([r['indicators']['DIS4'] for r in g],[59.79,59.40,58.06,70.28]);self.assertTrue(all('index' not in r for r in g))
    def test_rejects_bad_coverage_or_rate(self):
        r=self.extract['rows'][0]['values'];r['POP_FAM_DIS']=999999;self.assertRaises(ValueError,m.projection,self.extract);r['POP_FAM_DIS']=57098;r['DIS1']=101;self.assertRaises(ValueError,m.projection,self.extract)
    def test_rejects_wrong_geography_or_national_disagreement(self):
        orig=copy.deepcopy(self.extract);self.extract['rows'][1]['code']='078';self.assertRaises(ValueError,m.projection,self.extract);orig['nationalCrosscheck'][1]['values']['DIS1']=0;self.assertRaises(ValueError,m.projection,orig)
