from __future__ import annotations

import json
import shutil
import subprocess
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"


class StaticDeploymentTests(unittest.TestCase):
    def test_vercel_output_paths_are_served_from_public_root(self) -> None:
        html = (PUBLIC / "index.html").read_text(encoding="utf-8")
        self.assertIn('href="/styles.css?v=11"', html)
        self.assertIn('src="/app.js?v=11"', html)
        self.assertNotIn("/static/styles.css", html)
        self.assertNotIn("/static/app.js", html)

        config = json.loads((ROOT / "vercel.json").read_text(encoding="utf-8"))
        self.assertEqual(config["outputDirectory"], "public")
        self.assertFalse(config["cleanUrls"])
        self.assertNotIn("rewrites", config)

        ignore = (ROOT / ".vercelignore").read_text(encoding="utf-8")
        self.assertIn("\n/index.html\n", ignore)
        self.assertNotIn("\nindex.html\n", ignore)

    def test_all_local_flag_assets_are_bundled(self) -> None:
        flags = list((PUBLIC / "assets" / "flags").glob("*.png"))
        self.assertEqual(len(flags), 103)
        self.assertTrue((PUBLIC / "assets" / "flags" / "in.png").is_file())
        self.assertTrue((PUBLIC / "assets" / "flags" / "us.png").is_file())

    def test_metadata_contains_all_40_themes(self) -> None:
        meta = json.loads((PUBLIC / "meta.json").read_text(encoding="utf-8"))
        self.assertEqual(len(meta["themes"]), 40)
        self.assertEqual(meta["themes"][0]["id"], "cyber_neon")
        self.assertEqual(meta["themes"][-1]["id"], "shadow_knight")

    def test_frontend_javascript_syntax_is_valid(self) -> None:
        node = shutil.which("node")
        if node is None:
            self.skipTest("Node.js is unavailable")
        subprocess.run(
            [node, "--check", str(PUBLIC / "app.js")],
            check=True,
            capture_output=True,
            text=True,
        )


if __name__ == "__main__":
    unittest.main()
