"""Offline regression for the deployed-corpus validation runner."""
import importlib.util
from pathlib import Path
import tempfile
import unittest

P = Path(__file__).resolve().parents[1]/"scripts"/"validate-p2.py"
spec = importlib.util.spec_from_file_location("validate_p2",P)
runner = importlib.util.module_from_spec(spec)
spec.loader.exec_module(runner)


class ValidationTests(unittest.TestCase):
    def run_fixture(self, corrupt=None):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp)
            (root/"skills").mkdir()
            (root/"skills"/"test.md").write_text("# Test")
            guide={"path":"/skills/test/","source":"skills/test.md","title":"Test","category":"skills","profile":"Shared"}
            responses={
                "/api/health":{"status":"ok","revision":"abc"},
                "/api/catalog":{"revision":"abc","guides":[guide]},
                "/api/link-audit":{"count":0},
                "/api/item-reference-audit":{"status":"ready","pages_expected":1,"pages_scanned":1,"pages":[{"path":guide["path"],"items":{"STONE":1}}]},
                "/api/guide?path=%2Fskills%2Ftest%2F":{**guide,"html":'<h1 id="test">Test</h1><a href="/items/STONE/" data-item-id="STONE">Stone</a><a href="#test">Heading</a>',"headings":[{"id":"test","level":1}]},
                "/api/game/items/STONE":{"item":{"id":"STONE"}}
            }
            if corrupt: corrupt(responses)
            return runner.validate(responses.__getitem__,root)
    def test_valid_corpus(self):
        self.assertEqual(self.run_fixture()["status"],"pass")
    def test_stale_reference_index(self):
        result=self.run_fixture(lambda r:r["/api/item-reference-audit"]["pages"][0]["items"].clear())
        self.assertEqual(result["status"],"fail")
        self.assertTrue(any("rendered item links" in e for e in result["errors"]))
    def test_wrong_detail(self):
        result=self.run_fixture(lambda r:r["/api/game/items/STONE"]["item"].update(id="COAL"))
        self.assertEqual(result["status"],"fail")
    def test_missing_heading(self):
        result=self.run_fixture(lambda r:r["/api/guide?path=%2Fskills%2Ftest%2F"].update(html="<p>broken</p>"))
        self.assertTrue(any("H1" in e for e in result["errors"]))

if __name__=="__main__":
    unittest.main()
