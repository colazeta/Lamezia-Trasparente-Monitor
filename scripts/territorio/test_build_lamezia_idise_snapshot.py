import copy
import importlib.util
import json
from pathlib import Path
import unittest

spec=importlib.util.spec_from_file_location('idise',Path(__file__).with_name('build-lamezia-idise-snapshot.py'))
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)

class IdiseTests(unittest.TestCase):
    def setUp(self):
        self.areas=m.as_records(m.read_sheet(m.WORKBOOK,'ADU_2023'));self.members=m.as_records(m.read_sheet(m.WORKBOOK,'ADU_SEZ'));self.defs=m.read_sheet(m.TRACE,'Dati ADU23');self.geo=json.loads(m.GEOMETRY.read_text())
    def build(self):return m.materialise(self.areas,self.members,self.defs,self.geo)
    def test_exact_projection(self):
        value=self.build();self.assertEqual(value,m.build());self.assertEqual(value,json.loads(m.OUTPUT.read_text()))
        self.assertEqual(value['coverage'],{'officialAreas':2,'mappedSections':15,'atlasSections':317,'residents':6281,'residentsInFamilies':6240,'families':2908,'ascAvailable':False})
        self.assertEqual([x['index'] for x in value['areas']],[107.29,107.88]);self.assertEqual([len(x['sections']) for x in value['areas']],[9,6])
    def test_rejects_duplicate_members_and_unknown_geography(self):
        prior=copy.deepcopy(self.members);self.members[1]['SEZIONE']=self.members[0]['SEZIONE'];self.assertRaises(ValueError,self.build)
        self.members=prior;self.members[0]['SEZIONE']='791600000999';self.assertRaises(ValueError,self.build)
    def test_rejects_mismatched_population_and_percentage(self):
        prior=copy.deepcopy(self.areas);self.areas[0]['POP_TOT']+=1;self.assertRaises(ValueError,self.build)
        self.areas=prior;self.areas[0]['DIS7']=105;self.assertRaises(ValueError,self.build)
    def test_rejects_missing_definition(self):
        self.defs=[r for r in self.defs if r[0]!='DIS9'];self.assertRaises(ValueError,self.build)
