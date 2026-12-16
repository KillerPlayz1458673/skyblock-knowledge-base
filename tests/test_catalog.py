import os
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'backend'))
from catalog import Catalog, route
from main import app
from fastapi.testclient import TestClient


class CatalogTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        docs = {
            'skills/mining/mining.md': '''---
title: Mining progression
permalink: /skills/mining/normal/
---
# Mining progression

HOTM and gemstone powder. Pristine increases gemstone yield.

[Ironman](mining-ironman.md) · [Powder](./powder-mining.md) · [Systems]({{ site.baseurl }}/systems/) · [Missing](/skills/no-such-guide/)

## Gear & upgrades

| Tool | Purpose |
|---|---|
| Drill | Gemstone mining |

## Gear & upgrades

[Jump](#gear--upgrades) [Unsafe](javascript:alert%281%29)
<script>alert(1)</script>
![External](https://example.invalid/image.png)
''',
            'skills/mining/mining-ironman.md': '''---
title: Mining Ironman
permalink: /skills/mining/ironman/
---
# Mining Ironman

Self-gather drill materials and gemstone powder.

[Normal](../normal/)
''',
            'skills/mining/powder-mining.md': '''---
title: Powder Mining
permalink: /skills/mining/powder/
---
# Powder Mining

Gemstone powder and Mithril Powder.

[Commission guide](activities/commissions.md)
''',
            'skills/mining/activities/commissions.md': '''---
title: Mining Commissions
permalink: /skills/mining/commissions/
---
# Mining Commissions

Earn HOTM XP. [Powder](../powder-mining.md)
''',
            'systems/index.md': '''---
title: Systems
permalink: /systems/
---
# Systems

[Mining]({% link skills/mining/mining.md %})
''',
            'progression/standard.md': '''---
title: Standard progression
permalink: /progression/standard/
---
# Standard progression

[Mining](../../skills/mining/mining.md)
''',
            'progression/ironman.md': '''# Ironman progression

[Skills](../../skills/)
''',
            'audits/current.md': '''# Optimization audit

Known uncertainties.
''',
        }
        for path, content in docs.items():
            f = self.root / path
            f.parent.mkdir(parents=True, exist_ok=True)
            f.write_text(content)
        (self.root / '.source-revision').write_text('test-snapshot\n')
        self.c = Catalog(self.root)

    def tearDown(self):
        self.tmp.cleanup()

    def test_catalog_counts_and_profiles(self):
        meta = self.c.metadata()
        self.assertEqual(meta['guide_count'], 7)
        self.assertEqual(meta['audit_count'], 1)
        self.assertEqual(self.c.get('/skills/mining/ironman/').profile, 'Ironman')
        self.assertEqual(self.c.get('/skills/mining/normal/').profile, 'Standard')
        self.assertEqual(self.c.get('/skills/mining/powder/').profile, 'Shared')
        self.assertEqual(self.c.get('/skills/mining/mining.md').path, '/skills/mining/normal/')
        self.assertEqual(route('/systems/index.md'), '/systems/')

    def test_link_rewriting_and_report(self):
        normal = self.c.get('/skills/mining/normal/')
        self.assertIn('href="/skills/mining/ironman/"', normal.html)
        self.assertIn('href="/skills/mining/powder/"', normal.html)
        self.assertIn('href="/systems/"', normal.html)
        self.assertIn('href="/skills/mining/normal/"', self.c.get('/systems/').html)
        self.assertIn('href="/skills/mining/normal/"', self.c.get('/progression/standard/').html)
        self.assertIn('href="/skills/mining/commissions/"', self.c.get('/skills/mining/powder/').html)
        self.assertIn('href="/skills/mining/normal/"', self.c.get('/skills/mining/ironman/').html)
        self.assertEqual(len(self.c.unresolved), 1)
        self.assertEqual(self.c.unresolved[0]['link'], '/skills/no-such-guide/')

    def test_safe_markdown_and_headings(self):
        g = self.c.get('/skills/mining/normal/')
        self.assertIn('<table>', g.html)
        self.assertNotIn('<script>', g.html)
        self.assertNotIn('href="javascript:', g.html)
        self.assertNotIn('<img', g.html)
        anchors = [h['id'] for h in g.headings]
        self.assertEqual(len(anchors), len(set(anchors)))
        self.assertIn('gear--upgrades', anchors)
        self.assertIn('gear--upgrades-1', anchors)

    def test_search(self):
        r = self.c.search('gemstone powder')
        self.assertGreaterEqual(len(r), 3)
        self.assertTrue(any(x['profile']=='Ironman' for x in r))
        self.assertTrue(all(x['snippet'] for x in r))
        self.assertEqual(self.c.search('no-such-term-in-the-index'), [])
        self.assertEqual(self.c.search(' '), [])

    def test_api_endpoints(self):
        with patch.dict(os.environ, {'CONTENT_DIR':str(self.root), 'DATABASE_URL':''}):
            with TestClient(app) as client:
                r = client.get('/api/health')
                self.assertEqual(r.status_code, 200)
                self.assertEqual(r.json()['guide_count'], 7)
                self.assertEqual(r.json()['revision'], 'test-snapshot')
                self.assertEqual(client.get('/api/catalog').json()['audit_count'], 1)
                g = client.get('/api/guide', params={'path':'/skills/mining/normal/'})
                self.assertEqual(g.status_code, 200)
                self.assertIn('<table>', g.json()['html'])
                self.assertEqual(client.get('/api/guide', params={'path':'/missing/'}).status_code, 404)
                self.assertEqual(client.get('/api/guide', params={'path':'/../../etc/passwd'}).status_code, 404)
                self.assertGreaterEqual(len(client.get('/api/search', params={'q':'gemstone powder'}).json()['results']), 3)
                self.assertEqual(client.get('/api/link-audit').json()['count'], 1)


if __name__=='__main__':
    unittest.main(verbosity=2)
