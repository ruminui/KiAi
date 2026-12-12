import json, tempfile, unittest, zipfile
from pathlib import Path
import prepare_assets as p

class AssetsTest(unittest.TestCase):
    def fixture(self, root):
        p.stage_sources(root)
        for name in p.REQUIRED:
            f=root/name; f.parent.mkdir(parents=True,exist_ok=True)
            if name.endswith('.wasm'): f.write_bytes(b'\0asmfixture')
            elif name.endswith('.task'):
                with zipfile.ZipFile(f,'w') as z: z.writestr('fixture','test only')
            elif name.endswith('package.json'): f.write_text(json.dumps({'version':p.VERSION}))
            else: f.write_text('fixture only')
        p.write_manifest(root)
    def test_local_source(self):
        files=p.source_files(p.WEB); app=files['src/app.mjs'].decode(); html=files['index.html'].decode()
        self.assertIn("new URL('../vendor',import.meta.url)",app)
        self.assertNotIn('https://cdn.jsdelivr.net',app); self.assertNotIn('https://storage.googleapis.com',app)
        self.assertIn("frame-src 'none'",html); self.assertIn('modelo está incluido',html)
    def test_fixture_verifies(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp); self.fixture(root); self.assertGreater(len(p.verify(root)),8)
    def test_corruption(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp); self.fixture(root); (root/'vendor/vision_bundle.mjs').write_text('changed')
            with self.assertRaisesRegex(ValueError,'checksum'): p.verify(root)
    def test_stale_source_even_if_rehashed(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp); self.fixture(root); (root/'index.html').write_text('changed'); p.write_manifest(root)
            with self.assertRaisesRegex(ValueError,'Stale'): p.verify(root)
    def test_missing_wasm_even_if_rehashed(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp); self.fixture(root); (root/p.REQUIRED[2]).unlink(); p.write_manifest(root)
            with self.assertRaisesRegex(ValueError,'Missing'): p.verify(root)
    def test_model_not_archive(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp); self.fixture(root); (root/'vendor/pose_landmarker_lite.task').write_text('not archive'); p.write_manifest(root)
            with self.assertRaisesRegex(ValueError,'Invalid model'): p.verify(root)
if __name__=='__main__': unittest.main()
