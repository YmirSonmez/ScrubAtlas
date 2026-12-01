import json
import sys
import unittest
from pathlib import Path

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from discover import Work, merge, flag, normalize
from draft import make_draft

class DiscoveryTests(unittest.TestCase):
    def test_transitive_identity_and_access(self):
        records=[Work('first','x','topic',pmid='123'),Work('second','y','topic',doi='10.1000/example'),
                 Work('third','z','topic',doi='https://doi.org/10.1000/EXAMPLE',pmid='123',flags='correction',access='open')]
        result=merge(records)
        self.assertEqual(len(result),1)
        self.assertEqual((result[0].doi,result[0].pmid,result[0].flags,result[0].access),('10.1000/example','123','correction','open'))

    def test_signals_are_not_clearance(self):
        self.assertEqual(flag('Expression of concern'),'retraction-or-concern')
        self.assertEqual(flag('Published erratum'),'correction')
        self.assertEqual(flag('Journal Article'),'')
        self.assertEqual(normalize('DOI: 10.1000/X'),'10.1000/x')

    def test_generated_claims_need_exact_licensed_evidence(self):
        refs={'A':{'id':'A','excerpt':'This is an exact quote, with context.','license':'test-license'}}
        data={'title':'Taslak','claims':[{'claim':'Birinci iddia','sourceIds':['A'],'quote':'This is an exact quote'},
                                       {'claim':'İkinci iddia','sourceIds':['A'],'quote':'Fabricated source fragment'}]}
        draft=make_draft(json.dumps(data),refs)
        self.assertFalse(draft['claims'][0]['requiresEvidence'])
        self.assertTrue(draft['claims'][1]['requiresEvidence'])
        self.assertEqual(draft['status'],'Clinical Review Required')
