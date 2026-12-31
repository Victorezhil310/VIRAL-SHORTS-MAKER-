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
        self.assertIn('href="/styles.css?v=16"', html)
        self.assertIn('src="/app.js?v=16"', html)
        self.assertNotIn("/static/styles.css", html)
        self.assertNotIn("/static/app.js", html)
        self.assertIn('id="ctrl-background_style"', html)
        self.assertNotIn('id="ctrl-streamer_cam"', html)
        self.assertIn('id="ctrl-streamer_voice"', html)
        self.assertIn('id="ctrl-motion_style"', html)
        self.assertIn('id="ctrl-duration-num"', html)
        self.assertIn('min="15" max="300"', html)

        config = json.loads((ROOT / "vercel.json").read_text(encoding="utf-8"))
        self.assertEqual(config["outputDirectory"], "public")
        self.assertFalse(config["cleanUrls"])
        self.assertNotIn("rewrites", config)

        ignore = (ROOT / ".vercelignore").read_text(encoding="utf-8")
        self.assertIn("\n/index.html\n", ignore)
        self.assertNotIn("\nindex.html\n", ignore)

    def test_all_local_flag_assets_are_bundled(self) -> None:
        src_flags_dir = ROOT / "CountryFlagsBattleShorts" / "assets" / "flags"
        meta = json.loads((PUBLIC / "meta.json").read_text(encoding="utf-8"))
        self.assertEqual(len(meta["countries"]), 248)
        flags = list((PUBLIC / "assets" / "flags").glob("*.png"))
        self.assertEqual(len(flags), 248)
        for c in meta["countries"]:
            fname = f"{c['code'].lower()}.png"
            p_pub = PUBLIC / "assets" / "flags" / fname
            p_src = src_flags_dir / fname
            self.assertTrue(p_pub.is_file(), f"Missing public flag: {fname}")
            self.assertTrue(p_src.is_file(), f"Missing source flag: {fname}")
            self.assertEqual(p_pub.read_bytes(), p_src.read_bytes(), f"Mismatch flag bytes: {fname}")

    def test_zero_online_or_fake_flag_fallbacks(self) -> None:
        for path in (
            PUBLIC / "app.js",
            ROOT / "ViralShortsStudio" / "static" / "app.js",
            ROOT / "ViralShortsStudio" / "countries.py",
        ):
            text = path.read_text(encoding="utf-8")
            self.assertNotIn("flagcdn", text, f"Found online CDN URL in {path}")
            self.assertNotIn("_fallback_flag_png", text, f"Found fake flag generator in {path}")

    def test_metadata_contains_all_40_themes(self) -> None:
        meta = json.loads((PUBLIC / "meta.json").read_text(encoding="utf-8"))
        self.assertEqual(len(meta["themes"]), 40)
        self.assertEqual(meta["themes"][0]["id"], "cyber_neon")
        self.assertEqual(meta["themes"][-1]["id"], "shadow_knight")

    def test_only_real_modes_and_backgrounds_exist(self) -> None:
        meta = json.loads((PUBLIC / "meta.json").read_text(encoding="utf-8"))
        self.assertEqual(len(meta["modes"]), 48)
        mode_ids = [m["id"] for m in meta["modes"]]
        self.assertTrue(all(not mid.startswith("viral_") for mid in mode_ids))
        for required in ("meteor_storm", "gravity_flip", "lightning_arena", "laser_siege", "ghost_hunter", "zombie_tag", "tnt_bomber", "tornado_twist", "saw_gauntlet", "portal_chaos", "vampire_bite", "lava_floor", "ufo_abduct", "tsunami_wave", "hammer_spin"):
            self.assertIn(required, mode_ids)
        bg_ids = [b["id"] for b in meta["backgrounds"]]
        self.assertEqual(len(bg_ids), 11)
        self.assertIn("auto_cycle", bg_ids)
        self.assertIn("country_flags_wall", bg_ids)

    def test_frontend_javascript_syntax_is_valid(self) -> None:
        node = shutil.which("node")
        if node is None:
            self.skipTest("Node.js is unavailable")
        for js_file in (PUBLIC / "mp4-engine.js", PUBLIC / "app.js", PUBLIC / "longform.js"):
            subprocess.run(
                [node, "--check", str(js_file)],
                check=True,
                capture_output=True,
                text=True,
            )

    def test_longform_2index_is_separate_and_offline_clean(self) -> None:
        html = (PUBLIC / "2index.html").read_text(encoding="utf-8")
        js = (PUBLIC / "longform.js").read_text(encoding="utf-8")
        self.assertIn("Long-Form", html)
        self.assertIn('id="lf-canvas"', html)
        self.assertIn('id="th-canvas"', html)
        self.assertIn('id="live-canvas"', html)
        self.assertIn('href="/longform.css?v=2"', html)
        self.assertIn('src="/longform.js?v=2"', html)
        self.assertIn('href="/index.html"', html)
        self.assertIn('id="an-import-csv"', html)
        self.assertNotIn("flagcdn", js)
        self.assertNotIn("app.js", html)


if __name__ == "__main__":
    unittest.main()
